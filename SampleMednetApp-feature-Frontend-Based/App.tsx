import * as React from 'react';
import AppNavigator from './navigation/AppNavigator';
import ProfileManager from './utilities/ProfileManager';

export default function App() {
  const [loading, setLoading] = React.useState(true);
  const [initialRoute, setInitialRoute] = React.useState('Login');

  React.useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing app...');
        // Check if there are any profiles first
        const profiles = await ProfileManager.getProfiles();
        console.log('Profiles:', profiles);
        
        if (profiles.length === 0) {
          // No profiles exist, start with login (sample profiles will be loaded during login)
          setInitialRoute('Login');
          console.log('No profiles found, setting initialRoute to Login');
        } else {
          // Check if there's a current profile set
          const currentProfile = await ProfileManager.getCurrentProfile();
          console.log('Current profile:', currentProfile);
          
          if (currentProfile) {
            // User has profiles and one is selected, go to home
            setInitialRoute('Home');
            console.log('Current profile exists, setting initialRoute to Home');
          } else {
            // User has profiles but none selected, go to profile selection
            setInitialRoute('ProfileSelection');
            console.log('Profiles exist but none selected, setting initialRoute to ProfileSelection');
          }
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        // Default to login on error
        setInitialRoute('Login');
      } finally {
        setLoading(false);
        console.log('Finished initializing app, loading set to false');
      }
    };

    initializeApp();
  }, []);

  return <AppNavigator loading={loading} initialRoute={initialRoute} />;
}
