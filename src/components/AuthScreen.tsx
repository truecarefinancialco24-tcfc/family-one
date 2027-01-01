import React, { useState } from 'react';
import { ArrowLeft, LogIn, UserPlus, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { ClanAccount } from '../types/family';
import { FamilyOneLogo } from './FamilyOneLogo';

interface AuthScreenProps {
  invitedClan?: ClanAccount | null;
  clans: ClanAccount[];
  initialMode?: 'signin' | 'signup';
  onBack?: () => void;
  onSignIn: (
    emailOrPhone: string,
    password: string
  ) => { ok: boolean; error?: string } | Promise<{ ok: boolean; error?: string }>;
  onSignUp: (payload: {
    name: string;
    emailOrPhone: string;
    password: string;
    clanId?: string;
  }) => { ok: boolean; error?: string; pending?: boolean };
}

export function AuthScreen({
  invitedClan,
  clans,
  initialMode = 'signin',
  onBack,
  onSignIn,
  onSignUp,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(
    invitedClan ? 'signup' : initialMode
  );
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedClanId, setSelectedClanId] = useState(invitedClan?.id || '');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!emailOrPhone.trim() || !password.trim()) {
      setError('Please enter your email or phone number and password.');
      return;
    }

    if (mode === 'signin') {
      const res = await onSignIn(emailOrPhone.trim(), password);
      if (!res.ok) setError(res.error || 'Invalid credentials.');
    } else {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const res = onSignUp({
        name: name.trim(),
        emailOrPhone: emailOrPhone.trim(),
        password,
        clanId: selectedClanId || undefined,
      });
      if (!res.ok) {
        setError(res.error || 'Could not create account.');
      } else if (res.pending) {
        setNotice(
          'Account created! Waiting for Platform Admin approval before you can sign in.'
        );
        setMode('signin');
        setPassword('');
        setConfirmPassword('');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#090b10] px-4 py-10 text-white flex flex-col items-center justify-center">
      {onBack && (
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-[#2a3347] bg-[#11151f] px-4 py-1.5 text-xs font-semibold text-slate-300 hover:border-[#e5b454]/50 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Platform Hub
        </button>
      )}

      <div className="w-full max-w-md rounded-3xl border border-[#e5b454]/30 bg-[#11151f] p-7 sm:p-8 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <FamilyOneLogo className="mx-auto h-16 w-16 drop-shadow-[0_0_20px_rgba(229,180,84,0.28)]" />
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Family<span className="text-[#e5b454]">One</span>
          </h1>
          <p className="text-xs text-slate-400">
            {invitedClan
              ? `You were invited to join ${invitedClan.db.clanName}`
              : 'All-in-One Family Tree & Bloodline App'}
          </p>
          {invitedClan && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              Private Invite: {invitedClan.db.clanName}
            </span>
          )}
        </div>

        {/* Mode Toggle Tabs */}
        <div className="grid grid-cols-2 rounded-xl border border-[#232a3b] bg-[#0a0d14] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'signin'
                ? 'bg-[#e5b454] text-[#090b10]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              mode === 'signup'
                ? 'bg-[#e5b454] text-[#090b10]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Create Account
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Full Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maria Gonzales"
                className="w-full rounded-xl border border-[#2a3347] bg-[#090b10] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Email or Mobile Number *
            </label>
            <input
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="name@email.com or 09XX-XXX-XXXX"
              className="w-full rounded-xl border border-[#2a3347] bg-[#090b10] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#2a3347] bg-[#090b10] py-2.5 pl-3.5 pr-11 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#f3d285]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#090b10] py-2.5 pl-3.5 pr-11 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#f3d285]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {clans.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">
                    Join a Family (Optional)
                  </label>
                  <select
                    value={selectedClanId}
                    onChange={(e) => setSelectedClanId(e.target.value)}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#090b10] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  >
                    <option value="">Create my own family after signup</option>
                    {clans.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.db.clanName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-[#f0c76b] to-[#d9a23b] py-3 text-sm font-extrabold text-[#090b10] transition hover:brightness-110"
          >
            {mode === 'signin' ? 'Sign In' : 'Create My Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
