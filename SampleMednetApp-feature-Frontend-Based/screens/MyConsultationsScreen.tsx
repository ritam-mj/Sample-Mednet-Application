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
  TouchableOpacity,
  Dimensions
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import TopBar from '../utilities/TopBar';
import AppointmentCard from '../utilities/AppointmentCard';
import AppointmentService from '../utilities/AppointmentService';
import ProfileManager from '../utilities/ProfileManager';
import CONFIG from '../utilities/config';

const { width: screenWidth } = Dimensions.get('window');

// Types
interface Appointment {
  appointmentID: number;
  [key: string]: any;
}

interface Profile {
  phone?: string;
  [key: string]: any;
}

interface Consultation {
  consultationID?: number;
  doctorName?: string;
  specialty?: string;
  status?: string;
  date?: string;
  time?: string;
  type?: string;
  duration?: string;
  appointmentType?: string;
  consultationType?: string;
  [key: string]: any;
}

interface MyConsultationsScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
    goBack: () => void;
  };
}

interface TabButtonProps {
  title: string;
  isActive: boolean;
  onPress: () => void;
  icon: React.ReactNode;
}

export default function MyConsultationsScreen({ navigation }: MyConsultationsScreenProps) {
  const [activeTab, setActiveTab] = useState<'appointments' | 'consultations'>('appointments');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);

  // Default values for API call
  const FACILITY_GUID = CONFIG.API.FACILITY_GUID;
  const MOBILE_NO = CONFIG.API.DEFAULT_MOBILE_NO;

  useEffect(() => {
    loadCurrentProfile();
  }, []);

  useEffect(() => {
    if (currentProfile) {
      loadData();
    }
  }, [currentProfile, activeTab]);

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
      setCurrentProfile({ phone: MOBILE_NO });
    }
  };

  const loadData = async (page = 1, append = false) => {
    if (activeTab === 'appointments') {
      await loadAppointments(page, append);
    } else {
      await loadConsultations(page, append);
    }
  };

  const loadAppointments = async (page = 1, append = false) => {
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
        const appointments = response.data.data || [];
        const pagination = response.data.pagination;

        if (append) {
          setAppointments((prev: Appointment[]) => [...prev, ...appointments]);
        } else {
          setAppointments(appointments);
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

  const loadConsultations = async (page = 1, append = false) => {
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
        const allConsultations: Consultation[] = response.data.data || [];
        const pagination = response.data.pagination;
        
                // Filter for remote/video consultations if needed
        const remoteConsultations = allConsultations.filter(
          c => (c.consultationType && c.consultationType.toLowerCase().includes('remote')) ||
               (c.type && c.type.toLowerCase().includes('video')) ||
               (c.appointmentType && c.appointmentType.toLowerCase().includes('remote')) ||
               (c.appointmentType && c.appointmentType.toLowerCase().includes('video'))
        );

        if (append) {
          setConsultations((prev: Consultation[]) => [...prev, ...remoteConsultations]);
        } else {
          setConsultations(remoteConsultations);
        }

        setCurrentPage(page);
        setHasNextPage(pagination?.has_next_page || false);
      } else {
        throw new Error('Failed to fetch consultations');
      }
    } catch (error) {
      console.error('Error loading consultations:', error);
      Alert.alert('Error', 'Failed to load consultations. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData(1, false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !loadingMore) {
      loadData(currentPage + 1, true);
    }
  };

  const handleAppointmentRefresh = () => {
    loadData(1, false);
  };

  const renderAppointment = ({ item }: { item: Appointment }) => (
    <AppointmentCard 
      appointment={item} 
      onRefresh={handleAppointmentRefresh}
    />
  );

  const renderConsultation = ({ item }: { item: Consultation }) => (
    <View style={styles.consultationCard}>
      <View style={styles.consultationHeader}>
        <View style={styles.doctorInfo}>
          <Text style={styles.doctorName}>{item.doctorName}</Text>
          <Text style={styles.specialty}>{item.specialty}</Text>
        </View>
        <View style={[styles.statusBadge, 
          item.status === 'Completed' ? styles.completedBadge : 
          item.status === 'Scheduled' ? styles.scheduledBadge : 
          styles.cancelledBadge
        ]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <View style={styles.consultationDetails}>
        <View style={styles.detailRow}>
          <MaterialIcons name="event" size={16} color="#666" />
          <Text style={styles.detailText}>{item.date} at {item.time}</Text>
        </View>
        <View style={styles.detailRow}>
          <FontAwesome5 name="video" size={16} color="#666" />
          <Text style={styles.detailText}>{item.type} • {item.duration}</Text>
        </View>
      </View>
    </View>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#23509c" />
        <Text style={styles.loadingText}>Loading more...</Text>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (loading) return null;
    
    const isAppointments = activeTab === 'appointments';
    const icon = isAppointments ? 'event-busy' : 'video-call';
    const title = isAppointments ? 'No appointments found' : 'No consultations found';
    const subtitle = isAppointments 
      ? 'You don\'t have any appointments yet. Book your first appointment to get started.'
      : 'You don\'t have any remote consultations yet. Schedule your first consultation to get started.';
    const buttonText = isAppointments ? 'Book Appointment' : 'Schedule Consultation';
    const buttonAction = isAppointments ? 'BookAppointment' : 'RemoteConsultation';
    
    return (
      <View style={styles.emptyState}>
        <MaterialIcons name={icon} size={64} color="#ccc" />
        <Text style={styles.emptyText}>{title}</Text>
        <Text style={styles.emptySubtext}>{subtitle}</Text>
        <TouchableOpacity 
          style={styles.bookButton}
          onPress={() => navigation.navigate(buttonAction)}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.bookButtonText}>{buttonText}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const TabButton = ({ title, isActive, onPress, icon }: TabButtonProps) => (
    <TouchableOpacity 
      style={[styles.tabButton, isActive && styles.activeTabButton]} 
      onPress={onPress}
    >
      {icon}
      <Text style={[styles.tabText, isActive && styles.activeTabText]} numberOfLines={2}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <TopBar 
        title="My Consultations" 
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
      
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TabButton
          title="Appointments"
          isActive={activeTab === 'appointments'}
          onPress={() => setActiveTab('appointments')}
          icon={<FontAwesome5 name="calendar-check" size={18} color={activeTab === 'appointments' ? '#23509c' : '#666'} />}
        />
        <TabButton
          title="Remote Consultations"
          isActive={activeTab === 'consultations'}
          onPress={() => setActiveTab('consultations')}
          icon={<FontAwesome5 name="video" size={18} color={activeTab === 'consultations' ? '#23509c' : '#666'} />}
        />
      </View>
      {activeTab === 'appointments' ? (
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
      ) : (
        <FlatList
          data={consultations}
          renderItem={renderConsultation}
          keyExtractor={(item: Consultation) =>
            item.consultationID ? item.consultationID.toString() : Math.random().toString()
          }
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
      )}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#23509c" />
          <Text style={styles.loadingText}>Loading...</Text>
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginHorizontal: 4,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    minHeight: 70,
  },
  activeTabButton: {
    backgroundColor: '#e3f2fd',
    borderWidth: 1,
    borderColor: '#23509c',
  },
  tabText: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    flexShrink: 1,
    lineHeight: 13,
  },
  activeTabText: {
    color: '#23509c',
  },

  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  consultationCard: {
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
  consultationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scheduledBadge: {
    backgroundColor: '#fff3cd',
  },
  completedBadge: {
    backgroundColor: '#d4edda',
  },
  cancelledBadge: {
    backgroundColor: '#f8d7da',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  consultationDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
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