# SampleMednetApp - Healthcare Management Mobile Application

## Overview

SampleMednetApp is a comprehensive React Native mobile application designed for healthcare management and patient profile management. The app provides a complete solution for managing patient profiles, appointments, consultations, medical reports, and healthcare-related services.

## Features

### 🔐 Authentication & User Management
- **User Registration & Login**: Secure authentication system with phone number and password
- **Multi-Profile Support**: Users can create and manage multiple patient profiles
- **Profile Switching**: Easy switching between different patient profiles
- **Profile Management**: Add, edit, delete, and set default profiles

### 👤 Patient Profile Management
- **Comprehensive Profile Data**: 
  - Basic Information (Name, Email, Phone, Date of Birth, Gender)
  - Medical Information (Blood Group, Emergency Contact, Address)
  - **Advanced Medical Data**:
    - Allergies (list-based with add/remove functionality)
    - Comorbidities with onset age tracking
    - Active medications and dosages
    - Vaccination status and history
- **Calendar-based Date Selection**: Modern date picker for birth date
- **Data Validation**: Email format, 10-digit phone numbers, required fields
- **Profile Deletion**: Confirmation alerts before profile deletion

### 🏥 Healthcare Services
- **Appointment Booking**: Book appointments with doctors
- **Remote Consultations**: Schedule and manage remote consultations
- **Doctor Search**: Find doctors by location, department, and specialization
- **Appointment Management**: View and manage existing appointments
- **Consultation History**: Track past consultations and appointments

### 📊 Medical Reports & Records
- **Lab Reports**: View investigation and lab test results
- **Prescriptions**: Access prescription history and current medications
- **Discharge Cards**: View hospital discharge summaries
- **Report Categories**: Organized by Investigation, Prescription, and Discharge Card

### 📱 User Interface Features
- **Modern UI/UX**: Clean, intuitive interface with consistent design
- **Responsive Design**: Optimized for different screen sizes
- **Navigation**: Smooth navigation between screens
- **Loading States**: Proper loading indicators and error handling
- **Offline Support**: Local data storage with AsyncStorage

### 🔧 Technical Features
- **TypeScript**: Full TypeScript support for type safety
- **State Management**: Efficient state management with React hooks
- **Data Persistence**: Local storage for profiles and user data
- **API Integration**: Ready for backend integration
- **Calendar Integration**: React Native Calendars for date selection

## Architecture

### Project Structure
```
SampleMednetApp/
├── screens/                 # Main application screens
│   ├── LoginScreen.tsx     # User authentication
│   ├── RegisterScreen.tsx  # User registration
│   ├── ProfileScreen.tsx   # Profile management
│   ├── HomeScreen.tsx      # Main dashboard
│   ├── BookAppointmentScreen.tsx
│   ├── DoctorDetailScreen.tsx
│   ├── MyAppointmentScreen.tsx
│   ├── MyConsultationsScreen.tsx
│   ├── ReportsScreen.tsx
│   └── ...
├── utilities/              # Reusable components and services
│   ├── TopBar.tsx         # Navigation header
│   ├── ProfileManager.tsx # Profile data management
│   ├── AppointmentService.tsx
│   ├── theme.ts           # Design system
│   └── ...
├── navigation/            # Navigation configuration
├── types/                # TypeScript type definitions
└── assets/               # Images and static resources
```

### Key Components

#### Profile Management System
- **ProfileManager**: Handles CRUD operations for patient profiles
- **Multi-profile Support**: Users can manage multiple patient profiles
- **Data Validation**: Comprehensive validation for all profile fields
- **Medical Data Structure**: Organized storage of allergies, comorbidities, medications

#### Healthcare Services
- **AppointmentService**: Manages appointment booking and retrieval
- **Doctor Management**: Doctor search and detail viewing
- **Consultation Tracking**: Remote and in-person consultation management

#### UI Components
- **TopBar**: Consistent navigation header across screens
- **CustomButton**: Reusable button component with variants
- **FormField**: Standardized form input components
- **LoadingScreen**: Loading states and error handling

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SampleMednetApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install additional packages**
   ```bash
   npm install react-native-calendars
   ```

4. **iOS Setup (macOS only)**
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

5. **Start Metro bundler**
   ```bash
   npm start
   ```

6. **Run the application**
   ```bash
   # For Android
   npm run android
   
   # For iOS
   npm run ios
   ```

## Usage Guide

### Getting Started
1. **Register/Login**: Create an account or login with existing credentials
2. **Create Profile**: Add your first patient profile with complete medical information
3. **Explore Features**: Navigate through the app to access healthcare services

### Profile Management
1. **Add Profile**: Fill in all required fields and optional medical information
2. **Edit Profile**: Modify existing profile information
3. **Switch Profiles**: Use the profile selector to switch between different patients
4. **Delete Profile**: Remove profiles with confirmation

### Healthcare Services
1. **Book Appointment**: Search for doctors and book appointments
2. **View Reports**: Access medical reports and prescriptions
3. **Manage Consultations**: Track appointment and consultation history

## Data Structure

### Profile Data Model
```typescript
interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  emergencyContact: string;
  address: string;
  allergies: string; // JSON string of allergy array
  comorbidities: string; // JSON string of comorbidity objects
  activeMedications: string; // JSON string of medication array
  vaccinationStatus: string; // JSON string of vaccination array
  isCurrent?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
```

### Medical Data Structure
- **Allergies**: Array of strings
- **Comorbidities**: Array of objects with `{condition: string, onsetAge: string}`
- **Medications**: Array of strings (medication + dosage)
- **Vaccinations**: Array of strings (vaccination + date)

## API Integration

The app is designed to integrate with healthcare backend services:

### Endpoints (Ready for Implementation)
- **Authentication**: `/api/auth/login`, `/api/auth/register`
- **Profiles**: `/api/profiles`, `/api/profiles/merge`
- **Appointments**: `/api/appointments`, `/api/doctors`
- **Reports**: `/api/reports/lab`, `/api/reports/prescription`

### Data Flow
1. **Local Storage**: Data is stored locally using AsyncStorage
2. **Backend Sync**: Ready for backend synchronization
3. **Offline Support**: App works offline with local data
4. **Data Export**: Medical data can be exported to backend systems

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Note**: This is a sample healthcare application demonstrating React Native development best practices. For production use, ensure proper security measures, HIPAA compliance, and backend integration.
