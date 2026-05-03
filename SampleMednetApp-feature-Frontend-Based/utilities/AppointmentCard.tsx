import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppointmentService from './AppointmentService';

interface AppointmentCardProps {
  appointment: any;
  onRefresh?: () => void;
}

export default function AppointmentCard({ appointment, onRefresh }: AppointmentCardProps) {
  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED':
        return '#4CAF50';
      case 'PENDING':
        return '#FF9800';
      case 'CANCELLED':
        return '#F44336';
      case 'NO SHOW':
        return '#9C27B0';
      case 'COMPLETED':
        return '#2196F3';
      default:
        return '#666';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED':
        return 'check-circle';
      case 'PENDING':
        return 'schedule';
      case 'CANCELLED':
        return 'cancel';
      case 'NO SHOW':
        return 'person-off';
      case 'COMPLETED':
        return 'done-all';
      default:
        return 'info';
    }
  };

  const handleCancelAppointment = () => {
    Alert.prompt(
      'Cancel Appointment',
      'Please provide a reason for cancellation:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async (cancellationNote?: string) => {
            try {
              await AppointmentService.cancelAppointment(
                appointment.appointmentID,
                cancellationNote || 'Cancelled by user',
                appointment.facilityGUID
              );
              Alert.alert('Success', 'Appointment cancelled successfully');
              if (onRefresh) onRefresh();
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel appointment');
            }
          }
        }
      ],
      'plain-text'
    );
  };

  const canCancel = appointment.appointmentStatus?.toUpperCase() === 'CONFIRMED' || 
                   appointment.appointmentStatus?.toUpperCase() === 'PENDING';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.doctorInfo}>
          <Text style={styles.doctorName}>{appointment.doctorName}</Text>
          <Text style={styles.qualification}>{appointment.qualification}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.appointmentStatus) }]}>
          <MaterialIcons 
            name={getStatusIcon(appointment.appointmentStatus)} 
            size={16} 
            color="#fff" 
          />
          <Text style={styles.statusText}>{appointment.appointmentStatus}</Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <MaterialIcons name="event" size={16} color="#666" />
          <Text style={styles.detailText}>
            {appointment.appointmentDate} at {appointment.appointmentTime}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="business" size={16} color="#666" />
          <Text style={styles.detailText}>{appointment.facilityName}</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="location-on" size={16} color="#666" />
          <Text style={styles.detailText}>{appointment.facilityAddress}</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="person" size={16} color="#666" />
          <Text style={styles.detailText}>{appointment.patientName}</Text>
        </View>

        {appointment.patientMRN && (
          <View style={styles.detailRow}>
            <MaterialIcons name="badge" size={16} color="#666" />
            <Text style={styles.detailText}>MRN: {appointment.patientMRN}</Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <MaterialIcons name="phone" size={16} color="#666" />
          <Text style={styles.detailText}>{appointment.patientContactNumber}</Text>
        </View>

        <View style={styles.detailRow}>
          <MaterialIcons name="category" size={16} color="#666" />
          <Text style={styles.detailText}>{appointment.appointmentType}</Text>
        </View>

        {appointment.appointmentReason && (
          <View style={styles.detailRow}>
            <MaterialIcons name="description" size={16} color="#666" />
            <Text style={styles.detailText}>Reason: {appointment.appointmentReason}</Text>
          </View>
        )}

        {appointment.delayDuration && (
          <View style={styles.detailRow}>
            <MaterialIcons name="schedule" size={16} color="#666" />
            <Text style={styles.detailText}>Delay: {appointment.delayDuration} minutes</Text>
          </View>
        )}

        {appointment.delayedReason && (
          <View style={styles.detailRow}>
            <MaterialIcons name="info" size={16} color="#666" />
            <Text style={styles.detailText}>Delay Reason: {appointment.delayedReason}</Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <MaterialIcons name="payment" size={16} color="#666" />
          <Text style={styles.detailText}>Payment: {appointment.paymentStatus}</Text>
        </View>

        {appointment.amountCharged && (
          <View style={styles.detailRow}>
            <MaterialIcons name="attach-money" size={16} color="#666" />
            <Text style={styles.detailText}>
              Amount: ₹{appointment.amountCharged} 
              {appointment.amountPaid && ` (Paid: ₹${appointment.amountPaid})`}
            </Text>
          </View>
        )}
      </View>

      {canCancel && (
        <TouchableOpacity 
          style={styles.cancelButton} 
          onPress={handleCancelAppointment}
        >
          <MaterialIcons name="cancel" size={16} color="#fff" />
          <Text style={styles.cancelButtonText}>Cancel Appointment</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  qualification: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F44336',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
}); 