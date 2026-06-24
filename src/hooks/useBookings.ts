import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, endpoints, handleApiResponse, buildPaginationParams } from '../config/api';
import { BookingResponse, BookingRequest, PageResponse, BookingStatus } from '../types/api';
import toast from 'react-hot-toast';

// Get user's bookings
export const useBookings = (params: { page?: number; size?: number; status?: BookingStatus } = {}) => {
  return useQuery({
    queryKey: ['bookings', params],
    queryFn: async (): Promise<PageResponse<BookingResponse>> => {
      const queryParams = buildPaginationParams({
        page: params.page || 0,
        size: params.size || 10,
        sortBy: 'createdAt',
        sortDir: 'desc',
      });
      
      const searchParams = new URLSearchParams(queryParams);
      if (params.status) {
        searchParams.set('status', params.status);
      }
      
      const response = await api.get(`${endpoints.client.bookings}?${searchParams.toString()}`);
      return handleApiResponse(response);
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Get single booking by ID
export const useBooking = (bookingId: number) => {
  return useQuery({
    queryKey: ['booking', bookingId],
    queryFn: async (): Promise<BookingResponse> => {
      const response = await api.get(endpoints.client.bookingById(bookingId));
      return handleApiResponse(response);
    },
    enabled: !!bookingId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Create new booking
export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (bookingData: BookingRequest): Promise<BookingResponse> => {
      // Prepare booking data with both date and time formats for backward compatibility
      const requestData = {
        ...bookingData,
        // Extract date from datetime for backward compatibility
        checkInDate: bookingData.checkInTime ? bookingData.checkInTime.split('T')[0] : bookingData.checkInDate,
        checkOutDate: bookingData.checkOutTime ? bookingData.checkOutTime.split('T')[0] : bookingData.checkOutDate,
      };
      
      const response = await api.post(endpoints.client.bookings, requestData);
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] }); // Refresh room availability
      toast.success(`Booking created successfully! 🎉 Booking ID: ${data.id}`);
    },
    onError: (error: any) => {
      console.error('Failed to create booking:', error);
    },
  });
};

// Cancel booking
export const useCancelBooking = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (bookingId: number): Promise<BookingResponse> => {
      const response = await api.put(endpoints.client.cancelBooking(bookingId));
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', data.id] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] }); // Refresh room availability
      toast.success('Booking cancelled successfully');
    },
    onError: (error: any) => {
      console.error('Failed to cancel booking:', error);
    },
  });
};

// Admin: Get all bookings
export const useAdminBookings = (params: { 
  page?: number; 
  size?: number; 
  status?: BookingStatus;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
} = {}) => {
  return useQuery({
    queryKey: ['admin-bookings', params],
    queryFn: async (): Promise<PageResponse<BookingResponse>> => {
      const queryParams = buildPaginationParams({
        page: params.page || 0,
        size: params.size || 20,
        sortBy: params.sortBy || 'createdAt',
        sortDir: params.sortDir || 'desc',
      });
      
      const searchParams = new URLSearchParams(queryParams);
      if (params.status) {
        searchParams.set('status', params.status);
      }
      
      const response = await api.get(`${endpoints.admin.bookings}?${searchParams.toString()}`);
      return handleApiResponse(response);
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

// Admin: Update booking status
export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: number; status: BookingStatus }): Promise<BookingResponse> => {
      // Backend expects status as query parameter, not in body
      const response = await api.put(`${endpoints.admin.updateBookingStatus(bookingId)}?status=${status}`);
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking', data.id] });
      toast.success(`Booking status updated to ${data.status}`);
    },
    onError: (error: any) => {
      console.error('Failed to update booking status:', error);
    },
  });
};