import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface DoctorCardProps {
  name: string;
  department: string;
  gender: string;
  isStarred: boolean;
  onToggleStar: () => void;
  onPress: () => void;
}

const noop = () => {};

export default function DoctorCard({ name, department, gender, isStarred, onToggleStar = noop, onPress = noop }: DoctorCardProps) {
  const CardContent = (
    <SafeAreaView style={styles.card}>
      <MaterialCommunityIcons
        name={gender === 'female' ? 'human-female' : 'human-male'}
        size={28}
        color={gender === 'female' ? '#e75480' : '#23509c'}
        style={styles.icon}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.dept}>{department}</Text>
      </View>
      {onToggleStar && (
        <TouchableOpacity onPress={onToggleStar} style={styles.starButton}>
          <FontAwesome name={isStarred ? 'star' : 'star-o'} size={24} color={isStarred ? '#FFD700' : '#bbb'} />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
  if (onPress) {
    return <TouchableOpacity onPress={onPress}>{CardContent}</TouchableOpacity>;
  }
  return CardContent;
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f8fd', borderRadius: 8, padding: 14, marginBottom: 14, elevation: 1 },
  icon: { marginRight: 16 },
  name: { fontSize: 17, fontWeight: 'bold', color: '#23509c' },
  dept: { fontSize: 15, color: '#555' },
  starButton: { marginLeft: 12, padding: 4 },
}); 