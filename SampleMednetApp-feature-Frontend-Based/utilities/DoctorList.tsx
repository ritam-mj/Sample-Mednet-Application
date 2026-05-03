import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import DoctorCard from './DoctorCard';

export type DoctorListProps = {
  doctors: any[];
  starredDoctors?: number[];
  onToggleStar?: (id: number) => void;
  onDoctorPress?: (doctor: any) => void;
  emptyMessage?: string;
};

export default function DoctorList({ doctors, starredDoctors = [], onToggleStar, onDoctorPress, emptyMessage }: DoctorListProps) {
  const noop = () => {};
  return (
    <View style={styles.wrapper}>
      {doctors.length > 0 ? (
        <FlatList
          data={doctors}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <DoctorCard
              name={item.name}
              department={item.department}
              gender={item.gender}
              isStarred={starredDoctors.includes(item.id)}
              onToggleStar={onToggleStar ? () => onToggleStar(item.id) : noop}
              onPress={onDoctorPress ? () => onDoctorPress(item) : noop}
            />
          )}
        />
      ) : (
        <Text style={styles.noResults}>{emptyMessage || 'No doctors found.'}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%' },
  noResults: { color: '#888', fontSize: 15, marginTop: 8, textAlign: 'center' },
}); 