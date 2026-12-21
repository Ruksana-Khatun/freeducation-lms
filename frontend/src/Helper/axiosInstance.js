import axios from "axios";
import { getAuthToken, clearAuthData } from "./authUtils";

// Use the local backend during development unless an API URL is provided.
const API_BASE_URL =
  (import.meta.env.VITE_API_URL &&
    `${import.meta.env.VITE_API_URL.replace(/\/$/, "")}/api/v1`) ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api/v1"
    : "https://learning-system-mangment.onrender.com/api/v1");

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

// Request interceptor to add token to headers
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAuthToken();


    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {

    return Promise.reject(error);
  }
);

// Response interceptor to handle authentication errors
axiosInstance.interceptors.response.use(
  (response) => {

    return response;
  },
  (error) => {


    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {

      clearAuthData();
      // You might want to redirect to login page here
      // window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
