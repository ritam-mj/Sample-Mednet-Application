import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Dimensions, ScrollView } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProfileManager from './ProfileManager';

const MENU_WIDTH = 300;

interface MenuProps {
  visible: boolean;
  onClose: () => void;
  navigation: any;
  user?: { name: string; email: string };
  version?: string;
}

export default function Menu({ visible, onClose, navigation, user, version = '1' }: MenuProps) {
  const slideAnim = useRef(new Animated.Value(-MENU_WIDTH)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -MENU_WIDTH,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [visible]);

  const MENU_OPTIONS = [
    { label: 'Home', icon: 'home', onPress: () => navigation.replace('Home') },
    { label: 'Profiles', icon: 'people', onPress: () => navigation.navigate('Profile') },
    { label: 'Reports', icon: 'assessment', onPress: () => navigation.navigate('Reports') },
    { label: 'Book Appointment', icon: 'add-box', onPress: () => navigation.navigate('BookAppointment') },
    { label: 'Book Remote Consultation', icon: 'assignment-ind', onPress: () => navigation.navigate('RemoteConsultation') },
    { label: 'My Consultations', icon: 'event-note', onPress: () => navigation.navigate('MyConsultations') },
    { label: 'Link MRN', icon: 'link', onPress: () => navigation.navigate('LinkMRN') },
    { label: 'Help', icon: 'help', onPress: () => navigation.navigate('Help') },
    { label: 'Contact Us', icon: 'call', onPress: () => navigation.navigate('Contact') },
    { label: 'Privacy Policy', icon: 'lock', onPress: () => navigation.navigate('PrivacyPolicy') },
    { label: 'Logout', icon: 'logout', onPress: async () => { await handleLogout(); } },
  ];

  async function handleLogout() {
    try {
      await ProfileManager.clearAllProfiles();
      await AsyncStorage.clear();
      navigation.replace('Login');
    } catch (e) {
      // Optionally handle error
      navigation.replace('Login');
    }
  }



  return (
    <Modal
      visible={visible}
      transparent
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose} />
      <Animated.View style={[styles.menuContainer, { left: slideAnim }]}> 
        <View style={styles.menuHeader}>
          <Text style={styles.menuAppName}>MEDNET <Text style={styles.menuVersion}>(version {version})</Text></Text>
          <Text style={styles.menuUserName}>{user?.name || ''}</Text>
          {/* <Text style={styles.menuUserEmail}>{user?.email || ''}</Text> */}
        </View>
        <ScrollView style={styles.menuOptionsSection} contentContainerStyle={{paddingBottom: 0}}>
          {MENU_OPTIONS.map((option, idx) => (
            <TouchableOpacity key={idx} style={styles.menuItem} onPress={() => { option.onPress(); onClose(); }}>
              <MaterialIcons name={option.icon} size={24} color="#444" style={styles.menuIcon} />
              <Text style={styles.menuItemText}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 1,
  },
  menuContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: MENU_WIDTH,
    height: '100%',
    backgroundColor: '#fff',
    zIndex: 2,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  menuHeader: {
    backgroundColor: '#23509c',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'flex-start',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  menuAppName: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  menuVersion: {
    color: '#e0e0e0',
    fontSize: 14,
    fontWeight: 'normal',
  },
  menuUserName: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 12,
  },
  menuUserEmail: {
    color: '#fff',
    fontSize: 15,
    marginTop: 2,
    marginBottom: 0,
  },
  menuOptionsSection: {
    backgroundColor: '#fff',
    flex: 1,
    paddingTop: 8,
    paddingBottom: 8,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#fff',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 16,
    color: '#222',
    marginLeft: 18,
  },
  menuIcon: {
    width: 28,
    textAlign: 'center',
  },
}); 