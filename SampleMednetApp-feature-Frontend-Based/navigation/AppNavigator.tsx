import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoadingScreen from '../utilities/LoadingScreen';
import HomeScreen from '../screens/HomeScreen';
import RemoteConsultationScreen from '../screens/RemoteConsultationScreen';
import BookAppointmentScreen from '../screens/BookAppointmentScreen';
import ReportsScreen from '../screens/ReportsScreen';
import MyRemoteConsultationScreen from '../screens/MyRemoteConsultationScreen';
import MyAppointmentScreen from '../screens/MyAppointmentScreen';
import MyConsultationsScreen from '../screens/MyConsultationsScreen';
import ContactScreen from '../screens/ContactScreen';
import DoctorDetailScreen from '../screens/DoctorDetailScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ProfileScreen from '../screens/ProfileScreen';
import UploadDocumentScreen from '../screens/UploadDocumentScreen';

type AppNavigatorProps = {
  loading: boolean;
  initialRoute?: string;
};

const Stack = createNativeStackNavigator<Record<string, object | undefined>>();

export default function AppNavigator({ loading, initialRoute = 'Login' }: AppNavigatorProps) {
  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen 
          name="ProfileSelection" 
          component={ProfileScreen}
          initialParams={{ isInitialRoute: initialRoute === 'ProfileSelection' }}
        />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="RemoteConsultation" component={RemoteConsultationScreen} />
        <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
        <Stack.Screen name="Reports" component={ReportsScreen} />
        <Stack.Screen name="MyRemoteConsultation" component={MyRemoteConsultationScreen} />
        <Stack.Screen name="MyAppointment" component={MyAppointmentScreen} />
        <Stack.Screen name="MyConsultations" component={MyConsultationsScreen} />
        <Stack.Screen name="Contact" component={ContactScreen} />
        <Stack.Screen name="DoctorDetail" component={DoctorDetailScreen as any} options={{ title: 'Doctor Details' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="UploadDocument" component={UploadDocumentScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
} 