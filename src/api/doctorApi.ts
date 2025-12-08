import axiosClient from './axiosClient';

const doctorApi = {
  // Lấy tất cả bác sĩ theo chi nhánh
  getAllByBranch: (branchId: string) => 
    axiosClient.get(`/api/v1/employee/get-all-doctor-by-branch/${branchId}`),
  
  // Lấy bác sĩ theo ID
  getById: (id: string) => 
    axiosClient.get(`/api/v1/employee/${id}`),
  
  // Lấy lịch trống của bác sĩ
  getAvailableSlots: (doctorId: string, date?: string) => 
    axiosClient.get(`/api/v1/employee/${doctorId}/available-slots`, {
      params: { date }
    }),
  
  // Lấy tất cả lịch ca khám của bác sĩ theo ngày
  getAllShiftSchedule: (doctorId: string, date: string) =>
    axiosClient.get(`/api/v1/employee/get-all-shift-schedule-of-doctor/${doctorId}`, {
      params: { date }
    }),
};

export default doctorApi; 