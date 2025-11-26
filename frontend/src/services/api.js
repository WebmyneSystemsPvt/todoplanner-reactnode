import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token');
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorData = error.response?.data;
    if (errorData?.errors) {
      return Promise.reject(errorData);
    }
    return Promise.reject(errorData?.message || 'Something went wrong');
  }
);

export default api;
