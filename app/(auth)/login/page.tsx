// app/(auth)/login/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { loginUser, loginDemoUser } from '@/app/actions/auth';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);
      const res = await loginUser(formData);
      if (res?.error) {
        setError(res.error);
      } else if (res?.success) {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    setError('');
    try {
      const res = await loginDemoUser();
      if (res?.error) {
        setError(res.error);
      } else if (res?.success) {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Unable to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  const busy = loading || demoLoading;

  return (
    <div className="min-h-screen bg-[#0c0d10] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-950 flex items-center justify-center font-mono text-xs font-semibold tracking-tighter">
            NX
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">NexaERP</span>
        </div>

        {/* Card */}
        <div className="bg-[#121419] border border-[#232730] rounded-lg p-6">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">Sign in</h1>
            <p className="text-xs text-zinc-400 mt-1">Enter your workspace credentials to continue.</p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Work email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                disabled={busy}
                className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-medium text-zinc-300">
                  Password
                </label>
                <Link href="/forgot-password" className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={busy}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 pr-9 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-zinc-100 hover:bg-white disabled:opacity-50 text-zinc-950 font-medium text-sm py-2 rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#232730]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-[#121419] px-2 text-zinc-500">or</span>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleDemoLogin}
            className="w-full py-2 px-3 bg-[#191c23] hover:bg-[#1f232b] disabled:opacity-50 border border-[#232730] rounded-md text-xs font-medium text-zinc-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {demoLoading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Opening demo workspace...
              </>
            ) : (
              'Continue with Demo Workspace'
            )}
          </button>
        </div>

        <p className="text-center mt-5 text-xs text-zinc-500">
          No workspace yet?{' '}
          <Link href="/register" className="text-zinc-200 hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
