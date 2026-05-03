import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from './APIService';

const PROFILES_KEY = '@mednet_profiles';
const CURRENT_PROFILE_KEY = '@mednet_current_profile';
const USER_PHONE_KEY = '@mednet_user_phone';

export default class ProfileManager {
  
  // Set user phone number
  static async setUserPhone(phoneNumber: string): Promise<void> {
    try {
      await AsyncStorage.setItem(USER_PHONE_KEY, phoneNumber);
    } catch (error) {
      console.error('Error setting user phone:', error);
    }
  }

  // Get user phone number
  static async getUserPhone(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(USER_PHONE_KEY);
    } catch (error) {
      console.error('Error getting user phone:', error);
      return null;
    }
  }

  // Simple function to fetch profiles from API and store in cache
  static async fetchProfilesAndSetCurrent(phoneNumber: string): Promise<any[]> {
    try {
      console.log('=== fetchProfilesAndSetCurrent START ===');
      console.log('Fetching profiles for phone number:', phoneNumber);
      
      // Set user phone
      await this.setUserPhone(phoneNumber);
      console.log('User phone set successfully');
      
      // Fetch from API
      console.log('Calling apiService.fetchProfiles...');
      const response = await apiService.fetchProfiles(phoneNumber);
      console.log('API Response received:', JSON.stringify(response, null, 2));
      
      if (response.success && response.data && response.data.length > 0) {
        console.log('Success! Found', response.data.length, 'profiles');
        console.log('Profile data:', JSON.stringify(response.data, null, 2));
        
        // Store profiles in cache for the session
        await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(response.data));
        console.log('Profiles stored in cache');
        
        // Set first profile as current (user can change this later)
        await this.setCurrentProfile(response.data[0]);
        console.log('First profile set as current');
        
        console.log('=== fetchProfilesAndSetCurrent SUCCESS ===');
        return response.data;
      } else {
        console.log('No profiles returned from API');
        console.log('Response success:', response.success);
        console.log('Response data:', response.data);
        console.log('Response error:', response.error);
        console.log('=== fetchProfilesAndSetCurrent NO DATA ===');
        return [];
      }
    } catch (error) {
      console.error('=== fetchProfilesAndSetCurrent ERROR ===');
      console.error('Error fetching profiles from API:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return [];
    }
  }

  // Get all profiles (use cache during session, fetch from API if needed)
  static async getProfiles(forceRefresh: boolean = false): Promise<any[]> {
    try {
      // If force refresh is requested, skip cache and fetch from API
      if (!forceRefresh) {
        const profilesJson = await AsyncStorage.getItem(PROFILES_KEY);
        if (profilesJson) {
          const cachedProfiles = JSON.parse(profilesJson);
          return cachedProfiles;
        }
      }
      
      // Fetch from API
      const userPhone = await this.getUserPhone();
      
      if (!userPhone) {
        return [];
      }
      
      // Fetch from API
      const response = await apiService.fetchProfiles(userPhone);
      
      if (response.success && response.data && response.data.length > 0) {
        // Store profiles in cache for the session
        await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(response.data));
        
        // Set first profile as current if no current profile exists
        const currentProfile = await this.getCurrentProfile();
        if (!currentProfile) {
          await this.setCurrentProfile(response.data[0]);
        }
        
        return response.data;
      } else {
        return [];
      }
    } catch (error) {
      return [];
    }
  }

  // Get current profile
  static async getCurrentProfile(): Promise<any | null> {
    try {
      const currentJson = await AsyncStorage.getItem(CURRENT_PROFILE_KEY);
      if (currentJson) {
        const currentProfile = JSON.parse(currentJson);
        return currentProfile;
      }
      
      // If no current profile is set, try to get the first profile as current
      const profiles = await this.getProfiles();
      if (profiles.length > 0) {
        await this.setCurrentProfile(profiles[0]);
        return profiles[0];
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  // Set current profile
  static async setCurrentProfile(profile: any): Promise<void> {
    try {
      // Store the current profile
      await AsyncStorage.setItem(CURRENT_PROFILE_KEY, JSON.stringify(profile));
      
      // Also update the profiles cache to mark this profile as current (but preserve default status)
      const profiles = await this.getProfiles();
      const updatedProfiles = profiles.map((p: any) => ({
        ...p,
        isCurrent: p.id === profile.id || p.profileIdentifier === profile.id
      }));
      await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(updatedProfiles));
    } catch (error) {
      // Silent error handling
    }
  }

  // Add new profile via API
  static async addProfile(profile: any): Promise<any> {
    try {
      const userPhone = await this.getUserPhone();
      if (!userPhone) {
        throw new Error('No user phone, cannot create profile via API');
      }
      
      // Create profile via API
      const requestData = {
        ...profile,
        phoneNumber: userPhone,
        isDefault: false
      };
      
      const response = await apiService.createProfile(requestData);
      
      if (response.success && response.data) {
        // Refresh profiles from API to get updated list
        await this.refreshProfilesFromAPI();
        
        // Get the newly created profile
        const profiles = await this.getProfiles();
        const newProfile = profiles.find(p => p.id === response.data.id || p.profileIdentifier === response.data.profileIdentifier);
        
        if (newProfile) {
          // If first profile, set as current
          if (profiles.length === 1) {
            await this.setCurrentProfile(newProfile);
          }
          
          return newProfile;
        } else {
          throw new Error('Profile created but not found in profiles list');
        }
      } else {
        throw new Error(`Failed to create profile via API: ${response.error || 'Unknown error'}`);
      }
    } catch (error) {
      throw error;
    }
  }

  // Update profile via API
  static async updateProfile(profileId: string, updatedData: any): Promise<any> {
    try {
      // Update profile via API
      const response = await apiService.updateProfile(profileId, updatedData);
      
      if (response.success && response.data) {
        // Refresh profiles from API to get updated list
        await this.refreshProfilesFromAPI();
        
        // Get the updated profile
        const profiles = await this.getProfiles();
        const updatedProfile = profiles.find(p => p.id === profileId || p.profileIdentifier === profileId);
        
        if (updatedProfile) {
          return updatedProfile;
        }
      }
      
      throw new Error('Failed to update profile via API');
    } catch (error) {
      throw error;
    }
  }

  // Delete profile via API
  static async deleteProfile(profileId: string): Promise<void> {
    try {
      // Delete profile via API
      const response = await apiService.deleteProfile(profileId);
      
      if (response.success) {
        // Refresh profiles from API to get updated list
        await this.refreshProfilesFromAPI();
        
        // If deleted profile was current, set first available as current
        const currentProfile = await this.getCurrentProfile();
        if (currentProfile && (currentProfile.id === profileId || currentProfile.profileIdentifier === profileId)) {
          const profiles = await this.getProfiles();
          if (profiles.length > 0) {
            await this.setCurrentProfile(profiles[0]);
            console.log('Deleted current profile, set new current:', profiles[0].name || profiles[0].firstName);
          } else {
            await AsyncStorage.removeItem(CURRENT_PROFILE_KEY);
            console.log('No profiles left, cleared current profile');
          }
        }
      } else {
        throw new Error('Failed to delete profile via API');
      }
    } catch (error) {
      console.error('Error deleting profile via API:', error);
      throw error;
    }
  }

  // Get default profile (separate from current profile)
  static async getDefaultProfile(): Promise<any | null> {
    try {
      const profiles = await this.getProfiles();
      const defaultProfile = profiles.find((p: any) => p.isDefault === true);
      if (defaultProfile) {
        console.log('Retrieved default profile:', defaultProfile.name || defaultProfile.firstName);
        return defaultProfile;
      }
      
      // If no default profile is set, return the first profile as default
      if (profiles.length > 0) {
        console.log('No default profile set, using first profile as default');
        return profiles[0];
      }
      
      return null;
    } catch (error) {
      console.error('Error getting default profile:', error);
      return null;
    }
  }

  // Set default profile (separate from current profile)
  static async setDefaultProfile(profile: any): Promise<void> {
    try {
      console.log('Setting default profile:', profile.name || profile.firstName);
      
      // Update all profiles to mark this one as default
      const profiles = await this.getProfiles();
      const updatedProfiles = profiles.map((p: any) => ({
        ...p,
        isDefault: p.id === profile.id || p.profileIdentifier === profile.id
      }));
      await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(updatedProfiles));
      
      console.log('Default profile set successfully');
    } catch (error) {
      console.error('Error setting default profile:', error);
    }
  }

  // Merge profiles using API
  static async mergeProfiles(profileIds: string[], primaryProfileId?: string): Promise<any> {
    try {
      const profiles = await this.getProfiles();
      const profilesToMerge = profiles.filter((p: any) => profileIds.includes(p.id));
      
      if (profilesToMerge.length < 2) {
        throw new Error('At least two profiles must be selected to merge.');
      }
      
      // Use the first profile as primary if none specified
      const primaryProfile = primaryProfileId 
        ? profilesToMerge.find((p: any) => p.id === primaryProfileId)
        : profilesToMerge[0];
      
      // Get user phone
      const userPhone = await this.getUserPhone();
      if (!userPhone) {
        throw new Error('No user phone, cannot merge profiles via API');
      }
      
      // Use API merge endpoint
      const sourceProfileIds = profilesToMerge
        .filter(p => p.id !== primaryProfile.id)
        .map(p => p.profileIdentifier || p.id)
        .join(',');
      
      const response = await apiService.mergeProfile(
        primaryProfile.profileIdentifier || primaryProfile.id,
        sourceProfileIds,
        userPhone
      );
      
      if (response.success) {
        // Clear cache immediately after successful merge
        await this.forceClearCache();
        return response.data;
      } else {
        throw new Error(`Failed to merge profiles: ${response.error}`);
      }
    } catch (error) {
      throw error;
    }
  }

  // Refresh profiles from API
  static async refreshProfilesFromAPI(): Promise<any[]> {
    try {
      const userPhone = await this.getUserPhone();
      if (!userPhone) {
        return [];
      }
      
      const response = await apiService.fetchProfiles(userPhone);
      
      if (response.success && response.data && response.data.length > 0) {
        // Store profiles locally for UI state management
        await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(response.data));
        
        // Set first profile as current if no current profile exists
        const currentProfile = await this.getCurrentProfile();
        if (!currentProfile) {
          await this.setCurrentProfile(response.data[0]);
        }
        
        return response.data;
      } else {
        return [];
      }
    } catch (error) {
      return [];
    }
  }

  // Clear all data (for logout)
  static async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([PROFILES_KEY, CURRENT_PROFILE_KEY, USER_PHONE_KEY]);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }

  // Clear cache and force fresh API call
  static async clearCacheAndRefresh(): Promise<any[]> {
    try {
      // Clear the profiles cache
      await AsyncStorage.removeItem(PROFILES_KEY);
      
      // Get user phone
      const userPhone = await this.getUserPhone();
      if (!userPhone) {
        return [];
      }
      
      // Force fresh API call
      const response = await apiService.fetchProfiles(userPhone);
      
      if (response.success && response.data && response.data.length > 0) {
        // Store fresh data in cache
        await AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(response.data));
        
        // Set first profile as current if no current profile
        const currentProfile = await this.getCurrentProfile();
        if (!currentProfile) {
          await this.setCurrentProfile(response.data[0]);
        }
        
        return response.data;
      } else {
        return [];
      }
    } catch (error) {
      return [];
    }
  }

  // Force clear cache immediately
  static async forceClearCache(): Promise<void> {
    try {
      await AsyncStorage.removeItem(PROFILES_KEY);
    } catch (error) {
      // Silent error handling
    }
  }
} 