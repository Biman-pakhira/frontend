'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { ShoppingBag, Heart, Menu, X, LogOut, User as UserIcon, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { getItemCount, openCart } = useCartStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/products' },
    { name: 'VR Showroom', path: '/showroom' },
    { name: 'Inquiries', path: '/inquiry' },
  ];

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#0A0E1A]/70 backdrop-blur-md border-b border-white/5 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-md shadow-violet-500/20 group-hover:scale-105 transition-all">
            I
          </div>
          <span className="font-bold text-xl tracking-tight text-white group-hover:text-cyan-400 transition-colors">
            Immersa<span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">Shop</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.path || (link.path !== '/' && pathname.startsWith(link.path));
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`text-sm font-medium tracking-wide transition-all ${
                  isActive 
                    ? 'text-cyan-400 font-semibold' 
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Right Side Icons */}
        <div className="flex items-center gap-4">
          
          {/* Wishlist */}
          <Link 
            href="/wishlist" 
            className="p-2 text-gray-300 hover:text-red-400 transition-colors relative"
            title="Wishlist"
          >
            <Heart className={`w-5 h-5 ${pathname === '/wishlist' ? 'fill-red-500 text-red-500' : ''}`} />
            {user && user.wishlist && user.wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-ping" />
            )}
          </Link>

          {/* Cart Bag */}
          <button 
            onClick={openCart} 
            className="p-2 text-gray-300 hover:text-cyan-400 transition-colors relative"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {getItemCount() > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-violet-600 text-white font-bold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-[#0A0E1A]">
                {getItemCount()}
              </span>
            )}
          </button>

          {/* Profile Menu */}
          <div className="relative">
            {isAuthenticated && user ? (
              <div>
                <button
                  onClick={toggleProfileMenu}
                  className="flex items-center gap-1.5 p-1 rounded-full border border-white/10 hover:border-cyan-400/50 bg-white/5 transition-all"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-800 flex items-center justify-center text-xs font-bold text-white uppercase">
                    {user.name.charAt(0)}
                  </div>
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-3 w-56 glassmorphism border border-white/10 rounded-xl py-2 shadow-xl text-white">
                    <div className="px-4 py-2.5 border-b border-white/5">
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className="text-sm font-semibold truncate mt-0.5">{user.name}</p>
                    </div>
                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 hover:bg-white/5 text-sm transition-colors text-cyan-400"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-500/10 text-red-400 text-sm transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden md:block px-5 py-2 text-xs font-semibold tracking-wide border border-white/15 hover:border-cyan-400/50 hover:text-cyan-400 bg-white/5 rounded-full transition-all"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="p-2 text-gray-300 hover:text-white md:hidden transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Links Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden w-full bg-[#0A0E1A]/95 border-b border-white/5 py-4 px-6 flex flex-col gap-4 animate-fadeIn">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`text-base font-medium transition-colors ${
                pathname === link.path ? 'text-cyan-400 font-semibold' : 'text-gray-300 hover:text-white'
              }`}
            >
              {link.name}
            </Link>
          ))}
          {!isAuthenticated && (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2.5 mt-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-full text-sm transition-all"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
