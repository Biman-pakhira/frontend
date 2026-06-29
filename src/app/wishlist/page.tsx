'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';

export default function WishlistPage() {
  const { items, fetchWishlist, toggleWishlist } = useWishlistStore();
  const { isAuthenticated, loading } = useAuthStore();
  const { addItem } = useCartStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated]);

  const handleMoveToCart = (product: any) => {
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || '',
      variant: 'Standard',
    }, 1);
    toggleWishlist(product);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex flex-col items-center justify-center gap-6 text-white px-6">
        <Heart className="w-16 h-16 text-red-500/50" />
        <h1 className="text-3xl font-extrabold">Your Wishlist</h1>
        <p className="text-gray-400 text-sm text-center max-w-sm">Sign in to save products to your wishlist and access them from any device.</p>
        <Link href="/login" className="px-8 py-3.5 bg-violet-600 hover:bg-violet-700 rounded-full font-bold tracking-wide transition-all shadow-lg">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-10">
          <Heart className="w-7 h-7 text-red-400 fill-red-400" />
          <h1 className="text-3xl font-extrabold tracking-tight">My Wishlist</h1>
          <span className="ml-2 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-gray-400">
            {items.length} items
          </span>
        </div>

        {items.length === 0 ? (
          <div className="glassmorphism rounded-3xl border border-white/5 flex flex-col items-center justify-center py-24 gap-6">
            <Heart className="w-16 h-16 text-gray-700" />
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-300">Your wishlist is empty</h3>
              <p className="text-gray-500 text-sm mt-2">Click the heart icon on any product to save it here.</p>
            </div>
            <Link href="/products" className="px-8 py-3 bg-violet-600 hover:bg-violet-700 rounded-full font-bold text-sm tracking-wide transition-all">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((product) => (
              <div key={product._id} className="glassmorphism rounded-2xl overflow-hidden border border-white/8 hover:border-red-400/20 transition-all group">
                <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden">
                  <Image
                    src={product.images[0] || '/placeholder.png'}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="p-4 flex flex-col gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400/70">{product.category}</span>
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-semibold text-sm mt-0.5 hover:text-cyan-400 transition-colors line-clamp-1">{product.name}</h3>
                    </Link>
                    <p className="text-base font-bold text-white mt-1">${product.price.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleMoveToCart(product)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-violet-600 hover:bg-violet-700 rounded-xl text-xs font-bold tracking-wide transition-all"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      onClick={() => toggleWishlist(product)}
                      className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
