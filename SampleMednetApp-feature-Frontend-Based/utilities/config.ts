// Configuration file for API services and app settings
export const ENVIRONMENTS: { [key: string]: string } = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production'
};

export const COMPANY_CONFIGS: { [key: string]: any } = {
  PLACEHOLDER: {
    name: 'Placeholder',
    logo: null,
    primaryColor: '#1976D2',
    secondaryColor: '#1565C0',
    accentColor: '#00B8D4',
    api: {
      baseUrl: '',
      doctorBaseUrl: '',
      profileBaseUrl: 'http://10.22.96.134:8092/mxServer',
      facilityGUID: '',
      dischargeFacilityGUID: '',
      prescriptionFacilityGUID: '',
      labFacilityGUID: '',
      doctorFacilityGUID: '',
      defaultMobileNo: '',
      headers: {},
      doctorHeaders: {}
    },
  }
};

// Environment-specific configurations
export const ENVIRONMENT_CONFIGS = {
  [ENVIRONMENTS.DEVELOPMENT]: {
    useMockService: true,
    enableLogging: true,
    enableDebugMode: true
  },
  [ENVIRONMENTS.STAGING]: {
    useMockService: false,
    enableLogging: true,
    enableDebugMode: false
  },
  [ENVIRONMENTS.PRODUCTION]: {
    useMockService: false,
    enableLogging: false,
    enableDebugMode: false
  }
};

// Current configuration (can be changed via environment variables or app settings)
const CURRENT_ENVIRONMENT = ENVIRONMENTS.DEVELOPMENT;
const CURRENT_COMPANY = 'PLACEHOLDER';

export const CONFIG = {
  // Environment settings
  environment: CURRENT_ENVIRONMENT,
  company: CURRENT_COMPANY,
  
  // Company-specific configuration
  companyConfig: COMPANY_CONFIGS[CURRENT_COMPANY],
  
  // Environment-specific settings
  ...ENVIRONMENT_CONFIGS[CURRENT_ENVIRONMENT],
  
  // API Configuration
  API: {
    BASE_URL: '',
    DOCTOR_BASE_URL: '',
    PROFILE_BASE_URL: 'http://10.22.96.134:8092/mxServer',
    FACILITY_GUID: '',
    DISCHARGE_FACILITY_GUID: '',
    PRESCRIPTION_FACILITY_GUID: '',
    LAB_FACILITY_GUID: '',
    DOCTOR_FACILITY_GUID: '',
    DEFAULT_MOBILE_NO: '',
    HEADERS: {},
    DOCTOR_HEADERS: {}
  },
  
  // Pagination settings
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 50,
  },
  
  // UI Configuration
  UI: {
    COLORS: {
      primary: COMPANY_CONFIGS[CURRENT_COMPANY].primaryColor,
      secondary: COMPANY_CONFIGS[CURRENT_COMPANY].secondaryColor,
      accent: COMPANY_CONFIGS[CURRENT_COMPANY].accentColor,
      background: '#ffffff',
      text: '#333333',
      textLight: '#666666',
      border: '#e0e0e0',
      error: '#e74c3c',
      success: '#27ae60',
      warning: '#f39c12'
    },
    FONTS: {
      regular: 'System',
      medium: 'System',
      bold: 'System',
      sizes: {
        small: 12,
        medium: 14,
        large: 16,
        xlarge: 18,
        xxlarge: 20,
        title: 24
      }
    },
    SPACING: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48
    },
    BORDER_RADIUS: {
      small: 4,
      medium: 8,
      large: 12,
      xlarge: 16
    }
  }
};

// Helper functions for configuration
export const getCompanyConfig = (companyName: string = CURRENT_COMPANY) => {
  return COMPANY_CONFIGS[companyName] || COMPANY_CONFIGS.PLACEHOLDER;
};

export const setEnvironment = (environment: string) => {
  if (ENVIRONMENTS[environment]) {
    CONFIG.environment = environment;
    Object.assign(CONFIG, ENVIRONMENT_CONFIGS[environment]);
  }
};

export const setCompany = (companyName: string) => {
  if (COMPANY_CONFIGS[companyName]) {
    CONFIG.company = companyName;
    CONFIG.companyConfig = COMPANY_CONFIGS[companyName];
    CONFIG.API = {
      BASE_URL: '',
      DOCTOR_BASE_URL: '',
      PROFILE_BASE_URL: COMPANY_CONFIGS[companyName].api.profileBaseUrl || 'http://10.22.96.134:8092/mxServer',
      FACILITY_GUID: '',
      DISCHARGE_FACILITY_GUID: '',
      PRESCRIPTION_FACILITY_GUID: '',
      LAB_FACILITY_GUID: '',
      DOCTOR_FACILITY_GUID: '',
      DEFAULT_MOBILE_NO: '',
      HEADERS: {},
      DOCTOR_HEADERS: {}
    };
    CONFIG.UI.COLORS = {
      ...CONFIG.UI.COLORS,
      primary: COMPANY_CONFIGS[companyName].primaryColor,
      secondary: COMPANY_CONFIGS[companyName].secondaryColor,
      accent: COMPANY_CONFIGS[companyName].accentColor,
    };
  }
};

export default CONFIG; 