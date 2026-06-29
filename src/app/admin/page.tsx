'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/useAuthStore';
import { apiRequest } from '../../utils/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { DollarSign, ShoppingBag, Users, MessageSquare, TrendingUp } from 'lucide-react';

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  pendingInquiries: number;
}

interface TrendPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface TopProduct {
  _id: string;
  name: string;
  quantity: number;
  revenue: number;
}

export default function AdminPage() {
  const { user, isAuthenticated, loading } = useAuthStore();
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [salesTrend, setSalesTrend] = useState<TrendPoint[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated || user?.role !== 'admin') {
        router.push('/login');
      } else {
        loadDashboard();
      }
    }
  }, [isAuthenticated, loading, user]);

  const loadDashboard = async () => {
    setDataLoading(true);
    try {
      const data = await apiRequest('/analytics/dashboard');
      setStats(data.stats);
      setSalesTrend(data.salesTrend || []);
      setTopProducts(data.topProducts || []);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setDataLoading(false);
    }
  };

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen bg-[#0A0E1A] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      icon: <DollarSign className="w-5 h-5 text-emerald-400" />,
      label: 'Total Revenue',
      value: `$${stats?.totalRevenue?.toLocaleString() || 0}`,
      color: 'emerald'
    },
    {
      icon: <ShoppingBag className="w-5 h-5 text-violet-400" />,
      label: 'Total Orders',
      value: stats?.totalOrders?.toLocaleString() || 0,
      color: 'violet'
    },
    {
      icon: <Users className="w-5 h-5 text-cyan-400" />,
      label: 'Total Customers',
      value: stats?.totalUsers?.toLocaleString() || 0,
      color: 'cyan'
    },
    {
      icon: <MessageSquare className="w-5 h-5 text-amber-400" />,
      label: 'Pending Inquiries',
      value: stats?.pendingInquiries?.toLocaleString() || 0,
      color: 'amber'
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-violet-400">Admin Dashboard</span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-2">Analytics Overview</h1>
          <p className="text-gray-400 text-sm mt-1">Welcome back, {user?.name}</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {statCards.map((card, idx) => (
            <div key={idx} className="glassmorphism rounded-2xl p-6 border border-white/8 flex flex-col gap-4">
              <div className={`w-11 h-11 rounded-xl bg-${card.color}-500/10 border border-${card.color}-500/20 flex items-center justify-center`}>
                {card.icon}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{card.label}</p>
                <p className="text-3xl font-extrabold text-white mt-1">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {/* Sales Trend Area Chart */}
          <div className="lg:col-span-2 glassmorphism rounded-2xl p-6 border border-white/8">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-base">Revenue Trend (Last 7 Days)</h3>
            </div>
            {salesTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={salesTrend} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} />
                  <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#7C3AED" fill="url(#revenueGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
                Seed the database and create test orders to see data.
              </div>
            )}
          </div>

          {/* Top Products Bar Chart */}
          <div className="glassmorphism rounded-2xl p-6 border border-white/8">
            <h3 className="font-bold text-base mb-6">Top Products</h3>
            {topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topProducts} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 10 }} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: '#6B7280', fontSize: 9 }} tickLine={false} width={80}
                    tickFormatter={(v) => v.length > 12 ? `${v.substring(0, 12)}...` : v}
                  />
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <Bar dataKey="quantity" fill="#06B6D4" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm text-center">
                No order data yet. Process orders to see top products.
              </div>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { href: '/products', label: 'Manage Products' },
            { href: '/inquiry', label: 'View Inquiries' },
            { href: '/', label: 'View Storefront' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="glassmorphism rounded-xl border border-white/8 py-4 px-6 text-sm font-semibold text-gray-300 hover:text-white hover:border-white/20 transition-all text-center"
            >
              {link.label} →
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
