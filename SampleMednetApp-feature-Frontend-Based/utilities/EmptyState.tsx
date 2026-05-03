import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

type EmptyStateProps = {
  message: string;
  icon?: string;
};

export default function EmptyState({ message, icon }: EmptyStateProps) {
  return (
    <View style={styles.wrapper}>
      {icon && <FontAwesome5 name={icon} size={40} color="#ccc" style={styles.icon} />}
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  icon: { marginBottom: 12 },
  text: { fontSize: 18, color: '#888', textAlign: 'center' },
}); 