'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';
import { Flame, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if already authenticated on load
  useEffect(() => {
    const token = localStorage.getItem('bbq_admin_token');
    if (token) {
      api.verifySession()
        .then(() => router.push('/admin'))
        .catch(() => {
          localStorage.removeItem('bbq_admin_token');
        });
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validations
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await api.login({ email, password });
      
      // Store JWT token
      localStorage.setItem('bbq_admin_token', response.accessToken);
      
      // Redirect to dashboard
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 text-zinc-100 selection:bg-orange-500 selection:text-white">
      {/* Back to menu button */}
      <Link
        href="/"
        className="absolute top-6 left-6 inline-flex items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-900/40 px-3.5 py-2 text-xs font-bold text-zinc-400 hover:text-white hover:border-zinc-800 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Menu
      </Link>

      <div className="relative w-full max-w-md">
        {/* Background glow decorator */}
        <div className="absolute -top-12 -left-12 h-48 w-48 rounded-full bg-orange-600/10 blur-3xl opacity-60" />
        <div className="absolute -bottom-12 -right-12 h-48 w-48 rounded-full bg-orange-500/10 blur-3xl opacity-60" />

        {/* Card Panel */}
        <div className="relative rounded-2xl border border-zinc-900 bg-zinc-900/40 p-8 shadow-2xl backdrop-blur-md">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600/10 border border-orange-500/20 text-orange-500 shadow-[0_0_20px_rgba(234,88,12,0.2)]">
              <Flame className="h-6 w-6 fill-orange-500/10" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white uppercase">
              Admin Console
            </h2>
            <p className="mt-1.5 text-xs text-zinc-500 font-semibold uppercase tracking-wider">
              Smokey Grill Digital Menu
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs font-medium text-red-400">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bbqmenu.com"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all duration-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 transition-all duration-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-sm font-bold text-white shadow-lg shadow-orange-600/10 hover:bg-orange-500 active:scale-[0.98] disabled:opacity-50 disabled:scale-100 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                'Secure Sign In'
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
