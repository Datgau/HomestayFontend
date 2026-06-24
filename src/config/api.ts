import axios, { AxiosError, AxiosResponse } from 'axios';
import { ApiResponse, ApiError } from '../types/api';
import { authStore } from '../stores/authStore';
import toast from 'react-hot-toast';

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
export const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8080/ws';

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = authStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    return response;
  },
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config;

    // Handle 401 errors (token expired)
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      // Check if this is a public endpoint that shouldn't require auth
      const publicEndpoints = [
        '/api/client/rooms',
        '/api/client/reviews/room',
        '/api/auth'
      ];
      
      const isPublicEndpoint = publicEndpoints.some(endpoint => 
        originalRequest.url?.includes(endpoint)
      );

      // If it's a public endpoint, don't try to refresh token, just return the error
      if (isPublicEndpoint) {
        return Promise.reject(error);
      }

      try {
        const refreshToken = authStore.getState().refreshToken;
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, null, {
            params: { refreshToken },
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          authStore.getState().setTokens(accessToken, newRefreshToken);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        authStore.getState().logout();
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    }

    // Handle other errors
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.message) {
      toast.error(error.message);
    } else {
      toast.error('An unexpected error occurred');
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const endpoints = {
  // Auth
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    refresh: '/api/auth/refresh',
    logout: '/api/auth/logout',
  },
  
  // Client endpoints
  client: {
    rooms: '/api/client/rooms',
    roomSearch: '/api/client/rooms/search',
    roomSearchTime: '/api/client/rooms/search/time', // New endpoint for time-based search
    roomById: (id: number) => `/api/client/rooms/${id}`,
    
    bookings: '/api/client/bookings',
    bookingById: (id: number) => `/api/client/bookings/${id}`,
    cancelBooking: (id: number) => `/api/client/bookings/${id}/cancel`,
    
    reviews: '/api/client/reviews',
    roomReviews: (roomId: number) => `/api/client/reviews/room/${roomId}`,
    myReviews: '/api/client/reviews/my-reviews',
    deleteReview: (id: number) => `/api/client/reviews/${id}`,
    
    profile: '/api/client/profile',
    loyaltyTransactions: '/api/client/profile/loyalty-transactions',
  },
  
  // Admin endpoints
  admin: {
    dashboard: '/api/admin/dashboard/stats',
    
    rooms: '/api/admin/rooms',
    roomById: (id: number) => `/api/admin/rooms/${id}`,
    
    bookings: '/api/admin/bookings',
    updateBookingStatus: (id: number) => `/api/admin/bookings/${id}/status`,
    
    users: '/api/admin/users',
    toggleUserStatus: (id: number) => `/api/admin/users/${id}/toggle-status`,
    
    reviews: '/api/admin/reviews',
    toggleReviewVisibility: (id: number) => `/api/admin/reviews/${id}/toggle-visibility`,
  },
};

// Helper function to handle API responses
export const handleApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  if (response.data.success) {
    return response.data.data;
  } else {
    throw new Error(response.data.message || 'API request failed');
  }
};

// Helper function for pagination
export const buildPaginationParams = (params: {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}) => {
  const searchParams = new URLSearchParams();
  
  if (params.page !== undefined) searchParams.set('page', params.page.toString());
  if (params.size !== undefined) searchParams.set('size', params.size.toString());
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.sortDir) searchParams.set('sortDir', params.sortDir);
  
  return searchParams.toString();
};