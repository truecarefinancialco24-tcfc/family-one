import React, { useState } from 'react';
import { Lock, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { Language } from '../types/family';

interface FamilyPinGateProps {
  lang: Language;
  clanName: string;
  expectedPin: string;
  onUnlock: () => void;
  onGoAdmin: () => void;
}

export function FamilyPinGate({
  lang,
  clanName,
  expectedPin,
  onUnlock,
  onGoAdmin,
}: FamilyPinGateProps) {
  const isCeb = lang === 'ceb';
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin.trim()) {
      setError('');
      onUnlock();
    } else {
      setError(
        isCeb
          ? 'Sayop nga Family PIN. Pangayo og code sa imong family admin.'
          : 'Incorrect Family PIN. Please ask your family admin for the private code.'
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090b10] px-4 py-12 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-[#e5b454]/30 bg-[#11151f] p-8 text-center shadow-2xl space-y-5"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e5b454] to-[#b58124] text-[#090b10] shadow-lg shadow-[#e5b454]/20">
          <Lock className="h-8 w-8" />
        </div>

        <div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3 py-0.5 text-[11px] font-bold text-[#f3d285]">
            <ShieldCheck className="h-3 w-3" />
            {isCeb ? 'Private nga Pamilya' : 'Private Family Space'}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-white">{clanName}</h1>
          <p className="mt-1.5 text-xs text-slate-400">
            {isCeb
              ? 'Private ni nga Family Tree ug Album. Ibutang ang Family PIN aron makasulod.'
              : 'This Family Tree & Photo Album is private. Enter the Family PIN to continue.'}
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="relative">
          <input
            type={showPin ? 'text' : 'password'}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            autoFocus
            className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-11 py-3 text-center text-xl font-bold tracking-[0.4em] text-white focus:border-[#e5b454] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPin((s) => !s)}
            aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#f3d285]"
          >
            {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#e5b454] px-4 py-3 text-sm font-bold text-[#090b10] transition hover:bg-[#f3d285]"
        >
          {isCeb ? 'Sulod sa Family App' : 'Enter Family App'}
        </button>

        <button
          type="button"
          onClick={onGoAdmin}
          className="text-xs text-slate-500 transition hover:text-[#f3d285]"
        >
          {isCeb ? 'Super Admin Login' : 'Super Admin Login'}
        </button>
      </form>
    </div>
  );
}
