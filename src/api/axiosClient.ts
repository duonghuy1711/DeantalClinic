import axios from 'axios';
import { API_BASE_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true', // Thêm header này để bypass ngrok warning
  },
  timeout: 10000,
});


// Attach Authorization header if token exists
axiosClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@access_token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('[HTTP Request] Error setting up request:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: Interceptor xử lý lỗi
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 403) {
      console.log('API Error 403 (Forbidden). Check token/Authorization or server CORS rules.');
    }
    throw error;
  }
);

export default axiosClient;
