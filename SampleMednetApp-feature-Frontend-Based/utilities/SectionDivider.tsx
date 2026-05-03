import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function SectionDivider({ margin = 32, color = '#e0e0e0' }) {
  return <View style={[styles.divider, { marginVertical: margin, backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  divider: { width: '100%', height: 1 },
}); 