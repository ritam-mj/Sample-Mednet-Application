import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import TopBar from '../utilities/TopBar';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
type Props = NativeStackScreenProps<any>;

export default function ContactScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <TopBar
        title="Contact us"
        showMenu={false}
        showBack={true}
        onBack={() => navigation.goBack()}
        onMenuPress={() => {}}
        currentProfile={undefined}
        subtitle={ undefined}
        showLogout={false}
        onLogout={() => {}}
        style={undefined}
        titleStyle={undefined}
        subtitleStyle={undefined}
      />
      <View style={styles.card}>
        <MaterialIcons name="add-box" size={36} color="#222" style={styles.icon} />
        <Text style={styles.cardText}>
          For <Text style={styles.bold}>MRN</Text> & <Text style={styles.bold}>report</Text> related queries, please contact the <Text style={styles.bold}>hospital</Text>.
        </Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTextCenter}>
          For queries related to the MEDNET application :
        </Text>
        <FontAwesome name="phone" size={32} color="#222" style={styles.icon} />
        <Text style={[styles.bold, styles.contactLabel]}>Contact</Text>
        <Text style={styles.contactNumber}>+91 7276066609</Text>
        <Text style={styles.timing}>Monday   -   Friday   (10:00 AM to 7:30 PM)</Text>
        <Text style={styles.timing}>Saturday   (10:00 AM to 5:00 PM)</Text>
        <View style={styles.divider} />
        <MaterialIcons name="email" size={32} color="#222" style={styles.icon} />
        <Text style={[styles.bold, styles.contactLabel]}>Email</Text>
        <Text style={styles.email}>supportgroup@oaklandsystems.net</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  card: {
    width: '92%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 24,
    marginBottom: 8,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  icon: {
    marginBottom: 12,
  },
  cardText: {
    fontSize: 17,
    color: '#4a5872',
    textAlign: 'center',
    marginBottom: 4,
  },
  cardTextCenter: {
    fontSize: 17,
    color: '#4a5872',
    textAlign: 'center',
    marginBottom: 12,
  },
  bold: {
    fontWeight: 'bold',
    color: '#23509c',
  },
  contactLabel: {
    fontSize: 17,
    marginTop: 8,
    marginBottom: 2,
  },
  contactNumber: {
    fontSize: 17,
    color: '#222',
    marginBottom: 8,
  },
  timing: {
    fontSize: 15,
    color: '#555',
    marginBottom: 2,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 16,
  },
  email: {
    fontSize: 16,
    color: '#222',
    marginTop: 2,
    textAlign: 'center',
  },
}); 