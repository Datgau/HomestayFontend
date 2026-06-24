// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number; // Backend sends long, but JavaScript handles as number
  totalPages: number;
  last: boolean;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  address?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number; // Backend sends Long
  email: string;
  fullName: string;
  role: 'ADMIN' | 'USER'; // Backend sends Role enum
}

// User Types
export interface UserResponse {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  role: 'ADMIN' | 'USER'; // Backend uses Role enum
  loyaltyPoints: number; // Backend sends Integer
  isActive: boolean; // Backend sends Boolean (nullable), but we expect boolean
  createdAt: string; // Backend sends LocalDateTime, converted to ISO string
}

export interface UpdateProfileRequest {
  fullName?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
}

// Room Types
export type RoomType = 'SINGLE' | 'DOUBLE' | 'TWIN' | 'SUITE' | 'FAMILY' | 'DORMITORY';
export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'INACTIVE';

export interface RoomResponse {
  id: number;
  roomNumber: string;
  name: string;
  description?: string;
  roomType: RoomType;
  status: RoomStatus;
  pricePerNight: number; // Backend sends BigDecimal, converted to number
  pricePerHour: number; // Backend sends BigDecimal, converted to number (pricePerNight / 24)
  capacity: number; // Backend sends Integer
  amenities?: string;
  thumbnailUrl?: string;
  averageRating?: number; // Backend sends Double (nullable)
  totalReviews?: number; // Backend sends Integer (nullable)
  imageUrls: string[];
  createdAt: string; // Backend sends LocalDateTime, converted to ISO string
}

export interface RoomRequest {
  roomNumber: string;
  name: string;
  description?: string;
  roomType: RoomType;
  status?: RoomStatus;
  pricePerNight: number;
  capacity: number;
  amenities?: string;
  thumbnailUrl?: string;
}

export interface RoomSearchParams {
  checkIn: string; // Send as ISO datetime string (YYYY-MM-DDTHH:mm:ss)
  checkOut: string; // Send as ISO datetime string (YYYY-MM-DDTHH:mm:ss)
  guests: number; // Backend expects Integer
  bookingType?: 'hourly' | 'nightly'; // hourly (min 3h) or nightly (min 1 day)
  roomType?: RoomType;
  minPrice?: number; // Backend expects BigDecimal, send as number
  maxPrice?: number; // Backend expects BigDecimal, send as number
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

// Booking Types
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED' | 'PARTIALLY_PAID';

export interface BookingRequest {
  roomId: number; // Backend expects Long
  checkInDate: string; // Backend expects LocalDate, send as ISO date string (YYYY-MM-DD) - for backward compatibility
  checkOutDate: string; // Backend expects LocalDate, send as ISO date string (YYYY-MM-DD) - for backward compatibility
  checkInTime: string; // Backend expects LocalDateTime, send as ISO datetime string (YYYY-MM-DDTHH:mm:ss)
  checkOutTime: string; // Backend expects LocalDateTime, send as ISO datetime string (YYYY-MM-DDTHH:mm:ss)
  numGuests: number; // Backend expects Integer
  specialRequests?: string;
  pointsUsed?: number; // Backend expects Integer, defaults to 0
}

export interface BookingResponse {
  id: number;
  userId: number;
  userFullName: string;
  roomId: number;
  roomName: string;
  roomNumber: string;
  checkInDate: string; // Backend sends LocalDate, converted to ISO string - for backward compatibility
  checkOutDate: string; // Backend sends LocalDate, converted to ISO string - for backward compatibility
  checkInTime: string; // Backend sends LocalDateTime, converted to ISO string
  checkOutTime: string; // Backend sends LocalDateTime, converted to ISO string
  numGuests: number; // Backend sends Integer
  totalPrice: number; // Backend sends BigDecimal, converted to number
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  specialRequests?: string;
  pointsEarned: number; // Backend sends Integer
  pointsUsed: number; // Backend sends Integer
  createdAt: string; // Backend sends LocalDateTime, converted to ISO string
}

// Review Types
export interface ReviewRequest {
  bookingId: number; // Backend expects Long
  rating: number; // Backend expects Integer (1-5)
  comment?: string; // Backend validates max 1000 characters
}

export interface ReviewResponse {
  id: number;
  userId: number;
  userFullName: string;
  userAvatarUrl?: string;
  roomId: number;
  bookingId: number;
  rating: number; // Backend sends Integer
  comment?: string;
  isVisible: boolean; // Backend sends Boolean (nullable), but we expect boolean
  createdAt: string; // Backend sends LocalDateTime, converted to ISO string
}

// Dashboard Types
export interface DashboardResponse {
  totalUsers: number;
  totalRooms: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalRevenue: number;
}

// Loyalty Types
export interface LoyaltyTransaction {
  id: number;
  userId: number; // From user relationship
  bookingId?: number; // From booking relationship (nullable)
  points: number; // Backend sends Integer
  type: string;
  description?: string;
  balanceAfter: number; // Backend sends Integer
  createdAt: string; // From BaseEntity, LocalDateTime converted to ISO string
}

// WebSocket Types
export interface WebSocketMessage<T = any> {
  type: string;
  data: T;
}

export interface RoomAvailabilityMessage {
  roomId: number;
  available: boolean;
}

// Pagination Types
export interface PaginationParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

// Error Types
export interface ValidationError {
  [field: string]: string;
}

export interface ApiError {
  success: false;
  message: string;
  data?: ValidationError;
  timestamp: string;
}