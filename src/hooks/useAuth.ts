import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, endpoints, handleApiResponse } from '../config/api';
import { LoginRequest, RegisterRequest, AuthResponse, UserResponse } from '../types/api';
import { authStore } from '../stores/authStore';
import toast from 'react-hot-toast';

// Login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (credentials: LoginRequest): Promise<AuthResponse> => {
      const response = await api.post(endpoints.auth.login, credentials);
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      authStore.getState().login(data);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Welcome back! 🍄');
    },
    onError: (error: any) => {
      console.error('Login failed:', error);
    },
  });
};

// Register mutation
export const useRegister = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (userData: RegisterRequest): Promise<AuthResponse> => {
      const response = await api.post(endpoints.auth.register, userData);
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      authStore.getState().login(data);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Welcome to Mushroom Homestay! 🎉');
    },
    onError: (error: any) => {
      console.error('Registration failed:', error);
    },
  });
};

// Logout mutation
export const useLogout = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      await api.post(endpoints.auth.logout);
    },
    onSuccess: () => {
      authStore.getState().logout();
      queryClient.clear();
      toast.success('Goodbye! See you soon 👋');
    },
    onError: (error: any) => {
      // Even if logout fails on server, clear local state
      authStore.getState().logout();
      queryClient.clear();
      console.error('Logout error:', error);
    },
  });
};

// Get user profile
export const useProfile = () => {
  const { isAuthenticated } = authStore();
  
  return useQuery({
    queryKey: ['profile'],
    queryFn: async (): Promise<UserResponse> => {
      const response = await api.get(endpoints.client.profile);
      return handleApiResponse(response);
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
    onSuccess: (data) => {
      authStore.getState().setUser(data);
    },
  });
};

// Update profile mutation
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (profileData: UpdateProfileRequest): Promise<UserResponse> => {
      const response = await api.put(endpoints.client.profile, profileData);
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      authStore.getState().setUser(data);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Profile updated successfully! ✨');
    },
    onError: (error: any) => {
      console.error('Profile update failed:', error);
    },
  });
};

// Get loyalty transactions
export const useLoyaltyTransactions = (page = 0, size = 10) => {
  const { isAuthenticated } = authStore();
  
  return useQuery({
    queryKey: ['loyalty-transactions', page, size],
    queryFn: async () => {
      const response = await api.get(endpoints.client.loyaltyTransactions, {
        params: { page, size },
      });
      return handleApiResponse(response);
    },
    enabled: isAuthenticated,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};