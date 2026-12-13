import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { usePageMeta } from '../hooks/usePageMeta';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  usePageMeta({
    title: 'Studio Admin Sign In | Solomon J',
    description: 'Private Live Ops and Product Analytics console for Solomon J Android App Studio.',
    path: '/admin-login',
    noindex: true,
  });

  useEffect(() => {
    async function checkSession() {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        navigate('/admin/dashboard');
      }
    }
    checkSession();
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message || 'Invalid admin credentials.');
      } else if (data?.session) {
        navigate('/admin/dashboard');
      }
    } catch {
      setErrorMsg('Unable to reach Supabase authentication service.');
    }
    setLoading(false);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-140px)] items-center justify-center overflow-hidden bg-zinc-50/70 px-5 py-16">
      <div
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -bottom-28 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        <div className="mb-5 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-500 transition-colors hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 font-mono text-[10.5px] font-semibold text-zinc-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            SUPABASE AUTH
          </span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl">
          {/* Obsidian Top Strip */}
          <div className="border-b border-zinc-800 bg-zinc-950 px-7 py-6 text-white sm:px-8">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-900 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="font-mono text-[10.5px] font-semibold tracking-widest text-zinc-400 uppercase">
              Solomon J Studio · Private
            </p>
            <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-white">
              Live Ops &amp; Analytics
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Manage releases, triage bug reports &amp; feature requests, reply to support messages, and monitor studio metrics.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 px-7 py-7 sm:px-8">
            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-zinc-600 uppercase"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="support@solomonj.com"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 pr-4 pl-10 text-sm text-zinc-950 transition-colors outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:ring-2 focus:ring-zinc-950/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block font-mono text-[11px] font-semibold tracking-wider text-zinc-600 uppercase"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 pr-11 pl-10 text-sm text-zinc-950 transition-colors outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:ring-2 focus:ring-zinc-950/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-zinc-800 disabled:opacity-60"
            >
              <span>{loading ? 'Signing in...' : 'Sign In to Console'}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
