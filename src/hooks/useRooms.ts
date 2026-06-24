import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, endpoints, handleApiResponse, buildPaginationParams } from '../config/api';
import { RoomResponse, RoomSearchParams, PageResponse, RoomRequest } from '../types/api';
import toast from 'react-hot-toast';

// Get all rooms with pagination and filters
export const useRooms = (params: Partial<RoomSearchParams> = {}) => {
  return useQuery({
    queryKey: ['rooms', params],
    queryFn: async (): Promise<PageResponse<RoomResponse>> => {
      const queryParams = buildPaginationParams({
        page: params.page || 0,
        size: params.size || 10, // Match backend default
        sortBy: params.sortBy || 'id', // Use 'id' as safe default, or 'createdAt', 'name', 'pricePerNight'
        sortDir: params.sortDir || 'asc', // Match backend default
      });
      
      const response = await api.get(`${endpoints.client.rooms}?${queryParams}`);
      return handleApiResponse(response);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Search rooms with availability
export const useRoomSearch = (searchParams: RoomSearchParams) => {
  return useQuery({
    queryKey: ['room-search', searchParams],
    queryFn: async (): Promise<PageResponse<RoomResponse>> => {
      const params = new URLSearchParams();
      
      if (searchParams.checkIn) params.set('checkIn', searchParams.checkIn);
      if (searchParams.checkOut) params.set('checkOut', searchParams.checkOut);
      if (searchParams.guests) params.set('guests', searchParams.guests.toString());
      if (searchParams.roomType) params.set('roomType', searchParams.roomType);
      if (searchParams.minPrice) params.set('minPrice', searchParams.minPrice.toString());
      if (searchParams.maxPrice) params.set('maxPrice', searchParams.maxPrice.toString());
      
      // Use backend defaults for search endpoint
      params.set('page', (searchParams.page || 0).toString());
      params.set('size', (searchParams.size || 10).toString());
      params.set('sortBy', searchParams.sortBy || 'pricePerNight'); // Match backend default for search
      params.set('sortDir', searchParams.sortDir || 'asc'); // Match backend default
      
      const response = await api.get(`${endpoints.client.roomSearch}?${params.toString()}`);
      return handleApiResponse(response);
    },
    enabled: !!(searchParams.checkIn && searchParams.checkOut && searchParams.guests),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Get single room by ID
export const useRoom = (roomId: number) => {
  return useQuery({
    queryKey: ['room', roomId],
    queryFn: async (): Promise<RoomResponse> => {
      const response = await api.get(endpoints.client.roomById(roomId));
      return handleApiResponse(response);
    },
    enabled: !!roomId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Admin: Create room
export const useCreateRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (roomData: RoomRequest): Promise<RoomResponse> => {
      const response = await api.post(endpoints.admin.rooms, roomData);
      return handleApiResponse(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Room created successfully! 🏠');
    },
    onError: (error: any) => {
      console.error('Failed to create room:', error);
    },
  });
};

// Admin: Update room
export const useUpdateRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: RoomRequest }): Promise<RoomResponse> => {
      const response = await api.put(endpoints.admin.roomById(id), data);
      return handleApiResponse(response);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['room', data.id] });
      toast.success('Room updated successfully! ✨');
    },
    onError: (error: any) => {
      console.error('Failed to update room:', error);
    },
  });
};

// Admin: Delete room
export const useDeleteRoom = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (roomId: number): Promise<void> => {
      await api.delete(endpoints.admin.roomById(roomId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      toast.success('Room deleted successfully');
    },
    onError: (error: any) => {
      console.error('Failed to delete room:', error);
    },
  });
};

// Search rooms with availability (time-based for hourly bookings)
export const useRoomSearchByTime = (searchParams: RoomSearchParams) => {
  return useQuery({
    queryKey: ['room-search-time', searchParams],
    queryFn: async (): Promise<PageResponse<RoomResponse>> => {
      const params = new URLSearchParams();
      
      if (searchParams.checkIn) params.set('checkIn', searchParams.checkIn);
      if (searchParams.checkOut) params.set('checkOut', searchParams.checkOut);
      if (searchParams.guests) params.set('guests', searchParams.guests.toString());
      if (searchParams.roomType) params.set('roomType', searchParams.roomType);
      if (searchParams.minPrice) params.set('minPrice', searchParams.minPrice.toString());
      if (searchParams.maxPrice) params.set('maxPrice', searchParams.maxPrice.toString());
      
      // Use backend defaults for search endpoint
      params.set('page', (searchParams.page || 0).toString());
      params.set('size', (searchParams.size || 10).toString());
      params.set('sortBy', searchParams.sortBy || 'pricePerNight');
      params.set('sortDir', searchParams.sortDir || 'asc');
      
      const response = await api.get(`${endpoints.client.roomSearchTime}?${params.toString()}`);
      return handleApiResponse(response);
    },
    enabled: !!(searchParams.checkIn && searchParams.checkOut && searchParams.guests),
    staleTime: 1 * 60 * 1000, // 1 minute (shorter for time-sensitive bookings)
  });
};

// Admin: Get all rooms (including inactive)
export const useAdminRooms = (params: { page?: number; size?: number; sortBy?: string; sortDir?: 'asc' | 'desc' } = {}) => {
  return useQuery({
    queryKey: ['admin-rooms', params],
    queryFn: async (): Promise<PageResponse<RoomResponse>> => {
      const queryParams = buildPaginationParams({
        page: params.page || 0,
        size: params.size || 20,
        sortBy: params.sortBy || 'createdAt',
        sortDir: params.sortDir || 'desc',
      });
      
      const response = await api.get(`${endpoints.admin.rooms}?${queryParams}`);
      return handleApiResponse(response);
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};