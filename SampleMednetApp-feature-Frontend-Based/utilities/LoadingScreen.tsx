import React from 'react';
import { SafeAreaView, ActivityIndicator, Text, StyleSheet, Image, Dimensions } from 'react-native';
import { StatusBar } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function LoadingScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Image source={require('../assets/mndlogo.png')} style={styles.logo} />
      <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 20 }} />
      <Text style={{ marginTop: 20 }}>Loading...</Text>
      <StatusBar barStyle="default" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: screenWidth,
    height: screenHeight / 4,
    resizeMode: 'contain',
    marginBottom: 20,
    marginTop: 0,
  },
}); 