'use client';

import React from 'react';
import { useCartStore } from '../store/useCartStore';
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, getCartTotal } = useCartStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={closeCart}
      />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md transform transition-all duration-500 ease-in-out glassmorphism border-l border-white/10 text-white flex flex-col h-full shadow-2xl">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-semibold tracking-wide">Your Cart</h2>
            </div>
            <button 
              onClick={closeCart} 
              className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-white/5">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                <ShoppingBag className="w-16 h-16 text-gray-600 animate-pulse" />
                <p className="text-gray-400 font-medium">Your shopping cart is empty.</p>
                <button 
                  onClick={closeCart} 
                  className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 rounded-full text-sm font-semibold tracking-wide transition-all shadow-lg hover:shadow-violet-500/20"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={`${item.productId}-${item.variant}`} className="py-4 flex gap-4 items-start">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-900 border border-white/10 relative flex-shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between h-20">
                    <div>
                      <h3 className="font-medium text-sm line-clamp-1">{item.name}</h3>
                      {item.variant && (
                        <p className="text-xs text-gray-400 mt-0.5">{item.variant}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-full px-2.5 py-1">
                        <button
                          onClick={() => updateQuantity(item.productId, item.variant, item.quantity - 1)}
                          className="text-gray-400 hover:text-white p-0.5 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-semibold w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.variant, item.quantity + 1)}
                          className="text-gray-400 hover:text-white p-0.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-cyan-400">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          onClick={() => removeItem(item.productId, item.variant)}
                          className="text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout info */}
          {items.length > 0 && (
            <div className="border-t border-white/10 bg-black/40 px-6 py-6 flex flex-col gap-4">
              <div className="flex justify-between items-center text-gray-300">
                <span className="text-sm font-medium">Subtotal</span>
                <span className="text-xl font-bold text-white">${getCartTotal().toFixed(2)}</span>
              </div>
              <p className="text-xs text-gray-400 leading-normal">
                Shipping and taxes calculated at checkout. Safe and secure checkout processes.
              </p>
              <Link 
                href="/checkout" 
                onClick={closeCart}
                className="w-full text-center py-3.5 bg-violet-600 hover:bg-violet-700 hover:shadow-violet-600/20 shadow-lg text-white font-semibold rounded-full tracking-wide transition-all duration-300"
              >
                Proceed to Checkout
              </Link>
              <button
                onClick={closeCart}
                className="w-full text-center py-2.5 bg-transparent border border-white/10 hover:bg-white/5 text-gray-300 hover:text-white text-sm font-semibold rounded-full transition-all"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
