import { useEffect, useRef, useCallback } from 'react';
import { authStore } from '../stores/authStore';
import { WS_BASE_URL } from '../config/api';
import { WebSocketMessage, BookingResponse } from '../types/api';
import toast from 'react-hot-toast';

export const useWebSocket = () => {
  const { isAuthenticated, user } = authStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    if (!isAuthenticated || wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const token = authStore.getState().accessToken;
      const wsUrl = `${WS_BASE_URL}?token=${encodeURIComponent(token || '')}`;
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        reconnectAttempts.current = 0;
        
        // Subscribe to user-specific topics
        if (user) {
          const subscribeMessage = {
            type: 'subscribe',
            data: {
              userId: user.id,
              topics: [
                `/topic/user/${user.id}/bookings`,
                '/topic/bookings/new',
                ...(user.role === 'ADMIN' ? ['/topic/admin/bookings'] : [])
              ]
            }
          };
          
          wsRef.current?.send(JSON.stringify(subscribeMessage));
        }
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        
        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          reconnectAttempts.current++;
          
          console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts.current})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }, [isAuthenticated, user]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    
    reconnectAttempts.current = 0;
  }, []);

  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'booking.new':
        handleNewBooking(message.data);
        break;
      
      case 'booking.status.updated':
        handleBookingStatusUpdate(message.data);
        break;
      
      case 'room.availability.changed':
        handleRoomAvailabilityChange(message.data);
        break;
      
      case 'user.points.updated':
        handleUserPointsUpdate(message.data);
        break;
      
      case 'notification':
        handleNotification(message.data);
        break;
      
      default:
        console.log('Unknown WebSocket message type:', message.type);
    }
  }, []);

  const handleNewBooking = useCallback((booking: BookingResponse) => {
    if (user?.role === 'ADMIN') {
      toast.success(`New booking from ${booking.userFullName}`, {
        duration: 6000,
        icon: '📅',
      });
    }
  }, [user?.role]);

  const handleBookingStatusUpdate = useCallback((data: { bookingId: number; status: string; userId: number }) => {
    if (data.userId === user?.id) {
      const statusMessages = {
        CONFIRMED: 'Your booking has been confirmed! 🎉',
        CHECKED_IN: 'Welcome! You have been checked in 🏠',
        CHECKED_OUT: 'Thank you for staying with us! 👋',
        CANCELLED: 'Your booking has been cancelled 😔',
      };
      
      const message = statusMessages[data.status as keyof typeof statusMessages] || 
                     `Your booking status has been updated to ${data.status}`;
      
      toast.success(message, {
        duration: 6000,
      });
    }
  }, [user?.id]);

  const handleRoomAvailabilityChange = useCallback((data: { roomId: number; available: boolean }) => {
    // Could trigger room list refresh or show availability updates
    console.log('Room availability changed:', data);
  }, []);

  const handleUserPointsUpdate = useCallback((data: { userId: number; points: number; change: number }) => {
    if (data.userId === user?.id) {
      authStore.getState().updateUserPoints(data.points);
      
      if (data.change > 0) {
        toast.success(`You earned ${data.change} loyalty points! 🍄`, {
          duration: 4000,
        });
      }
    }
  }, [user?.id]);

  const handleNotification = useCallback((data: { message: string; type: 'info' | 'success' | 'warning' | 'error' }) => {
    const toastFn = {
      info: toast,
      success: toast.success,
      warning: toast,
      error: toast.error,
    }[data.type] || toast;
    
    toastFn(data.message);
  }, []);

  // Send message through WebSocket
  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  }, []);

  // Connect when authenticated, disconnect when not
  useEffect(() => {
    if (isAuthenticated) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated, connect, disconnect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
    sendMessage,
    connect,
    disconnect,
  };
};