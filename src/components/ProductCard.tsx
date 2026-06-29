'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Star, ShoppingCart, Eye } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useAuthStore } from '../store/useAuthStore';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  images: string[];
  avgRating: number;
  model3dUrl?: string;
  arEnabled?: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  
  const [wishlistError, setWishlistError] = useState('');
  const [isWishlisting, setIsWishlisting] = useState(false);

  const favorited = isInWishlist(product._id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      setWishlistError('Sign in to add to wishlist');
      setTimeout(() => setWishlistError(''), 2500);
      return;
    }

    setIsWishlisting(true);
    try {
      await toggleWishlist(product);
    } catch (err) {
      // Ignore
    } finally {
      setIsWishlisting(false);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Default variant options mapping
    const defaultVariant = 'Standard';

    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || '',
      variant: defaultVariant,
    }, 1);
  };

  return (
    <div 
      className="group relative glassmorphism rounded-2xl overflow-hidden flex flex-col h-full hover:border-cyan-400/40 transition-all duration-300"
      id={`product-card-${product._id}`}
    >
      {/* Product Image & Badges */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-950">
        <Image
          src={product.images[0] || '/placeholder.png'}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* 3D / AR badges */}
        {(product.model3dUrl || product.arEnabled) && (
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase bg-cyan-500/80 backdrop-blur-md text-black rounded-full flex items-center gap-1 shadow-md">
              <Eye className="w-3 h-3" />
              3D Interactive
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          disabled={isWishlisting}
          id={`wishlist-btn-${product._id}`}
          className="absolute top-3 right-3 p-2 rounded-full glassmorphism-light hover:bg-red-500/10 text-gray-400 hover:text-red-500 border border-white/10 hover:border-red-500/30 transition-all shadow-md"
        >
          <Heart className={`w-4 h-4 ${favorited ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Wishlist error overlay */}
        {wishlistError && (
          <div className="absolute inset-0 bg-[#0A0E1A]/90 flex items-center justify-center p-4 text-center text-xs font-semibold text-red-400 backdrop-blur-sm">
            {wishlistError}
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400/80 mb-1 block">
            {product.category}
          </span>
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-semibold text-base line-clamp-1 group-hover:text-cyan-400 transition-colors text-white tracking-wide">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="text-xs font-bold text-gray-300">
              {product.avgRating > 0 ? product.avgRating.toFixed(1) : 'No reviews'}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4">
          <span className="text-lg font-bold text-white">
            ${product.price.toFixed(2)}
          </span>

          <button
            onClick={handleAddToCart}
            id={`add-to-cart-btn-${product._id}`}
            className="p-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-all shadow-md shadow-violet-600/10 hover:shadow-violet-600/30 hover:scale-105 flex items-center justify-center"
            title="Add to Cart"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
