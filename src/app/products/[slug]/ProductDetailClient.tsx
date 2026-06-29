'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ShoppingCart, Heart, Star, Box, Layers, ArrowLeft, ChevronRight } from 'lucide-react';
import { useCartStore } from '../../../store/useCartStore';
import { useWishlistStore } from '../../../store/useWishlistStore';
import { useAuthStore } from '../../../store/useAuthStore';
import ProductCard from '../../../components/ProductCard';
import { apiRequest } from '../../../utils/api';

// Lazy load heavy 3D components
const Product3DViewer = dynamic(() => import('../../../components/Product3DViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] glassmorphism rounded-2xl border border-white/10 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
    </div>
  )
});

const WebARViewer = dynamic(() => import('../../../components/WebARViewer'), {
  ssr: false,
  loading: () => null,
});

interface Review {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  model3dUrl?: string;
  arEnabled: boolean;
  variants: { name: string; options: string[] }[];
  ratings: Review[];
  avgRating: number;
  tags: string[];
}

export default function ProductDetailClient({ product, recommendations }: {
  product: Product;
  recommendations: Product[];
}) {
  const { addItem, openCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'3d' | 'ar' | 'reviews'>('3d');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const favorited = isInWishlist(product._id);

  const handleVariantSelect = (variantName: string, option: string) => {
    setSelectedVariants((prev) => ({ ...prev, [variantName]: option }));
  };

  const handleAddToCart = () => {
    const variantString = Object.entries(selectedVariants)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ') || 'Standard';

    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || '',
      variant: variantString,
    }, quantity);

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) return;
    await toggleWishlist(product);
  };

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white pb-20">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 mb-10">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/products" className="hover:text-white transition-colors">Products</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href={`/products?category=${product.category}`} className="hover:text-white transition-colors">{product.category}</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-300 truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left: Image Gallery */}
          <div className="flex flex-col gap-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden glassmorphism border border-white/10">
              <Image
                src={product.images[selectedImage] || '/placeholder.png'}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-18 h-18 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImage === idx
                        ? 'border-cyan-400 scale-105'
                        : 'border-white/10 hover:border-white/40'
                    }`}
                  >
                    <Image src={img} alt="" width={72} height={72} className="object-cover w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div className="flex flex-col gap-7">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400/80 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
                  {product.category}
                </span>
                {product.arEnabled && (
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-400 bg-violet-500/10 border border-violet-500/20 rounded-full">
                    AR Ready
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight leading-snug">{product.name}</h1>
              
              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.round(product.avgRating) ? 'fill-current' : 'opacity-30'}`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-400">
                  {product.avgRating > 0 ? `${product.avgRating.toFixed(1)} (${product.ratings.length} reviews)` : 'No reviews yet'}
                </span>
              </div>
            </div>

            <p className="text-gray-300 leading-relaxed text-sm">{product.description}</p>

            <div className="text-4xl font-extrabold text-white">${product.price.toFixed(2)}</div>

            {/* Variants */}
            {product.variants.map((variant) => (
              <div key={variant.name}>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">{variant.name}</p>
                <div className="flex flex-wrap gap-2">
                  {variant.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleVariantSelect(variant.name, opt)}
                      id={`variant-${variant.name.toLowerCase()}-${opt.toLowerCase().replace(/\s+/g, '-')}`}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        selectedVariants[variant.name] === opt
                          ? 'bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-500/20'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/30'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Qty + CTA */}
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-2">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-gray-400 hover:text-white transition-colors font-bold">−</button>
                <span className="text-base font-bold w-6 text-center">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="text-gray-400 hover:text-white transition-colors font-bold">+</button>
              </div>

              <button
                onClick={handleAddToCart}
                id="product-detail-add-to-cart"
                className={`flex-1 py-3.5 font-bold rounded-full flex items-center justify-center gap-2 transition-all tracking-wide shadow-lg text-sm ${
                  addedToCart
                    ? 'bg-emerald-600 shadow-emerald-500/20 scale-95'
                    : 'bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 shadow-violet-600/20 hover:shadow-violet-600/40'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
              </button>

              <button
                onClick={handleWishlist}
                id="product-detail-wishlist-btn"
                className={`p-3.5 rounded-full border transition-all ${
                  favorited
                    ? 'bg-red-500/20 border-red-500/40 text-red-400'
                    : 'border-white/10 hover:border-red-400/50 text-gray-400 hover:text-red-400 bg-white/5'
                }`}
              >
                <Heart className={`w-5 h-5 ${favorited ? 'fill-red-500' : ''}`} />
              </button>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[10px] font-medium tracking-wide text-gray-500 bg-white/3 border border-white/5 rounded-full capitalize">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: 3D / AR / Reviews */}
        <div className="mt-16">
          <div className="flex gap-2 mb-6 border-b border-white/10 pb-px">
            {([
              { key: '3d', label: '3D Viewer', icon: <Box className="w-4 h-4" /> },
              { key: 'ar', label: 'View in AR', icon: <Layers className="w-4 h-4" /> },
              { key: 'reviews', label: `Reviews (${product.ratings.length})`, icon: <Star className="w-4 h-4" /> },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                id={`product-tab-${tab.key}`}
                className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px ${
                  activeTab === tab.key
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === '3d' && (
            <Product3DViewer modelUrl={product.model3dUrl} />
          )}

          {activeTab === 'ar' && (
            <WebARViewer modelUrl={product.model3dUrl} productName={product.name} />
          )}

          {activeTab === 'reviews' && (
            <div className="flex flex-col gap-4">
              {product.ratings.length === 0 ? (
                <p className="text-gray-500 text-center py-10">No reviews yet. Be the first to review this product!</p>
              ) : (
                product.ratings.map((review, idx) => (
                  <div key={idx} className="glassmorphism p-5 rounded-xl border border-white/8">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white uppercase">
                          {review.userName.charAt(0)}
                        </div>
                        <span className="text-sm font-semibold text-gray-300">{review.userName}</span>
                      </div>
                      <div className="flex text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'opacity-20'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed mt-1">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* AI Recommendations */}
        {recommendations.length > 0 && (
          <div className="mt-20">
            <div className="mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-400">You Might Also Like</span>
              <h2 className="text-2xl font-extrabold mt-2 tracking-tight">AI-Powered Recommendations</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.map((rec) => (
                <ProductCard key={rec._id} product={rec} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
