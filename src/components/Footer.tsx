import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-[#070B14] border-t border-white/5 text-gray-400 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-md">
              I
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              Immersa<span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">Shop</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed">
            The next generation of e-commerce. Browse, interact, and visualize products in your space using WebAR & VR.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Shop</h4>
          <ul className="flex flex-col gap-2.5 text-sm">
            <li><Link href="/products?category=Furniture" className="hover:text-cyan-400 transition-colors">Furniture</Link></li>
            <li><Link href="/products?category=Electronics" className="hover:text-cyan-400 transition-colors">Electronics</Link></li>
            <li><Link href="/products?category=Footwear" className="hover:text-cyan-400 transition-colors">Footwear</Link></li>
            <li><Link href="/products?category=Decor" className="hover:text-cyan-400 transition-colors">Decor</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Platform</h4>
          <ul className="flex flex-col gap-2.5 text-sm">
            <li><Link href="/showroom" className="hover:text-cyan-400 transition-colors">VR Showroom</Link></li>
            <li><Link href="/products" className="hover:text-cyan-400 transition-colors">Interactive 3D Catalog</Link></li>
            <li><Link href="/inquiry" className="hover:text-cyan-400 transition-colors">Contact Support</Link></li>
            <li><Link href="/login" className="hover:text-cyan-400 transition-colors">My Account</Link></li>
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Subscribe</h4>
          <p className="text-sm leading-relaxed">Join our mailing list to receive updates on new 3D releases.</p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 text-xs rounded-full bg-white/5 border border-white/10 focus:outline-none focus:border-cyan-400 text-white transition-all"
            />
            <button className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-full text-xs font-semibold tracking-wide transition-all">
              Join
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
        <p>&copy; {new Date().getFullYear()} ImmersaShop. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">AR Support Docs</a>
        </div>
      </div>
    </footer>
  );
}
