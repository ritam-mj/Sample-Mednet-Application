// Types for API responses
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface AppointmentData {
  success: boolean;
  data: any[];
  pagination?: {
    has_next_page: boolean;
    current_page: number;
    total_pages: number;
  };
}

export class AppointmentService {
  static async getMyBookings(mobileNo: string, facilityGUID: string, pageNumber: number = 1, recordsPerPage: number = 10): Promise<ApiResponse<AppointmentData>> {
    // Placeholder: Simulate bookings
    return { 
      success: true, 
      data: { 
        success: true, 
        data: [], 
        pagination: { has_next_page: false, current_page: pageNumber, total_pages: 1 } 
      } 
    };
  }

  static async cancelAppointment(appointmentID: string, cancellationNote: string, facilityGUID: string) {
    // Placeholder: Simulate cancellation
    return { success: true, message: 'Appointment cancelled (mock)' };
  }

  static async bookAppointment(appointmentData: any) {
    // Placeholder: Simulate booking
    return { success: true, message: 'Appointment booked (mock)' };
  }

  static async getDoctorAndDepartmentList(filter: string = 'doctor', city?: string, state?: string) {
    // Placeholder: Simulate doctor list
    return { data: [] };
  }

  static async getDoctorsTimeSheet(dateOfAppointment: string, doctorID: string) {
    // Placeholder: Simulate time sheet
    return { data: [] };
  }

  static async getMyLabReports(mrn: string, facilityGUID: string, pageNumber: number = 1, recordsPerPage: number = 10): Promise<any> {
    // Placeholder: Simulate lab reports
    return { 
      success: true, 
      data: { 
        success: true, 
        data: [], 
        list: [],
        pagination: { has_next_page: false, current_page: pageNumber, total_pages: 1 } 
      } 
    };
  }

  static async getMyPrescription(mrn: string, facilityGUID: string, pageNumber: number = 1, recordsPerPage: number = 10): Promise<any> {
    // Placeholder: Simulate prescriptions
    return { 
      success: true, 
      data: { 
        success: true, 
        data: [], 
        list: [],
        prescriptions: [],
        pagination: { has_next_page: false, current_page: pageNumber, total_pages: 1 } 
      } 
    };
  }

  static async getDischargeSummaryList(mrn: string): Promise<any> {
    // Placeholder: Simulate discharge summaries
    return { 
      success: true, 
      data: { 
        success: true, 
        data: [], 
        list: [],
        dischargeSummaries: [],
        dischargeList: [],
        pagination: { has_next_page: false, current_page: 1, total_pages: 1 } 
      } 
    };
  }

  static async getDischargeSummaryView(recordID: string) {
    // Placeholder: Simulate discharge summary view
    return { url: '' };
  }

  static async getOPDSheetList(mrn: string) {
    // Placeholder: Simulate OPD sheet
    return { data: [] };
  }

  // Helper method to create appointment data (can be a simple passthrough)
  static createAppointmentData(params: any) {
    return { ...params };
  }
}

export default AppointmentService; 