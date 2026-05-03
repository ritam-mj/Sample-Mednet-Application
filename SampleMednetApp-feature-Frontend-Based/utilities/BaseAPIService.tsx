import CONFIG from './config';

export class BaseAPIService {
  protected config: any;
  protected baseUrl: string;
  protected headers: any;

  constructor(companyConfig: any = null) {
    this.config = companyConfig || CONFIG.companyConfig;
    this.baseUrl = this.config.api.baseUrl;
    this.headers = this.config.api.headers;
  }

  // Get common headers for API calls
  getCommonHeaders(additionalHeaders = {}) {
    return {
      'Content-Type': 'application/json',
      ...this.headers,
      ...additionalHeaders
    };
  }

  // Generic API request method
  async makeRequest(endpoint: string, options: { method?: string; body?: any; headers?: any; timeout?: number } = {}) {
    const {
      method = 'GET',
      body = null,
      headers = {},
      timeout = 30000
    } = options;

    const url = `${this.baseUrl}${endpoint}`;
    const requestHeaders = this.getCommonHeaders(headers);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await fetch(url, {
        method,
        headers: requestHeaders,
        body: body ? JSON.stringify(body) : null,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else if (contentType && contentType.includes('application/pdf')) {
        const blob = await response.blob();
        return {
          type: 'pdf',
          blob: blob,
          url: response.url
        };
      } else {
        const text = await response.text();
        return {
          type: 'text',
          content: text
        };
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  // GET request
  async get(endpoint: string, params: any = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
    return this.makeRequest(url, { method: 'GET' });
  }

  // POST request
  async post(endpoint: string, data: any = {}) {
    return this.makeRequest(endpoint, {
      method: 'POST',
      body: data
    });
  }

  // PUT request
  async put(endpoint: string, data: any = {}) {
    return this.makeRequest(endpoint, {
      method: 'PUT',
      body: data
    });
  }

  // DELETE request
  async delete(endpoint: string) {
    return this.makeRequest(endpoint, { method: 'DELETE' });
  }

  // Handle API errors consistently
  handleError(error: any, context: string = '') {
    console.error(`API Error in ${context}:`, error);
    
    // You can add error reporting logic here
    if (CONFIG.enableLogging) {
      console.log('Error details:', {
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString()
      });
    }
    
    throw error;
  }

  // Validate required parameters
  validateParams(params: any, requiredParams: any) {
    const missing = requiredParams.filter((param: string) => !params[param]);
    if (missing.length > 0) {
      throw new Error(`Missing required parameters: ${missing.join(', ')}`);
    }
  }

  // Create pagination parameters
  createPaginationParams(pageNumber = 1, recordsPerPage = CONFIG.PAGINATION.DEFAULT_PAGE_SIZE) {
    return {
      pageNumber: pageNumber.toString(),
      recordsPerPage: Math.min(recordsPerPage, CONFIG.PAGINATION.MAX_PAGE_SIZE).toString()
    };
  }
}

export default BaseAPIService; 