import axiosClient from './axiosClient';
import { TreatmentPlanResponse } from '../types/treatment';

const treatmentApi = {
  // Lấy tất cả kế hoạch điều trị theo patient ID
  getByPatientId: (patientId: number) => 
    axiosClient.get<TreatmentPlanResponse>(`/api/v1/treatment-plan/get-all-by-patient-id/${patientId}`),
  
  // Lấy chi tiết kế hoạch điều trị theo ID
  getById: (planId: number) => 
    axiosClient.get(`/api/v1/treatment-plan/${planId}`),
};

export default treatmentApi;
