import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Button, Alert, ActivityIndicator } from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import TopBar from '../utilities/TopBar';
import AppointmentService from '../utilities/AppointmentService';

// Types
interface Slot {
  time: string;
  available: boolean;
  appointmentID?: string | number;
}

interface Doctor {
  name: string;
  department: string;
  city: string;
  state: string;
  gender?: string;
  apiData?: {
    doctorID?: string | number;
    [key: string]: any;
  };
  id?: string | number;
  [key: string]: any;
}

interface RouteParams {
  doctor: Doctor;
  fromRemoteConsultation?: boolean;
  fromBookingAppointment?: boolean;
  useAPI?: boolean;
}

interface DoctorDetailScreenProps {
  route: { params: RouteParams };
  navigation: {
    goBack: () => void;
    navigate: (screen: string) => void;
  };
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateForAPI(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

function getSlots(): Slot[] {
  const slots: Slot[] = [];
  let hour = 10, min = 0;
  while (hour < 17 || (hour === 17 && min === 0)) {
    const h = hour.toString().padStart(2, '0');
    const m = min.toString().padStart(2, '0');
    slots.push({ time: `${h}:${m}`, available: true });
    min += 15;
    if (min === 60) { hour++; min = 0; }
  }
  return slots;
}

export default function DoctorDetailScreen({ route, navigation }: DoctorDetailScreenProps) {
  const { doctor, fromRemoteConsultation = false, fromBookingAppointment = false, useAPI = false } = route.params;
  const [date, setDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const slots = getSlots();

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const isBeforeToday = date <= today;

  useEffect(() => {
    if (useAPI && fromBookingAppointment) {
      loadDoctorTimeSheet();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, useAPI]);

  const loadDoctorTimeSheet = async () => {
    if (!useAPI || !doctor.apiData) return;

    setLoadingSlots(true);
    try {
      const response = await AppointmentService.getDoctorsTimeSheet(
        formatDateForAPI(date),
        doctor.apiData.doctorID?.toString() || doctor.id?.toString() || ""
      );

      if (response && response.data) {
        // Transform API slots to our format
        const apiSlots: Slot[] = response.data.map((slot: any) => ({
          time: slot.slotTime || slot.time,
          available: slot.isAvailable !== false,
          appointmentID: slot.appointmentID
        }));
        setAvailableSlots(apiSlots);
      } else {
        setAvailableSlots(slots);
      }
    } catch (error) {
      console.error('Error loading doctor time sheet:', error);
      // Fallback to default slots
      setAvailableSlots(slots);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handlePrev = () => {
    if (!isBeforeToday) {
      const d = new Date(date);
      d.setDate(d.getDate() - 1);
      setDate(d);
      setSelectedSlot(null);
    }
  };

  const handleNext = () => {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    setDate(d);
    setSelectedSlot(null);
  };

  const handleBookAppointment = async () => {
    if (!selectedSlot) {
      Alert.alert('Error', 'Please select a time slot.');
      return;
    }

    if (fromBookingAppointment && !selectedType) {
      Alert.alert('Error', 'Please select a consultation type.');
      return;
    }

    setLoading(true);
    try {
      // Create appointment data
      const appointmentData = AppointmentService.createAppointmentData({
        appointmentDate: formatDateForAPI(date),
        appointmentID: selectedSlot.appointmentID || Math.floor(Math.random() * 1000000),
        appointmentType: 'EXISTING PATIENT',
        dob: '29-08-1999', // This should come from user profile
        gender: 'F', // This should come from user profile
        mrn: '', // This should come from user profile
        mobilePhone: '9960093249', // This should come from user profile
        reasonForAppt: 'General consultation',
        patientName: 'TINA KK', // This should come from user profile
        prefix: 'MR.',
        slotTime: selectedSlot.time,
        checkAppointmentExists: true,
        address: '12, East Siang, ARUNACHAL PRADESH, India',
        consultationType: 'InPersonAppt',
        countryCode: '91'
      });

      const response = await AppointmentService.bookAppointment(appointmentData);
      
      if (response && response.success) {
        Alert.alert(
          'Success', 
          'Appointment booked successfully!',
          [{ text: 'OK', onPress: () => navigation.navigate('MyAppointment') }]
        );
      } else {
        Alert.alert('Error', response?.message || 'Failed to book appointment. Please try again.');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      Alert.alert('Error', 'Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderSlots = () => {
    if (useAPI && fromBookingAppointment) {
      if (loadingSlots) {
        return (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#23509c" />
            <Text style={styles.loadingText}>Loading available slots...</Text>
          </View>
        );
      }

      return (
        <View style={styles.slotsWrap}>
          {availableSlots.map((slot) => (
            <TouchableOpacity
              key={slot.time}
              style={[
                styles.slot, 
                selectedSlot?.time === slot.time && styles.selectedSlot,
                !slot.available && styles.unavailableSlot
              ]}
              onPress={() => slot.available && setSelectedSlot(slot)}
              disabled={!slot.available}
            >
              <Text style={[
                styles.slotText, 
                selectedSlot?.time === slot.time && styles.selectedSlotText,
                !slot.available && styles.unavailableSlotText
              ]}>
                {slot.time}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    // Fallback to default slots
    return (
      <View style={styles.slotsWrap}>
        {slots.map((slot) => (
          <TouchableOpacity
            key={slot.time}
            style={[styles.slot, selectedSlot?.time === slot.time && styles.selectedSlot]}
            onPress={() => setSelectedSlot(slot)}
          >
            <Text style={[styles.slotText, selectedSlot?.time === slot.time && styles.selectedSlotText]}>
              {slot.time}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar 
        title="Doctor Details" 
        showMenu={false} 
        showBack={true} 
        onBack={() => navigation.goBack()} 
        onMenuPress={() => {}} 
        currentProfile={undefined} 
        subtitle={undefined} 
        onLogout={() => {}} 
        style={undefined} 
        titleStyle={undefined} 
        subtitleStyle={undefined}
      />
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: 100 }]} style={{ flex: 1 }}>
        <View style={styles.card}>
          <MaterialCommunityIcons
            name={doctor.gender === 'female' ? 'human-female' : 'human-male'}
            size={40}
            color={doctor.gender === 'female' ? '#e75480' : '#23509c'}
            style={{ marginBottom: 10 }}
          />
          <Text style={styles.name}>{doctor.name}</Text>
          <Text style={styles.dept}>{doctor.department}</Text>
          <Text style={styles.loc}>{doctor.city}, {doctor.state}</Text>
        </View>
        
        {/* Toggle fields for consultation types */}
        {!fromBookingAppointment && (
          <View style={styles.toggleSection}>
            <TouchableOpacity style={styles.toggleRow} onPress={() => setSelectedType('emergency')}>
              <Text style={styles.toggleLabel}>Emergency (Rs 700)</Text>
              <View style={[styles.radioOuter, selectedType === 'emergency' && styles.radioOuterSelected]}>
                {selectedType === 'emergency' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toggleRow} onPress={() => setSelectedType('firstConsult')}>
              <Text style={styles.toggleLabel}>First Consultation (Rs 500)</Text>
              <View style={[styles.radioOuter, selectedType === 'firstConsult' && styles.radioOuterSelected]}>
                {selectedType === 'firstConsult' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.toggleRow} onPress={() => setSelectedType('followUp')}>
              <Text style={styles.toggleLabel}>Follow Up (Rs 300)</Text>
              <View style={[styles.radioOuter, selectedType === 'followUp' && styles.radioOuterSelected]}>
                {selectedType === 'followUp' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          </View>
        )}
        
        {!fromRemoteConsultation && (
          <>
            <View style={styles.dateRow}>
              <TouchableOpacity onPress={handlePrev} style={[styles.dateBtn, isBeforeToday && styles.disabledBtn]} disabled={isBeforeToday}>
                <Text style={[styles.dateBtnText, isBeforeToday && styles.disabledBtnText]}>{'<'}</Text>
              </TouchableOpacity>
              <Text style={styles.date}>{formatDate(date)}</Text>
              <TouchableOpacity onPress={handleNext} style={styles.dateBtn}>
                <Text style={styles.dateBtnText}>{'>'}</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.slotsLabel}>Available Slots</Text>
            {renderSlots()}
          </>
        )}
      </ScrollView>
      
      {/* Make Payment Button at the bottom */}
      <View style={styles.paymentButtonWrapper}>
        <TouchableOpacity 
          style={[styles.paymentButton, loading && styles.disabledButton]} 
          onPress={fromBookingAppointment ? handleBookAppointment : () => { /* Add payment logic here */ }}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.paymentButtonText}>
              {fromBookingAppointment ? 'Book Appointment' : 'Make Payment'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { alignItems: 'center', padding: 24, flexGrow: 1 },
  card: { alignItems: 'center', backgroundColor: '#f5f8fd', borderRadius: 12, padding: 24, marginBottom: 24, width: '100%', marginTop: 32 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#23509c', marginBottom: 4 },
  dept: { fontSize: 18, color: '#555', marginBottom: 2 },
  loc: { fontSize: 15, color: '#888' },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  dateBtn: { padding: 10 },
  dateBtnText: { fontSize: 22, color: '#23509c' },
  date: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 18 },
  slotsLabel: { fontSize: 17, color: '#23509c', fontWeight: 'bold', marginBottom: 10, alignSelf: 'flex-start' },
  slotsWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: '100%' },
  slot: { backgroundColor: '#e3eefd', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 18, margin: 6 },
  selectedSlot: { backgroundColor: '#23509c' },
  unavailableSlot: { backgroundColor: '#f0f0f0' },
  slotText: { color: '#23509c', fontWeight: 'bold', fontSize: 15 },
  selectedSlotText: { color: '#fff' },
  unavailableSlotText: { color: '#999' },
  disabledBtn: { opacity: 0.4 },
  disabledBtnText: { color: '#aaa' },
  disabledButton: { opacity: 0.6 },
  toggleSection: { width: '100%', marginBottom: 24, backgroundColor: '#f5f8fd', borderRadius: 10, padding: 16 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, paddingVertical: 6 },
  toggleLabel: { fontSize: 16, color: '#23509c', fontWeight: 'bold' },
  paymentButtonWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    padding: 16,
    alignItems: 'center',
  },
  paymentButton: {
    backgroundColor: '#23509c',
    borderRadius: 8,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    elevation: 2,
  },
  paymentButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#23509c',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  radioOuterSelected: {
    borderColor: '#23509c',
    backgroundColor: '#e3eefd',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#23509c',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
}); 