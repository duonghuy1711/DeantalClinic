export interface Patient {
  id: number;
  code: string;
  user_id: number;
  full_name: string;
  birth_date: string;
  description: string;
  gender: string;
  email: string;
  address: string;
  phone: string;
  emergency_contact: string;
  insurance_number: string;
  created_date: string;
  is_active: boolean;
  updated_date: string;
}

export interface Doctor {
  id: number;
  branch_id: number;
  user_id: number;
  code: string;
  full_name: string;
  description: string;
  position: string;
  work_type: string;
  specialty_id: number;
  phone: string;
  email: string;
  salary: number;
  hired_date: string;
  is_active: boolean;
  bonus: number;
  commission_rate: number;
}

export interface Service {
  id: number;
  name: string;
  price: number;
  duration: number;
  is_active: boolean;
  code: string;
  created_date: string;
  specialty_id: number;
}

export interface Branch {
  id: number;
  name: string;
  code: string;
  description: string;
  province_id: number;
  manager_id: number;
  district_id: number;
  ward_id: number;
  is_active: boolean;
  street: string;
  created_date: string;
  updated_date: string;
}

export interface TreatmentSession {
  id: number;
  plan_id: number;
  appointment_id: number;
  service_id: number;
  branch_id: number;
  name: string;
  duration: number;
  cost: number;
  session_date: string;
  session_time: string;
  status: number;
  created_date: string;
  updated_date: string;
  created_by: number;
  updated_by: number;
}

export interface TreatmentPlan {
  id: number;
  patient_id: number;
  patient: Patient;
  doctor_id: number;
  doctor: Doctor;
  service_id: number;
  service: Service;
  branch_id: number;
  branch: Branch;
  name: string;
  total_cost: number;
  start_date: string;
  end_date: string;
  status: number;
  created_date: string;
  updated_date: string;
  created_by: number;
  updated_by: number;
  sessions: TreatmentSession[];
}

export interface TreatmentPlanResponse {
  success: boolean;
  data: TreatmentPlan[];
  message: string;
}

export interface TreatmentPlanStatus {
  PENDING: 0;
  IN_PROGRESS: 1;
  COMPLETED: 2;
  CANCELLED: 3;
}

export interface SessionStatus {
  SCHEDULED: 1;
  COMPLETED: 2;
  CANCELLED: 3;
  NO_SHOW: 4;
}
