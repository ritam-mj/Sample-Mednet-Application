import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, Button, Keyboard, Alert, ActivityIndicator, ScrollView } from 'react-native';
import TopBar from '../utilities/TopBar';
import DoctorList, { DoctorListProps } from '../utilities/DoctorList';
import AppointmentService from '../utilities/AppointmentService';

function normalize(str: string): string {
  return str.trim().toLowerCase().replace(/\s+/g, ' ');
}

// Local Doctor type for this screen
interface Doctor {
  id: number | string;
  name: string;
  department: string;
  state: string;
  city: string;
  gender: string;
  apiData: any;
}

interface RemoteConsultationScreenProps {
  navigation: {
    goBack: () => void;
    navigate: (screen: string, params?: any) => void;
  };
}

export default function RemoteConsultationScreen({ navigation }: RemoteConsultationScreenProps) {
  const [state, setState] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [showDoctors, setShowDoctors] = useState<boolean>(false);
  const [starredDoctors, setStarredDoctors] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    // Remove all AsyncStorage usage for starredDoctors. Use useState for starredDoctors and keep it in-memory only.
  }, []);

  const handleGetDoctors = async (): Promise<void> => {
    Keyboard.dismiss();
    if (!state.trim() || !city.trim()) {
      Alert.alert('Required', 'Please enter both State and City.');
      setDoctors([]);
      setShowDoctors(false);
      return;
    }

    setLoading(true);
    setShowDoctors(false);

    try {
      console.log('Calling doctors API for remote consultation...');
      const apiResponse = await AppointmentService.getDoctorAndDepartmentList('doctor', city, state);
      console.log('Remote consultation doctors API Response:', apiResponse);
      
      if (apiResponse && apiResponse.data && apiResponse.data.length > 0) {
        // Debug: Log the first doctor object to inspect available fields
        console.log('First doctor object from API:', apiResponse.data[0]);
        // Transform API data to match our format
        const apiDoctors: Doctor[] = apiResponse.data.map((doctor: any, index: number): Doctor => {
          // Try to find any string field that could be a name
          let doctorName = 'Unknown Doctor';
          if (doctor.doctorName && typeof doctor.doctorName === 'string') {
            doctorName = doctor.doctorName;
          } else if (doctor.name && typeof doctor.name === 'string') {
            doctorName = doctor.name;
          } else if (doctor.firstName && doctor.lastName) {
            doctorName = `${doctor.firstName} ${doctor.lastName}`;
          } else if (doctor.firstName) {
            doctorName = doctor.firstName;
          } else if (doctor.fullName && typeof doctor.fullName === 'string') {
            doctorName = doctor.fullName;
          } else {
            // Try to find any string field in the doctor object
            for (const key in doctor) {
              if (
                typeof doctor[key] === 'string' &&
                key.toLowerCase().includes('name') &&
                doctor[key].trim().length > 0
              ) {
                doctorName = doctor[key];
                break;
              }
            }
          }
          // Add Dr. prefix if not already present
          if (!doctorName.toLowerCase().startsWith('dr.')) {
            doctorName = `Dr. ${doctorName}`;
          }
          return {
            id: doctor.doctorID || doctor.id || index + 1,
            name: doctorName,
            department: doctor.departmentName || doctor.department || 'General Medicine',
            state: doctor.state || state,
            city: doctor.city || city,
            gender: doctor.gender || 'male',
            apiData: doctor // Keep original API data
          };
        });

        console.log('Transformed remote consultation doctors:', apiDoctors);

        // Filter by state and city if provided
        const stateVal = normalize(state);
        const cityVal = normalize(city);
        let foundDoctors = apiDoctors.filter(
          (d: Doctor) => normalize(d.state) === stateVal && normalize(d.city) === cityVal
        );

        // Show starred doctors first
        foundDoctors.sort((a: Doctor, b: Doctor) => (starredDoctors.includes(Number(b.id)) ? 1 : 0) - (starredDoctors.includes(Number(a.id)) ? 1 : 0));
        setDoctors(foundDoctors);
        setShowDoctors(true);
      } else {
        Alert.alert('No Data', 'No doctors found from the API. Please try again later.');
        setDoctors([]);
        setShowDoctors(false);
      }
    } catch (error) {
      console.error('Error fetching doctors from API:', error);
      Alert.alert('Error', 'Failed to fetch doctors. Please check your connection and try again.');
      setDoctors([]);
      setShowDoctors(false);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStar = async (id: number | string): Promise<void> => {
    const numericId = Number(id);
    let updated: number[];
    if (starredDoctors.includes(numericId)) {
      updated = starredDoctors.filter(docId => docId !== numericId);
    } else {
      updated = [...starredDoctors, numericId];
    }
    setStarredDoctors(updated);
    // Remove all AsyncStorage usage for starredDoctors. Use useState for starredDoctors and keep it in-memory only.
  };

  const filteredDoctors = search.trim()
    ? doctors.filter(
        (d: Doctor) =>
          d.name.toLowerCase().includes(search.toLowerCase()) ||
          d.department.toLowerCase().includes(search.toLowerCase())
      )
    : doctors;

  return (
    <SafeAreaView style={styles.container}>
      <TopBar 
        title="Remote Consultation" 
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
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.formSection}>
          <Text style={styles.label}>State</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter State"
            value={state}
            onChangeText={val => { setState(val); setShowDoctors(false); setDoctors([]); setSearch(''); }}
          />
          <Text style={styles.label}>City</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter City"
            value={city}
            onChangeText={val => { setCity(val); setShowDoctors(false); setDoctors([]); setSearch(''); }}
          />
          <View style={styles.buttonWrapper}>
            <Button 
              title={loading ? "Loading..." : "Get Doctors"} 
              onPress={handleGetDoctors} 
              color="#23509c"
              disabled={loading}
            />
          </View>
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#23509c" />
              <Text style={styles.loadingText}>Fetching doctors...</Text>
            </View>
          )}
        </View>
        
        {showDoctors && (
          <View style={styles.doctorsSection}>
            <View style={styles.divider} />
            <Text style={styles.label}>Search by Doctor/Department</Text>
            <TextInput
              style={styles.input}
              placeholder="Type Doctor or Department"
              value={search}
              onChangeText={text => setSearch(text)}
            />
            <View style={styles.doctorListContainer}>
              <DoctorList
                doctors={filteredDoctors}
                starredDoctors={starredDoctors}
                onToggleStar={handleToggleStar}
                onDoctorPress={doctor => navigation.navigate('DoctorDetail', { doctor, fromRemoteConsultation: true })}
                emptyMessage="No doctors found for the selected state and city."
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  formSection: {
    width: '100%',
  },
  doctorsSection: {
    width: '100%',
  },
  doctorListContainer: {
    marginTop: 10,
  },
  label: {
    fontSize: 16,
    color: '#23509c',
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 6,
    alignSelf: 'flex-start',
  },
  input: {
    borderWidth: 1,
    borderColor: '#c5d0e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f5f8fd',
    width: '100%',
    marginBottom: 8,
  },
  buttonWrapper: {
    marginTop: 16,
    width: '100%',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 32,
  },
  dropdown: {
    width: '100%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#c5d0e6',
    borderRadius: 8,
    maxHeight: 180,
    marginTop: 2,
    marginBottom: 8,
    zIndex: 10,
  },
  doctorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  doctorIcon: {
    marginRight: 12,
  },
  dropdownText: {
    fontSize: 16,
    color: '#23509c',
  },
  noResults: {
    color: '#888',
    fontSize: 15,
    marginTop: 8,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loadingText: {
    marginLeft: 8,
    color: '#23509c',
    fontSize: 14,
  },
}); 