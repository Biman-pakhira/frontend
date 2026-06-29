import { create } from 'zustand';
import { apiRequest } from '../utils/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  wishlist: string[];
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  updateWishlistState: (wishlist: string[]) => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  loading: true,

  initialize: () => {
    if (typeof window === 'undefined') return;

    // Listen to global logout event from API interceptor
    window.addEventListener('auth-logout', () => {
      set({ user: null, isAuthenticated: false, loading: false });
    });

    const token = localStorage.getItem('accessToken');
    if (token) {
      get().fetchProfile();
    } else {
      set({ loading: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        data: { email, password },
      });

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);

      set({
        user: {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          wishlist: data.user.wishlist || [],
        },
        isAuthenticated: true,
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        data: { name, email, password },
      });

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);

      set({
        user: {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          wishlist: data.user.wishlist || [],
        },
        isAuthenticated: true,
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await apiRequest('/auth/logout', {
        method: 'POST',
        data: { refreshToken },
      });
    } catch (err) {
      // Proceed with local logout even if API fails
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },

  fetchProfile: async () => {
    try {
      const data = await apiRequest('/auth/profile');
      set({
        user: {
          id: data.user._id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          wishlist: data.user.wishlist || [],
        },
        isAuthenticated: true,
        loading: false,
      });
    } catch (err) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },

  updateWishlistState: (wishlist) => {
    const currentUser = get().user;
    if (currentUser) {
      set({
        user: {
          ...currentUser,
          wishlist,
        },
      });
    }
  },
}));
