import React, { useState } from 'react';
import { X, Plus, Sparkles, Eye, EyeOff, ShieldCheck, Copy, Check } from 'lucide-react';
import { ClanPlan, Language, PaymentAccounts, PlanPricing } from '../types/family';

interface CreateClanModalProps {
  lang: Language;
  createdBySuperAdmin?: boolean;
  paymentAccounts?: PaymentAccounts;
  planPricing?: PlanPricing;
  onClose: () => void;
  onCreate: (payload: {
    clanName: string;
    originPlace: string;
    ownerName: string;
    ownerEmail: string;
    ownerPassword: string;
    plan: ClanPlan;
    passcode?: string;
    paymentRef?: string;
  }) => { ok: boolean; error?: string; pending?: boolean } | void;
}

export function CreateClanModal({
  createdBySuperAdmin = false,
  paymentAccounts,
  planPricing,
  onClose,
  onCreate,
}: CreateClanModalProps) {
  const [clanName, setClanName] = useState('');
  const [originPlace, setOriginPlace] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [plan, setPlan] = useState<ClanPlan>('free');
  const [passcode, setPasscode] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [copiedNum, setCopiedNum] = useState(false);
  const [error, setError] = useState('');
  const [submittedPending, setSubmittedPending] = useState(false);

  const gcashName = paymentAccounts?.gcashName || 'CR*S M.';
  const gcashNumber = paymentAccounts?.gcashNumber || '0936-730-1620';
  const advancePrice = planPricing?.advanceMonthly ?? 199;
  const proPrice = planPricing?.proMonthly ?? 399;
  const isPaidPlan = plan !== 'free' && !createdBySuperAdmin;
  const selectedPrice = plan === 'pro' ? advancePrice : plan === 'legacy' ? proPrice : 0;

  const handleCopyGcash = async () => {
    try {
      await navigator.clipboard.writeText(gcashNumber.replace(/\D/g, '') || gcashNumber);
      setCopiedNum(true);
      setTimeout(() => setCopiedNum(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!clanName.trim() || !ownerName.trim() || !ownerEmail.trim()) {
      setError('Family Name, Family Admin Name, and Email/Phone are required.');
      return;
    }
    if (ownerPassword.length < 4) {
      setError('Please create a password (at least 4 characters) so you can sign in anytime.');
      return;
    }
    if (ownerPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (isPaidPlan && !paymentRef.trim()) {
      setError('Please enter your GCash Reference Number after sending payment.');
      return;
    }

    const res = onCreate({
      clanName: clanName.trim(),
      originPlace: originPlace.trim() || 'Philippines',
      ownerName: ownerName.trim(),
      ownerEmail: ownerEmail.trim(),
      ownerPassword,
      plan,
      passcode: passcode.trim() || undefined,
      paymentRef: paymentRef.trim() || undefined,
    });

    if (res && !res.ok) {
      setError(res.error || 'Could not create family account.');
      return;
    }
    if (res && res.pending) {
      setSubmittedPending(true);
    }
  };

  if (submittedPending) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl border border-emerald-500/35 bg-[#11151f] p-7 text-center shadow-2xl space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-extrabold text-white">
            Waiting for Super Admin Approval
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your family account <strong className="text-white">{clanName}</strong> has been
            created! You are registered as the{' '}
            <strong className="text-[#f3d285]">Family Admin</strong>. Once the{' '}
            <strong>Platform Super Admin</strong> approves your family, you can sign in with{' '}
            <strong className="text-[#f3d285]">{ownerEmail}</strong> and start inviting
            relatives via QR code.
          </p>
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-[#e5b454] py-2.5 text-sm font-bold text-[#090b10] hover:bg-[#f3d285]"
          >
            Got It
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#2a3347] bg-[#11151f] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#232a3b] px-6 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles className="h-4 w-4 text-[#e5b454]" />
              Create New Family Account
            </h2>
            <p className="text-xs text-slate-400">
              {createdBySuperAdmin
                ? 'Created by Super Admin — activates immediately.'
                : 'You will be the Family Admin. Super Admin approves new families before launch.'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-3.5">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Family / Clan Name *
            </label>
            <input
              value={clanName}
              onChange={(e) => setClanName(e.target.value)}
              placeholder="e.g. Gonzales Clan"
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Ancestral Origin Place
            </label>
            <input
              value={originPlace}
              onChange={(e) => setOriginPlace(e.target.value)}
              placeholder="e.g. Cebu City, Cebu"
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Family Admin Name *
              </label>
              <input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Juan Dela Cruz"
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Email or Mobile Number *
              </label>
              <input
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="juan@email.com or 09XX..."
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#f3d285]">
                Family Admin Password *
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Create password"
                  className="w-full rounded-xl border border-[#e5b454]/40 bg-[#0b0e15] py-2.5 pl-3 pr-10 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#f3d285]"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Confirm Password *
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Plan</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as ClanPlan)}
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="free">Basic (₱0 Free)</option>
                <option value="pro">Advance (₱{advancePrice}/mo)</option>
                <option value="legacy">Pro (₱{proPrice}/mo)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Family PIN (optional)
              </label>
              <input
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="e.g. 2027"
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          </div>

          {isPaidPlan && (
            <div className="rounded-2xl border border-[#007dfe]/40 bg-[#0b1f3a] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                    Pay via GCash — ₱{selectedPrice}/mo
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Scan the QR code below, send payment, then enter your Reference No.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <img
                  src="/gcash-qr.jpg"
                  alt="GCash QR Code"
                  className="h-44 w-auto rounded-xl border border-white/20 bg-white shadow-lg"
                />
                <div className="flex-1 space-y-2.5 text-center sm:text-left w-full">
                  <div>
                    <p className="text-[10px] uppercase text-sky-200/80">GCash Account Name</p>
                    <p className="text-sm font-extrabold text-white">{gcashName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-sky-200/80">GCash Mobile Number</p>
                    <div className="mt-0.5 flex items-center justify-center sm:justify-start gap-2">
                      <span className="font-mono text-sm font-bold text-[#f3d285]">
                        {gcashNumber}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyGcash}
                        className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-white hover:bg-white/20"
                      >
                        {copiedNum ? (
                          <Check className="h-3 w-3 text-emerald-300" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedNum ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-sky-200">
                      GCash Reference Number *
                    </label>
                    <input
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="e.g. 1024 8839 2210"
                      className="w-full rounded-xl border border-sky-400/40 bg-[#071426] px-3 py-2 text-sm font-mono text-white placeholder-slate-500 focus:border-sky-300 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-[#232a3b]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#2a3347] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-5 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
            >
              <Plus className="h-4 w-4" />
              Create Family Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
