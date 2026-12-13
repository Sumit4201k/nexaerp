// app/(auth)/forgot-password/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-[#0c0d10] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 mb-6 transition-colors"
        >
          <ArrowLeft size={14} /> Back to sign in
        </Link>

        <div className="bg-[#121419] border border-[#232730] rounded-lg p-6">
          <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">Reset password</h1>
          <p className="text-xs text-zinc-400 mt-1 mb-6">
            Enter your work email and we will send recovery instructions.
          </p>

          {!sent ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="reset-email" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Work email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none transition-colors"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-sm py-2 rounded-md transition-colors cursor-pointer"
              >
                Send reset link
              </button>
            </form>
          ) : (
            <div className="py-4 text-center space-y-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                <Check size={16} />
              </div>
              <p className="text-sm font-medium text-zinc-100">Reset link sent</p>
              <p className="text-xs text-zinc-400">
                Check <span className="text-zinc-200">{email}</span> for instructions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
