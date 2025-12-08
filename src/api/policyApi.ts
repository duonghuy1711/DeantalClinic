import axiosClient from './axiosClient';

export interface PolicyItem {
  id: number;
  policy_type: string;
  title: string;
  content: string;
  applicable_for: string;
  status: boolean;
  created_date: string;
  updated_date: string;
}

export interface PolicyResponse {
  success: boolean;
  data: PolicyItem[];
  message: string;
}

const policyApi = {
  getAll: () => axiosClient.get<PolicyResponse>('/api/v1/terms-policy/get-all'),
};

export default policyApi; 