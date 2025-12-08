import axiosClient from './axiosClient';

export interface CreateAppointmentRequest {
  patient_id: number | null; // null = server tự lấy từ token
  branch_id: number;
  doctor_id: number;
  appointment_date: string; // ISO string format (ví dụ: "2025-11-23T04:17:17.779Z")
  service_ids: number[]; // Array of service IDs
  type: number; // Default: 1
  appointment_time: string; // String format "HH:mm" (ví dụ: "08:00")
  notes: string; // Luôn phải có field này (có thể là empty string)
}

export interface AppointmentResponse {
  success?: boolean;
  data?: any;
  message?: string;
}

// Appointment Status theo backend
// BOOKED(0, "Đã đặt lịch")
// PENDING(1, "Đang khám")
// COMPLETED(2, "Đã hoàn thành")
// CANCEL(3, "Đã hủy")
// NOT_ARRIVED(4, "Không đến")
export enum AppointmentStatus {
  BOOKED = 0,        // "Đã đặt lịch"
  PENDING = 1,       // "Đang khám"
  COMPLETED = 2,     // "Đã hoàn thành"
  CANCEL = 3,        // "Đã hủy"
  NOT_ARRIVED = 4,   // "Không đến"
}

const appointmentApi = {
  // Tạo lịch hẹn mới
  create: (data: CreateAppointmentRequest) => {
    return axiosClient.post<AppointmentResponse>('/api/v1/appointment/', data);
  },
  
  // Lấy danh sách lịch hẹn (tất cả hoặc filter theo status)
  // status: 0=BOOKED, 1=PENDING, 2=COMPLETED, 3=CANCEL, 4=NOT_ARRIVED
  getAll: (status?: number) => {
    const params = status !== undefined ? { status } : {};
    return axiosClient.get('/api/v1/appointment/', { params });
  },
  
  // Lấy danh sách lịch hẹn đã đặt - BOOKED(0)
  getBooked: () =>
    axiosClient.get('/api/v1/appointment/', { params: { status: AppointmentStatus.BOOKED } }),
  
  // Lấy danh sách lịch hẹn đang khám - PENDING(1)
  getPending: () =>
    axiosClient.get('/api/v1/appointment/', { params: { status: AppointmentStatus.PENDING } }),
  
  // Lấy danh sách lịch hẹn đã hoàn thành - COMPLETED(2)
  getCompleted: () =>
    axiosClient.get('/api/v1/appointment/', { params: { status: AppointmentStatus.COMPLETED } }),
  
  // Lấy danh sách lịch hẹn đã hủy - CANCEL(3)
  getCancelled: () =>
    axiosClient.get('/api/v1/appointment/', { params: { status: AppointmentStatus.CANCEL } }),
  
  // Lấy lịch hẹn theo ID
  getById: (id: string) =>
    axiosClient.get(`/api/v1/appointment/${id}`),
};

export default appointmentApi;

