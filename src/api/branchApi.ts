import axiosClient from './axiosClient';

const branchApi = {
  // Lấy tất cả chi nhánh theo filter
  getAllByFilter: (filter?: any) => 
    axiosClient.post('/api/v1/branch/get-all-by-filter', filter || {}),
  
  // Lấy chi nhánh theo ID
  getById: (id: string) => 
    axiosClient.get(`/api/v1/branch/${id}`),
};

export default branchApi; 