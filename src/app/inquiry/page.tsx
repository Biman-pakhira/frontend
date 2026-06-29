'use client';

import React, { useState } from 'react';
import { Mail, User, MessageSquare, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { apiRequest } from '../../utils/api';

export default function InquiryPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiRequest('/inquiries', {
        method: 'POST',
        data: form,
      });
      setSuccess(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to send your message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white px-6 py-16">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12 flex flex-col gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Support</span>
          <h1 className="text-4xl font-extrabold tracking-tight">Contact & Inquiry</h1>
          <p className="text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
            Have a question about a product, need AR/VR technical help, or want to make a bulk inquiry? Reach us using the form below.
          </p>
        </div>

        {success ? (
          <div className="glassmorphism rounded-3xl border border-emerald-500/20 p-12 text-center flex flex-col items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-extrabold">Message Sent!</h2>
            <p className="text-gray-400 text-sm max-w-sm">Your inquiry has been received. Our team will get back to you within 24 hours.</p>
            <button
              onClick={() => setSuccess(false)}
              className="mt-2 px-8 py-3 bg-violet-600 hover:bg-violet-700 rounded-full font-bold text-sm transition-all"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <div className="glassmorphism rounded-3xl border border-white/10 p-8 shadow-2xl">
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Your Name *</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      name="name"
                      id="inquiry-name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Jane Doe"
                      className="w-full pl-11 pr-4 py-3 rounded-xl glassmorphism-input text-sm"
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      name="email"
                      id="inquiry-email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3 rounded-xl glassmorphism-input text-sm"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Subject *</label>
                <input
                  type="text"
                  name="subject"
                  id="inquiry-subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="AR compatibility question for Nebula Chair..."
                  className="w-full px-4 py-3 rounded-xl glassmorphism-input text-sm"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Message *</label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                  <textarea
                    name="message"
                    id="inquiry-message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Please describe your inquiry in detail..."
                    rows={5}
                    className="w-full pl-11 pr-4 py-3 rounded-xl glassmorphism-input text-sm resize-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                id="inquiry-submit-btn"
                className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 font-bold rounded-xl tracking-wide transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
