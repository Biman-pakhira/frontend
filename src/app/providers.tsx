'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../store/useAuthStore';
import { useWishlistStore } from '../store/useWishlistStore';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: false,
      },
    },
  }));

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Initialize Auth Session
    useAuthStore.getState().initialize();
    setMounted(true);
  }, []);

  // Fetch wishlist once user is authenticated and store is hydrated
  useEffect(() => {
    const authStore = useAuthStore.getState();
    if (authStore.isAuthenticated) {
      useWishlistStore.getState().fetchWishlist();
    }
  }, [mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
