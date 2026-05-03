import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Keyboard, Image, Dimensions } from 'react-native';
import ProfileManager from '../utilities/ProfileManager';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
type Props = NativeStackScreenProps<any>;

export default function LoginScreen({ navigation }: Props) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const countryList = [
    {
      name: 'India',
      value: 'in',
      flag: { uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAeCAMAAABpA6zvAAAABGdBTUEAALGPC/xhBQAAAAFzUkdCAK7OHOkAAAAgY0hSTQAAeiYAAICEAAD6AAAAgOgAAHUwAADqYAAAOpgAABdwnLpRPAAAAqZQTFRF53MA5HIC43ID53MB9XcA+3oA9ngA53QB83cA6XMCpV8oX0hPR0RkSUVlXkdPpF8o53EA428B9ncArmIkL0OAG02vZo3TfJ3agqLcZYzTJFSzLkJ/6X0R6X0S5XsS+IQOl2E+BDqjgJ7X5eny5enz5uv05er05OjyjancCD6llmE+/fXu+/Ps///zvMPUCDefqbre8fP32ODwyNPpwMzmwc3mxNDo1N3u8fL3v8znEj+kucHS/////v//NVuwf5bK9/n7vcrkma3WgZnMf5fLlKnUusjjzdfr+Pn7iZ/OOmCz/f7///7+/Pz9tcPgGUWh4efz2eDwvMrkf5nMXH2+aojDa4jEW3y9gJnMuMbi6u/3Jk+ms8Hf+/z9aofDXn2+9ff70Nrsm6/XXHy+jKPRxNDnxdHol6vVWXq8kqfTz9ns9vj7co3Ga4fD/P3+UHK5dZDI8fT5w8/ngpvNaIbDxM/nvMnku8jkcIzGfZfLws7m8/b6iaDQU3W6dI/H8vT6aIbCu8nkucfjydTpepXK9Pb6UnS67vL4ztfrmKzWWnu9kKbTmK3WW3u9kqjTy9Xq8PP5cY3GbIjD/v/+GEWh4ujz1t7ugZrNbInEfJbL7fH4JlCns8LgOVuxfpbKzNbqlqrUfpbLe5TKytTqj6XRPWCz/v7/8fju7vXt/v/zssXUCTigs8Hi8fT309zuxtHo0Nns7vL2wMznFECkr8LT///0QJkUQJoUPpcVSKIRKHVADDqki6DY4+ny4ujy4Oby4ejyl6ndEj+mJ3Q/LpAAL5AALI4BNZgAJHomD0iAJk6xd47Uip7bjqHceI7VLlW0LY4BM5IEM5MEMZEFNZcAMpMDIXUqDFZQDE9lDlBmDFVQMpIDNpgAOJsANpkAOZsAMZEGMpEFwJ5XlQAAAAFiS0dEPKdqYc8AAAAJcEhZcwAAAEgAAABIAEbJaz4AAAGtSURBVDjLY2AY1oCRiRGICCtjZmFlY2NlYcZQyo4CGDk4ubh5ePn4OTkYUWUYBJCBoJCwiKiYuISklLSwkCCKFIMMAsjKySsoKimrqKqpq2toasnLySJJMmgjgI6unr6BoZGxiamZuYWllbWuDpIkgw0c2NrY2tk7mDk6Obu4url7eHp5A4XggMEHDnxt/PwDAoOCQ0LDwiMi3aOiY2x8EbJIJsbaxMUnJCYlp6SmpWdkZmXn5AKFECYimHk2+QWFRcUlpWXlxhWVVdU1tUAhHArr6k0jGooam5orWkxaa9pwKIy1yY1v7+js6k4t6unt658wcRKK1ZPhINbGb8rUaeXTw0NndM1sMp81e45NLEIWJXhs5s5zmF+2YOGivsjFDkuWLkMJnuUIsGLlqtVr1q5bXxZUumHjps1btq5AkmTYhgDbd+zctXvP3n1T9x/Ye/DQ4Z07tiNJMhxBAkePHT9x8tTpM2fPnT954viFo8hyDBeRwKVLl69cvXb9xs1b125fuXzpErIcw21UcPn2nbv37t2/A2SgAnSFQKUPHj58cBlDGFMhDjAUFAIALMfjyKVz+egAAAAldEVYdGRhdGU6Y3JlYXRlADIwMTMtMTAtMDdUMTM6MTQ6MzQrMDI6MDDj9ijFAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDEzLTEwLTA3VDEzOjE0OjM0KzAyOjAwkquQeQAAAABJRU5ErkJggg=='
    },
  }
  ];
  const [selectedCountry, setSelectedCountry] = useState(countryList[0].value);
  const [modalVisible, setModalVisible] = useState(false);

  const selectedCountryObj = countryList.find(c => c.value === selectedCountry);

  useEffect(() => {
    // Autofill phone number with the first registered user's phone
    const autofillPhone = async () => {
      const usersJson = await AsyncStorage.getItem('users');
      const users = usersJson ? JSON.parse(usersJson) : [];
      if (users.length > 0 && users[0].phone) {
        setPhone(users[0].phone);
      }
    };
    autofillPhone();
  }, []);

  const handleLogin = async () => {
    Keyboard.dismiss();
    if (phone && password) {
      setError('');
      try {
        // Get registered users from AsyncStorage
        const usersJson = await AsyncStorage.getItem('users');
        const users = usersJson ? JSON.parse(usersJson) : [];
        // Check if user exists
        const user = users.find((u: any) => u.phone === phone && u.password === password);
        if (!user) {
          setError('Invalid phone number or password');
          return;
        }
        await ProfileManager.setUserId(phone);
        // Check if user has profiles
        const profiles = await ProfileManager.getProfiles();
        const currentProfile = await ProfileManager.getCurrentProfile();
        if (profiles.length === 0) {
          navigation.replace('Profile');
        } else if (profiles.length === 1) {
          await ProfileManager.setCurrentProfile(profiles[0]);
          navigation.replace('Home');
        } else {
          if (!currentProfile) {
            navigation.replace('ProfileSelection', { isInitialRoute: true });
          } else {
            navigation.replace('Home');
          }
        }
      } catch (error) {
        console.error('Error during login:', error);
        setError('Login failed. Please try again.');
      }
    } else {
      setError('Please enter phone number and password');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Image
        source={require('../assets/med.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity
        style={[styles.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff' }]}
        onPress={() => setModalVisible(true)}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {selectedCountryObj && (
            <>
              <Image source={selectedCountryObj.flag} style={{ width: 24, height: 16, marginRight: 8 }} />
              <Text style={{ fontSize: 16 }}>{selectedCountryObj.name}</Text>
            </>
          )}
        </View>
        <Text style={{ fontSize: 16 }}>▼</Text>
      </TouchableOpacity>
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.replace('Register')}>
        <Text style={{ color: 'white', marginTop: 12, textAlign: 'center', fontWeight: 'bold', textDecorationLine: 'underline', fontSize: 16 }}>
          First Time User? Register Here
        </Text>
      </TouchableOpacity>
      {modalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {countryList.map((country) => (
              <TouchableOpacity
                key={country.value}
                style={styles.countryOption}
                onPress={() => {
                  setSelectedCountry(country.value);
                  setModalVisible(false);
                }}
              >
                <Image source={country.flag} style={{ width: 24, height: 16, marginRight: 8 }} />
                <Text style={{ fontSize: 16 }}>{country.name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={{ color: 'red', marginTop: 16, textAlign: 'center' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#0d569e' },
  logo: {
    width: Dimensions.get('window').width - 48,
    height: 120,
    marginBottom: 32,
  },
  input: { 
    width: '100%', 
    borderWidth: 1, 
    borderColor: '#ccc', 
    borderRadius: 8, 
    padding: 12, 
    marginBottom: 16, 
    fontSize: 16, 
    backgroundColor: '#fff',
  },
  button: { backgroundColor: '#ff6b35', padding: 16, borderRadius: 8, width: '100%', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 },
  buttonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 18 },
  error: { color: 'red', marginBottom: 16 },
  modalOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 24,
    width: '80%',
    alignItems: 'center',
  },
  countryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    width: '100%',
  },
}); 