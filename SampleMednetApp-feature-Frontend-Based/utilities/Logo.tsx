import React from 'react';
import { Image, StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function Logo() {
  return (
    <Image source={require('../assets/mndlogo.png')} style={styles.logo2} />
  );
}

const styles = StyleSheet.create({
  logo2: {
    width: screenWidth,
    height: screenHeight / 4,
    resizeMode: 'contain',
    marginBottom: 20,
    marginTop: 0,
  },
}); 