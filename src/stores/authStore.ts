import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthResponse, UserResponse } from '../types/api';

interface AuthState {
  // State
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: UserResponse | null;
  isLoading: boolean;

  // Actions
  login: (authData: AuthResponse) => void;
  logout: () => void;
  setUser: (user: UserResponse) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setLoading: (loading: boolean) => void;
  updateUserPoints: (points: number) => void;
}

export const authStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      user: null,
      isLoading: false,

      // Actions
      login: (authData: AuthResponse) => {
        set({
          isAuthenticated: true,
          accessToken: authData.accessToken,
          refreshToken: authData.refreshToken,
          user: {
            id: authData.userId,
            email: authData.email,
            fullName: authData.fullName,
            role: authData.role,
            loyaltyPoints: 0, // Will be updated when profile is fetched
            isActive: true,
            createdAt: new Date().toISOString(),
          },
        });
      },

      logout: () => {
        set({
          isAuthenticated: false,
          accessToken: null,
          refreshToken: null,
          user: null,
        });
      },

      setUser: (user: UserResponse) => {
        set({ user });
      },

      setTokens: (accessToken: string, refreshToken: string) => {
        set({ accessToken, refreshToken });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      updateUserPoints: (points: number) => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              loyaltyPoints: points,
            },
          });
        }
      },
    }),
    {
      name: 'mushroom-auth',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    }
  )
);