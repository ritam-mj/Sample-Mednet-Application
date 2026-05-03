import React, { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet, TouchableOpacity, Text, View, Dimensions, Image, StatusBar } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useFocusEffect } from '@react-navigation/native';
import TopBar from '../utilities/TopBar';
import Menu from '../utilities/Menu';
import Logo from '../utilities/Logo';
import ProfileManager from '../utilities/ProfileManager';
import { theme } from '../utilities/theme';
import CONFIG from '../utilities/config';

const BUTTONS = [
  { 
    label: 'Book Remote Consultation', 
    screen: 'RemoteConsultation', 
    icon: <MaterialIcons name="support-agent" size={40} color={theme.colors.accent} /> 
  },
  { 
    label: 'Book Appointment', 
    screen: 'BookAppointment', 
    icon: <FontAwesome5 name="calendar-plus" size={40} color={theme.colors.accent} /> 
  },
  { 
    label: 'Reports', 
    screen: 'Reports', 
    icon: <FontAwesome5 name="microscope" size={40} color={theme.colors.accent} /> 
  },
  { 
    label: 'My\nConsultations', 
    screen: 'MyConsultations', 
    icon: <FontAwesome5 name="calendar-check" size={40} color={theme.colors.accent} /> 
  },
];

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function HomeScreen({ navigation }: { navigation: any }) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [currentProfile, setCurrentProfile] = useState(null);
  const [user, setUser] = useState({ name: '', email: '' });

  // Load profile on mount and refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadCurrentProfile();
    }, [])
  );

  const loadCurrentProfile = async () => {
    try {
      const profile = await ProfileManager.getCurrentProfile();
      if (profile) {
        // Create a profile object with the name field for TopBar compatibility
        const profileWithName = {
          ...profile,
          name: `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
        };
        
        setCurrentProfile(profileWithName);
        setUser({
          name: profileWithName.name,
          email: profile.email || ''
        });
      } else {
        // No current profile, redirect to profile selection
        navigation.replace('ProfileSelection', { isInitialRoute: false });
      }
    } catch (error) {
      console.error('Error loading current profile:', error);
      // On error, redirect to profile selection
      navigation.replace('ProfileSelection', { isInitialRoute: false });
    }
  };

  const MENU_OPTIONS = [
    { label: 'Home Page', onPress: () => navigation.replace('Home') },
    { label: 'Investigation', onPress: () => navigation.navigate('Reports', { selectedTab: 'Investigation' }) },
    { label: 'Prescription', onPress: () => navigation.navigate('Reports', { selectedTab: 'Prescription' }) },
    { label: 'Discharge Card', onPress: () => navigation.navigate('Reports', { selectedTab: 'Discharge Card' }) },
    { label: 'Book Appointment', onPress: () => navigation.navigate('BookAppointment') },
    { label: 'My Consultations', onPress: () => navigation.navigate('MyConsultations') },
    { label: 'Remote Consultation', onPress: () => navigation.navigate('RemoteConsultation') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <TopBar 
        title="" 
        currentProfile={currentProfile ?? undefined} 
        showMenu={true} 
        showBack={false} 
        onMenuPress={() => setMenuVisible(true)}
        onBack={() => {}}
        subtitle={undefined}
        onLogout={() => {}}
        style={undefined}
        titleStyle={undefined}
        subtitleStyle={undefined}
      />
      <Menu visible={menuVisible} onClose={() => setMenuVisible(false)} navigation={navigation} user={user} />
      <View style={styles.logoWrapper}>
        <Image source={require('../assets/logo.png')} style={styles.logo} />
      </View>
      <View style={styles.gridContainer}>
        {BUTTONS.map((btn, idx) => (
          <TouchableOpacity
            key={btn.label}
            style={styles.gridBox}
            onPress={() => navigation.navigate(btn.screen)}
          >
            {btn.icon}
            <Text style={styles.boxText}>{btn.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <StatusBar barStyle="dark-content" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: 0,
    marginBottom: 0,
    justifyContent: 'center',
  },
  logo: {
    width: screenWidth,
    height: screenHeight * 0.5,
    resizeMode: 'contain',
    marginBottom: 0,
    marginTop: 0,
  },
  subtitle: {
    fontSize: theme.fonts.sizes.xxlarge,
    color: theme.colors.text,
    fontWeight: '500',
    marginBottom: theme.spacing.sm,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    alignSelf: 'center',
    marginTop: 0,
    paddingHorizontal: theme.spacing.md,
  },
  gridBox: {
    width: screenWidth / 2.5 - theme.spacing.md,
    height: screenHeight * 0.17,
    backgroundColor: theme.colors.background,
    margin: theme.spacing.sm,
    borderRadius: theme.borderRadius.large,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.small,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  boxText: {
    color: theme.colors.primary,
    fontSize: theme.fonts.sizes.medium,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
    lineHeight: 18,
  },
}); 