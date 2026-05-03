import { BaseAPIService } from './BaseAPIService';
import CONFIG from './config';

// Types for Profile API requests and responses
export interface FetchProfilesRequest {
  phoneNumber: string;
}

export interface MergeProfileRequest {
  targetProfileIdentifier: string;
  sourceProfileIdentifiers: string;
  phoneNumber: string;
}

export interface CreateProfileRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  isDefault: boolean;
  phoneNumber: string;
}

export interface ProfileAPIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface Profile {
  id?: string;
  profileIdentifier?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber?: string;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export class APIService extends BaseAPIService {
  private profileApiBaseUrl: string;

  constructor() {
    super();
    // Use the profile API base URL from config and append the correct profile API path
    const baseUrl = CONFIG.API.PROFILE_BASE_URL || CONFIG.companyConfig.api.profileBaseUrl;
    this.profileApiBaseUrl = `${baseUrl}/api/profile`;
    

  }

  /**
   * Fetch profiles by phone number
   * @param phoneNumber - The phone number to fetch profiles for
   * @returns Promise with list of profiles
   */
  async fetchProfiles(phoneNumber: string): Promise<ProfileAPIResponse<Profile[]>> {
    try {
      console.log('=== APIService.fetchProfiles START ===');
      console.log('Input phone number:', phoneNumber);
      console.log('Profile API Base URL:', this.profileApiBaseUrl);
      
      this.validateParams({ phoneNumber }, ['phoneNumber']);

      // Try multiple phone number formats to find the correct one
      const phoneNumberVariations = [
        phoneNumber,
        phoneNumber.replace(/\D/g, ''), // Remove all non-digits
        phoneNumber.replace(/^\+/, ''), // Remove leading +
        phoneNumber.replace(/^00/, ''), // Remove leading 00
        phoneNumber.replace(/^0/, ''),  // Remove leading 0
        `+${phoneNumber}`,              // Add leading +
        `00${phoneNumber}`,             // Add leading 00
        `0${phoneNumber}`               // Add leading 0
      ];

      // Remove duplicates and empty strings
      const uniqueVariations = [...new Set(phoneNumberVariations)].filter(p => p && p.length > 0);
      console.log('Phone number variations to try:', uniqueVariations);

      for (let i = 0; i < uniqueVariations.length; i++) {
        const phoneVariation = uniqueVariations[i];
        console.log(`Trying phone variation ${i + 1}:`, phoneVariation);
        
        try {
          // Use the correct endpoint: GET /api/profile/fetch with query parameters
          const url = `${this.profileApiBaseUrl}/fetch?phoneNumber=${encodeURIComponent(phoneVariation)}`;
          console.log('Making request to URL:', url);

          const headers = this.getCommonHeaders();
          console.log('Request headers:', headers);

          const response = await fetch(url, {
            method: 'GET',
            headers: headers
          });

          console.log(`Response status for variation ${i + 1}:`, response.status);
          console.log(`Response ok for variation ${i + 1}:`, response.ok);

          if (response.ok) {
            const data = await response.json();
            console.log(`Raw response data for variation ${i + 1}:`, JSON.stringify(data, null, 2));
            
            const finalData = data.profiles || data.data || data || [];
            console.log(`Final data for variation ${i + 1}:`, JSON.stringify(finalData, null, 2));
            
            const responseObject = {
              success: true,
              data: finalData,
              message: data.message || `Profiles fetched successfully (phone variation ${i + 1})`
            };
            
            console.log('=== APIService.fetchProfiles SUCCESS ===');
            return responseObject;
          } else {
            const errorText = await response.text();
            console.log(`Error for phone variation ${i + 1}:`, response.status, errorText);
          }
        } catch (error: any) {
          console.log(`Exception for phone variation ${i + 1}:`, error.message);
          console.log(`Full error for variation ${i + 1}:`, error);
        }
      }
      
      console.log('=== APIService.fetchProfiles ALL VARIATIONS FAILED ===');
      throw new Error('All phone number variations failed. Check if the phone number matches the database.');

    } catch (error: any) {
      console.error('=== APIService.fetchProfiles ERROR ===');
      console.error('Error fetching profiles:', error);
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to fetch profiles'
      };
    }
  }

  /**
   * Merge multiple profiles into one target profile
   * @param targetProfileIdentifier - The identifier of the target profile to merge into
   * @param sourceProfileIdentifiers - Comma-separated identifiers of source profiles to merge
   * @param phoneNumber - The phone number associated with the profiles
   * @returns Promise with merge result
   */
  async mergeProfile(
    targetProfileIdentifier: string, 
    sourceProfileIdentifiers: string, 
    phoneNumber: string
  ): Promise<ProfileAPIResponse<any>> {
    try {
      this.validateParams(
        { targetProfileIdentifier, sourceProfileIdentifiers, phoneNumber }, 
        ['targetProfileIdentifier', 'sourceProfileIdentifiers', 'phoneNumber']
      );

      const requestBody: MergeProfileRequest = {
        targetProfileIdentifier,
        sourceProfileIdentifiers,
        phoneNumber
      };

      const response = await fetch(`${this.profileApiBaseUrl}/merge`, {
        method: 'PUT',
        headers: this.getCommonHeaders(),
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      // Check if response has content
      const responseText = await response.text();

      if (!responseText || responseText.trim() === '') {
        // If the server returns empty response but status is 200, assume merge was successful
        return {
          success: true,
          data: { targetProfileIdentifier, sourceProfileIdentifiers },
          message: 'Profiles merged successfully'
        };
      }

      // Try to parse JSON response if there is content
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      return {
        success: true,
        data: data.profile || data.data || data,
        message: data.message || 'Profiles merged successfully'
      };

    } catch (error: any) {
      return {
        success: false,
        data: null,
        error: error.message || 'Failed to merge profiles'
      };
    }
  }

  async createProfile(
    profileData: CreateProfileRequest
  ): Promise<ProfileAPIResponse<Profile>> {
    try {
      
      this.validateParams(
        { firstName: profileData.firstName, lastName: profileData.lastName, dateOfBirth: profileData.dateOfBirth, phoneNumber: profileData.phoneNumber }, 
        ['firstName', 'lastName', 'dateOfBirth', 'phoneNumber']
      );

      // Validate date format
      if (!this.isValidDate(profileData.dateOfBirth)) {
        throw new Error('Invalid date format. Use YYYY-MM-DD format.');
      }

      const url = `${this.profileApiBaseUrl}/create`;
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getCommonHeaders(),
        body: JSON.stringify(profileData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      // Check if response has content
      const responseText = await response.text();
      let responseProfileData;

      if (!responseText || responseText.trim() === '') {
        // If the server returns empty response but status is 200, assume creation was successful
        // Create profile data from the request data
        responseProfileData = {
          id: `temp_${Date.now()}`,
          profileIdentifier: `${profileData.firstName}_${profileData.lastName}_${profileData.dateOfBirth.replace(/-/g, '')}`,
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          dateOfBirth: profileData.dateOfBirth,
          phoneNumber: profileData.phoneNumber,
          isDefault: profileData.isDefault || false
        };
        
        return {
          success: true,
          data: responseProfileData,
          message: 'Profile created successfully'
        };
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      // Handle different response structures
      if (data.profile) {
        responseProfileData = data.profile;
      } else if (data.data) {
        responseProfileData = data.data;
      } else if (data.id || data.profileIdentifier) {
        // If the response is the profile object itself
        responseProfileData = data;
      } else if (Array.isArray(data) && data.length > 0) {
        // If the response is an array (like in the Postman example), get the last created profile
        responseProfileData = data[data.length - 1];
      } else {
        // If no profile data in response, create a minimal profile object using the original request data
        responseProfileData = {
          id: data.id || data.profileIdentifier || `temp_${Date.now()}`,
          profileIdentifier: data.profileIdentifier || data.id || `temp_${Date.now()}`,
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          dateOfBirth: profileData.dateOfBirth,
          phoneNumber: profileData.phoneNumber,
          isDefault: false
        };
      }
      
      return {
        success: true,
        data: responseProfileData,
        message: data.message || 'Profile created successfully'
      };

    } catch (error: any) {
      return {
        success: false,
        data: {} as Profile,
        error: error.message || 'Failed to create profile'
      };
    }
  }

  /**
   * Update an existing profile
   * @param profileIdentifier - The identifier of the profile to update
   * @param updateData - The data to update
   * @returns Promise with updated profile
   */
  async updateProfile(
    profileIdentifier: string, 
    updateData: Partial<CreateProfileRequest>
  ): Promise<ProfileAPIResponse<Profile>> {
    try {
      console.log('=== APIService.updateProfile START ===');
      console.log('Profile identifier:', profileIdentifier);
      console.log('Update data:', JSON.stringify(updateData, null, 2));
      
      this.validateParams({ profileIdentifier }, ['profileIdentifier']);

      // Only validate date format if it's being updated and is in a different format
      if (updateData.dateOfBirth) {
        console.log('Original dateOfBirth:', updateData.dateOfBirth);
        // Check if it's already in YYYY-MM-DD format
        if (!this.isValidDate(updateData.dateOfBirth)) {
          console.log('Date not in YYYY-MM-DD format, attempting conversion...');
          // Try to convert from timestamp or other format
          const date = new Date(updateData.dateOfBirth);
          if (!isNaN(date.getTime())) {
            // Convert to YYYY-MM-DD format
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            updateData.dateOfBirth = `${year}-${month}-${day}`;
            console.log('Converted dateOfBirth:', updateData.dateOfBirth);
          } else {
            console.error('Invalid date format that cannot be converted:', updateData.dateOfBirth);
            throw new Error('Invalid date format. Use YYYY-MM-DD format.');
          }
        } else {
          console.log('Date already in correct format:', updateData.dateOfBirth);
        }
      }

      const requestBody = {
        profileIdentifier,
        ...updateData
      };

      console.log('Request body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(`${this.profileApiBaseUrl}/update`, {
        method: 'PUT',
        headers: this.getCommonHeaders(),
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response text:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      // Check if response has content
      const responseText = await response.text();
      console.log('Response text:', responseText);

      if (!responseText || responseText.trim() === '') {
        console.log('Empty response, treating as successful update');
        // If the server returns empty response but status is 200, assume update was successful
        return {
          success: true,
          data: { profileIdentifier, ...updateData },
          message: 'Profile updated successfully'
        };
      }

      // Try to parse JSON response if there is content
      let data;
      try {
        data = JSON.parse(responseText);
        console.log('Parsed response data:', JSON.stringify(data, null, 2));
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        throw new Error(`Invalid JSON response: ${responseText}`);
      }
      
      const result = {
        success: true,
        data: data.profile || data.data || data,
        message: data.message || 'Profile updated successfully'
      };
      
      console.log('=== APIService.updateProfile SUCCESS ===');
      return result;

    } catch (error: any) {
      console.error('=== APIService.updateProfile ERROR ===');
      console.error('Error in updateProfile:', error);
      return {
        success: false,
        data: {} as Profile,
        error: error.message || 'Failed to update profile'
      };
    }
  }

  /**
   * Delete a profile
   * @param profileIdentifier - The identifier of the profile to delete
   * @returns Promise with deletion result
   */
  async deleteProfile(profileIdentifier: string): Promise<ProfileAPIResponse<any>> {
    try {
      this.validateParams({ profileIdentifier }, ['profileIdentifier']);

      console.log('Deleting profile:', profileIdentifier);

      const response = await fetch(`${this.profileApiBaseUrl}/delete`, {
        method: 'DELETE',
        headers: this.getCommonHeaders(),
        body: JSON.stringify({ profileIdentifier })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: data,
        message: data.message || 'Profile deleted successfully'
      };

    } catch (error: any) {
      console.error('Error deleting profile:', error);
      return {
        success: false,
        data: null,
        error: error.message || 'Failed to delete profile'
      };
    }
  }

  /**
   * Get profile by identifier
   * @param profileIdentifier - The identifier of the profile to retrieve
   * @returns Promise with profile data
   */
  async getProfile(profileIdentifier: string): Promise<ProfileAPIResponse<Profile>> {
    try {
      this.validateParams({ profileIdentifier }, ['profileIdentifier']);

      console.log('Getting profile:', profileIdentifier);

      const response = await fetch(`${this.profileApiBaseUrl}/${profileIdentifier}`, {
        method: 'GET',
        headers: this.getCommonHeaders()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        data: data.profile || data.data || data,
        message: data.message || 'Profile retrieved successfully'
      };

    } catch (error: any) {
      console.error('Error getting profile:', error);
      return {
        success: false,
        data: {} as Profile,
        error: error.message || 'Failed to get profile'
      };
    }
  }

  /**
   * Validate date format (YYYY-MM-DD)
   * @param dateString - Date string to validate
   * @returns boolean indicating if date is valid
   */
  private isValidDate(dateString: string): boolean {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) {
      return false;
    }
    
    const date = new Date(dateString);
    const [year, month, day] = dateString.split('-').map(num => parseInt(num, 10));
    
    return date.getFullYear() === year && 
           date.getMonth() + 1 === month && 
           date.getDate() === day;
  }
}

// Export a default instance for easy usage
export const apiService = new APIService();
export default apiService; 