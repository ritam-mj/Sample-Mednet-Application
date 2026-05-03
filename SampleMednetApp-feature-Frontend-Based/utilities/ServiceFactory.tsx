import CONFIG, { getCompanyConfig } from './config';

class ServiceFactory {
  private services: Map<string, any>;

  constructor() {
    this.services = new Map();
  }

  // Get API service (now always returns placeholder)
  getAPIService(companyName: string | null = null) {
    const cacheKey = 'api_placeholder';
    if (this.services.has(cacheKey)) {
      return this.services.get(cacheKey);
    }
    const service = {};
    this.services.set(cacheKey, service);
    return service;
  }

  // Get appointment service (placeholder)
  getAppointmentService() {
    const cacheKey = 'appointment_service';
    if (this.services.has(cacheKey)) {
      return this.services.get(cacheKey);
    }
    const service = {};
    this.services.set(cacheKey, service);
    return service;
  }

  // Clear all cached services (useful for testing or company switching)
  clearServices() {
    this.services.clear();
  }

  // Get service for specific company (now always returns placeholder)
  getServiceForCompany(companyName: string) {
    return this.getAPIService();
  }

  // Check if service is available (always true for placeholder)
  isServiceAvailable(serviceType: string, companyName: string | null = null) {
    return true;
  }
}

// Export singleton instance
export default new ServiceFactory(); 