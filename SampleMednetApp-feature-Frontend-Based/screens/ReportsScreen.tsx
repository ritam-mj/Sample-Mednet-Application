import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, ScrollView, TouchableOpacity, Linking, Dimensions, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import TopBar from '../utilities/TopBar';
import TabBar from '../utilities/TabBar';
import AppointmentService from '../utilities/AppointmentService';
import CONFIG from '../utilities/config';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ProfileManager from '../utilities/ProfileManager';

const { width: screenWidth } = Dimensions.get('window');

const TABS = [
  'Investigation',
  'Prescription',
  'Discharge Card',
];

interface ReportsScreenRoute {
  params?: {
    selectedTab?: string;
  };
}

type ReportsScreenProps = {
  navigation: {
    replace: (screen: string, params?: any) => void;
    goBack: () => void;
    navigate: (screen: string, params?: any) => void;
  };
  route: ReportsScreenRoute;
};

export default function ReportsScreen({ navigation, route }: ReportsScreenProps) {
  const initialTab = route?.params?.selectedTab || TABS[0];
  const [selectedTab, setSelectedTab] = useState<string>(initialTab);
  const [dischargeData, setDischargeData] = useState<any[]>([]);
  const [labReports, setLabReports] = useState<any[]>([]);
  const [prescriptionData, setPrescriptionData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [profile, setProfile] = useState<any>(null);

  // Use facility GUIDs from config for different APIs
  const facilityGUID = CONFIG.API.FACILITY_GUID;
  const dischargeFacilityGUID = CONFIG.API.DISCHARGE_FACILITY_GUID;
  const prescriptionFacilityGUID = CONFIG.API.PRESCRIPTION_FACILITY_GUID;
  const labFacilityGUID = CONFIG.API.LAB_FACILITY_GUID;

  useEffect(() => {
    const fetchProfile = async () => {
      const userProfile = await ProfileManager.getCurrentProfile();
      if (userProfile) {
        // Create a profile object with the name field for TopBar compatibility
        const profileWithName = {
          ...userProfile,
          name: `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim()
        };
        setProfile(profileWithName);
      } else {
        setProfile(userProfile);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (route?.params?.selectedTab && route.params.selectedTab !== selectedTab) {
      setSelectedTab(route.params.selectedTab);
    }
  }, [route?.params?.selectedTab]);

  useEffect(() => {
    if (selectedTab === 'Discharge Card') {
      loadDischargeData();
    } else if (selectedTab === 'Investigation') {
      loadLabReports();
    } else if (selectedTab === 'Prescription') {
      loadPrescriptionData();
    }
  }, [selectedTab]);

  const loadDischargeData = async (refresh: boolean = false) => {
    try {
      setLoading(true);
      if (!profile?.mrn) {
        setDischargeData([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      
      // Call the discharge summary API with proper parameters (only MRN)
      const response = await AppointmentService.getDischargeSummaryList(profile.mrn);

      console.log('Discharge API Response:', response); // Debug log

      // Handle different possible response structures
      let data = [];
      if (response) {
        if (Array.isArray(response)) {
          data = response;
        } else if (response.data && Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          data = response.data.data;
        } else if (response.data && response.data.list && Array.isArray(response.data.list)) {
          data = response.data.list;
        } else if (response.list && Array.isArray(response.list)) {
          data = response.list;
        } else if (response.dischargeSummaries && Array.isArray(response.dischargeSummaries)) {
          data = response.dischargeSummaries;
        } else if (response.dischargeList && Array.isArray(response.dischargeList)) {
          data = response.dischargeList;
        } else {
          console.log('Unexpected API response structure:', response);
          // If no data structure matches, try to extract from response
          if (response && typeof response === 'object') {
            // Try to find any array in the response
            const keys = Object.keys(response);
            for (const key of keys) {
              if (Array.isArray(response[key])) {
                data = response[key];
                break;
              }
            }
          }
          if (data.length === 0) {
            data = [];
          }
        }
      }

      console.log('Processed discharge data:', data); // Debug log
      setDischargeData(data);
    } catch (error) {
      console.error('Error loading discharge data:', error);
      Alert.alert('Error', 'Failed to load discharge data. Please try again.');
      setDischargeData([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadLabReports = async (pageNumber: number = 1, refresh: boolean = false) => {
    try {
      setLoading(true);
      if (!profile?.mrn) {
        setLabReports([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      console.log('Calling lab reports API with:', { mrn: profile.mrn, pageNumber });
      
      const response = await AppointmentService.getMyLabReports(
        profile.mrn,
        CONFIG.API.LAB_FACILITY_GUID, // Use lab facility GUID from config
        pageNumber,
        10
      );

      console.log('Lab Reports API Response:', response); // Debug log

      // Handle different possible response structures
      let data = [];
      if (response) {
        if (Array.isArray(response)) {
          data = response;
        } else if (response.data && Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          data = response.data.data;
        } else if (response.data && response.data.list && Array.isArray(response.data.list)) {
          data = response.data.list;
        } else {
          console.log('Unexpected API response structure:', response);
          data = [];
        }
      }

      if (refresh || pageNumber === 1) {
        setLabReports(data);
      } else {
        setLabReports(prev => [...prev, ...data]);
      }
      
      setHasMore(data.length === 10);
      setPage(pageNumber);
    } catch (error) {
      console.error('Error loading lab reports:', error);
      Alert.alert('Error', 'Failed to load lab reports. Please try again.');
      if (refresh || pageNumber === 1) {
        setLabReports([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadPrescriptionData = async (pageNumber: number = 1, refresh: boolean = false) => {
    try {
      setLoading(true);
      if (!profile?.mrn) {
        setPrescriptionData([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      const response = await AppointmentService.getMyPrescription(
        profile.mrn,
        CONFIG.API.PRESCRIPTION_FACILITY_GUID, // Use prescription facility GUID from config
        pageNumber,
        10
      );

      console.log('Prescription API Response:', response); // Debug log

      // Handle different possible response structures
      let data = [];
      if (response) {
        if (Array.isArray(response)) {
          data = response;
        } else if (response.data && Array.isArray(response.data)) {
          data = response.data;
        } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
          data = response.data.data;
        } else if (response.data && response.data.list && Array.isArray(response.data.list)) {
          data = response.data.list;
        } else if (response.prescriptions && Array.isArray(response.prescriptions)) {
          data = response.prescriptions;
        } else {
          console.log('Unexpected prescription API response structure:', response);
          data = [];
        }
      }

      console.log('Processed prescription data:', data); // Debug log
      setPrescriptionData(data);
    } catch (error) {
      console.error('Error loading prescription data:', error);
      Alert.alert('Error', 'Failed to load prescription data. Please try again.');
      setPrescriptionData([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (selectedTab === 'Discharge Card') {
      loadDischargeData(true);
    } else if (selectedTab === 'Investigation') {
      loadLabReports(1, true);
    } else if (selectedTab === 'Prescription') {
      loadPrescriptionData(1, true);
    }
  };

  const loadMore = () => {
    if (hasMore && !loading && selectedTab === 'Investigation') {
      loadLabReports(page + 1);
    }
  };

  const handleRetry = () => {
    navigation.replace('Reports', { selectedTab });
  };

  const handleTabPress = (tab: string) => {
    setSelectedTab(tab);
  };

  const viewDischargeDocument = async (recordID: string, pdfUrl: string) => {
    try {
      if (pdfUrl) {
        // If we have a direct PDF URL, open it in browser
        const supported = await Linking.canOpenURL(pdfUrl);
        if (supported) {
          await Linking.openURL(pdfUrl);
        } else {
          Alert.alert('Error', 'Cannot open PDF URL. Please try again.');
        }
      } else {
        // Fallback to API call
        const response = await AppointmentService.getDischargeSummaryView(recordID);
        if (response && response.url) {
          const supported = await Linking.canOpenURL(response.url);
          if (supported) {
            await Linking.openURL(response.url);
          } else {
            Alert.alert('Error', 'Cannot open document URL. Please try again.');
          }
        } else {
          Alert.alert('Discharge Document', 'Document view not available');
        }
      }
    } catch (error) {
      console.error('Error viewing discharge document:', error);
      Alert.alert('Error', 'Failed to load discharge document. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const renderDischargeCard = (item: any, index: number) => {
    // Extract only the required data
    const hospitalName = item.hospitalName || item.facilityName || item.hospital || item.facility;
    const department = item.department || item.dept || item.ward;
    const patientName = item.patientName;
    const recordID = item.recordID || item.id || item.dischargeID;
    const dischargeDate = item.dischargeDate || item.dischargeDateTime || item.dischargeTime || item.date || item.formattedDischargeDate || item.formattedTxnDate;

    return (
      <View key={index} style={styles.dischargeCard}>
        <View style={styles.dischargeHeader}>
          <Text style={styles.dischargeTitle}>
            Discharge Summary
          </Text>
        </View>
        
        <View style={styles.dischargeDetails}>
          {patientName && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Patient: </Text>
              {patientName}
            </Text>
          )}

          <Text style={styles.dischargeInfo}>
            <Text style={styles.label}>Hospital: </Text>
            {hospitalName || 'N/A'}
          </Text>

          {department && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Department: </Text>
              {department}
            </Text>
          )}

          {dischargeDate && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Date: </Text>
              {dischargeDate}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => viewDischargeDocument(recordID, item.pdfFilePath)}
        >
          <Text style={styles.viewButtonText}>View Document</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderLabReport = (report: any, index: number) => {
    // Extract data from various possible field names
    const testName = report.testName || report.reportName || report.labTestName || 'Lab Report';
    const reportDate = report.reportDate || report.createdDate || report.formattedTxnDate || report.date;
    const labName = report.labName || report.facilityName || report.hospitalName || 'N/A';
    const status = report.status || report.reportStatus || 'PENDING';
    const doctorName = report.doctorName || report.primaryDoctorName || report.attendingDoctor;
    const department = report.department || report.dept || report.ward;
    const patientName = report.patientName;
    const pdfUrl = report.pdfFilePath || report.documentUrl || report.url;
    const recordID = report.recordID || report.id || report.reportID;

    return (
      <View key={index} style={styles.dischargeCard}>
        <View style={styles.dischargeHeader}>
          <Text style={styles.dischargeTitle}>
            {testName}
          </Text>
        </View>
        
        <View style={styles.dischargeDetails}>
          {patientName && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Patient: </Text>
              {patientName}
            </Text>
          )}

          <Text style={styles.dischargeInfo}>
            <Text style={styles.label}>Lab: </Text>
            {labName}
          </Text>

          {department && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Department: </Text>
              {department}
            </Text>
          )}

          {doctorName && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Doctor: </Text>
              {doctorName}
            </Text>
          )}

          {reportDate && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Date: </Text>
              {reportDate}
            </Text>
          )}

          <Text style={styles.dischargeInfo}>
            <Text style={styles.label}>Status: </Text>
            <Text style={[
              styles.status,
              { color: status === 'COMPLETED' || status === 'READY' ? '#4CAF50' : '#FF9800' }
            ]}>
              {status}
            </Text>
          </Text>
        </View>

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => {
            if (pdfUrl) {
              Linking.openURL(pdfUrl);
            } else {
              Alert.alert('Lab Report', 'Report document not available');
            }
          }}
        >
          <Text style={styles.viewButtonText}>View Report</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderPrescriptionCard = (item: any, index: number) => {
    // Extract data from various possible field names
    const doctorName = item.primaryDoctorName || item.doctorName || item.attendingDoctor || item.doctor || item.physician;
    const department = item.department || item.dept || item.ward;
    const patientName = item.patientName;
    const prescriptionDate = item.formattedTxnDate || item.prescriptionDate || item.date || item.createdDate;
    const pdfUrl = item.pdfFilePath || item.documentUrl || item.url;
    const recordID = item.recordID || item.id || item.prescriptionID;

  return (
      <View key={index} style={styles.dischargeCard}>
        <View style={styles.dischargeHeader}>
          <Text style={styles.dischargeTitle}>
            Prescription
          </Text>
        </View>
        
        <View style={styles.dischargeDetails}>
          {patientName && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Patient: </Text>
              {patientName}
            </Text>
          )}

          {doctorName && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Doctor: </Text>
              {doctorName}
            </Text>
          )}

          {department && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Department: </Text>
              {department}
            </Text>
          )}

          {prescriptionDate && (
            <Text style={styles.dischargeInfo}>
              <Text style={styles.label}>Date: </Text>
              {prescriptionDate}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => {
            if (pdfUrl) {
              Linking.openURL(pdfUrl);
            } else {
              Alert.alert('Prescription Document', 'PDF not available for this prescription');
            }
          }}
        >
          <Text style={styles.viewButtonText}>View Document</Text>
                    </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'Prescription':
        if (loading && prescriptionData.length === 0) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#23509c" />
              <Text style={styles.loadingText}>Loading prescriptions...</Text>
            </View>
          );
        }

        return (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.scrollContent}
          >
            {!prescriptionData || prescriptionData.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.noRecordsTitle}>No prescriptions available</Text>
                <Text style={styles.noRecordsText}>
                  To get the prescriptions on app, please make sure the following steps are fulfilled:
                </Text>
                <Text style={styles.noRecordsText}>
                  {`
1. The mobile number entered in 'My Profile' in app is the mobile number registered with the hospital for the respective patient.

2. You have linked the correct hospital MRN (unique patient id).

3. If the above 2 steps are complete and you are still unable to get the prescriptions, then please contact the hospital to confirm that your prescriptions are ready to be shared on the app.

4. For any further assistance, please feel free to contact us on our helpline number mentioned in our 'Contact us' page.`}
                </Text>
                <View style={styles.retryWrapper}>
                  <Button title="Retry" onPress={handleRetry} color="#23509c" />
                </View>
              </View>
            ) : (
              prescriptionData.map((item, index) => renderPrescriptionCard(item, index))
            )}
          </ScrollView>
        );
      
      case 'Investigation':
        if (loading && labReports.length === 0) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#23509c" />
              <Text style={styles.loadingText}>Loading investigation reports...</Text>
            </View>
          );
        }

        return (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            onScroll={({ nativeEvent }) => {
              const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
              const paddingToBottom = 20;
              if (layoutMeasurement.height + contentOffset.y >= 
                  contentSize.height - paddingToBottom) {
                loadMore();
              }
            }}
            scrollEventThrottle={400}
            contentContainerStyle={styles.scrollContent}
          >
            {!labReports || labReports.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.noRecordsTitle}>No investigation reports available</Text>
                <Text style={styles.noRecordsText}>
                  To get the investigation reports on app, please make sure the following steps are fulfilled:
                </Text>
                <Text style={styles.noRecordsText}>
                  {`
1. The mobile number entered in 'My Profile' in app is the mobile number registered with the hospital for the respective patient.

2. You have linked the correct hospital MRN (unique patient id).

3. If the above 2 steps are complete and you are still unable to get the reports, then please contact the hospital to confirm that your investigation reports are ready to be shared on the app.

4. For any further assistance, please feel free to contact us on our helpline number mentioned in our 'Contact us' page.`}
                </Text>
                <View style={styles.retryWrapper}>
                  <Button title="Retry" onPress={handleRetry} color="#23509c" />
                </View>
              </View>
            ) : (
              <>
                {labReports.map((report, index) => renderLabReport(report, index))}
                
                {loading && labReports.length > 0 && (
                  <View style={styles.loadingMore}>
                    <ActivityIndicator size="small" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading more...</Text>
                  </View>
                )}
              </>
            )}
          </ScrollView>
        );
      
      case 'Discharge Card':
        if (loading && dischargeData.length === 0) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#23509c" />
              <Text style={styles.loadingText}>Loading discharge documents...</Text>
            </View>
          );
        }

        return (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.scrollContent}
          >
            {!dischargeData || dischargeData.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.noRecordsTitle}>No discharge documents available</Text>
                <Text style={styles.noRecordsText}>
                  To get the discharge documents on app, please make sure the following steps are fulfilled:
                </Text>
                <Text style={styles.noRecordsText}>
                  {`
1. The mobile number entered in 'My Profile' in app is the mobile number registered with the hospital for the respective patient.

2. You have linked the correct hospital MRN (unique patient id).

3. If the above 2 steps are complete and you are still unable to get the documents, then please contact the hospital to confirm that your discharge documents are ready to be shared on the app.

4. For any further assistance, please feel free to contact us on our helpline number mentioned in our 'Contact us' page.`}
                </Text>
                <View style={styles.retryWrapper}>
                  <Button title="Retry" onPress={handleRetry} color="#23509c" />
                </View>
              </View>
            ) : (
              dischargeData.map((item, index) => renderDischargeCard(item, index))
            )}
          </ScrollView>
        );
      
      default:
        return (
          <>
            <Text style={styles.noRecordsTitle}>No records available</Text>
            <Text style={styles.noRecordsText}>
              To get the reports on app, please make sure the following steps are fulfilled:
            </Text>
            <Text style={styles.noRecordsText}>
              {`
1. The mobile number entered in 'My Profile' in app is the mobile number registered with the hospital for the respective patient.

2. You have linked the correct hospital MRN (unique patient id).

3. If the above 2 steps are complete and you are still unable to give the reports, then please contact the hospital to confirm that your reports are ready to be shared on the app.

4. For any further assistance, please feel free to contact us on our helpline number mentioned in our 'Contact us' page.`}
            </Text>
            <View style={styles.retryWrapper}>
              <Button title="Retry" onPress={handleRetry} color="#23509c" />
            </View>
          </>
        );
    }
  };

  return (
    <View style={styles.container}>
      <TopBar 
        title="Clinical Data" 
        showMenu={false} 
        showBack={true} 
        onBack={() => navigation.goBack()} 
        onMenuPress={() => {}} 
        currentProfile={profile ?? undefined}
        subtitle={undefined}
        onLogout={() => {}} 
        style={undefined} 
        titleStyle={undefined} 
        subtitleStyle={undefined}
      />
      <TabBar tabs={TABS} selectedTab={selectedTab} onTabPress={handleTabPress}>
        {renderContent()}
      </TabBar>
    </View>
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
    marginTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 24,
  },
  retryWrapper: {
    marginTop: 16,
    width: 120,
  },
  noRecordsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 24,
  },
  noRecordsText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
  },
  prescriptionCard: {
    backgroundColor: '#f5f8fd',
    width: screenWidth,
    minHeight: 32,
    marginBottom: 2,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#23509c',
    marginBottom: 4,
  },
  department: {
    fontSize: 16,
    color: '#555',
    marginBottom: 2,
  },
  date: {
    fontSize: 15,
    color: '#888',
    marginBottom: 2,
  },
  patientName: {
    fontSize: 15,
    color: '#222',
    marginBottom: 6,
  },
  link: {
    color: '#1976d2',
    fontWeight: 'bold',
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  scrollContent: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dischargeCard: {
    backgroundColor: '#f5f8fd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dischargeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dischargeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  dischargeDate: {
    fontSize: 12,
    color: '#666',
  },
  dischargeDetails: {
    marginBottom: 12,
  },
  dischargeInfo: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  label: {
    fontWeight: '500',
  },
  viewButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  viewButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  labReportCard: {
    backgroundColor: '#f5f8fd',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  reportDate: {
    fontSize: 12,
    color: '#666',
  },
  reportDetails: {
    marginBottom: 12,
  },
  reportInfo: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  status: {
    fontWeight: '600',
  },
  loadingMore: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
}); 