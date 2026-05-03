import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert, SafeAreaView, FlatList, Keyboard, ScrollView, ActivityIndicator } from 'react-native';
import TopBar from '../utilities/TopBar';
import DoctorList from '../utilities/DoctorList';
import AppointmentService from '../utilities/AppointmentService';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

function normalize(str: string) {
  return str.trim().toLowerCase().replace(/\s+/g, ' ');
}

export default function BookAppointmentScreen({ navigation }: { navigation: any }) {
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [department, setDepartment] = useState('');
  const [doctors, setDoctors] = useState<any[]>([]);
  const [showDoctors, setShowDoctors] = useState(false);
  const [starredDoctors, setStarredDoctors] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [useAPI, setUseAPI] = useState(false);

  useEffect(() => {
    // Remove all AsyncStorage usage for starredDoctors. Use useState for starredDoctors and keep it in-memory only.
  }, []);

  const handleGetDoctors = async () => {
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
      console.log('Calling doctors API...');
      const apiResponse = await AppointmentService.getDoctorAndDepartmentList('doctor', city, state);
      console.log('Doctors API Response:', apiResponse);
      
      if (apiResponse && apiResponse.data && apiResponse.data.length > 0) {
        // Transform API data to match our format
        const apiDoctors = apiResponse.data.map((doctor: any, index: number) => {
          // Handle various possible name fields from API
          let doctorName = 'Unknown Doctor';
          if (doctor.doctorName) {
            doctorName = doctor.doctorName;
          } else if (doctor.name) {
            doctorName = doctor.name;
          } else if (doctor.firstName && doctor.lastName) {
            doctorName = `${doctor.firstName} ${doctor.lastName}`;
          } else if (doctor.firstName) {
            doctorName = doctor.firstName;
          } else if (doctor.fullName) {
            doctorName = doctor.fullName;
          }
          
          // Add Dr. prefix if not already present
          if (!doctorName.startsWith('Dr.')) {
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

        console.log('Transformed doctors:', apiDoctors);

        // Filter by state and city if provided
        const stateVal = normalize(state);
        const cityVal = normalize(city);
        let foundDoctors = apiDoctors.filter((d: any) => normalize(d.state) === stateVal && normalize(d.city) === cityVal);

        if (department.trim()) {
          foundDoctors = foundDoctors.filter((d: any) => 
            normalize(d.department).includes(normalize(department))
          );
        }

        // Show starred doctors first
        foundDoctors.sort((a: any, b: any) => 
          (starredDoctors.includes(b.id) ? 1 : 0) - (starredDoctors.includes(a.id) ? 1 : 0)
        );

        setDoctors(foundDoctors);
        setShowDoctors(true);
        setUseAPI(true);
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

  const handleToggleStar = (id: number) => {
    let updated;
    if (starredDoctors.includes(id)) {
      updated = starredDoctors.filter(docId => docId !== id);
    } else {
      updated = [...starredDoctors, id];
    }
    setStarredDoctors(updated);
    // Remove all AsyncStorage usage for starredDoctors. Use useState for starredDoctors and keep it in-memory only.
  };

  const handleDoctorPress = (doctor: any) => {
    navigation.navigate('DoctorDetail', { 
      doctor, 
      fromBookingAppointment: true,
      useAPI: useAPI 
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        title="Book Appointment"
        showMenu={false}
        showBack={true}
        onBack={() => navigation.goBack()}
        onMenuPress={() => {}}
        currentProfile={undefined}
        subtitle={''}
        onLogout={() => {}}
        style={{}}
        titleStyle={{}}
        subtitleStyle={{}}
      />
      <FlatList
        ListHeaderComponent={
          <View style={styles.form}>
            <Text style={styles.label}>State *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter State"
              value={state}
              onChangeText={text => { setState(text); setShowDoctors(false); }}
            />
            <Text style={styles.label}>City *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter City"
              value={city}
              onChangeText={text => { setCity(text); setShowDoctors(false); }}
            />
            <Text style={styles.label}>Department</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Department (optional)"
              value={department}
              onChangeText={setDepartment}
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
        }
        data={showDoctors ? doctors : []}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <DoctorList
            doctors={[item]}
            starredDoctors={starredDoctors}
            onToggleStar={handleToggleStar}
            onDoctorPress={handleDoctorPress}
            emptyMessage={"No doctors found for the selected state and city."}
          />
        )}
        ListEmptyComponent={
          showDoctors ? (
            <Text style={styles.noResults}>No doctors found for the selected state and city.</Text>
          ) : null
        }
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  form: {
    marginTop: 40,
    paddingHorizontal: 24,
  },
  label: {
    fontSize: 16,
    color: '#23509c',
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#c5d0e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f5f8fd',
  },
  buttonWrapper: {
    marginTop: 32,
    width: '100%',
    marginBottom: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  noResults: {
    color: '#888',
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
}); 