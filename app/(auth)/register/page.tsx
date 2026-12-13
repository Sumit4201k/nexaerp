// app/(auth)/register/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowRight } from 'lucide-react';
import { registerUser } from '@/app/actions/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formDataObj = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        formDataObj.append(key, value);
      });

      const result = await registerUser(formDataObj);

      if (result?.error) {
        setError(result.error);
      } else if (result?.success) {
        router.push('/login?registered=true');
      }
    } catch (err) {
      console.error('Frontend caught an error:', err);
      setError('A server error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-950 flex items-center justify-center font-mono text-xs font-semibold tracking-tighter">
            NX
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">NexaERP</span>
        </div>

        <div className="bg-[#121419] border border-[#232730] rounded-lg p-6">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">Create workspace</h1>
            <p className="text-xs text-zinc-400 mt-1">Set up your organization and administrator account.</p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">First name</label>
                <input
                  type="text"
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Last name</label>
                <input
                  type="text"
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Organization name</label>
              <input
                type="text"
                className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Work email</label>
              <input
                type="email"
                className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
              <input
                type="password"
                className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none transition-colors disabled:opacity-50"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                disabled={loading}
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-100 hover:bg-white disabled:opacity-50 text-zinc-950 font-medium text-sm py-2 rounded-md transition-colors flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={15} />
                  Creating workspace...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-zinc-500 text-xs mt-5">
          Already have an account?{' '}
          <Link href="/login" className="text-zinc-200 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
