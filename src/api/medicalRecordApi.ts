import axiosClient from './axiosClient';

export interface Patient {
  id: number;
  code: string;
  user_id: number;
  full_name: string;
  email: string;
  created_date: string;
  is_active: boolean;
  updated_date: string;
}

export interface MedicalRecord {
  id: number;
  patient_id: number;
  patient?: Patient;
  medical_history?: string;
  allergies?: string;
  current_medications?: string;
  dental_history?: string;
  created_date?: string;
  updated_date?: string;
}

export interface MedicalRecordResponse {
  success?: boolean;
  data?: MedicalRecord;
  message?: string;
}

const medicalRecordApi = {
  // Lấy hồ sơ bệnh án theo patient ID (tự động lấy từ token)
  getByPatientId: () => 
    axiosClient.get<MedicalRecordResponse>('/api/v1/medical-record/get-by-patient-id'),
  
  // Lấy chi tiết hồ sơ bệnh án theo ID
  getById: (recordId: number) => 
    axiosClient.get<{ success?: boolean; data?: MedicalRecord; message?: string }>(`/api/v1/medical-record/${recordId}`),
};

export default medicalRecordApi;

