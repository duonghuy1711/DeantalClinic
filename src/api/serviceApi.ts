import axiosClient from './axiosClient';

export interface ServiceItem {
  id: number;
  name: string;
  description?: string;
  price?: number;
  category?: string;
  image?: string;
  icon?: string;
  specialty_id?: number;
}

export interface ServiceResponse {
  success: boolean;
  data: ServiceItem[];
  message: string;
}

export interface Specialty {
  id: number;
  name: string;
  description?: string;
  code?: string;
  is_active?: boolean;
}

export interface SpecialtyResponse {
  success: boolean;
  data: Specialty[];
  message: string;
}

const serviceApi = {
  getAll: () => axiosClient.get<ServiceResponse>('/api/v1/service/get-all'),
  getAllSpecialties: () => axiosClient.get<SpecialtyResponse>('/api/v1/specialty/get-all'),
};

export default serviceApi; 