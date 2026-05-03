import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  FlatList, 
  RefreshControl, 
  ActivityIndicator,
  Alert,
  TouchableOpacity
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import TopBar from '../utilities/TopBar';
import AppointmentCard from '../utilities/AppointmentCard';
import AppointmentService from '../utilities/AppointmentService';
import ProfileManager from '../utilities/ProfileManager';
import CONFIG from '../utilities/config';

// Types
interface Appointment {
  appointmentID: number;
  [key: string]: any; // fallback for extra fields
}

interface Profile {
  phone?: string;
  [key: string]: any;
}

interface MyAppointmentScreenProps {
  navigation: {
    navigate: (screen: string) => void;
    goBack: () => void;
  };
}

export default function MyAppointmentScreen({ navigation }: MyAppointmentScreenProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);

  // Default values for API call
  const FACILITY_GUID = CONFIG.API.FACILITY_GUID;
  const MOBILE_NO = CONFIG.API.DEFAULT_MOBILE_NO; // This should come from user profile

  useEffect(() => {
    loadCurrentProfile();
  }, []);

  useEffect(() => {
    if (currentProfile) {
      loadAppointments();
    }
  }, [currentProfile]);

  const loadCurrentProfile = async () => {
    try {
      const profile = await ProfileManager.getCurrentProfile();
      if (profile) {
        // Create a profile object with the name field for TopBar compatibility
        const profileWithName = {
          ...profile,
          name: `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
        };
        setCurrentProfile(profileWithName);
      } else {
        setCurrentProfile({ phone: MOBILE_NO });
      }
    } catch (error) {
      console.error('Error loading current profile:', error);
      // Use default mobile number if profile loading fails
      setCurrentProfile({ phone: MOBILE_NO });
    }
  };

  const loadAppointments = async (page: number = 1, append: boolean = false) => {
    try {
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const mobileNo = currentProfile?.phone || MOBILE_NO;
      const response = await AppointmentService.getMyBookings(
        mobileNo, 
        FACILITY_GUID, 
        page, 
        10
      );

      if (response.success && response.data?.success) {
        const newAppointments: Appointment[] = response.data.data || [];
        const pagination = response.data.pagination;

        if (append) {
          setAppointments((prev: Appointment[]) => [...prev, ...newAppointments]);
        } else {
          setAppointments(newAppointments);
        }

        setCurrentPage(page);
        setHasNextPage(pagination?.has_next_page || false);
      } else {
        throw new Error('Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      Alert.alert('Error', 'Failed to load appointments. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadAppointments(1, false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !loadingMore) {
      loadAppointments(currentPage + 1, true);
    }
  };

  const handleAppointmentRefresh = () => {
    loadAppointments(1, false);
  };

  const renderAppointment = ({ item }: { item: Appointment }) => (
    <AppointmentCard 
      appointment={item} 
      onRefresh={handleAppointmentRefresh}
    />
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#23509c" />
        <Text style={styles.loadingText}>Loading more appointments...</Text>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (loading) return null;
    
    return (
      <View style={styles.emptyState}>
        <MaterialIcons name="event-busy" size={64} color="#ccc" />
        <Text style={styles.emptyText}>No appointments found</Text>
        <Text style={styles.emptySubtext}>
          You don't have any appointments yet. Book your first appointment to get started.
        </Text>
        <TouchableOpacity 
          style={styles.bookButton}
          onPress={() => navigation.navigate('BookAppointment')}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.bookButtonText}>Book Appointment</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopBar 
        title="My Appointments" 
        showMenu={false} 
        showBack={true} 
        onBack={() => navigation.goBack()} 
        onMenuPress={() => {}} 
        currentProfile={currentProfile} 
        subtitle={undefined} 
        onLogout={() => {}} 
        style={undefined} 
        titleStyle={undefined} 
        subtitleStyle={undefined}
      />
      
      <FlatList
        data={appointments}
        renderItem={renderAppointment}
        keyExtractor={(item: Appointment) => item.appointmentID.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#23509c']}
            tintColor="#23509c"
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#23509c" />
          <Text style={styles.loadingText}>Loading appointments...</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  loadingText: {
    marginLeft: 8,
    color: '#666',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: 'bold',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#23509c',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
}); 