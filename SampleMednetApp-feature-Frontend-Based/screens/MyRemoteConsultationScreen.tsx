import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import TopBar from '../utilities/TopBar';

interface MyRemoteConsultationScreenProps {
  navigation: {
    goBack: () => void;
    navigate: (screen: string, params?: any) => void;
  };
}

export default function MyRemoteConsultationScreen({ navigation }: MyRemoteConsultationScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        title="My Remote Consultation"
        showMenu={false}
        showBack={true}
        onBack={() => navigation.goBack()}
        onMenuPress={() => {}}
        currentProfile={undefined}
        subtitle={undefined}
        onLogout={() => {}}
        style={undefined}
        titleStyle={undefined}
        subtitleStyle={undefined}
      />
      <View style={styles.content}>
        <Text style={styles.noAppointments}>No appointments</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noAppointments: {
    fontSize: 20,
    color: '#888',
    fontWeight: 'bold',
  },
}); 