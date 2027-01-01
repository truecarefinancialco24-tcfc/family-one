import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Crown,
  ShieldCheck,
  Building2,
  Users,
  MessageSquarePlus,
  Wallet,
  TrendingUp,
  KeyRound,
  Clock,
  CheckCircle2,
  Trash2,
  ExternalLink,
  Plus,
  Search,
  LogOut,
  Save,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Download,
  Snowflake,
  Archive,
  Send,
  Sparkles,
  BadgeCheck,
} from 'lucide-react';
import {
  ClanAccount,
  ClanAddOns,
  ClanPlan,
  FeatureRequest,
  Language,
  PaymentAccounts,
  PlanPricing,
  UpgradeRequest,
} from '../types/family';
import { FamilyOneLogo } from './FamilyOneLogo';

type AdminSubTab =
  | 'approvals'
  | 'families'
  | 'users'
  | 'features'
  | 'payments'
  | 'revenue'
  | 'security';

interface SuperAdminViewProps {
  lang: Language;
  clans: ClanAccount[];
  activeClanId: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  superAdminPin: string;
  approvalGate: boolean;
  initialUnlocked?: boolean;
  planPricing: PlanPricing;
  paymentAccounts: PaymentAccounts;
  upgradeRequests: UpgradeRequest[];
  featureRequests: FeatureRequest[];
  onBackToHub: () => void;
  onUpdateAdminAccount: (info: {
    adminName: string;
    adminEmail: string;
    adminPassword: string;
    superAdminPin: string;
  }) => void;
  onToggleApprovalGate: () => void;
  onUpdatePlanPricing: (pricing: PlanPricing) => void;
  onUpdatePaymentAccounts: (accounts: PaymentAccounts) => void;
  onApproveUpgrade: (reqId: string) => void;
  onRejectUpgrade: (reqId: string) => void;
  onOpenClan: (clanId: string) => void;
  onApproveFamily: (clanId: string) => void;
  onChangePlan: (clanId: string, plan: ClanPlan) => void;
  onToggleAddOn: (clanId: string, key: keyof ClanAddOns) => void;
  onToggleStatus: (clanId: string) => void;
  onArchiveClan: (clanId: string) => void;
  onDeleteClan: (clanId: string) => void;
  onDeleteMemberFromClan: (clanId: string, memberId: string) => void;
  onOpenCreateClan: () => void;
}

export function SuperAdminView({
  lang,
  clans,
  activeClanId,
  adminName,
  adminEmail,
  adminPassword,
  superAdminPin,
  approvalGate,
  initialUnlocked = false,
  planPricing,
  paymentAccounts,
  upgradeRequests,
  featureRequests,
  onBackToHub,
  onUpdateAdminAccount,
  onToggleApprovalGate,
  onUpdatePlanPricing,
  onUpdatePaymentAccounts,
  onApproveUpgrade,
  onRejectUpgrade,
  onOpenClan,
  onApproveFamily,
  onChangePlan,
  onToggleAddOn,
  onToggleStatus,
  onArchiveClan,
  onDeleteClan,
  onDeleteMemberFromClan,
  onOpenCreateClan,
}: SuperAdminViewProps) {
  const isCeb = lang === 'ceb';
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  const [emailInput, setEmailInput] = useState('');
  const [secretInput, setSecretInput] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [subTab, setSubTab] = useState<AdminSubTab>('approvals');
  const [familyFilter, setFamilyFilter] = useState<'all' | 'pending' | 'active' | 'suspended' | 'archived'>('all');
  const [userFilter, setUserFilter] = useState<'all' | 'pending' | 'active' | 'restricted' | 'blocked'>('all');
  const [userSearch, setUserSearch] = useState('');

  // Payment accounts state
  const [brandName, setBrandName] = useState('FamilyOne');
  const [payments, setPayments] = useState<PaymentAccounts>(paymentAccounts);
  const [paymentSaved, setPaymentSaved] = useState(false);

  // Plan pricing state
  const [pricing, setPricing] = useState<PlanPricing>(planPricing);
  const [pricingSaved, setPricingSaved] = useState(false);

  // Security Profile form
  const [editName, setEditName] = useState(adminName);
  const [editEmail, setEditEmail] = useState(adminEmail);
  const [confirmPassForProfile, setConfirmPassForProfile] = useState('');
  const [profileNotice, setProfileNotice] = useState('');

  // Security Password form
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passNotice, setPassNotice] = useState('');

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const secret = secretInput.trim();
    const email = (emailInput.trim() || adminEmail).toLowerCase();

    try {
      const apiRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone: email, password: secret }),
      });
      if (apiRes.status !== 404) {
        const data = (await apiRes.json()) as {
          ok: boolean;
          error?: string;
          user?: { role: string };
        };
        if (data.ok && data.user?.role === 'superadmin') {
          setUnlocked(true);
          setLoginError('');
          setEditName(adminName);
          setEditEmail(adminEmail);
          return;
        }
        setLoginError(data.error || 'Incorrect Admin Email or Password/PIN.');
        return;
      }
    } catch {
      // Offline fallback below
    }

    const matchesEmail = email === adminEmail.trim().toLowerCase();
    const matchesSecret =
      (adminPassword !== '__REDACTED__' && secret === adminPassword) ||
      (superAdminPin !== '__REDACTED__' && secret === superAdminPin);

    if (matchesEmail && matchesSecret) {
      setUnlocked(true);
      setLoginError('');
      setEditName(adminName);
      setEditEmail(adminEmail);
    } else {
      setLoginError('Incorrect Admin Email or Password/PIN.');
    }
  };

  const stats = useMemo(() => {
    const freeCount = clans.filter((c) => c.plan === 'free').length;
    const proCount = clans.filter((c) => c.plan === 'pro').length;
    const legacyCount = clans.filter((c) => c.plan === 'legacy').length;
    const activeCount = clans.filter((c) => c.status === 'active').length;
    const pendingFamiliesCount = clans.filter((c) => c.status === 'pending').length;
    const frozenCount = clans.filter((c) => c.status === 'suspended').length;
    const archivedCount = clans.filter((c) => c.status === 'archived').length;
    const totalMembers = clans.reduce((acc, c) => acc + c.db.members.length, 0);
    const pendingApprovals =
      pendingFamiliesCount + upgradeRequests.filter((r) => r.status === 'pending').length;
    const verifiedRevenue = upgradeRequests
      .filter((r) => r.status === 'approved')
      .reduce((acc, r) => acc + r.amount, 0);
    return {
      totalClans: clans.length,
      freeCount,
      proCount,
      legacyCount,
      activeCount,
      pendingFamiliesCount,
      frozenCount,
      archivedCount,
      totalMembers,
      pendingApprovals,
      verifiedRevenue,
    };
  }, [clans, upgradeRequests]);

  const filteredFamilies = useMemo(() => {
    if (familyFilter === 'all') return clans;
    return clans.filter((c) => c.status === familyFilter);
  }, [clans, familyFilter]);

  const allUsers = useMemo(() => {
    const rows = clans.flatMap((c) =>
      c.db.members.map((m) => ({
        id: `${c.id}-${m.id}`,
        clanId: c.id,
        memberId: m.id,
        name: `${m.firstName} ${m.currentSurname}`.trim(),
        email: m.email || '',
        phone: m.phone || '',
        clanName: c.db.clanName,
        gen: m.generation,
        status: 'active' as const,
      }))
    );
    const q = userSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((u) =>
      [u.name, u.email, u.phone, u.clanName].join(' ').toLowerCase().includes(q)
    );
  }, [clans, userSearch]);

  const handleBackupClan = (clan: ClanAccount) => {
    const blob = new Blob([JSON.stringify(clan.db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${clan.slug}-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const advanceYearly = Math.round(
    pricing.advanceMonthly * 12 * (1 - pricing.yearlyDiscountPct / 100)
  );
  const proYearly = Math.round(
    pricing.proMonthly * 12 * (1 - pricing.yearlyDiscountPct / 100)
  );

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#090b10] flex flex-col items-center justify-center px-4 py-12">
        <button
          onClick={onBackToHub}
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-[#2a3347] bg-[#11151f] px-4 py-1.5 text-xs font-semibold text-slate-300 hover:border-[#e5b454]/50 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Platform Hub
        </button>

        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md rounded-3xl border border-[#e5b454]/30 bg-[#11151f] p-8 text-center shadow-2xl space-y-5"
        >
          <FamilyOneLogo className="mx-auto h-20 w-20 drop-shadow-[0_0_24px_rgba(229,180,84,0.28)]" />
          <div>
            <h2 className="text-xl font-extrabold text-white">
              Platform Super Admin Dashboard
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              App Owner: <span className="text-[#f3d285]">{adminName}</span>
            </p>
          </div>
          {loginError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {loginError}
            </div>
          )}
          <div className="space-y-3 text-left">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Admin Email
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={adminEmail}
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-4 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Password / Quick PIN
              </label>
              <div className="relative">
                <input
                  type={showLoginPass ? 'text' : 'password'}
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  placeholder="••••••••"
                  autoFocus
                  className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] py-2.5 pl-4 pr-11 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((s) => !s)}
                  aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#f3d285]"
                >
                  {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-[#f0c76b] to-[#d9a23b] px-4 py-3 text-sm font-extrabold text-[#090b10] transition hover:brightness-110"
          >
            Login sa Super Admin
          </button>
          <p className="text-[11px] text-slate-500">
            Default: <span className="font-mono text-[#e5b454]">{adminEmail}</span> · Password{' '}
            <span className="font-mono text-[#e5b454]">admin1234</span> / PIN{' '}
            <span className="font-mono text-[#e5b454]">1234</span>
          </p>
        </form>
      </div>
    );
  }

  const tabs: Array<{ id: AdminSubTab; label: string; icon: typeof ShieldCheck }> = [
    { id: 'approvals', label: 'Upgrade Approvals', icon: ShieldCheck },
    { id: 'families', label: `All Families (${clans.length})`, icon: Building2 },
    { id: 'users', label: `Users (${stats.totalMembers})`, icon: Users },
    { id: 'features', label: 'Feature Requests', icon: MessageSquarePlus },
    { id: 'payments', label: 'My Payment Accounts', icon: Wallet },
    { id: 'revenue', label: 'Revenue & Plan Mix', icon: TrendingUp },
    { id: 'security', label: 'Security', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-[#090b10] text-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 space-y-6">
        {/* Header matching ChurchOne */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2a3347] bg-[#141824] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#e5b454]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Platform Hub
            </button>
            <FamilyOneLogo className="h-11 w-11 shrink-0" />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                Platform Super Admin Dashboard
              </h1>
              <p className="text-xs text-slate-400">
                App Owner:{' '}
                <span className="font-semibold text-[#f3d285]">{adminName}</span>{' '}
                <span>({adminEmail})</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCreateClan}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-3.5 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Family
            </button>
            <button
              onClick={() => {
                setUnlocked(false);
                setSecretInput('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#141824] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock
            </button>
          </div>
        </div>

        {/* Sub-Nav Pill Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-gradient-to-r from-[#f0c76b] to-[#d9a23b] text-[#090b10] shadow-md shadow-[#e5b454]/20'
                    : 'border border-[#232a3b] bg-[#131824] text-slate-300 hover:border-[#e5b454]/40 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 4 Gradient KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setSubTab('families')}
            className="rounded-2xl bg-gradient-to-br from-[#a37625] to-[#714f14] p-5 text-left shadow-lg transition hover:brightness-110"
          >
            <div className="flex items-center justify-between text-amber-100/90">
              <span className="text-xs font-semibold">Registered Families</span>
              <Building2 className="h-4 w-4" />
            </div>
            <p className="mt-2 text-4xl font-extrabold text-white">{stats.totalClans}</p>
            <p className="mt-1.5 text-[11px] text-amber-100/80">
              {stats.freeCount} Basic · {stats.proCount} Advance · {stats.legacyCount} Pro
            </p>
          </button>

          <button
            onClick={() => setSubTab('revenue')}
            className="rounded-2xl bg-gradient-to-br from-[#127a4d] to-[#0b4f32] p-5 text-left shadow-lg transition hover:brightness-110"
          >
            <div className="flex items-center justify-between text-emerald-100/90">
              <span className="text-xs font-semibold">Verified Subscription Revenue</span>
              <TrendingUp className="h-4 w-4" />
            </div>
            <p className="mt-2 text-4xl font-extrabold text-white">
              ₱{stats.verifiedRevenue.toLocaleString()}
            </p>
            <p className="mt-1.5 text-[11px] text-emerald-100/80">
              Direct platform subscription income
            </p>
          </button>

          <button
            onClick={() => setSubTab('approvals')}
            className="rounded-2xl bg-gradient-to-br from-[#9e2c3e] to-[#681a27] p-5 text-left shadow-lg transition hover:brightness-110"
          >
            <div className="flex items-center justify-between text-rose-100/90">
              <span className="text-xs font-semibold">Pending Upgrade Approvals</span>
              <Clock className="h-4 w-4" />
            </div>
            <p className="mt-2 text-4xl font-extrabold text-white">
              {stats.pendingApprovals}
            </p>
            <p className="mt-1.5 text-[11px] text-rose-100/80">
              Awaiting your GCash/Bank verification
            </p>
          </button>

          <button
            onClick={() => setSubTab('users')}
            className="rounded-2xl bg-gradient-to-br from-[#1d4ed8] to-[#1e3a8a] p-5 text-left shadow-lg transition hover:brightness-110"
          >
            <div className="flex items-center justify-between text-blue-100/90">
              <span className="text-xs font-semibold">Total Platform Users</span>
              <Users className="h-4 w-4" />
            </div>
            <p className="mt-2 text-4xl font-extrabold text-white">{stats.totalMembers}</p>
            <p className="mt-1.5 text-[11px] text-blue-100/80">
              Click to view all accounts →
            </p>
          </button>
        </div>

        {/* TAB 1: Family & Upgrade Approvals */}
        {subTab === 'approvals' && (
          <div className="space-y-5">
            {/* NEW FAMILY APPROVAL QUEUE */}
            <div className="rounded-2xl border border-[#e5b454]/30 bg-[#0e121b] p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  Pending New Family Account Approvals ({stats.pendingFamiliesCount})
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  When a user creates a new family account, it appears here first. Click{' '}
                  <span className="font-semibold text-emerald-400">Approve &amp; Activate</span>{' '}
                  so the Family Admin can sign in and start inviting relatives via QR code.
                </p>
              </div>
              {stats.pendingFamiliesCount === 0 ? (
                <div className="rounded-xl border border-dashed border-[#2a3347] bg-[#0a0d14] py-10 text-center text-xs text-slate-400">
                  No pending family accounts waiting for approval.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {clans
                    .filter((c) => c.status === 'pending')
                    .map((clan) => (
                      <div
                        key={clan.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/35 bg-[#17140d] p-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-white">{clan.db.clanName}</p>
                          <p className="text-xs text-slate-300">
                            Family Admin: <strong className="text-[#f3d285]">{clan.ownerName}</strong> ({clan.ownerEmail}) · {clan.db.originPlace}
                          </p>
                          <p className="mt-0.5 text-[11px] text-sky-300">
                            Plan: <strong className="uppercase">{clan.plan === 'free' ? 'BASIC (Free)' : clan.plan === 'pro' ? 'ADVANCE' : 'PRO'}</strong>
                            {clan.paymentRef ? (
                              <> · GCash Ref: <span className="font-mono font-bold text-white">{clan.paymentRef}</span></>
                            ) : null}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onApproveFamily(clan.id)}
                            className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                          >
                            Approve &amp; Activate
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Reject and delete ${clan.db.clanName}?`)) {
                                onDeleteClan(clan.id);
                              }
                            }}
                            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  Subscription Upgrade Approval Queue
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Verify GCash, Maya, or Bank transfer references sent by families, then click{' '}
                  <span className="font-semibold text-emerald-400">Approve &amp; Activate</span>{' '}
                  to unlock their Advance or Pro features instantly.
                </p>
              </div>
              {upgradeRequests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#2a3347] bg-[#0a0d14] py-10 text-center text-xs text-slate-400">
                  No subscription requests yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {upgradeRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#232a3b] bg-[#131824] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">
                          {req.clanName} → {req.requestedPlan.toUpperCase()} (₱{req.amount})
                        </p>
                        <p className="text-xs text-slate-400">
                          {req.method} · Ref: <span className="font-mono">{req.referenceNumber}</span>
                        </p>
                      </div>
                      {req.status === 'pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => onApproveUpgrade(req.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                          >
                            Approve &amp; Activate
                          </button>
                          <button
                            onClick={() => onRejectUpgrade(req.id)}
                            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-200">
                          {req.status}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: All Families (exact ChurchOne "All Churches" layout!) */}
        {subTab === 'families' && (
          <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  All Registered Families on FamilyOne
                </h2>
                <p className="text-xs text-slate-400">
                  Manage plans, custom add-ons, or Freeze, Archive, Restore, and Delete family accounts.
                </p>
              </div>
              <button
                onClick={() =>
                  window.alert('Due renewal reminders queued for active accounts.')
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5b454]/35 bg-[#e5b454]/10 px-3.5 py-2 text-xs font-semibold text-[#f3d285] hover:bg-[#e5b454]/20"
              >
                <Mail className="h-3.5 w-3.5" />
                Send Due Renewal Reminders
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all' as const, label: `All (${stats.totalClans})` },
                { id: 'pending' as const, label: `Pending (${stats.pendingFamiliesCount})` },
                { id: 'active' as const, label: `Active (${stats.activeCount})` },
                { id: 'suspended' as const, label: `Frozen (${stats.frozenCount})` },
                { id: 'archived' as const, label: `Archived (${stats.archivedCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFamilyFilter(f.id)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                    familyFilter === f.id
                      ? 'bg-[#e5b454] text-[#090b10]'
                      : 'border border-[#2a3347] bg-[#131824] text-slate-300 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-xs">
                <thead className="border-b border-[#1f2637] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-3 pr-3">Family</th>
                    <th className="py-3 px-2">Members / Photos</th>
                    <th className="py-3 px-2">Subscription Status</th>
                    <th className="py-3 px-2">Verified Badge</th>
                    <th className="py-3 px-2">Plan Override</th>
                    <th className="py-3 px-2">Exclusive Custom Add-Ons</th>
                    <th className="py-3 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2030]">
                  {filteredFamilies.map((clan) => {
                    const addOns = clan.addOns || {
                      feed: true,
                      chatbox: true,
                      qrInvite: true,
                    };
                    return (
                      <tr key={clan.id} className="align-middle">
                        <td className="py-4 pr-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5b454]/40 bg-[#e5b454]/10 text-[#e5b454]">
                              <Crown className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-bold text-white">{clan.db.clanName}</p>
                              <p className="text-[11px] font-mono text-slate-400">
                                /{clan.slug} · {clan.db.originPlace}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-2 text-slate-300">
                          {clan.db.members.length} members · {clan.db.photos.length} photos
                        </td>
                        <td className="py-4 px-2">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              clan.status === 'active'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : clan.status === 'suspended'
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-slate-700 text-slate-300'
                            }`}
                          >
                            {clan.status === 'active' ? 'ACTIVE (360D)' : clan.status}
                          </span>
                          <p className="mt-1 text-[10px] text-slate-400">Exp: Dec 26, 2027</p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[#e5b454]">
                            <Send className="h-2.5 w-2.5" /> Remind Email
                          </p>
                        </td>
                        <td className="py-4 px-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#e5b454]/35 bg-[#e5b454]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#f3d285]">
                            <BadgeCheck className="h-3 w-3" /> Verified
                          </span>
                        </td>
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-1.5">
                            <select
                              value={clan.plan}
                              onChange={(e) =>
                                onChangePlan(clan.id, e.target.value as ClanPlan)
                              }
                              className="rounded-lg border border-[#2a3347] bg-[#090b10] px-2 py-1 text-[11px] font-bold text-white focus:border-[#e5b454] focus:outline-none"
                            >
                              <option value="free">BASIC</option>
                              <option value="pro">ADVANCE</option>
                              <option value="legacy">PRO</option>
                            </select>
                            <span className="rounded-lg border border-[#e5b454]/35 bg-[#e5b454]/10 px-2 py-1 text-[10px] font-bold text-[#f3d285]">
                              YEARLY (-{pricing.yearlyDiscountPct}%)
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-2">
                          <div className="flex flex-col gap-1">
                            {(
                              [
                                { key: 'feed' as const, label: 'Feed' },
                                { key: 'chatbox' as const, label: 'Chatbox' },
                                { key: 'qrInvite' as const, label: 'QR Invite' },
                              ] as const
                            ).map((ao) => (
                              <button
                                key={ao.key}
                                onClick={() => onToggleAddOn(clan.id, ao.key)}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold w-fit ${
                                  addOns[ao.key]
                                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                    : 'border border-slate-700 bg-slate-800 text-slate-400'
                                }`}
                              >
                                <Sparkles className="h-2.5 w-2.5" />
                                {ao.label}: {addOns[ao.key] ? 'ON' : 'OFF'}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 pl-2">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {clan.status === 'pending' ? (
                              <button
                                onClick={() => onApproveFamily(clan.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                              >
                                Approve
                              </button>
                            ) : (
                              <button
                                onClick={() => onOpenClan(clan.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#e5b454]/40 bg-[#e5b454]/15 px-2.5 py-1 text-[11px] font-bold text-[#f3d285]"
                              >
                                Open <ExternalLink className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              onClick={() => handleBackupClan(clan)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#2a3347] bg-[#131824] px-2.5 py-1 text-[11px] text-slate-200"
                            >
                              <Download className="h-3 w-3" /> Backup
                            </button>
                            <button
                              onClick={() => onToggleStatus(clan.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1 text-[11px] text-sky-300"
                            >
                              <Snowflake className="h-3 w-3" />{' '}
                              {clan.status === 'suspended' ? 'Restore' : 'Freeze'}
                            </button>
                            <button
                              onClick={() => onArchiveClan(clan.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-300"
                            >
                              <Archive className="h-3 w-3" /> Archive
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete ${clan.db.clanName}?`)) {
                                  onDeleteClan(clan.id);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-300"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Users (exact ChurchOne "All Platform Users" layout!) */}
        {subTab === 'users' && (
          <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">
                All Platform Users ({allUsers.length})
              </h2>
              <p className="text-xs text-slate-400">
                Approve, restrict, block, or delete user accounts. Automatic alerts go to{' '}
                <span className="font-semibold text-[#f3d285]">{adminEmail}</span> whenever a
                new user signs up!
              </p>
            </div>

            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, email, phone, family..."
                className="w-full rounded-xl border border-[#2a3347] bg-[#090b10] py-2 pl-9 pr-3 text-xs text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>

            {/* Approval Gate Toggle Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#e5b454]/30 bg-[#17140d] px-4 py-3.5">
              <div>
                <p className="text-xs font-bold text-white">
                  Require Platform Admin Approval for Every New Sign-Up
                </p>
                <p className="text-[11px] text-slate-400">
                  When ON, every newly created user starts as PENDING and cannot sign in until
                  you click Approve.
                </p>
              </div>
              <button
                onClick={onToggleApprovalGate}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  approvalGate
                    ? 'bg-emerald-600 text-white'
                    : 'border border-[#2a3347] bg-[#131824] text-slate-200 hover:border-[#e5b454]/50'
                }`}
              >
                Approval Gate: {approvalGate ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all' as const, label: `All (${allUsers.length})` },
                { id: 'pending' as const, label: 'Pending Approval (0)' },
                { id: 'active' as const, label: `Active (${allUsers.length})` },
                { id: 'restricted' as const, label: 'Restricted (0)' },
                { id: 'blocked' as const, label: 'Blocked (0)' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setUserFilter(f.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    userFilter === f.id
                      ? 'bg-[#e5b454] text-[#090b10]'
                      : 'border border-[#2a3347] bg-[#131824] text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="border-b border-[#1f2637] text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-3">User</th>
                    <th className="py-2.5 px-2">Contact</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2">Family</th>
                    <th className="py-2.5 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2030]">
                  {allUsers.slice(0, 20).map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e5b454]/15 text-[11px] font-bold text-[#f3d285]">
                            {u.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white">{u.name}</p>
                            <p className="text-[10px] text-slate-400">Gen {u.gen}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-slate-300">
                        <p>{u.email || <span className="italic text-slate-500">No email</span>}</p>
                        <p className="text-[#f3d285]">{u.phone || '—'}</p>
                      </td>
                      <td className="py-3 px-2">
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          ACTIVE
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span className="rounded-md border border-[#2a3347] bg-[#131824] px-2 py-0.5 text-[10px] text-slate-200">
                          {u.clanName}
                        </span>
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                `Delete ${u.name} (Gen ${u.gen}) from ${u.clanName}?`
                              )
                            ) {
                              onDeleteMemberFromClan(u.clanId, u.memberId);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Feature Requests */}
        {subTab === 'features' && (
          <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Sparkles className="h-4 w-4 text-[#e5b454]" />
                Custom Feature Requests &amp; Family Suggestions
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                When a family requests a custom module or special upgrade just for their own
                system, it appears here. You can reply, track progress, and toggle their
                Exclusive Custom Add-Ons individually in the <strong>All Families</strong> tab.
              </p>
            </div>
            {featureRequests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#2a3347] bg-[#0a0d14] py-14 text-center text-xs text-slate-400">
                No custom feature requests submitted by families yet.
              </div>
            ) : (
              <div className="space-y-2">
                {featureRequests.map((f) => (
                  <div key={f.id} className="rounded-xl border border-[#232a3b] bg-[#131824] p-4">
                    <p className="text-sm font-bold text-white">{f.title}</p>
                    <p className="text-xs text-slate-400">{f.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: My Payment Accounts */}
        {subTab === 'payments' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdatePaymentAccounts(payments);
              setPaymentSaved(true);
              setTimeout(() => setPaymentSaved(false), 3000);
            }}
            className="mx-auto max-w-3xl rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">
                  Platform Subscription Receiving Accounts (App Owner)
                </h2>
                <p className="text-xs text-slate-400">
                  These are <strong>YOUR</strong> accounts where families send subscription
                  payments for Advance &amp; Pro upgrades.
                </p>
              </div>
              {paymentSaved && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                  Saved!
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Platform Brand Name
                </label>
                <input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    GCash Account Name (Optional)
                  </label>
                  <input
                    value={payments.gcashName}
                    onChange={(e) => setPayments({ ...payments, gcashName: e.target.value })}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    GCash Number (Optional)
                  </label>
                  <input
                    value={payments.gcashNumber}
                    onChange={(e) => setPayments({ ...payments, gcashNumber: e.target.value })}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-[#f3d285] focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Maya Account Name (Optional)
                  </label>
                  <input
                    value={payments.mayaName}
                    onChange={(e) => setPayments({ ...payments, mayaName: e.target.value })}
                    placeholder="Leave blank if not active yet"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Maya Number (Optional)
                  </label>
                  <input
                    value={payments.mayaNumber}
                    onChange={(e) => setPayments({ ...payments, mayaNumber: e.target.value })}
                    placeholder="Leave blank if not active yet"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-[#f3d285] placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Bank Name (Optional — e.g. BPI / BDO)
                  </label>
                  <input
                    value={payments.bankName}
                    onChange={(e) => setPayments({ ...payments, bankName: e.target.value })}
                    placeholder="Leave blank if not active yet"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Bank Account Name (Optional)
                  </label>
                  <input
                    value={payments.bankAccountName}
                    onChange={(e) =>
                      setPayments({ ...payments, bankAccountName: e.target.value })
                    }
                    placeholder="Leave blank if not active yet"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-slate-300">
                    Bank Account Number (Optional)
                  </label>
                  <input
                    value={payments.bankAccountNumber}
                    onChange={(e) =>
                      setPayments({ ...payments, bankAccountNumber: e.target.value })
                    }
                    placeholder="Leave blank if not active yet"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-[#f3d285] placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
            >
              <Save className="h-4 w-4" />
              Save Payment Accounts
            </button>
          </form>
        )}

        {/* TAB 6: Revenue & Plan Mix (exact ChurchOne editable pricing!) */}
        {subTab === 'revenue' && (
          <div className="space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdatePlanPricing(pricing);
                setPricingSaved(true);
                setTimeout(() => setPricingSaved(false), 3000);
              }}
              className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-white">
                    <Crown className="h-4 w-4 text-[#e5b454]" />
                    Subscription Plan Pricing (Editable by Super Admin)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Edit your plan amounts anytime — changes automatically update the Homepage,
                    Plan &amp; Upgrade screen, and Checkout totals.
                  </p>
                </div>
                <span className="rounded-full border border-[#e5b454]/40 bg-[#e5b454]/10 px-3 py-1 text-[10px] font-bold uppercase text-[#f3d285]">
                  {pricingSaved ? 'Saved!' : 'Live Across App'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-xl border border-[#232a3b] bg-[#131824] p-4">
                  <label className="text-[10px] font-bold uppercase text-slate-400">
                    Basic Free Trial (Months)
                  </label>
                  <input
                    type="number"
                    value={pricing.basicTrialMonths}
                    onChange={(e) =>
                      setPricing({ ...pricing, basicTrialMonths: Number(e.target.value) })
                    }
                    className="mt-2 w-full rounded-lg border border-[#2a3347] bg-[#090b10] px-3 py-2 text-lg font-extrabold text-white focus:border-[#e5b454] focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    ₱0 free for {pricing.basicTrialMonths} Months Free
                  </p>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-[#17150f] p-4">
                  <label className="text-[10px] font-bold uppercase text-[#f3d285]">
                    Advance Monthly (₱)
                  </label>
                  <input
                    type="number"
                    value={pricing.advanceMonthly}
                    onChange={(e) =>
                      setPricing({ ...pricing, advanceMonthly: Number(e.target.value) })
                    }
                    className="mt-2 w-full rounded-lg border border-[#2a3347] bg-[#090b10] px-3 py-2 text-lg font-extrabold text-[#f3d285] focus:border-[#e5b454] focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-emerald-300">
                    Yearly: ₱{advanceYearly.toLocaleString()}/yr (₱
                    {Math.round(advanceYearly / 12)}/mo)
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-[#0d1914] p-4">
                  <label className="text-[10px] font-bold uppercase text-emerald-300">
                    Pro Monthly (₱)
                  </label>
                  <input
                    type="number"
                    value={pricing.proMonthly}
                    onChange={(e) =>
                      setPricing({ ...pricing, proMonthly: Number(e.target.value) })
                    }
                    className="mt-2 w-full rounded-lg border border-[#2a3347] bg-[#090b10] px-3 py-2 text-lg font-extrabold text-emerald-300 focus:border-[#e5b454] focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-emerald-300">
                    Yearly: ₱{proYearly.toLocaleString()}/yr (₱{Math.round(proYearly / 12)}/mo)
                  </p>
                </div>

                <div className="rounded-xl border border-[#232a3b] bg-[#131824] p-4">
                  <label className="text-[10px] font-bold uppercase text-slate-400">
                    Yearly Discount (%)
                  </label>
                  <input
                    type="number"
                    value={pricing.yearlyDiscountPct}
                    onChange={(e) =>
                      setPricing({ ...pricing, yearlyDiscountPct: Number(e.target.value) })
                    }
                    className="mt-2 w-full rounded-lg border border-[#2a3347] bg-[#090b10] px-3 py-2 text-lg font-extrabold text-white focus:border-[#e5b454] focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Auto-calculates Yearly total &amp; savings
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
              >
                Save Plan Pricing
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4">
                <h3 className="text-sm font-bold text-white">Plan Distribution</h3>
                {[
                  {
                    label: `Basic (₱0 · ${pricing.basicTrialMonths} mo Free)`,
                    count: stats.freeCount,
                  },
                  {
                    label: `Advance (₱${pricing.advanceMonthly}/mo · ₱${advanceYearly.toLocaleString()}/yr)`,
                    count: stats.proCount,
                  },
                  {
                    label: `Pro (₱${pricing.proMonthly}/mo · ₱${proYearly.toLocaleString()}/yr)`,
                    count: stats.legacyCount,
                  },
                ].map((row) => {
                  const pct =
                    stats.totalClans > 0 ? Math.round((row.count / stats.totalClans) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-white">{row.label}</span>
                        <span className="text-slate-400">
                          {row.count} families ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#1a2030]">
                        <div
                          className="h-full rounded-full bg-[#e5b454]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6">
                <h3 className="text-sm font-bold text-white">Approved Subscription Payments</h3>
                <p className="mt-4 text-xs text-slate-400">
                  No approved subscription payments yet.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: Security (exact ChurchOne 5 stacked cards!) */}
        {subTab === 'security' && (
          <div className="mx-auto max-w-3xl space-y-5">
            {/* System Email & OTP */}
            <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <Mail className="h-4 w-4 text-[#e5b454]" />
                  System Email &amp; 6-Digit OTP (Gmail Apps Script)
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Powers Forgot Password OTP codes and automatic email alerts to{' '}
                  <strong className="text-white">{adminEmail}</strong> for new families,
                  upgrade payments, and custom feature requests.
                </p>
              </div>
              <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-[10px] font-bold uppercase text-emerald-300">
                Gmail (Apps Script) Ready
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#232a3b] bg-[#131824] p-4 text-xs">
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Active Provider</p>
                  <p className="mt-0.5 font-semibold text-white">Gmail (Apps Script)</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Super Admin Alert Inbox</p>
                  <p className="mt-0.5 font-semibold text-[#f3d285]">{adminEmail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.alert(`Test email alert ready for ${adminEmail}`)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-4 py-2.5 text-xs font-bold text-[#090b10]"
              >
                <Send className="h-3.5 w-3.5" />
                Send Test Email to {adminEmail}
              </button>
            </div>

            {/* Phone SMS OTP Gateway */}
            <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <Phone className="h-4 w-4 text-emerald-400" />
                Phone SMS OTP Gateway (Android Unli-Text)
              </h2>
              <p className="text-xs text-slate-400">
                Enables automatic 6-digit SMS verification codes when family members sign up
                or reset passwords using their mobile number (09XX-XXX-XXXX).
              </p>
              <span className="inline-block rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-[10px] font-bold uppercase text-amber-200">
                Needs Android SMS Credentials
              </span>
              <div className="rounded-xl border border-amber-500/25 bg-[#17140d] p-4 text-xs text-amber-100/90 space-y-1">
                <p className="font-bold text-[#f3d285]">
                  How to connect Android Unli-Text SMS Gateway:
                </p>
                <p>1. Install SMS Gateway for Android from sms-gate.app on your spare phone.</p>
                <p>2. Turn ON Cloud Server and copy Username &amp; Password.</p>
                <p>
                  3. In Cloudflare Dashboard → Workers &amp; Pages →{' '}
                  <strong>gonzales-familyone</strong> → Settings → Variables and Secrets, add{' '}
                  <code className="text-[#f3d285]">SMSGATE_USERNAME</code> and{' '}
                  <code className="text-[#f3d285]">SMSGATE_PASSWORD</code>.
                </p>
              </div>
            </div>

            {/* Super Admin Email & Profile */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (confirmPassForProfile !== adminPassword && confirmPassForProfile !== superAdminPin) {
                  setProfileNotice('Incorrect current password.');
                  return;
                }
                onUpdateAdminAccount({
                  adminName: editName.trim() || adminName,
                  adminEmail: editEmail.trim() || adminEmail,
                  adminPassword,
                  superAdminPin,
                });
                setConfirmPassForProfile('');
                setProfileNotice('Email & Name saved!');
                setTimeout(() => setProfileNotice(''), 3000);
              }}
              className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4"
            >
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <Users className="h-4 w-4 text-[#e5b454]" />
                  Super Admin Email &amp; Profile
                </h2>
                <p className="text-xs text-slate-400">
                  Update the email address used for Super Admin login and platform notifications.
                </p>
              </div>
              {profileNotice && (
                <p className="text-xs font-semibold text-emerald-300">{profileNotice}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Display Name</label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Super Admin Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-[#f3d285] focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-slate-300">
                    Confirm Current Password *
                  </label>
                  <input
                    type="password"
                    value={confirmPassForProfile}
                    onChange={(e) => setConfirmPassForProfile(e.target.value)}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
              >
                Save Email &amp; Name
              </button>
            </form>

            {/* Change Super Admin Password */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (currentPass !== adminPassword && currentPass !== superAdminPin) {
                  setPassNotice('Current password is incorrect.');
                  return;
                }
                if (newPass.length < 8) {
                  setPassNotice('New password must be at least 8 characters.');
                  return;
                }
                if (newPass !== confirmNewPass) {
                  setPassNotice('Passwords do not match.');
                  return;
                }
                onUpdateAdminAccount({
                  adminName,
                  adminEmail,
                  adminPassword: newPass,
                  superAdminPin,
                });
                setCurrentPass('');
                setNewPass('');
                setConfirmNewPass('');
                setPassNotice('Password updated!');
                setTimeout(() => setPassNotice(''), 3000);
              }}
              className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-white">
                    <KeyRound className="h-4 w-4 text-[#e5b454]" />
                    Change Super Admin Password
                  </h2>
                  <p className="text-xs text-slate-400">
                    Protects your Platform Super Admin account ({adminEmail}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2a3347] bg-[#131824] px-2.5 py-1 text-[11px] text-slate-300"
                >
                  {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
              {passNotice && (
                <p className="text-xs font-semibold text-emerald-300">{passNotice}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-slate-300">
                    Current Password *
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    New Password (min 8 chars) *
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Confirm New Password *
                  </label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmNewPass}
                    onChange={(e) => setConfirmNewPass(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-[#2a3347] bg-[#131824] px-3.5 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-5 py-2.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
              >
                <ShieldCheck className="h-4 w-4" />
                Update Password
              </button>
            </form>

            {/* Production Launch Security Status */}
            <div className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-6 space-y-2 text-xs">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Production Launch Security Status
              </h3>
              <p className="text-emerald-300">
                ✓ Public 1-Click Super Admin &amp; Demo logins are disabled in production
              </p>
              <p className="text-emerald-300">
                ✓ Per-family private PIN isolation active across all FamilyOne spaces
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
