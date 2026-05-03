import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StatusBar
} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ProfileManager from '../utilities/ProfileManager';
import TopBar from '../utilities/TopBar';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService, Profile } from '../utilities/APIService';


// Extended Profile interface for ProfileScreen with additional fields
interface ExtendedProfile extends Profile {
  email?: string;
  phone?: string;
  gender?: string;
  bloodGroup?: string;
  emergencyContact?: string;
  address?: string;
  allergies?: string;
  comorbidities?: string;
  comorbiditiesOnsetAge?: string;
  activeMedications?: string;
  vaccinationStatus?: string;
  isCurrent?: boolean;
  [key: string]: any;
}

// Navigation/route types
interface ProfileScreenRoute {
  params?: {
    isInitialRoute?: boolean;
  };
}

type ProfileScreenProps = {
  navigation: {
    replace: (screen: string, params?: any) => void;
    goBack: () => void;
    navigate: (screen: string, params?: any) => void;
  };
  route: ProfileScreenRoute;
};

export default function ProfileScreen({ navigation, route }: ProfileScreenProps) {
  const [profiles, setProfiles] = useState<ExtendedProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<ExtendedProfile | null>(null);
  const [defaultProfile, setDefaultProfile] = useState<ExtendedProfile | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ExtendedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [userPhone, setUserPhone] = useState<string>('');
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [genderDropdownVisible, setGenderDropdownVisible] = useState(false);
  const [bloodGroupDropdownVisible, setBloodGroupDropdownVisible] = useState(false);
  const [comorbidityDropdownVisible, setComorbidityDropdownVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Arrays for scrollable date picker
  const days = Array.from({length: 31}, (_, i) => i + 1);
  const months = Array.from({length: 12}, (_, i) => i + 1);
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: 100}, (_, i) => currentYear - i);
  const [allergiesList, setAllergiesList] = useState<string[]>([]);
  const [comorbiditiesList, setComorbiditiesList] = useState<Array<{condition: string, onsetAge: string, remarks: string}>>([]);
  const [medicationsList, setMedicationsList] = useState<string[]>([]);
  const [vaccinationsList, setVaccinationsList] = useState<string[]>([]);
  const [newAllergy, setNewAllergy] = useState('');
  const [newComorbidity, setNewComorbidity] = useState('');
  const [newComorbidityOnsetAge, setNewComorbidityOnsetAge] = useState('');
  const [newComorbidityRemarks, setNewComorbidityRemarks] = useState('');
  const [newMedication, setNewMedication] = useState('');
  const [newVaccination, setNewVaccination] = useState('');
  
  // Fixed list of comorbidities
  const comorbiditiesOptions = [
    'Hypertension',
    'Hypotension',
    'Diabetes Mellitus Type I', 
    'Diabetes Mellitus Type II',
    'Ischemic Heart Disease',
    'Bronchial Asthma',
    'Tuberculosis',
    'Neoplasm',
    'Chronic Kidney Disease',
    'Osteoarthritis',
    'Depression',
    'Neuropathy',
    'Sleep Apnea'
  ];
  
  // Add state for merge modal and selected profiles
  const [mergeModalVisible, setMergeModalVisible] = useState(false);
  const [selectedProfiles, setSelectedProfiles] = useState<string[]>([]);

  // Add state for expanded profile cards
  const [expandedProfiles, setExpandedProfiles] = useState<Set<string>>(new Set());

  // Add state for primary profile selection in merge
  const [primaryProfileId, setPrimaryProfileId] = useState<string | null>(null);
  const [selectPrimaryModalVisible, setSelectPrimaryModalVisible] = useState(false);
  
  const isInitialRoute = route?.params?.isInitialRoute ?? false;
  
  const [formData, setFormData] = useState<Omit<ExtendedProfile, 'id' | 'createdAt' | 'updatedAt' | 'isCurrent'>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    emergencyContact: '',
    address: '',
    allergies: '',
    comorbidities: '',
    comorbiditiesOnsetAge: '',
    activeMedications: '',
    vaccinationStatus: ''
  });

  // Helper function to format date as DD/MM/YYYY
  const formatDateForDisplay = (date: Date): string => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Helper function to parse date from DD/MM/YYYY format
  const parseDateFromString = (dateString: string): Date | null => {
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0]);
      const month = parseInt(parts[1]) - 1; // Month is 0-indexed
      const year = parseInt(parts[2]);
      return new Date(year, month, day);
    }
    return null;
  };

  // Helper function to format date as YYYY-MM-DD for API
  const formatDateForAPI = (dateString: string): string => {
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const day = parts[0];
      const month = parts[1];
      const year = parts[2];
      return `${year}-${month}-${day}`;
    }
    return dateString; // Return original if format is unexpected
  };

  // Helper functions for managing medical data lists
  const addAllergy = () => {
    if (newAllergy.trim()) {
      setAllergiesList([...allergiesList, newAllergy.trim()]);
      setNewAllergy('');
    }
  };

  const removeAllergy = (index: number) => {
    setAllergiesList(allergiesList.filter((_, i) => i !== index));
  };

  const addComorbidity = () => {
    if (newComorbidity.trim() && newComorbidityOnsetAge.trim()) {
      setComorbiditiesList([...comorbiditiesList, {
        condition: newComorbidity.trim(),
        onsetAge: newComorbidityOnsetAge.trim(),
        remarks: newComorbidityRemarks.trim()
      }]);
      setNewComorbidity('');
      setNewComorbidityOnsetAge('');
      setNewComorbidityRemarks('');
    }
  };

  const removeComorbidity = (index: number) => {
    setComorbiditiesList(comorbiditiesList.filter((_, i) => i !== index));
  };

  const addMedication = () => {
    if (newMedication.trim()) {
      setMedicationsList([...medicationsList, newMedication.trim()]);
      setNewMedication('');
    }
  };

  const removeMedication = (index: number) => {
    setMedicationsList(medicationsList.filter((_, i) => i !== index));
  };

  const addVaccination = () => {
    if (newVaccination.trim()) {
      setVaccinationsList([...vaccinationsList, newVaccination.trim()]);
      setNewVaccination('');
    }
  };

  const removeVaccination = (index: number) => {
    setVaccinationsList(vaccinationsList.filter((_, i) => i !== index));
  };

  useEffect(() => {
    checkPhoneAndLoadProfiles();
    

  }, []);



  const checkPhoneAndLoadProfiles = async () => {
    try {
      // Check if user phone number is stored
      const storedPhone = await ProfileManager.getUserPhone();
      
      if (storedPhone) {
        setUserPhone(storedPhone);
        await loadProfiles();
      } else {
        // Show phone number input modal if no phone is stored
        setPhoneModalVisible(true);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error checking phone number:', error);
      setLoading(false);
    }
  };



  const handlePhoneSubmit = async () => {
    if (!userPhone.trim()) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    try {
      await ProfileManager.setUserPhone(userPhone.trim());
      setPhoneModalVisible(false);
      await loadProfiles();
    } catch (error) {
      console.error('Error setting phone number:', error);
      Alert.alert('Error', 'Failed to save phone number');
    }
  };

  const loadProfiles = async (forceRefresh: boolean = false) => {
    try {
      // Add a small delay to ensure sample profiles are loaded if this is initial route
      if (isInitialRoute) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Load profiles from API or local storage
      const allProfiles = await ProfileManager.getProfiles(forceRefresh);
      const current = await ProfileManager.getCurrentProfile();
      const defaultProfile = await ProfileManager.getDefaultProfile();
      
      setProfiles(allProfiles);
      setCurrentProfile(current);
      setDefaultProfile(defaultProfile);
      setLoading(false);
    } catch (error) {
      console.error('Error loading profiles:', error);
      setLoading(false);
    }
  };

  const handleAddProfile = () => {
    setEditingProfile(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      bloodGroup: '',
      emergencyContact: '',
      address: '',
      allergies: '',
      comorbidities: '',
      comorbiditiesOnsetAge: '',
      activeMedications: '',
      vaccinationStatus: ''
    });
    setModalVisible(true);
  };

  const handleEditProfile = (profile: ExtendedProfile) => {
    setEditingProfile(profile);
    setFormData({
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      email: profile.email || '',
      phone: profile.phone || '',
      dateOfBirth: profile.dateOfBirth || '',
      gender: profile.gender || '',
      bloodGroup: profile.bloodGroup || '',
      emergencyContact: profile.emergencyContact || '',
      address: profile.address || '',
      allergies: profile.allergies || '',
      comorbidities: profile.comorbidities || '',
      comorbiditiesOnsetAge: profile.comorbiditiesOnsetAge || '',
      activeMedications: profile.activeMedications || '',
      vaccinationStatus: profile.vaccinationStatus || ''
    });

    // Parse JSON strings back to arrays
    try {
      if (profile.allergies) {
        setAllergiesList(JSON.parse(profile.allergies));
      }
      if (profile.comorbidities) {
        const parsedComorbidities = JSON.parse(profile.comorbidities);
        // Handle legacy data that might not have remarks field
        const comorbiditiesWithRemarks = parsedComorbidities.map((item: any) => ({
          condition: item.condition,
          onsetAge: item.onsetAge,
          remarks: item.remarks || ''
        }));
        setComorbiditiesList(comorbiditiesWithRemarks);
      }
      if (profile.activeMedications) {
        setMedicationsList(JSON.parse(profile.activeMedications));
      }
      if (profile.vaccinationStatus) {
        setVaccinationsList(JSON.parse(profile.vaccinationStatus));
      }
    } catch (error) {
      console.error('Error parsing medical data:', error);
    }

    setModalVisible(true);
  };

  const handleSaveProfile = async () => {
    // Check all fields are filled
    const requiredFields = [
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'dateOfBirth', label: 'Date of Birth' },
      { key: 'gender', label: 'Gender' },
      { key: 'bloodGroup', label: 'Blood Group' },
      { key: 'emergencyContact', label: 'Emergency Contact' },
      { key: 'address', label: 'Address' },
    ];
    for (const field of requiredFields) {
      if (!formData[field.key] || !formData[field.key].trim()) {
        Alert.alert('Error', 'Please fill all the mandatory fields');
        return;
      }
    }

    // Phone number validation: must be exactly 10 digits
    const phone = formData.phone.trim();
    if (!/^\d{10}$/.test(phone)) {
      Alert.alert('Error', 'Phone number must be exactly 10 digits.');
      return;
    }

    // Email validation: must be a valid email format
    const email = formData.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }

    // Emergency contact validation: must be exactly 10 digits
    const emergencyContact = formData.emergencyContact.trim();
    if (!/^\d{10}$/.test(emergencyContact)) {
      Alert.alert('Error', 'Emergency contact number must be exactly 10 digits.');
      return;
    }

    try {
      // Convert lists to JSON strings for storage
      const profileDataToSave = {
        ...formData,
        allergies: JSON.stringify(allergiesList),
        comorbidities: JSON.stringify(comorbiditiesList),
        activeMedications: JSON.stringify(medicationsList),
        vaccinationStatus: JSON.stringify(vaccinationsList),
        // Convert dateOfBirth to YYYY-MM-DD format for API
        dateOfBirth: formatDateForAPI(formData.dateOfBirth)
      };

      if (editingProfile) {
        await ProfileManager.updateProfile(editingProfile.id!, profileDataToSave);
      } else {
        const newProfile = await ProfileManager.addProfile(profileDataToSave);
        // The ProfileManager.addProfile method now automatically sets the first profile as current
      }
      setModalVisible(false);
      await loadProfiles();
      
      // If this was a new profile, set it as current and go to home
      if (!editingProfile) {
        const profiles = await ProfileManager.getProfiles();
        if (profiles.length > 0) {
          // Set the newly created profile as current
          const newProfile = profiles[profiles.length - 1]; // Get the latest profile
          await ProfileManager.setCurrentProfile(newProfile);
          navigation.replace('Home');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  const handleBackPress = () => {
    // If this is initial route (after login), logout the user
    if (isInitialRoute) {
      Alert.alert(
        'Logout',
        'Are you sure you want to logout?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Logout', 
            style: 'destructive',
            onPress: async () => {
              try {
                await ProfileManager.clearAll();
                await AsyncStorage.clear();
                navigation.replace('Login');
              } catch (error) {
                console.error('Error during logout:', error);
                navigation.replace('Login');
              }
            }
          }
        ]
      );
    } else if (profiles.length === 0) {
      // If no profiles exist and not initial route, go back
      navigation.goBack();
    } else {
      navigation.goBack();
    }
  };

  const handleSwitchProfile = async (profile: Profile) => {
    try {
      await ProfileManager.setCurrentProfile(profile);
      
      setCurrentProfile(profile);
      
      // Navigate to home immediately
      navigation.replace('Home');
    } catch (error) {
      console.error('Error in handleSwitchProfile:', error);
      Alert.alert('Error', 'Failed to switch profile');
    }
  };

  const handleSetDefaultProfile = async (profile: Profile) => {
    try {
      await ProfileManager.setDefaultProfile(profile);
      setDefaultProfile(profile);
      Alert.alert('Default Profile Set', `${profile.firstName} ${profile.lastName} is now your default profile`);
    } catch (error) {
      Alert.alert('Error', 'Failed to set default profile');
    }
  };

  const handleDeleteProfile = (profile: Profile) => {
    Alert.alert(
      'Delete Profile',
      `Are you sure you want to delete ${profile.firstName} ${profile.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await ProfileManager.deleteProfile(profile.id!);
              loadProfiles();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete profile');
            }
          }
        }
      ]
    );
  };

  // Handler to open merge modal
  const handleMergeProfiles = () => {
    setSelectedProfiles([]);
    setPrimaryProfileId(null);
    setMergeModalVisible(true);
  };

  // Handler to proceed to select primary profile
  const handleProceedToPrimarySelect = () => {
    if (selectedProfiles.length < 2) {
      Alert.alert('Select at least two profiles to merge.');
      return;
    }
    setMergeModalVisible(false);
    setSelectPrimaryModalVisible(true);
  };

  // Handler to perform merge with selected primary profile
  const handleConfirmMerge = async () => {
    if (!primaryProfileId) {
      Alert.alert('Select a profile to keep.');
      return;
    }
    try {
      await ProfileManager.mergeProfiles(selectedProfiles, primaryProfileId);
      setSelectPrimaryModalVisible(false);
      
      // Force refresh to get latest data from API
      try {
        await loadProfiles(true);
      } catch (refreshError) {
        // If refresh fails, still show success since merge was successful
        console.warn('Profile refresh failed after merge:', refreshError);
      }
      
      Alert.alert('Profiles merged successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to merge profiles');
    }
  };

  // Handler to toggle profile selection
  const toggleProfileSelection = (profileId: string) => {
    setSelectedProfiles((prev) =>
      prev.includes(profileId)
        ? prev.filter((id) => id !== profileId)
        : [...prev, profileId]
    );
  };

  // Handler to toggle profile card expansion
  const toggleProfileExpansion = (profileId: string) => {
    setExpandedProfiles((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(profileId)) {
        newSet.delete(profileId);
      } else {
        newSet.add(profileId);
      }
      return newSet;
    });
  };

  const renderProfileCard = (profile: ExtendedProfile) => {
    // Ensure string comparison for IDs
    const profileId = String(profile.id || profile.profileIdentifier || '');
    const currentProfileId = currentProfile ? String(currentProfile.id || currentProfile.profileIdentifier || '') : '';
    const defaultProfileId = defaultProfile ? String(defaultProfile.id || defaultProfile.profileIdentifier || '') : '';
    
    const isCurrent = currentProfile && currentProfileId === profileId;
    const isDefault = defaultProfile && defaultProfileId === profileId;
    const isExpanded = expandedProfiles.has(profileId);



    return (
      <View key={profileId} style={[styles.profileCard, isCurrent && styles.currentProfileCard]}>
        <View style={styles.profileHeader}>
          <TouchableOpacity 
            style={styles.profileInfo}
            onPress={() => {
              if (isInitialRoute) {
                handleSwitchProfile(profile);
              }
            }}
            activeOpacity={isInitialRoute ? 0.7 : 1}
          >
            <View style={styles.profileAvatar}>
              <MaterialIcons name="person" size={32} color="#23509c" />
            </View>
            <View style={styles.profileTextInfo}>
              <Text style={styles.profileName}>{profile.firstName} {profile.lastName}</Text>
              <View style={styles.profileLabels}>
                {isCurrent && <Text style={styles.currentLabel}>Current User</Text>}
                {isDefault && <Text style={styles.defaultLabel}>Default Profile</Text>}
                {isInitialRoute && !isCurrent && <Text style={styles.selectableLabel}>Tap to Set as Current</Text>}
                {isInitialRoute && isCurrent && <Text style={styles.selectableLabel}>Current User</Text>}
              </View>
            </View>
          </TouchableOpacity>
          <View style={styles.profileActions}>
            {/* Show "Continue" button for current profile on initial route */}
            {isInitialRoute && isCurrent && (
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => {
                  setTimeout(() => {
                    navigation.replace('Home');
                  }, 100);
                }}
              >
                <MaterialIcons name="arrow-forward" size={20} color="#27ae60" />
              </TouchableOpacity>
            )}
            {/* Switch User button for non-current profiles or all profiles on initial route */}
            {(!isCurrent || isInitialRoute) && (
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => handleSwitchProfile(profile)}
              >
                <MaterialIcons name="compare-arrows" size={20} color="#9c27b0" />
              </TouchableOpacity>
            )}
            {!isDefault && (
              <TouchableOpacity 
                style={styles.actionButton} 
                onPress={() => handleSetDefaultProfile(profile)}
              >
                <MaterialIcons name="star" size={20} color="#ffd700" />
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => handleEditProfile(profile)}
            >
              <MaterialIcons name="edit" size={20} color="#23509c" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => handleDeleteProfile(profile)}
            >
              <MaterialIcons name="delete" size={20} color="#e74c3c" />
            </TouchableOpacity>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.profileDetails}>
            {profile.email && (
              <Text style={styles.detailText}>✉️ {profile.email}</Text>
            )}
            {profile.phone && (
              <Text style={styles.detailText}>📞 {profile.phone}</Text>
            )}
            {profile.dateOfBirth && (
              <Text style={styles.detailText}>🎂 {profile.dateOfBirth}</Text>
            )}
            {profile.gender && (
              <Text style={styles.detailText}>👤 {profile.gender}</Text>
            )}
            {profile.bloodGroup && (
              <Text style={styles.detailText}>🩸 {profile.bloodGroup}</Text>
            )}
            {profile.emergencyContact && (
              <Text style={styles.detailText}>🚨 {profile.emergencyContact}</Text>
            )}
            {profile.address && (
              <Text style={styles.detailText}>📍 {profile.address}</Text>
            )}
            {profile.allergies && (() => {
              try {
                const allergies = JSON.parse(profile.allergies);
                return allergies.map((allergy: string, index: number) => (
                  <Text key={index} style={styles.detailText}>⚠️ {allergy}</Text>
                ));
              } catch {
                return <Text style={styles.detailText}>⚠️ {profile.allergies}</Text>;
              }
            })()}
            {profile.comorbidities && (() => {
              try {
                const comorbidities = JSON.parse(profile.comorbidities);
                return comorbidities.map((comorbidity: any, index: number) => (
                  <View key={index}>
                    <Text style={styles.detailText}>🏥 {comorbidity.condition} (Age: {comorbidity.onsetAge})</Text>
                    {comorbidity.remarks && (
                      <Text style={styles.detailText}>💬 {comorbidity.remarks}</Text>
                    )}
                  </View>
                ));
              } catch {
                return <Text style={styles.detailText}>🏥 {profile.comorbidities}</Text>;
              }
            })()}
            {profile.activeMedications && (() => {
              try {
                const medications = JSON.parse(profile.activeMedications);
                return medications.map((medication: string, index: number) => (
                  <Text key={index} style={styles.detailText}>💊 {medication}</Text>
                ));
              } catch {
                return <Text style={styles.detailText}>💊 {profile.activeMedications}</Text>;
              }
            })()}
            {profile.vaccinationStatus && (() => {
              try {
                const vaccinations = JSON.parse(profile.vaccinationStatus);
                return vaccinations.map((vaccination: string, index: number) => (
                  <Text key={index} style={styles.detailText}>💉 {vaccination}</Text>
                ));
              } catch {
                return <Text style={styles.detailText}>💉 {profile.vaccinationStatus}</Text>;
              }
            })()}
          </View>
        )}

        {/* Expand/Collapse Button at Bottom Right */}
        <View style={styles.cardExpandRow}>
          <View style={{flex: 1}} />
          <TouchableOpacity
            style={styles.expandButton}
            onPress={() => toggleProfileExpansion(profileId)}
          >
            <MaterialIcons
              name={isExpanded ? "expand-less" : "expand-more"}
              size={28}
              color="#23509c"
            />
          </TouchableOpacity>
        </View>
        
        {/* Action buttons explanation for non-current profiles */}
        {!isCurrent && !isInitialRoute && (
          <View style={styles.actionExplanation}>
            <Text style={styles.actionExplanationText}>
              ⇄ Switch User • ⭐ Set Default • ✏️ Edit • 🗑️ Delete
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profiles...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        title={isInitialRoute ? "Select Profile" : "Manage Profiles"}
        subtitle={isInitialRoute ? `${profiles.length} profile${profiles.length !== 1 ? 's' : ''} available` : undefined}
        showMenu={false}
        showBack={isInitialRoute || !isInitialRoute}
        onBack={handleBackPress}
        showLogout={isInitialRoute}
        onLogout={async () => {
          try {
            await ProfileManager.clearAll();
            await AsyncStorage.clear();
            navigation.replace('Login');
          } catch (error) {
            console.error('Error during logout:', error);
            navigation.replace('Login');
          }
        }}
        onMenuPress={() => {}}
        currentProfile={currentProfile ? {
          ...currentProfile,
          name: `${currentProfile.firstName || ''} ${currentProfile.lastName || ''}`.trim()
        } : undefined}
        style={undefined}
        titleStyle={undefined}
        subtitleStyle={undefined}
      />
      
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
                       {profiles.length === 0 ? (
                 <View style={styles.emptyState}>
                   <MaterialIcons name="person-add" size={64} color="#ccc" />
                   <Text style={styles.emptyTitle}>No Profiles Found</Text>
                   <Text style={styles.emptySubtext}>
                     You need to create a profile to continue
                   </Text>
                   <TouchableOpacity 
                     style={styles.addProfileButton}
                     onPress={handleAddProfile}
                   >
                     <Text style={styles.addProfileButtonText}>Create Profile</Text>
                   </TouchableOpacity>
                 </View>
                              ) : (
                 <>
                   <Text style={styles.sectionTitle}>Your Profiles</Text>
                   {profiles.map(renderProfileCard)}
                 </>
               )}
      </ScrollView>

      {/* Fixed bottom action buttons */}
      {profiles.length >= 1 && !isInitialRoute && (
        <>
          <TouchableOpacity
            style={[styles.bottomButton, styles.filledButton, styles.mergeButton, profiles.length < 2 && styles.disabledButton]}
            onPress={handleMergeProfiles}
            activeOpacity={profiles.length < 2 ? 1 : 0.85}
            disabled={profiles.length < 2}
          >
            <Text style={styles.filledButtonText}>MERGE PROFILES</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.bottomButton, styles.outlinedButton, styles.addNewButton]}
            onPress={handleAddProfile}
            activeOpacity={0.85}
          >
            <Text style={styles.outlinedButtonText}>ADD NEW PROFILE</Text>
          </TouchableOpacity>
        </>
      )}

      {/* Profile Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingProfile ? 'Edit Profile' : 'Add New Profile'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>First Name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.firstName}
                  onChangeText={(text) => setFormData({...formData, firstName: text})}
                  placeholder="Enter first name"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Last Name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.lastName}
                  onChangeText={(text) => setFormData({...formData, lastName: text})}
                  placeholder="Enter last name"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.email}
                  onChangeText={(text) => setFormData({...formData, email: text})}
                  placeholder="Enter email address"
                  keyboardType="email-address"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Phone *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.phone}
                  onChangeText={(text) => setFormData({...formData, phone: text})}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date of Birth *</Text>
                <TouchableOpacity
                  style={styles.textInput}
                  onPress={() => {
                    const parsedDate = parseDateFromString(formData.dateOfBirth);
                    if (parsedDate) {
                      setSelectedDate(parsedDate);
                    }
                    setDatePickerVisible(true);
                  }}
                >
                  <Text style={formData.dateOfBirth ? styles.dropdownText : styles.placeholderText}>
                    {formData.dateOfBirth || "Select Date of Birth"}
                  </Text>
                  <MaterialIcons name="calendar-today" size={20} color="#666" style={styles.dropdownIcon} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Gender *</Text>
                <TouchableOpacity
                  style={styles.textInput}
                  onPress={() => setGenderDropdownVisible(true)}
                >
                  <Text style={formData.gender ? styles.dropdownText : styles.placeholderText}>
                    {formData.gender || "Select Gender"}
                  </Text>
                  <MaterialIcons name="arrow-drop-down" size={24} color="#666" style={styles.dropdownIcon} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Blood Group *</Text>
                <TouchableOpacity
                  style={styles.textInput}
                  onPress={() => setBloodGroupDropdownVisible(true)}
                >
                  <Text style={formData.bloodGroup ? styles.dropdownText : styles.placeholderText}>
                    {formData.bloodGroup || "Select Blood Group"}
                  </Text>
                  <MaterialIcons name="arrow-drop-down" size={24} color="#666" style={styles.dropdownIcon} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Emergency Contact *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.emergencyContact}
                  onChangeText={(text) => setFormData({...formData, emergencyContact: text})}
                  placeholder="Emergency contact number"
                  keyboardType="phone-pad"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Address *</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={formData.address}
                  onChangeText={(text) => setFormData({...formData, address: text})}
                  placeholder="Enter address"
                  multiline
                  numberOfLines={3}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Allergies</Text>
                <View style={styles.listInputContainer}>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={[styles.textInput, { flex: 1, marginRight: 8 }]}
                      value={newAllergy}
                      onChangeText={setNewAllergy}
                      placeholder="Enter allergy (e.g., Penicillin)"
                    />
                    <TouchableOpacity style={styles.addButton} onPress={addAllergy}>
                      <MaterialIcons name="add" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  {allergiesList.map((allergy, index) => (
                    <View key={index} style={styles.listItem}>
                      <Text style={styles.listItemText}>⚠️ {allergy}</Text>
                      <TouchableOpacity onPress={() => removeAllergy(index)}>
                        <MaterialIcons name="delete" size={16} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Comorbidities</Text>
                <View style={styles.listInputContainer}>
                  <View style={styles.inputRow}>
                    <TouchableOpacity
                      style={[styles.textInput, { flex: 1, marginRight: 8 }]}
                      onPress={() => setComorbidityDropdownVisible(true)}
                    >
                      <Text style={newComorbidity ? styles.dropdownText : styles.placeholderText}>
                        {newComorbidity || "Select Condition"}
                      </Text>
                      <MaterialIcons name="arrow-drop-down" size={24} color="#666" style={styles.dropdownIcon} />
                    </TouchableOpacity>
                    <TextInput
                      style={[styles.textInput, { width: 80, marginRight: 8 }]}
                      value={newComorbidityOnsetAge}
                      onChangeText={setNewComorbidityOnsetAge}
                      placeholder="Age"
                      keyboardType="numeric"
                    />
                    <TouchableOpacity style={styles.addButton} onPress={addComorbidity}>
                      <MaterialIcons name="add" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={[styles.textInput, { flex: 1 }]}
                      value={newComorbidityRemarks}
                      onChangeText={setNewComorbidityRemarks}
                      placeholder="Add remarks (optional)"
                    />
                  </View>
                  {comorbiditiesList.map((comorbidity, index) => (
                    <View key={index} style={styles.listItem}>
                      <View style={{flex: 1}}>
                        <Text style={styles.listItemText}>🏥 {comorbidity.condition} (Age: {comorbidity.onsetAge})</Text>
                        {comorbidity.remarks && (
                          <Text style={[styles.listItemText, {fontSize: 12, color: '#666', marginTop: 2}]}>💬 {comorbidity.remarks}</Text>
                        )}
                      </View>
                      <TouchableOpacity onPress={() => removeComorbidity(index)}>
                        <MaterialIcons name="delete" size={16} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Active Medications</Text>
                <View style={styles.listInputContainer}>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={[styles.textInput, { flex: 1, marginRight: 8 }]}
                      value={newMedication}
                      onChangeText={setNewMedication}
                      placeholder="Enter medication and dosage"
                    />
                    <TouchableOpacity style={styles.addButton} onPress={addMedication}>
                      <MaterialIcons name="add" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  {medicationsList.map((medication, index) => (
                    <View key={index} style={styles.listItem}>
                      <Text style={styles.listItemText}>💊 {medication}</Text>
                      <TouchableOpacity onPress={() => removeMedication(index)}>
                        <MaterialIcons name="delete" size={16} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Vaccination Status</Text>
                <View style={styles.listInputContainer}>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={[styles.textInput, { flex: 1, marginRight: 8 }]}
                      value={newVaccination}
                      onChangeText={setNewVaccination}
                      placeholder="Enter vaccination and date"
                    />
                    <TouchableOpacity style={styles.addButton} onPress={addVaccination}>
                      <MaterialIcons name="add" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  {vaccinationsList.map((vaccination, index) => (
                    <View key={index} style={styles.listItem}>
                      <Text style={styles.listItemText}>💉 {vaccination}</Text>
                      <TouchableOpacity onPress={() => removeVaccination(index)}>
                        <MaterialIcons name="delete" size={16} color="#e74c3c" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      
      {/* Gender Dropdown Modal */}
      <Modal
        visible={genderDropdownVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setGenderDropdownVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '40%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Gender</Text>
              <TouchableOpacity onPress={() => setGenderDropdownVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {['Male', 'Female', 'Other'].map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={styles.dropdownOption}
                  onPress={() => {
                    setFormData({...formData, gender});
                    setGenderDropdownVisible(false);
                  }}
                >
                  <Text style={styles.dropdownOptionText}>{gender}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Blood Group Dropdown Modal */}
      <Modal
        visible={bloodGroupDropdownVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setBloodGroupDropdownVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '60%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Blood Group</Text>
              <TouchableOpacity onPress={() => setBloodGroupDropdownVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bloodGroup) => (
                <TouchableOpacity
                  key={bloodGroup}
                  style={styles.dropdownOption}
                  onPress={() => {
                    setFormData({...formData, bloodGroup});
                    setBloodGroupDropdownVisible(false);
                  }}
                >
                  <Text style={styles.dropdownOptionText}>{bloodGroup}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Comorbidities Dropdown Modal */}
      <Modal
        visible={comorbidityDropdownVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setComorbidityDropdownVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '70%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Comorbidity</Text>
              <TouchableOpacity onPress={() => setComorbidityDropdownVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {comorbiditiesOptions.map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={styles.dropdownOption}
                  onPress={() => {
                    setNewComorbidity(condition);
                    setComorbidityDropdownVisible(false);
                  }}
                >
                  <Text style={styles.dropdownOptionText}>{condition}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Date Picker Modal */}
      <Modal
        visible={datePickerVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setDatePickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '70%' }]}> 
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date of Birth</Text>
              <TouchableOpacity onPress={() => setDatePickerVisible(false)}>
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <View style={styles.datePickerContainer}>
              <View style={styles.datePickerRow}>
                <Text style={styles.datePickerLabel}>Day</Text>
                <ScrollView style={styles.datePickerScroll} showsVerticalScrollIndicator={false}>
                  {days.map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.datePickerOption,
                        selectedDate.getDate() === day && styles.datePickerOptionSelected
                      ]}
                      onPress={() => {
                        const newDate = new Date(selectedDate);
                        newDate.setDate(day);
                        setSelectedDate(newDate);
                      }}
                    >
                      <Text style={[
                        styles.datePickerOptionText,
                        selectedDate.getDate() === day && styles.datePickerOptionTextSelected
                      ]}>
                        {day.toString().padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <View style={styles.datePickerRow}>
                <Text style={styles.datePickerLabel}>Month</Text>
                <ScrollView style={styles.datePickerScroll} showsVerticalScrollIndicator={false}>
                  {months.map((month) => (
                    <TouchableOpacity
                      key={month}
                      style={[
                        styles.datePickerOption,
                        selectedDate.getMonth() + 1 === month && styles.datePickerOptionSelected
                      ]}
                      onPress={() => {
                        const newDate = new Date(selectedDate);
                        newDate.setMonth(month - 1);
                        setSelectedDate(newDate);
                      }}
                    >
                      <Text style={[
                        styles.datePickerOptionText,
                        selectedDate.getMonth() + 1 === month && styles.datePickerOptionTextSelected
                      ]}>
                        {month.toString().padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              
              <View style={styles.datePickerRow}>
                <Text style={styles.datePickerLabel}>Year</Text>
                <ScrollView style={styles.datePickerScroll} showsVerticalScrollIndicator={false}>
                  {years.map((year) => (
                    <TouchableOpacity
                      key={year}
                      style={[
                        styles.datePickerOption,
                        selectedDate.getFullYear() === year && styles.datePickerOptionSelected
                      ]}
                      onPress={() => {
                        const newDate = new Date(selectedDate);
                        newDate.setFullYear(year);
                        setSelectedDate(newDate);
                      }}
                    >
                      <Text style={[
                        styles.datePickerOptionText,
                        selectedDate.getFullYear() === year && styles.datePickerOptionTextSelected
                      ]}>
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setDatePickerVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={() => {
                  setFormData({ ...formData, dateOfBirth: formatDateForDisplay(selectedDate) });
                  setDatePickerVisible(false);
                }}
              >
                <Text style={styles.saveButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Merge Profiles Modal */}
      <Modal
        visible={mergeModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setMergeModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Merge Profiles</Text>
            </View>
            <ScrollView style={styles.formContainer}>
              <Text style={{marginBottom: 12, fontSize: 16, color: '#666'}}>
                Select two or more profiles to merge:
              </Text>
              {profiles.map((profile) => (
                <TouchableOpacity
                  key={profile.id}
                  style={{
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    marginBottom: 12,
                    padding: 12,
                    backgroundColor: selectedProfiles.includes(profile.id!) ? '#e3f2fd' : '#f8f9fa',
                    borderRadius: 8,
                    borderWidth: selectedProfiles.includes(profile.id!) ? 2 : 1,
                    borderColor: selectedProfiles.includes(profile.id!) ? '#23509c' : '#ddd',
                  }}
                  onPress={() => toggleProfileSelection(profile.id!)}
                >
                  <View style={{
                    width: 24, 
                    height: 24, 
                    borderRadius: 12, 
                    borderWidth: 2, 
                    borderColor: '#23509c',
                    backgroundColor: selectedProfiles.includes(profile.id!) ? '#23509c' : '#fff',
                    marginRight: 12, 
                    justifyContent: 'center', 
                    alignItems: 'center'
                  }}>
                    {selectedProfiles.includes(profile.id!) && (
                      <MaterialIcons name="check" size={16} color="#fff" />
                    )}
                  </View>
                  <View style={{flex: 1}}>
                    <Text style={{fontSize: 16, fontWeight: 'bold', color: '#333'}}>{profile.firstName} {profile.lastName}</Text>
                    {profile.email && <Text style={{fontSize: 14, color: '#666'}}>{profile.email}</Text>}
                    {profile.phone && <Text style={{fontSize: 14, color: '#666'}}>{profile.phone}</Text>}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setMergeModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveButton, selectedProfiles.length < 2 && {backgroundColor: '#ccc'}]}
                onPress={handleProceedToPrimarySelect}
                disabled={selectedProfiles.length < 2}
              >
                <Text style={styles.saveButtonText}>Next</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      
      {/* Select Primary Profile Modal */}
      <Modal
        visible={selectPrimaryModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectPrimaryModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Primary Profile</Text>
            </View>
            <ScrollView style={styles.formContainer}>
              <Text style={{marginBottom: 12, color: '#23509c', fontWeight: 'bold', fontSize: 16}}>
                Select which profile you want to keep as the main profile. The latest data from all selected profiles will be merged into this one.
              </Text>
              {profiles.filter(p => selectedProfiles.includes(p.id!)).map((profile) => {
                const isSelected = primaryProfileId === profile.id;
                return (
                  <TouchableOpacity
                    key={profile.id}
                    style={{
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      marginBottom: 16,
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected ? '#23509c' : '#ddd',
                      borderRadius: 10,
                      backgroundColor: isSelected ? '#e3f2fd' : '#fff',
                      padding: 12,
                    }}
                    onPress={() => setPrimaryProfileId(profile.id!)}
                  >
                    <View style={{
                      width: 24, 
                      height: 24, 
                      borderRadius: 12, 
                      borderWidth: 2, 
                      borderColor: '#23509c',
                      backgroundColor: isSelected ? '#23509c' : '#fff',
                      marginRight: 12, 
                      justifyContent: 'center', 
                      alignItems: 'center'
                    }}>
                      {isSelected && (
                        <MaterialIcons name="check" size={16} color="#fff" />
                      )}
                    </View>
                    <View style={{flex: 1}}>
                      <Text style={{fontSize: 16, fontWeight: 'bold', color: '#23509c'}}>{profile.firstName} {profile.lastName}</Text>
                      {profile.email ? <Text style={{fontSize: 14, color: '#666'}}>{profile.email}</Text> : null}
                      {profile.phone ? <Text style={{fontSize: 14, color: '#666'}}>{profile.phone}</Text> : null}
                    </View>
                    {isSelected && (
                      <View style={{
                        marginLeft: 8, 
                        backgroundColor: '#23509c', 
                        borderRadius: 6, 
                        paddingHorizontal: 8, 
                        paddingVertical: 2
                      }}>
                        <Text style={{color: '#fff', fontSize: 12, fontWeight: 'bold'}}>Primary</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setSelectPrimaryModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveButton, !primaryProfileId && {backgroundColor: '#ccc'}]}
                onPress={() => {
                  if (!primaryProfileId) {
                    Alert.alert('Select a profile to keep.');
                    return;
                  }
                  const primaryProfile = profiles.find(p => p.id === primaryProfileId);
                  Alert.alert(
                    'Confirm Merge',
                    `Are you sure you want to merge and keep "${primaryProfile?.firstName} ${primaryProfile?.lastName}" as the main profile? This will combine the latest data from all selected profiles into this one and delete the others.`,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Merge', style: 'destructive', onPress: handleConfirmMerge }
                    ]
                  );
                }}
                disabled={!primaryProfileId}
              >
                <Text style={styles.saveButtonText}>Merge</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Phone Number Input Modal */}
      <Modal visible={phoneModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Phone Number</Text>
            <Text style={styles.modalSubtitle}>
              Your phone number is required to sync profiles with the server
            </Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Enter your phone number"
              value={userPhone}
              onChangeText={setUserPhone}
              keyboardType="phone-pad"
              autoFocus
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.primaryButton]} 
                onPress={handlePhoneSubmit}
              >
                <Text style={styles.primaryButtonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Replace Expo StatusBar with React Native StatusBar */}
      <StatusBar barStyle="dark-content" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40, // Extra padding at bottom to ensure cancel button is fully scrollable
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  currentProfileCard: {
    borderColor: '#23509c',
    borderWidth: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  profileInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileTextInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  profileLabels: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  currentLabel: {
    fontSize: 12,
    color: '#23509c',
    fontWeight: 'bold',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultLabel: {
    fontSize: 12,
    color: '#ff8f00',
    fontWeight: 'bold',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  profilePhone: {
    fontSize: 14,
    color: '#666',
  },
  profileActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#f8f9fa',
  },
  profileDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  addProfileButton: {
    backgroundColor: '#23509c',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addProfileButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addNewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  addNewText: {
    fontSize: 16,
    color: '#23509c',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cancelCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  formContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#23509c',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
  },
  dropdownIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  dropdownOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownOptionText: {
    fontSize: 16,
    color: '#333',
  },
  datePickerContainer: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  datePickerRow: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  datePickerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  datePickerScroll: {
    height: 200,
    width: '100%',
  },
  datePickerOption: {
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 2,
    minWidth: 50,
  },
  datePickerOptionSelected: {
    backgroundColor: '#23509c',
  },
  datePickerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  datePickerOptionTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  listInputContainer: {
    marginTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addButton: {
    backgroundColor: '#23509c',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  listItemText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  bottomButton: {
    position: 'absolute',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mergeButton: {
    bottom: 20,
    left: 20,
    width: '44%',
  },
  addNewButton: {
    bottom: 20,
    right: 20,
    width: '44%',
  },
  filledButton: {
    backgroundColor: '#23509c',
  },
  filledButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  outlinedButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#23509c',
  },
  outlinedButtonText: {
    color: '#23509c',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  disabledButton: {
    backgroundColor: '#b0b8c1',
  },
  cardExpandRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 2,
  },
  expandButton: {
    padding: 6,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#23509c',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  actionExplanation: {
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  actionExplanationText: {
    fontSize: 11,
    color: '#6c757d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  selectableLabel: {
    fontSize: 12,
    color: '#27ae60',
    fontWeight: 'bold',
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
}); 