import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || '/api/v1';
export const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('parksync_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('parksync_token')) {
    localStorage.removeItem('parksync_token');
    localStorage.removeItem('parksync_user');
    window.dispatchEvent(new Event('parksync:session-expired'));
  }
  return Promise.reject(error);
});

export const unwrap = (response) => response.data.data;
export const apiError = (error) => error.response?.data?.error || error.message || 'Something went wrong';

