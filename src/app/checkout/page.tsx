'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { apiRequest } from '../../utils/api';
import Link from 'next/link';
import Image from 'next/image';
import { Package, MapPin, CreditCard, Check, Lock, ChevronRight } from 'lucide-react';

type Step = 'cart' | 'shipping' | 'payment' | 'confirmation';

const STEPS: { id: Step; label: string; icon: React.ReactNode }[] = [
  { id: 'cart', label: 'Review', icon: <Package className="w-4 h-4" /> },
  { id: 'shipping', label: 'Shipping', icon: <MapPin className="w-4 h-4" /> },
  { id: 'payment', label: 'Payment', icon: <CreditCard className="w-4 h-4" /> },
  { id: 'confirmation', label: 'Confirmed', icon: <Check className="w-4 h-4" /> },
];

const CURRENT_STEP_INDEX: Record<Step, number> = {
  cart: 0, shipping: 1, payment: 2, confirmation: 3
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getCartTotal, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();

  const [currentStep, setCurrentStep] = useState<Step>('cart');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');

  const [shipping, setShipping] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex flex-col items-center justify-center gap-6 text-white px-6">
        <Lock className="w-16 h-16 text-violet-400/50" />
        <h1 className="text-3xl font-extrabold">Sign In Required</h1>
        <p className="text-gray-400 text-sm text-center">Please sign in to complete your purchase.</p>
        <Link href="/login" className="px-8 py-3.5 bg-violet-600 hover:bg-violet-700 rounded-full font-bold transition-all shadow-lg">
          Sign In
        </Link>
      </div>
    );
  }

  if (items.length === 0 && currentStep !== 'confirmation') {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex flex-col items-center justify-center gap-6 text-white px-6">
        <Package className="w-16 h-16 text-gray-600" />
        <h1 className="text-3xl font-extrabold">Your cart is empty</h1>
        <p className="text-gray-400 text-sm">Add some products before checking out.</p>
        <Link href="/products" className="px-8 py-3.5 bg-violet-600 hover:bg-violet-700 rounded-full font-bold transition-all shadow-lg">
          Shop Now
        </Link>
      </div>
    );
  }

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipping.street || !shipping.city || !shipping.state || !shipping.zipCode) {
      setError('Please fill in all required fields');
      return;
    }
    setError('');
    setCurrentStep('payment');
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      const orderData = {
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          variant: item.variant,
        })),
        shippingAddress: shipping,
      };

      const checkoutRes = await apiRequest('/orders/checkout', {
        method: 'POST',
        data: orderData,
      });

      // For mock Stripe or real — confirm payment
      const confirmRes = await apiRequest('/orders/confirm-payment', {
        method: 'POST',
        data: { orderId: checkoutRes.orderId },
      });

      setOrderId(checkoutRes.orderId);
      clearCart();
      setCurrentStep('confirmation');
    } catch (err: any) {
      setError(err.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const total = getCartTotal();

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white px-6 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Steps Header */}
        <div className="flex items-center justify-between mb-12">
          {STEPS.map((step, idx) => {
            const current = CURRENT_STEP_INDEX[currentStep];
            const isCompleted = idx < current;
            const isActive = idx === current;
            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : isActive
                        ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/30'
                        : 'border-white/10 text-gray-600'
                  }`}>
                    {isCompleted ? <Check className="w-4 h-4" /> : step.icon}
                  </div>
                  <span className={`text-xs font-semibold tracking-wide ${isActive ? 'text-violet-400' : isCompleted ? 'text-emerald-400' : 'text-gray-600'}`}>
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mx-3 transition-all ${idx < current ? 'bg-emerald-500' : 'bg-white/10'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Step: Cart Review */}
        {currentStep === 'cart' && (
          <div className="glassmorphism rounded-3xl border border-white/10 p-8">
            <h2 className="text-2xl font-extrabold mb-6 tracking-tight">Review Your Cart</h2>
            <div className="divide-y divide-white/5">
              {items.map((item) => (
                <div key={`${item.productId}-${item.variant}`} className="py-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-900 relative flex-shrink-0">
                    <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.name}</p>
                    {item.variant && <p className="text-xs text-gray-400 mt-0.5">{item.variant}</p>}
                    <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-cyan-400">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-white/10 flex justify-between items-center">
              <span className="text-gray-300 font-medium">Total</span>
              <span className="text-2xl font-extrabold text-white">${total.toFixed(2)}</span>
            </div>
            <button
              onClick={() => setCurrentStep('shipping')}
              id="checkout-next-shipping"
              className="w-full mt-6 py-4 bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 font-bold rounded-xl tracking-wide transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              Continue to Shipping
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step: Shipping */}
        {currentStep === 'shipping' && (
          <div className="glassmorphism rounded-3xl border border-white/10 p-8">
            <h2 className="text-2xl font-extrabold mb-6 tracking-tight">Shipping Details</h2>
            <form onSubmit={handleShippingSubmit} className="space-y-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Street Address *</label>
                <input
                  type="text"
                  id="checkout-street"
                  value={shipping.street}
                  onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                  placeholder="123 Space Street"
                  className="w-full px-4 py-3 rounded-xl glassmorphism-input text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">City *</label>
                  <input
                    type="text"
                    id="checkout-city"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    placeholder="New York"
                    className="px-4 py-3 rounded-xl glassmorphism-input text-sm"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">State *</label>
                  <input
                    type="text"
                    id="checkout-state"
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                    placeholder="NY"
                    className="px-4 py-3 rounded-xl glassmorphism-input text-sm"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">ZIP Code *</label>
                  <input
                    type="text"
                    id="checkout-zip"
                    value={shipping.zipCode}
                    onChange={(e) => setShipping({ ...shipping, zipCode: e.target.value })}
                    placeholder="10001"
                    className="px-4 py-3 rounded-xl glassmorphism-input text-sm"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Country</label>
                  <select
                    id="checkout-country"
                    value={shipping.country}
                    onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                    className="px-4 py-3 rounded-xl glassmorphism-input text-sm"
                  >
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>Canada</option>
                    <option>Australia</option>
                    <option>Germany</option>
                    <option>India</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-2">
                <button type="button" onClick={() => setCurrentStep('cart')} className="flex-1 py-3.5 border border-white/10 hover:bg-white/5 rounded-xl font-semibold text-sm transition-all">
                  Back
                </button>
                <button type="submit" id="checkout-next-payment" className="flex-1 py-3.5 bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 font-bold rounded-xl transition-all shadow-lg">
                  Continue to Payment
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step: Payment */}
        {currentStep === 'payment' && (
          <div className="glassmorphism rounded-3xl border border-white/10 p-8">
            <h2 className="text-2xl font-extrabold mb-6 tracking-tight">Payment</h2>
            
            <div className="p-5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-400/90 text-xs leading-relaxed mb-6">
              <strong>Stripe Test Mode</strong> — This checkout uses mock payment processing. No real payment is taken.
              Use test card: <code>4242 4242 4242 4242</code> with any future expiry and CVC.
            </div>

            {/* Mock payment form */}
            <div className="space-y-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Card Number</label>
                <input
                  type="text"
                  defaultValue="4242 4242 4242 4242"
                  className="px-4 py-3 rounded-xl glassmorphism-input text-sm font-mono"
                  readOnly
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Expiry</label>
                  <input type="text" defaultValue="12/28" className="px-4 py-3 rounded-xl glassmorphism-input text-sm font-mono" readOnly />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">CVC</label>
                  <input type="text" defaultValue="123" className="px-4 py-3 rounded-xl glassmorphism-input text-sm font-mono" readOnly />
                </div>
              </div>

              <div className="mt-2 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-gray-400 font-medium text-sm">Order Total</span>
                <span className="text-2xl font-extrabold text-white">${total.toFixed(2)}</span>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setCurrentStep('shipping')} className="flex-1 py-3.5 border border-white/10 hover:bg-white/5 rounded-xl font-semibold text-sm transition-all">
                  Back
                </button>
                <button
                  onClick={handlePayment}
                  disabled={loading}
                  id="checkout-confirm-payment"
                  className="flex-1 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Place Order
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step: Confirmation */}
        {currentStep === 'confirmation' && (
          <div className="glassmorphism rounded-3xl border border-emerald-500/20 p-8 text-center flex flex-col items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center animate-pulse">
              <Check className="w-10 h-10 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Order Confirmed!</h2>
              <p className="text-gray-400 mt-2 text-sm">Thank you for your purchase. Your order is being processed.</p>
            </div>
            {orderId && (
              <div className="px-6 py-3 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-gray-500">Order ID</p>
                <p className="font-mono text-sm text-cyan-400 font-bold mt-1 break-all">{orderId}</p>
              </div>
            )}
            <div className="flex gap-4 mt-2">
              <Link href="/products" className="px-8 py-3.5 border border-white/15 hover:border-white/30 rounded-full font-bold text-sm transition-all">
                Continue Shopping
              </Link>
              <Link href="/" className="px-8 py-3.5 bg-violet-600 hover:bg-violet-700 rounded-full font-bold text-sm transition-all shadow-lg">
                Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
