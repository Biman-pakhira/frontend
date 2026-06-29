import { create } from 'zustand';
import { apiRequest } from '../utils/api';
import { useAuthStore } from './useAuthStore';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  images: string[];
  avgRating: number;
}

interface WishlistState {
  items: Product[];
  loading: boolean;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  loading: false,

  fetchWishlist: async () => {
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) return;

    set({ loading: true });
    try {
      const data = await apiRequest('/auth/wishlist');
      set({ items: data.wishlist || [], loading: false });
    } catch (error) {
      set({ loading: false });
    }
  },

  toggleWishlist: async (product) => {
    const { isAuthenticated, updateWishlistState, user } = useAuthStore.getState();
    
    // If not authenticated, we don't save to database (or can mock locally)
    if (!isAuthenticated) {
      throw new Error('Please login to add products to your wishlist.');
    }

    try {
      const data = await apiRequest('/auth/wishlist', {
        method: 'POST',
        data: { productId: product._id },
      });

      // Update the user's wishlist IDs list in Auth Store
      updateWishlistState(data.wishlist);

      // Refresh items list
      const items = get().items;
      const index = items.findIndex((item) => item._id === product._id);
      let added = false;

      if (index === -1) {
        set({ items: [...items, product] });
        added = true;
      } else {
        set({ items: items.filter((item) => item._id !== product._id) });
        added = false;
      }

      return added;
    } catch (error) {
      throw error;
    }
  },

  isInWishlist: (productId) => {
    const { user } = useAuthStore.getState();
    if (!user) return false;
    return user.wishlist.includes(productId);
  },
}));
