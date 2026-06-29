import React from 'react';
import Link from 'next/link';
import Hero3DCanvas from '../components/Hero3DCanvas';
import ProductCard from '../components/ProductCard';
import { Compass, ShoppingBag, Eye, Zap } from 'lucide-react';

async function getFeaturedProducts() {
  try {
    const res = await fetch('http://localhost:5050/api/products?limit=4', {
      next: { revalidate: 60 } // Cache for 60 seconds
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.products || [];
  } catch (error) {
    console.error('Failed to fetch featured products, using mock fallbacks:', error);
    return [];
  }
}

export default async function HomePage() {
  const products = await getFeaturedProducts();

  const features = [
    {
      icon: <Eye className="w-6 h-6 text-cyan-400" />,
      title: 'Interactive 3D Viewer',
      desc: 'Rotate, zoom, and inspect detailed materials of products from any angle before purchasing.'
    },
    {
      icon: <Compass className="w-6 h-6 text-violet-400" />,
      title: 'WebAR Placement',
      desc: 'Place products in your own living space using augmented reality directly from your browser.'
    },
    {
      icon: <ShoppingBag className="w-6 h-6 text-emerald-400" />,
      title: 'VR Virtual Showroom',
      desc: 'Walk around our virtual storefront shelf to browse products in a fully immersive 3D store.'
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-400" />,
      title: 'AI Recommendations',
      desc: 'Receive tailored recommendations computed from your browsing and purchase habits.'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen text-white">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-24 pb-12 overflow-hidden px-6">
        <div className="absolute inset-0 bg-radial-gradient from-violet-900/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          
          {/* Left Column: Copy */}
          <div className="flex flex-col gap-6 text-left max-w-xl">
            <span className="px-3.5 py-1.5 self-start text-[11px] font-bold uppercase tracking-widest bg-violet-600/10 text-violet-400 border border-violet-500/20 rounded-full">
              The Next-Gen Shopping Experience
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Step Into the <br />
              <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">
                Future of Shopping
              </span>
            </h1>
            <p className="text-gray-400 text-base md:text-lg leading-relaxed font-light">
              ImmersaShop fuses high-fidelity 3D rendering, browser-native WebAR, and an interactive VR showroom to give you full tactile visualization of products.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link
                href="/products"
                id="explore-products-hero-btn"
                className="px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 text-white font-bold rounded-full tracking-wide shadow-lg shadow-violet-600/20 hover:shadow-violet-600/40 hover:scale-105 transition-all text-center"
              >
                Explore 3D Products
              </Link>
              <Link
                href="/showroom"
                id="visit-showroom-hero-btn"
                className="px-8 py-4 bg-[#0A0E1A] hover:bg-white/5 border border-white/10 hover:border-cyan-400/50 text-gray-300 hover:text-white font-bold rounded-full tracking-wide transition-all text-center"
              >
                Visit VR Showroom
              </Link>
            </div>
          </div>

          {/* Right Column: 3D canvas */}
          <div className="relative flex justify-center items-center">
            <div className="absolute w-[350px] h-[350px] md:w-[500px] md:h-[500px] rounded-full bg-violet-500/5 blur-[120px] pointer-events-none" />
            <div className="absolute w-[350px] h-[350px] md:w-[500px] md:h-[500px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none delay-1000" />
            <Hero3DCanvas />
          </div>

        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 bg-black/20 border-y border-white/5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight">Features Built for Tomorrow</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              No App Store downloads required. Visualize everything instantly in standard web browsers on both desktop and mobile platforms.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <div key={idx} className="p-6 glassmorphism rounded-2xl flex flex-col gap-4 text-left border border-white/5">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold text-white tracking-wide">{feat.title}</h3>
                <p className="text-gray-400 text-xs leading-relaxed font-light">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-16 gap-4">
            <div className="text-left flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Featured Releases</span>
              <h2 className="text-3xl font-extrabold tracking-tight">Browse Spatial Catalog</h2>
            </div>
            <Link 
              href="/products"
              className="text-sm font-semibold text-violet-400 hover:text-violet-300 hover:underline transition-colors flex items-center gap-1"
            >
              View all products &rarr;
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-12 glassmorphism rounded-2xl border border-white/5">
              <p className="text-gray-400">Please seed the database by running <code className="text-cyan-400 font-mono text-xs">npm run seed</code> inside the backend folder to see products.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map((product: any) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
