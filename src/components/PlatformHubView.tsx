import {
  Crown,
  Plus,
  QrCode,
  ArrowRight,
  GitFork,
  ShieldCheck,
  MessageSquareHeart,
  MessageCircle,
  Camera,
  Globe2,
  CalendarDays,
  Sparkles,
  Users,
  User,
  LogOut,
  LogIn,
  Check,
} from 'lucide-react';
import { ClanAccount, Language, PlanPricing, PlatformUser } from '../types/family';
import { FamilyOneLogo } from './FamilyOneLogo';

interface PlatformHubViewProps {
  lang: Language;
  currentUser: PlatformUser | null;
  clans: ClanAccount[];
  planPricing: PlanPricing;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSignOut: () => void;
  onOpenSuperAdmin: () => void;
  onOpenCreateClan: () => void;
  onOpenClan: (clanId: string) => void;
  onInstallApp: () => void;
}

export function PlatformHubView({
  lang,
  currentUser,
  clans,
  planPricing,
  onOpenAuth,
  onSignOut,
  onOpenSuperAdmin,
  onOpenCreateClan,
  onOpenClan,
  onInstallApp,
}: PlatformHubViewProps) {
  const isCeb = lang === 'ceb';
  const advanceYearly = Math.round(
    planPricing.advanceMonthly * 12 * (1 - planPricing.yearlyDiscountPct / 100)
  );
  const proYearly = Math.round(
    planPricing.proMonthly * 12 * (1 - planPricing.yearlyDiscountPct / 100)
  );

  const features = [
    {
      icon: Users,
      tint: 'bg-amber-500/15 text-amber-300',
      title: isCeb ? 'Members, Feed & Chatbox' : 'Members, Feed & Chatbox',
      desc: isCeb
        ? 'Facebook-style Family Wall, post og pictures, tags, likes, comments, ug private Clan Group Chatbox.'
        : 'Facebook-style Family Wall, photo posts, tags, likes, comments, and private Clan Group Chatbox.',
    },
    {
      icon: GitFork,
      tint: 'bg-emerald-500/15 text-emerald-300',
      title: isCeb ? 'Pyramid Family Tree' : 'Pyramid Family Tree',
      desc: isCeb
        ? 'Gen 1 hangtod Gen 6+ nga naka-pyramid — pangalan lang makita, i-click para makita ang info ug pictures.'
        : 'Gen 1 to Gen 6+ centered pyramid — clean names only, click any name for full profile & photos.',
    },
    {
      icon: ShieldCheck,
      tint: 'bg-sky-500/15 text-sky-300',
      title: isCeb ? 'Bloodline & Anti-Uyab2 Tracer' : 'Bloodline & Anti-Uyab2 Tracer',
      desc: isCeb
        ? 'Ma-trace gihapon ang kadugo maskin nausab ang apelyido human sa kasal o lagyo na kaayo ang lugar.'
        : 'Traces biological ancestors even across changed surnames after marriage or relatives living abroad.',
    },
    {
      icon: QrCode,
      tint: 'bg-violet-500/15 text-violet-300',
      title: isCeb ? 'Family QR App Invite & PIN' : 'Family QR App Invite & PIN',
      desc: isCeb
        ? 'I-scan sa tanang paryente ang QR code aron ma-install sa cellphone ang ilang private family app.'
        : 'Relatives scan the QR code to install their private family app and unlock with their Family PIN.',
    },
    {
      icon: Camera,
      tint: 'bg-rose-500/15 text-rose-300',
      title: isCeb ? 'Multi-Generation Photo Album' : 'Multi-Generation Photo Album',
      desc: isCeb
        ? 'Karaang ug bag-ong pictures sa pamilya nga naka-tag kada henerasyon para sa mga sumusunod.'
        : 'Preserve vintage and modern family pictures organized by year, location, and generation.',
    },
    {
      icon: Globe2,
      tint: 'bg-amber-500/15 text-amber-300',
      title: isCeb ? 'Global Branches & Locations' : 'Global Branches & Locations',
      desc: isCeb
        ? 'Makita asa na nagpuyo ang matag branch — Cebu, Davao, Manila, Bohol, Canada, Dubai, ug uban pa.'
        : 'See where every branch lives across provinces and countries worldwide.',
    },
    {
      icon: MessageSquareHeart,
      tint: 'bg-cyan-500/15 text-cyan-300',
      title: isCeb ? 'Private Family Space' : 'Private Family Space',
      desc: isCeb
        ? 'Kanya-kanyang isolated account ug PIN lock — dili makita sa ubang pamilya ang inyong records.'
        : 'Isolated account and private PIN lock per clan so other families cannot view your data.',
    },
    {
      icon: CalendarDays,
      tint: 'bg-emerald-500/15 text-emerald-300',
      title: isCeb ? 'Reunions & Birthdays' : 'Reunions & Birthdays',
      desc: isCeb
        ? 'Plano sa clan reunions, memorials, ug awtomatikong lista sa sunod nga birthdays.'
        : 'Plan clan reunions, anniversaries, memorials, and auto-track upcoming birthdays.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#090b10] text-white flex flex-col">
      {/* Top Navbar matching ChurchOne */}
      <header className="sticky top-0 z-30 border-b border-[#1c2231] bg-[#090b10]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <FamilyOneLogo className="h-10 w-10 shrink-0" />
            <div>
              <p className="text-base font-extrabold tracking-tight text-white leading-none">
                Family<span className="text-[#e5b454]">One</span>
              </p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Family Tree Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={onOpenSuperAdmin}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5b454]/45 bg-[#e5b454]/12 px-3 py-1.5 text-xs font-bold text-[#f3d285] transition hover:bg-[#e5b454]/20"
            >
              <Crown className="h-3.5 w-3.5" />
              Super Admin
            </button>
            <button
              onClick={onInstallApp}
              className="hidden sm:inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"
            >
              Install / QR
            </button>
            <button
              onClick={onOpenCreateClan}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-3.5 py-1.5 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Create Family</span>
            </button>
            {currentUser ? (
              <>
                <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-[#232a3b] bg-[#11151f] px-3 py-1.5 text-xs text-slate-300">
                  <User className="h-3.5 w-3.5 text-[#e5b454]" />
                  <span className="max-w-[140px] truncate">{currentUser.name}</span>
                </div>
                <button
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#232a3b] bg-[#11151f] px-3 py-1.5 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => onOpenAuth('signin')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#11151f] px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#e5b454]/50"
              >
                <LogIn className="h-3.5 w-3.5 text-[#e5b454]" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section matching ChurchOne */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(229,180,84,0.16),_transparent_58%)]" />
        <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:px-8 sm:pt-24">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/35 bg-[#e5b454]/10 px-4 py-1 text-xs font-semibold text-[#f3d285]">
            <Sparkles className="h-3.5 w-3.5" />
            All-in-One Multi-Tenant Family Tree System
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl leading-[1.08]">
            Isa ra ka App.{' '}
            <span className="bg-gradient-to-r from-[#f7df9d] via-[#e5b454] to-[#c9912e] bg-clip-text text-transparent">
              Kanya-Kanyang
            </span>
            <br />
            <span className="bg-gradient-to-r from-[#f7df9d] via-[#e5b454] to-[#c9912e] bg-clip-text text-transparent">
              Family &amp; Account.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm text-slate-300 sm:text-base leading-relaxed">
            Every family gets its own complete private Family Tree &amp; Social App —{' '}
            <strong className="text-white">
              Pyramid Tree, Bloodline &amp; Anti-Uyab2 Tracer, Private Wall &amp; Photos,
              Chatbox, QR App Invite, and Reunions
            </strong>{' '}
            — all under their own family name and isolated account.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenCreateClan}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#f0c76b] to-[#d9a23b] px-6 py-3.5 text-sm font-extrabold text-[#090b10] shadow-lg shadow-[#e5b454]/20 transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Create Your Family Space
            </button>
            <button
              onClick={onInstallApp}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#2a3347] bg-[#11151f] px-6 py-3.5 text-sm font-bold text-white transition hover:border-[#e5b454]/50"
            >
              Install App &amp; Share QR
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid matching ChurchOne */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-[#1f2637] bg-[#0e121b] p-5 transition hover:border-[#e5b454]/35"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${f.tint}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-white">{f.title}</h3>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Inscription / Mission Statement */}
        <div className="mt-12 rounded-3xl border border-[#e5b454]/30 bg-gradient-to-br from-[#161a26] via-[#0f131d] to-[#1a150d] p-7 sm:p-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/35 bg-[#e5b454]/10 px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#f3d285]">
            FamilyOne Heritage Inscription
          </span>
          <p className="mx-auto mt-4 max-w-3xl text-lg sm:text-xl font-bold text-white leading-relaxed">
            “Know where you came from, honor every generation before you, and keep every
            branch connected — wherever life takes your family.”
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-xs sm:text-sm text-slate-400 leading-relaxed">
            FamilyOne is built to preserve your family’s true biological roots, track surname
            changes across marriages, prevent accidental relationships between distant relatives,
            share memories in a private wall &amp; chatbox, and unite every generation in one
            secure app.
          </p>
        </div>

        {/* Subscription Plans & Pricing (live-synced with Super Admin!) */}
        <div id="pricing" className="mt-14 space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3.5 py-1 text-[11px] font-bold text-[#f3d285]">
              <Crown className="h-3.5 w-3.5" />
              Subscription Plans
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Choose the Best Plan for Your Family
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Start free or upgrade anytime via GCash QR — verified directly by the Platform
              Super Admin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: 'Basic',
                price: '₱0',
                sub: `${planPricing.basicTrialMonths} Months Free Trial`,
                desc: 'Perfect for starting your family tree and inviting close relatives.',
                features: [
                  'Pyramid Family Tree (Names & Details)',
                  'Bloodline & Relation Checker (Trace)',
                  'Member Directory & Suffix Support (Jr./Sr./III)',
                  'Private Family PIN Lock',
                ],
                featured: false,
              },
              {
                name: 'Advance',
                price: `₱${planPricing.advanceMonthly}`,
                sub: `/month · Yearly ₱${advanceYearly.toLocaleString()}/yr (Save ${planPricing.yearlyDiscountPct}%)`,
                desc: 'Full private social app for growing multi-branch families.',
                features: [
                  'Everything in Basic Plan',
                  'Facebook-Style Family Feed & Photo Album',
                  'Private Family Group Chatbox',
                  'Direct Android APK & QR Code Invite',
                ],
                featured: true,
              },
              {
                name: 'Pro',
                price: `₱${planPricing.proMonthly}`,
                sub: `/month · Yearly ₱${proYearly.toLocaleString()}/yr (Save ${planPricing.yearlyDiscountPct}%)`,
                desc: 'Unlimited heritage platform for large nationwide & global clans.',
                features: [
                  'Everything in Advance Plan',
                  'Family Support, Savings & Reunion Planner',
                  'Unlimited Branches, Generations & Photos',
                  'Priority Super Admin Support & Backups',
                ],
                featured: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-3xl border p-6 ${
                  plan.featured
                    ? 'border-[#e5b454]/60 bg-gradient-to-b from-[#1b1710] to-[#0e121b] shadow-xl shadow-[#e5b454]/10'
                    : 'border-[#1f2637] bg-[#0e121b]'
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#e5b454] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#090b10]">
                    Most Popular
                  </span>
                )}
                <p className="text-xs font-bold uppercase tracking-wider text-[#f3d285]">
                  {plan.name}
                </p>
                <p className="mt-2 text-4xl font-extrabold text-white">{plan.price}</p>
                <p className="mt-1 text-[11px] font-medium text-emerald-300">{plan.sub}</p>
                <p className="mt-3 text-xs text-slate-400 leading-relaxed">{plan.desc}</p>

                <ul className="mt-5 flex-1 space-y-2.5 text-xs text-slate-200">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e5b454]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={onOpenCreateClan}
                  className={`mt-6 w-full rounded-xl py-3 text-xs font-extrabold transition ${
                    plan.featured
                      ? 'bg-[#e5b454] text-[#090b10] hover:bg-[#f3d285]'
                      : 'border border-[#2a3347] bg-[#141926] text-white hover:border-[#e5b454]/50'
                  }`}
                >
                  Start {plan.name} Plan →
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Registered Families quick access */}
        {clans.length > 0 && (
          <div className="mt-10 rounded-2xl border border-[#1f2637] bg-[#0e121b] p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {isCeb ? 'Registered Family Accounts' : 'Registered Family Accounts'} ({clans.length})
              </p>
              <button
                onClick={onOpenSuperAdmin}
                className="text-xs font-semibold text-[#e5b454] hover:text-[#f3d285]"
              >
                Manage in Super Admin →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {clans.map((clan) => (
                <button
                  key={clan.id}
                  onClick={() => onOpenClan(clan.id)}
                  className="flex items-center justify-between rounded-xl border border-[#232a3b] bg-[#131824] px-4 py-3 text-left transition hover:border-[#e5b454]/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{clan.db.clanName}</p>
                    <p className="text-[11px] text-slate-400">
                      {clan.db.members.length} members · {clan.plan.toUpperCase()}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#e5b454]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
