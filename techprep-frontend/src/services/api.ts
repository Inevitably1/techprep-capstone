import axios from 'axios';
import { message } from 'antd';

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true, // Include cookies for session-based auth
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: any) => {
    const { data } = response;
    
    // Check if response is successful
    if (data.code === 0) {
      return response;
    } else {
      // Show error message
      message.error(data.message || 'Request failed');
      return Promise.reject(new Error(data.message || 'Request failed'));
    }
  },
  (error) => {
    // Handle network errors
    if (error.response) {
      const { status, data } = error.response;

      if (status === 401) {
        // Only show message and redirect for non-getCurrentUser requests
        if (!error.config?.url?.includes('/user/get/login')) {
          message.error('Please login first');
          window.location.href = '/login';
        }
      } else if (status === 403) {
        message.error('Access denied');
        window.location.href = '/';
      } else {
        message.error(data?.message || `Request failed with status ${status}`);
      }
    } else if (error.request) {
      // Only show network error for non-getCurrentUser requests
      if (!error.config?.url?.includes('/user/get/login')) {
        message.error('Network error, please try again');
      }
    } else {
      message.error('Request failed');
    }

    return Promise.reject(error);
  }
);

export default api;
