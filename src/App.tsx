import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  GitFork,
  ShieldCheck,
  Users,
  UserCircle2,
  Camera,
  Globe2,
  CalendarDays,
  Settings,
  Crown,
  QrCode,
  MessageSquareHeart,
  MessageCircle,
  PiggyBank,
  Download,
  LogOut,
  Home,
  Bell,
  Lock,
  Plus,
  Menu,
  X,
  ArrowRight,
  MapPin,
  Sparkles,
  Languages,
} from 'lucide-react';
import {
  ChatMessage,
  ClanPlan,
  FamilyDatabase,
  FamilyEvent,
  FamilyMember,
  FamilyPhoto,
  FamilyPost,
  FundGoal,
  FundTransaction,
  Language,
  NavTab,
  PlatformState,
  PlatformUser,
} from './types/family';
import {
  DEFAULT_FAMILY_DB,
  createClanAccount,
  generateBloodlineId,
  loadPlatformState,
  savePlatformState,
} from './lib/storage';
import { computeGenerations, getDisplayName, hasSurnameChanged } from './lib/format';
import { Avatar } from './components/Avatar';
import { FamilyTreeView } from './components/FamilyTreeView';
import { RelationCheckerView } from './components/RelationCheckerView';
import { MembersView } from './components/MembersView';
import { MyProfileView } from './components/MyProfileView';
import { GalleryView } from './components/GalleryView';
import { LocationsView } from './components/LocationsView';
import { EventsView } from './components/EventsView';
import { SettingsView } from './components/SettingsView';
import { SuperAdminView } from './components/SuperAdminView';
import { PlatformHubView } from './components/PlatformHubView';
import { AuthScreen } from './components/AuthScreen';
import { QrInviteView } from './components/QrInviteView';
import { FeedView } from './components/FeedView';
import { ChatView } from './components/ChatView';
import { FundView } from './components/FundView';
import { FamilyPinGate } from './components/FamilyPinGate';
import { FamilyOneLogo } from './components/FamilyOneLogo';
import { InstallAppModal } from './components/InstallAppModal';
import { CreateClanModal } from './components/CreateClanModal';
import { MemberModal } from './components/MemberModal';
import { MemberDetailDrawer } from './components/MemberDetailDrawer';

export default function App() {
  const [platform, setPlatform] = useState<PlatformState>(() => loadPlatformState());
  const [lang, setLang] = useState<Language>('en');
  const [currentUser, setCurrentUser] = useState<PlatformUser | null>(() => {
    try {
      const raw = localStorage.getItem('familyone-session-user');
      return raw ? (JSON.parse(raw) as PlatformUser) : null;
    } catch {
      return null;
    }
  });
  const [viewShell, setViewShell] = useState<'hub' | 'auth' | 'superadmin' | 'clan'>(() => {
    const params = new URLSearchParams(window.location.search);
    const savedUserRaw = localStorage.getItem('familyone-session-user');
    let savedUser: PlatformUser | null = null;
    try {
      savedUser = savedUserRaw ? (JSON.parse(savedUserRaw) as PlatformUser) : null;
    } catch {
      savedUser = null;
    }
    const savedShell = localStorage.getItem('familyone-last-shell') as
      | 'hub'
      | 'superadmin'
      | 'clan'
      | null;

    if (savedUser) {
      if (savedShell === 'superadmin' && savedUser.role === 'superadmin') return 'superadmin';
      if (savedShell === 'clan' && savedUser.clanId) return 'clan';
      if (savedUser.role === 'superadmin') return 'superadmin';
      if (savedUser.clanId) return 'clan';
      return 'hub';
    }
    return params.get('clan') ? 'auth' : 'hub';
  });
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  useEffect(() => {
    if (viewShell !== 'auth') {
      localStorage.setItem('familyone-last-shell', viewShell);
    }
  }, [viewShell]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showCreateClanModal, setShowCreateClanModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [defaultParent, setDefaultParent] = useState<
    { type: 'father' | 'mother'; id: string } | undefined
  >(undefined);
  const [checkerInitialA, setCheckerInitialA] = useState<string | undefined>(undefined);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [unlockedClanIds, setUnlockedClanIds] = useState<Record<string, boolean>>({});
  const cloudHydratedRef = useRef(false);
  const skipNextPushRef = useRef(false);
  const lastRemoteUpdatedAtRef = useRef<string | null>(null);

  // Initial load from Cloudflare D1 cloud database + periodic live sync
  useEffect(() => {
    let cancelled = false;

    const pullRemote = async (isInitial: boolean) => {
      try {
        const res = await fetch('/api/state', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          empty?: boolean;
          updatedAt?: string;
          state?: PlatformState;
        };
        if (cancelled) return;

        if (!data.empty && data.state && Array.isArray(data.state.clans)) {
          if (isInitial || data.updatedAt !== lastRemoteUpdatedAtRef.current) {
            lastRemoteUpdatedAtRef.current = data.updatedAt || null;
            skipNextPushRef.current = true;
            setPlatform(data.state);
            savePlatformState(data.state);
          }
        } else if (isInitial) {
          // Seed cloud D1 with initial local state once
          lastRemoteUpdatedAtRef.current = null;
        }
      } catch {
        // Offline or local dev without Worker — continue with localStorage
      } finally {
        if (isInitial) cloudHydratedRef.current = true;
      }
    };

    pullRemote(true);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        pullRemote(false);
      }
    }, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);
  const [installPrompt, setInstallPrompt] = useState<{
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: string }>;
  } | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(
        e as unknown as {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: string }>;
        }
      );
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = () => {
    setShowInstallModal(true);
  };

  const handlePromptPwa = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
      setShowInstallModal(false);
    }
  };

  // Auto-open specific family when scanned via QR code (?clan=slug)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const clanSlug = params.get('clan');
    if (clanSlug) {
      const found = platform.clans.find((c) => c.slug === clanSlug);
      if (found && found.id !== platform.activeClanId) {
        setPlatform((prev) => ({ ...prev, activeClanId: found.id }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isCeb = lang === 'ceb';

  const activeClan = useMemo(
    () =>
      platform.clans.find((c) => c.id === platform.activeClanId) ||
      platform.clans[0] ||
      null,
    [platform]
  );

  const db = activeClan?.db || DEFAULT_FAMILY_DB;

  const setDb = (updater: FamilyDatabase | ((prev: FamilyDatabase) => FamilyDatabase)) => {
    if (!activeClan) return;
    setPlatform((prev) => ({
      ...prev,
      clans: prev.clans.map((c) => {
        if (c.id !== activeClan.id) return c;
        const nextDb = typeof updater === 'function' ? updater(c.db) : updater;
        return { ...c, db: nextDb };
      }),
    }));
  };

  useEffect(() => {
    const res = savePlatformState(platform);
    if (!res.ok) {
      setStorageWarning(res.error || 'Storage limit reached.');
    } else {
      setStorageWarning(null);
    }

    if (!cloudHydratedRef.current) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        const putRes = await fetch('/api/state', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: platform }),
        });
        if (putRes.ok) {
          const json = (await putRes.json()) as { updatedAt?: string };
          if (json.updatedAt) {
            lastRemoteUpdatedAtRef.current = json.updatedAt;
          }
        }
      } catch {
        // Will retry on next change when online
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [platform]);

  const selectedMember = useMemo(
    () => db.members.find((m) => m.id === selectedMemberId) || null,
    [db.members, selectedMemberId]
  );

  const stats = useMemo(() => {
    const gens = new Set(db.members.map((m) => m.generation));
    const maxGen = gens.size > 0 ? Math.max(...Array.from(gens)) : 0;
    const countries = new Set(db.members.map((m) => m.country).filter(Boolean));
    const branches = new Set(db.members.map((m) => m.branchName).filter(Boolean));
    const surnames = new Set(db.members.map((m) => m.currentSurname.toLowerCase()));
    const surnameChangedCount = db.members.filter(hasSurnameChanged).length;
    return {
      totalMembers: db.members.length,
      maxGen,
      countries: countries.size,
      branches: branches.size,
      surnames: surnames.size,
      surnameChangedCount,
      photos: db.photos.length,
      events: db.events.length,
    };
  }, [db]);

  const handleSaveMember = (
    data: Omit<FamilyMember, 'id' | 'bloodlineId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    setDb((prev) => {
      let nextMembers: FamilyMember[];
      let nextSeq = prev.nextSequence;
      let targetId = existingId;

      if (existingId) {
        nextMembers = prev.members.map((m) =>
          m.id === existingId ? { ...m, ...data, updatedAt: now } : m
        );
      } else {
        targetId = `m-${Date.now()}`;
        const newMember: FamilyMember = {
          ...data,
          id: targetId,
          bloodlineId: generateBloodlineId(nextSeq),
          createdAt: now,
          updatedAt: now,
        };
        nextSeq += 1;
        nextMembers = [...prev.members, newMember];
      }

      if (targetId && data.spouseIds.length > 0) {
        const spId = data.spouseIds[0];
        nextMembers = nextMembers.map((m) => {
          if (m.id === spId && !m.spouseIds.includes(targetId!)) {
            return { ...m, spouseIds: [...m.spouseIds, targetId!] };
          }
          return m;
        });
      }

      const genMap = computeGenerations(nextMembers);
      nextMembers = nextMembers.map((m) => ({
        ...m,
        generation: genMap.get(m.id) || m.generation,
      }));

      return { ...prev, nextSequence: nextSeq, members: nextMembers };
    });

    setShowMemberModal(false);
    setEditingMember(null);
    setDefaultParent(undefined);
  };

  const handleUpdateMemberPatch = (memberId: string, patch: Partial<FamilyMember>) => {
    const now = new Date().toISOString();
    setDb((prev) => {
      let nextMembers = prev.members.map((m) =>
        m.id === memberId ? { ...m, ...patch, updatedAt: now } : m
      );
      if (patch.spouseIds && patch.spouseIds.length > 0) {
        const spId = patch.spouseIds[0];
        nextMembers = nextMembers.map((m) =>
          m.id === spId && !m.spouseIds.includes(memberId)
            ? { ...m, spouseIds: [...m.spouseIds, memberId] }
            : m
        );
      }
      const genMap = computeGenerations(nextMembers);
      nextMembers = nextMembers.map((m) => ({
        ...m,
        generation: genMap.get(m.id) || m.generation,
      }));
      return { ...prev, members: nextMembers };
    });
  };

  const handleCreateMemberForProfile = (
    data: Omit<FamilyMember, 'id' | 'bloodlineId' | 'createdAt' | 'updatedAt'>
  ): string => {
    const now = new Date().toISOString();
    const newId = `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setDb((prev) => {
      const newMember: FamilyMember = {
        ...data,
        id: newId,
        bloodlineId: generateBloodlineId(prev.nextSequence),
        createdAt: now,
        updatedAt: now,
      };
      let nextMembers = [...prev.members, newMember];
      const genMap = computeGenerations(nextMembers);
      nextMembers = nextMembers.map((m) => ({
        ...m,
        generation: genMap.get(m.id) || m.generation,
      }));
      return { ...prev, nextSequence: prev.nextSequence + 1, members: nextMembers };
    });
    return newId;
  };

  const handleDeleteMember = (id: string) => {
    setDb((prev) => ({
      ...prev,
      members: prev.members
        .filter((m) => m.id !== id)
        .map((m) => ({
          ...m,
          fatherId: m.fatherId === id ? undefined : m.fatherId,
          motherId: m.motherId === id ? undefined : m.motherId,
          spouseIds: m.spouseIds.filter((s) => s !== id),
        })),
      photos: prev.photos.map((p) => ({
        ...p,
        taggedMemberIds: p.taggedMemberIds.filter((tid) => tid !== id),
      })),
    }));
    setSelectedMemberId(null);
  };

  const handleAddPhoto = (photo: Omit<FamilyPhoto, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      photos: [{ ...photo, id: `p-${Date.now()}`, createdAt: now }, ...prev.photos],
    }));
  };

  const handleDeletePhoto = (id: string) => {
    setDb((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
    }));
  };

  const handleAddEvent = (ev: Omit<FamilyEvent, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      events: [{ ...ev, id: `e-${Date.now()}`, createdAt: now }, ...prev.events],
    }));
  };

  const handleDeleteEvent = (id: string) => {
    setDb((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
  };

  const handleAddPost = (post: Omit<FamilyPost, 'id' | 'likes' | 'comments' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      posts: [
        { ...post, id: `post-${Date.now()}`, likes: 0, comments: [], createdAt: now },
        ...(prev.posts || []),
      ],
    }));
  };

  const handleToggleLike = (postId: string) => {
    setDb((prev) => ({
      ...prev,
      posts: (prev.posts || []).map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
        };
      }),
    }));
  };

  const handleAddComment = (postId: string, authorName: string, text: string) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      posts: (prev.posts || []).map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `c-${Date.now()}`, authorName, text, createdAt: now },
              ],
            }
          : p
      ),
    }));
  };

  const handleDeletePost = (postId: string) => {
    setDb((prev) => ({
      ...prev,
      posts: (prev.posts || []).filter((p) => p.id !== postId),
    }));
  };

  const handleSendMessage = (msg: Omit<ChatMessage, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      chatMessages: [
        ...(prev.chatMessages || []),
        { ...msg, id: `msg-${Date.now()}`, createdAt: now },
      ],
    }));
  };

  const handleDeleteMessage = (id: string) => {
    setDb((prev) => ({
      ...prev,
      chatMessages: (prev.chatMessages || []).filter((m) => m.id !== id),
    }));
  };

  const handleAddFundGoal = (goal: Omit<FundGoal, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      fundGoals: [{ ...goal, id: `goal-${Date.now()}`, createdAt: now }, ...(prev.fundGoals || [])],
    }));
  };

  const handleDeleteFundGoal = (id: string) => {
    setDb((prev) => ({
      ...prev,
      fundGoals: (prev.fundGoals || []).filter((g) => g.id !== id),
    }));
  };

  const handleAddFundTx = (tx: Omit<FundTransaction, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      fundTransactions: [
        { ...tx, id: `tx-${Date.now()}`, createdAt: now },
        ...(prev.fundTransactions || []),
      ],
    }));
  };

  const handleDeleteFundTx = (id: string) => {
    setDb((prev) => ({
      ...prev,
      fundTransactions: (prev.fundTransactions || []).filter((t) => t.id !== id),
    }));
  };

  const handleUpdatePasscode = (passcode: string | undefined) => {
    if (!activeClan) return;
    setPlatform((prev) => ({
      ...prev,
      clans: prev.clans.map((c) => (c.id === activeClan.id ? { ...c, passcode } : c)),
    }));
    if (passcode) {
      setUnlockedClanIds((prev) => ({ ...prev, [activeClan.id]: true }));
    }
  };

  const openRelationCheckerFor = (memberId: string) => {
    setCheckerInitialA(memberId);
    setSelectedMemberId(null);
    setActiveTab('checker');
  };

  const handleCreateClan = (payload: {
    clanName: string;
    originPlace: string;
    ownerName: string;
    ownerEmail: string;
    ownerPassword: string;
    plan: ClanPlan;
    passcode?: string;
    paymentRef?: string;
  }) => {
    const idLower = payload.ownerEmail.toLowerCase();
    const exists = (platform.users || []).some(
      (u) => u.emailOrPhone.toLowerCase() === idLower
    );
    if (exists) {
      return { ok: false, error: 'An account with this email or phone already exists.' };
    }

    const isSuperAdminAction =
      viewShell === 'superadmin' || currentUser?.role === 'superadmin';
    const initialStatus = isSuperAdminAction ? 'active' : 'pending';

    const newClan = {
      ...createClanAccount(payload),
      status: initialStatus as 'active' | 'pending',
      paymentRef: payload.paymentRef,
    };

    const ownerUser: PlatformUser = {
      id: `u-owner-${Date.now()}`,
      name: payload.ownerName,
      emailOrPhone: payload.ownerEmail,
      password: payload.ownerPassword,
      role: 'owner',
      clanId: newClan.id,
      clanName: newClan.db.clanName,
      status: initialStatus,
      createdAt: new Date().toISOString(),
    };

    setPlatform((prev) => ({
      ...prev,
      activeClanId: isSuperAdminAction ? newClan.id : prev.activeClanId,
      clans: [newClan, ...prev.clans],
      users: [ownerUser, ...(prev.users || [])],
    }));

    if (isSuperAdminAction) {
      setShowCreateClanModal(false);
      setViewShell('clan');
      setActiveTab('tree');
      return { ok: true, pending: false };
    }

    // Public creator waits for Super Admin approval
    return { ok: true, pending: true };
  };

  const handleApproveFamily = (clanId: string) => {
    setPlatform((prev) => ({
      ...prev,
      clans: prev.clans.map((c) =>
        c.id === clanId ? { ...c, status: 'active' } : c
      ),
      users: (prev.users || []).map((u) =>
        u.clanId === clanId && u.role === 'owner' ? { ...u, status: 'active' } : u
      ),
    }));
  };

  const navItems: Array<{
    id: NavTab;
    icon: typeof LayoutDashboard;
    labelCeb: string;
    labelEn: string;
    badge?: string;
  }> = [
    { id: 'dashboard', icon: LayoutDashboard, labelCeb: 'Dashboard', labelEn: 'Dashboard' },
    { id: 'profile', icon: UserCircle2, labelCeb: 'My Profile', labelEn: 'My Profile' },
    {
      id: 'feed',
      icon: MessageSquareHeart,
      labelCeb: 'Family Feed',
      labelEn: 'Family Feed',
      badge: (db.posts?.length || 0) > 0 ? `${db.posts?.length}` : undefined,
    },
    {
      id: 'chat',
      icon: MessageCircle,
      labelCeb: 'Family Chatbox',
      labelEn: 'Family Chatbox',
      badge: (db.chatMessages?.length || 0) > 0 ? `${db.chatMessages?.length}` : undefined,
    },
    { id: 'tree', icon: GitFork, labelCeb: 'Family Tree', labelEn: 'Family Tree' },
    {
      id: 'checker',
      icon: ShieldCheck,
      labelCeb: 'Susi sa Relasyon',
      labelEn: 'Relation Checker',
      badge: 'Trace',
    },
    { id: 'members', icon: Users, labelCeb: 'Mga Miyembro', labelEn: 'Members' },
    { id: 'gallery', icon: Camera, labelCeb: 'Mga Hulagway', labelEn: 'Photo Album' },
    { id: 'fund', icon: PiggyBank, labelCeb: 'Family Fund', labelEn: 'Fund & Reunion' },
    {
      id: 'qr',
      icon: QrCode,
      labelCeb: 'QR Invite & Privacy',
      labelEn: 'QR Invite & Privacy',
    },
    { id: 'locations', icon: Globe2, labelCeb: 'Mga Lugar', labelEn: 'Locations' },
    { id: 'events', icon: CalendarDays, labelCeb: 'Mga Kalihukan', labelEn: 'Events' },
    { id: 'settings', icon: Settings, labelCeb: 'Settings & Backup', labelEn: 'Settings & Backup' },
    {
      id: 'superadmin',
      icon: Crown,
      labelCeb: 'Super Admin',
      labelEn: 'Super Admin',
      badge: `${platform.clans.length}`,
    },
  ];

  const notifications = useMemo(() => {
    const items: Array<{ id: string; text: string; time: string; tab: NavTab }> = [];
    for (const p of (db.posts || []).slice(0, 4)) {
      items.push({
        id: `n-post-${p.id}`,
        text: p.authorName === 'FamilyOne Alert' ? p.caption : `${p.authorName} posted in Family Feed`,
        time: p.createdAt,
        tab: 'feed',
      });
    }
    for (const m of (db.chatMessages || []).slice(-3).reverse()) {
      items.push({
        id: `n-chat-${m.id}`,
        text: `${m.senderName}: ${m.text || 'Sent a photo'}`,
        time: m.createdAt,
        tab: 'chat',
      });
    }
    return items.sort((a, b) => b.time.localeCompare(a.time)).slice(0, 6);
  }, [db.posts, db.chatMessages]);

  const handleSignIn = async (emailOrPhone: string, password: string) => {
    // 1. Try secure server-side hashed login first
    try {
      const apiRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone, password }),
      });
      if (apiRes.status !== 404) {
        const data = (await apiRes.json()) as {
          ok: boolean;
          error?: string;
          user?: PlatformUser;
        };
        if (!data.ok || !data.user) {
          return { ok: false, error: data.error || 'Incorrect email/phone or password.' };
        }
        const user = data.user;
        setCurrentUser(user);
        localStorage.setItem('familyone-session-user', JSON.stringify(user));
        if (user.role === 'superadmin') {
          setViewShell('superadmin');
        } else if (user.clanId && platform.clans.some((c) => c.id === user.clanId)) {
          setPlatform((prev) => ({ ...prev, activeClanId: user.clanId! }));
          setViewShell('clan');
          setActiveTab('feed');
        } else {
          setViewShell('hub');
        }
        return { ok: true };
      }
    } catch {
      // Offline fallback below
    }

    // 2. Local fallback (only when offline / local dev)
    const idLower = emailOrPhone.toLowerCase();
    const adminEmail = (platform.adminEmail || 'cris.gonzales101492@gmail.com').toLowerCase();
    const adminPass = platform.adminPassword || 'admin1234';

    if (
      idLower === adminEmail &&
      adminPass !== '__REDACTED__' &&
      (password === adminPass || password === platform.superAdminPin)
    ) {
      const adminUser: PlatformUser = {
        id: 'superadmin',
        name: platform.adminName || 'Ptr. Cris Gonzales',
        emailOrPhone: adminEmail,
        password: '',
        role: 'superadmin',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(adminUser);
      localStorage.setItem('familyone-session-user', JSON.stringify(adminUser));
      setViewShell('superadmin');
      return { ok: true };
    }

    const found = (platform.users || []).find(
      (u) =>
        u.emailOrPhone.toLowerCase() === idLower &&
        u.password !== '__REDACTED__' &&
        u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Incorrect email/phone or password.' };
    }
    if (found.status === 'pending') {
      return {
        ok: false,
        error: 'Your family account is waiting for Super Admin approval.',
      };
    }
    if (found.status === 'blocked') {
      return { ok: false, error: 'Your account has been restricted by the admin.' };
    }

    setCurrentUser(found);
    localStorage.setItem('familyone-session-user', JSON.stringify(found));
    if (found.clanId && platform.clans.some((c) => c.id === found.clanId)) {
      setPlatform((prev) => ({ ...prev, activeClanId: found.clanId! }));
      setViewShell('clan');
      setActiveTab('feed');
    } else {
      setViewShell('hub');
    }
    return { ok: true };
  };

  const handleSignUp = (payload: {
    name: string;
    emailOrPhone: string;
    password: string;
    clanId?: string;
  }) => {
    const idLower = payload.emailOrPhone.toLowerCase();
    const exists = (platform.users || []).some(
      (u) => u.emailOrPhone.toLowerCase() === idLower
    );
    if (exists) {
      return { ok: false, error: 'An account with this email or phone already exists.' };
    }

    const clan = payload.clanId
      ? platform.clans.find((c) => c.id === payload.clanId)
      : undefined;

    // Invited relatives joining a family via QR code auto-join immediately (no family admin approval needed!)
    const isInvitedJoin = Boolean(clan);
    const pending = !isInvitedJoin && Boolean(platform.approvalGate);
    const nowIso = new Date().toISOString();

    const newUser: PlatformUser = {
      id: `u-${Date.now()}`,
      name: payload.name,
      emailOrPhone: payload.emailOrPhone,
      password: payload.password,
      role: 'member',
      clanId: clan?.id,
      clanName: clan?.db.clanName,
      status: pending ? 'pending' : 'active',
      createdAt: nowIso,
    };

    setPlatform((prev) => ({
      ...prev,
      users: [newUser, ...(prev.users || [])],
      activeClanId: clan?.id || prev.activeClanId,
      clans: clan
        ? prev.clans.map((c) => {
            if (c.id !== clan.id) return c;
            const joinPost: FamilyPost = {
              id: `join-${Date.now()}`,
              authorName: 'FamilyOne Alert',
              caption: `🎉 Welcome! ${payload.name} just joined ${c.db.clanName} via QR code invite.`,
              taggedMemberIds: [],
              likes: 1,
              likedByMe: false,
              comments: [],
              createdAt: nowIso,
            };
            return {
              ...c,
              db: {
                ...c.db,
                posts: [joinPost, ...(c.db.posts || [])],
              },
            };
          })
        : prev.clans,
    }));

    if (pending) {
      return { ok: true, pending: true };
    }

    setCurrentUser(newUser);
    localStorage.setItem('familyone-session-user', JSON.stringify(newUser));
    if (clan) {
      setViewShell('clan');
      setActiveTab('feed');
    } else {
      setViewShell('hub');
      setShowCreateClanModal(true);
    }
    return { ok: true };
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    localStorage.removeItem('familyone-session-user');
    localStorage.removeItem('familyone-last-shell');
    setViewShell('hub');
  };

  const visibleNavItems = useMemo(
    () =>
      navItems.filter((item) =>
        item.id === 'superadmin' ? currentUser?.role === 'superadmin' : true
      ),
    [navItems, currentUser?.role]
  );

  const pageTitle = navItems.find((n) => n.id === activeTab);

  // Sign In / Create Account Screen (also shown when scanning QR invite link)
  if (viewShell === 'auth') {
    const params = new URLSearchParams(window.location.search);
    const invitedSlug = params.get('clan');
    const invitedClan = invitedSlug
      ? platform.clans.find((c) => c.slug === invitedSlug) || null
      : null;
    return (
      <AuthScreen
        invitedClan={invitedClan}
        clans={platform.clans}
        initialMode={invitedClan ? 'signup' : authMode}
        onBack={() => setViewShell('hub')}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
      />
    );
  }

  // Full-screen Platform Hub (also shown if no clan exists yet)
  if (viewShell === 'hub' || (viewShell === 'clan' && !activeClan)) {
    return (
      <>
        <PlatformHubView
          lang={lang}
          currentUser={currentUser}
          clans={platform.clans}
          planPricing={
            platform.planPricing || {
              basicTrialMonths: 6,
              advanceMonthly: 199,
              proMonthly: 399,
              yearlyDiscountPct: 30,
            }
          }
          onOpenAuth={(mode) => {
            setAuthMode(mode);
            setViewShell('auth');
          }}
          onSignOut={handleSignOut}
          onOpenSuperAdmin={() => setViewShell('superadmin')}
          onOpenCreateClan={() => setShowCreateClanModal(true)}
          onOpenClan={(clanId) => {
            setPlatform((prev) => ({ ...prev, activeClanId: clanId }));
            setViewShell('clan');
            setActiveTab('dashboard');
          }}
          onInstallApp={handleInstallApp}
        />
        {showCreateClanModal && (
          <CreateClanModal
            lang={lang}
            createdBySuperAdmin={false}
            paymentAccounts={platform.paymentAccounts}
            planPricing={platform.planPricing}
            onClose={() => setShowCreateClanModal(false)}
            onCreate={handleCreateClan}
          />
        )}
        {showInstallModal && (
          <InstallAppModal
            onClose={() => setShowInstallModal(false)}
            canPromptPwa={Boolean(installPrompt)}
            onPromptPwa={handlePromptPwa}
          />
        )}
      </>
    );
  }

  // Full-screen Platform Super Admin Dashboard (exact ChurchOne style!)
  if (viewShell === 'superadmin') {
    return (
      <>
        <SuperAdminView
          lang={lang}
          clans={platform.clans}
          activeClanId={activeClan?.id || ''}
          adminName={platform.adminName || 'Ptr. Cris Gonzales'}
          adminEmail={platform.adminEmail || 'cris.gonzales101492@gmail.com'}
          adminPassword={platform.adminPassword || 'admin1234'}
          superAdminPin={platform.superAdminPin}
          approvalGate={Boolean(platform.approvalGate)}
          initialUnlocked={currentUser?.role === 'superadmin'}
          planPricing={
            platform.planPricing || {
              basicTrialMonths: 6,
              advanceMonthly: 199,
              proMonthly: 399,
              yearlyDiscountPct: 30,
            }
          }
          paymentAccounts={
            platform.paymentAccounts || {
              gcashName: 'CR*S M.',
              gcashNumber: '0936-730-1620',
              mayaName: '',
              mayaNumber: '',
              bankName: '',
              bankAccountName: '',
              bankAccountNumber: '',
            }
          }
          upgradeRequests={platform.upgradeRequests || []}
          featureRequests={platform.featureRequests || []}
          onBackToHub={() => setViewShell('hub')}
          onUpdateAdminAccount={(info) =>
            setPlatform((prev) => ({ ...prev, ...info }))
          }
          onToggleApprovalGate={() =>
            setPlatform((prev) => ({ ...prev, approvalGate: !prev.approvalGate }))
          }
          onUpdatePlanPricing={(pricing) =>
            setPlatform((prev) => ({ ...prev, planPricing: pricing }))
          }
          onUpdatePaymentAccounts={(accounts) =>
            setPlatform((prev) => ({ ...prev, paymentAccounts: accounts }))
          }
          onApproveUpgrade={(reqId) =>
            setPlatform((prev) => {
              const req = (prev.upgradeRequests || []).find((r) => r.id === reqId);
              return {
                ...prev,
                upgradeRequests: (prev.upgradeRequests || []).map((r) =>
                  r.id === reqId ? { ...r, status: 'approved' } : r
                ),
                clans: req
                  ? prev.clans.map((c) =>
                      c.id === req.clanId ? { ...c, plan: req.requestedPlan, status: 'active' } : c
                    )
                  : prev.clans,
              };
            })
          }
          onRejectUpgrade={(reqId) =>
            setPlatform((prev) => ({
              ...prev,
              upgradeRequests: (prev.upgradeRequests || []).map((r) =>
                r.id === reqId ? { ...r, status: 'rejected' } : r
              ),
            }))
          }
          onOpenClan={(clanId) => {
            setPlatform((prev) => ({ ...prev, activeClanId: clanId }));
            setSelectedMemberId(null);
            setViewShell('clan');
            setActiveTab('dashboard');
          }}
          onApproveFamily={handleApproveFamily}
          onChangePlan={(clanId, plan) =>
            setPlatform((prev) => ({
              ...prev,
              clans: prev.clans.map((c) => (c.id === clanId ? { ...c, plan } : c)),
            }))
          }
          onToggleAddOn={(clanId, key) =>
            setPlatform((prev) => ({
              ...prev,
              clans: prev.clans.map((c) => {
                if (c.id !== clanId) return c;
                const current = c.addOns || { feed: true, chatbox: true, qrInvite: true };
                return { ...c, addOns: { ...current, [key]: !current[key] } };
              }),
            }))
          }
          onToggleStatus={(clanId) =>
            setPlatform((prev) => ({
              ...prev,
              clans: prev.clans.map((c) =>
                c.id === clanId
                  ? { ...c, status: c.status === 'active' ? 'suspended' : 'active' }
                  : c
              ),
            }))
          }
          onArchiveClan={(clanId) =>
            setPlatform((prev) => ({
              ...prev,
              clans: prev.clans.map((c) =>
                c.id === clanId ? { ...c, status: 'archived' } : c
              ),
            }))
          }
          onDeleteClan={(clanId) =>
            setPlatform((prev) => {
              const remaining = prev.clans.filter((c) => c.id !== clanId);
              return {
                ...prev,
                clans: remaining,
                activeClanId:
                  prev.activeClanId === clanId && remaining[0]
                    ? remaining[0].id
                    : prev.activeClanId,
              };
            })
          }
          onDeleteMemberFromClan={(clanId, memberId) =>
            setPlatform((prev) => ({
              ...prev,
              clans: prev.clans.map((c) => {
                if (c.id !== clanId) return c;
                return {
                  ...c,
                  db: {
                    ...c.db,
                    members: c.db.members
                      .filter((m) => m.id !== memberId)
                      .map((m) => ({
                        ...m,
                        fatherId: m.fatherId === memberId ? undefined : m.fatherId,
                        motherId: m.motherId === memberId ? undefined : m.motherId,
                        spouseIds: m.spouseIds.filter((s) => s !== memberId),
                      })),
                    photos: c.db.photos.map((p) => ({
                      ...p,
                      taggedMemberIds: p.taggedMemberIds.filter((tid) => tid !== memberId),
                    })),
                  },
                };
              }),
            }))
          }
          onOpenCreateClan={() => setShowCreateClanModal(true)}
        />
        {showCreateClanModal && (
          <CreateClanModal
            lang={lang}
            createdBySuperAdmin={false}
            paymentAccounts={platform.paymentAccounts}
            planPricing={platform.planPricing}
            onClose={() => setShowCreateClanModal(false)}
            onCreate={handleCreateClan}
          />
        )}
      </>
    );
  }

  // Enforce private family PIN gate when enabled (Super Admin always bypasses!)
  const needsFamilyUnlock =
    currentUser?.role !== 'superadmin' &&
    Boolean(activeClan?.passcode) &&
    !unlockedClanIds[activeClan!.id];

  if (needsFamilyUnlock && activeClan?.passcode) {
    return (
      <FamilyPinGate
        lang={lang}
        clanName={db.clanName}
        expectedPin={activeClan.passcode}
        onUnlock={() =>
          setUnlockedClanIds((prev) => ({ ...prev, [activeClan.id]: true }))
        }
        onGoAdmin={() => setViewShell('superadmin')}
      />
    );
  }

  if (!activeClan) return null;

  return (
    <div className="flex min-h-screen bg-[#090b10] text-[#f8fafc]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-[#1e2433] bg-[#0c0f17] no-print">
        <div className="flex items-center gap-2.5 border-b border-[#1e2433] px-5 py-4">
          <FamilyOneLogo className="h-10 w-10 shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-extrabold tracking-tight text-white">
              Family<span className="text-[#e5b454]">One</span>
            </p>
            <p className="truncate text-[10px] text-slate-400">{db.clanName}</p>
          </div>
        </div>

        {/* Active Clan Switcher */}
        <div className="border-b border-[#1e2433] px-3 py-2.5">
          <select
            value={activeClan.id}
            onChange={(e) => {
              setPlatform((prev) => ({ ...prev, activeClanId: e.target.value }));
              setSelectedMemberId(null);
            }}
            className="w-full rounded-lg border border-[#232a3b] bg-[#11151f] px-2.5 py-1.5 text-xs font-semibold text-[#f3d285] focus:border-[#e5b454] focus:outline-none"
          >
            {platform.clans.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#11151f] text-white">
                {c.db.clanName} ({c.plan.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isAdminItem = item.id === 'superadmin';
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'superadmin') {
                    setViewShell('superadmin');
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#e5b454]/15 text-[#f3d285] border border-[#e5b454]/30'
                    : isAdminItem
                    ? 'text-amber-300/90 border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/15 mt-2'
                    : 'text-slate-400 border border-transparent hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate flex-1 text-left">
                  {isCeb ? item.labelCeb : item.labelEn}
                </span>
                {item.badge && (
                  <span className="rounded-full bg-[#e5b454]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#f3d285]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#1e2433] p-4 space-y-2">
          <button
            onClick={handleInstallApp}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#e5b454] px-3 py-2 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
          >
            <Download className="h-3.5 w-3.5" />
            {isCeb ? 'Install sa Phone' : 'Install App'}
          </button>
          <button
            onClick={() => setShowCreateClanModal(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e5b454]/40 bg-[#e5b454]/10 px-3 py-2 text-xs font-bold text-[#f3d285] transition hover:bg-[#e5b454]/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isCeb ? '+ Bag-ong Family Account' : '+ Create Family Account'}
          </button>
          <button
            onClick={() => setViewShell('hub')}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#232a3b] bg-[#11151f] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-[#e5b454]/40 hover:text-white"
          >
            <Home className="h-3.5 w-3.5 text-[#e5b454]" />
            Platform Hub
          </button>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#1e2433] bg-[#0c0f17]">
            <div className="flex items-center justify-between border-b border-[#1e2433] px-5 py-4">
              <p className="text-base font-extrabold text-white">
                Family<span className="text-[#e5b454]">One</span>
              </p>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
              {visibleNavItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'superadmin') {
                        setViewShell('superadmin');
                      } else {
                        setActiveTab(item.id);
                      }
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-[#e5b454]/15 text-[#f3d285] border border-[#e5b454]/30'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{isCeb ? item.labelCeb : item.labelEn}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-[#1e2433] p-4 space-y-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowCreateClanModal(true);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#e5b454] px-3 py-2 text-xs font-bold text-[#090b10]"
              >
                + Create Family
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setViewShell('hub');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#232a3b] bg-[#11151f] px-3 py-2 text-xs font-medium text-slate-300"
              >
                <Home className="h-3.5 w-3.5 text-[#e5b454]" />
                Back to Home / Hub
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSignOut();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#1e2433] bg-[#090b10]/90 px-4 py-3.5 backdrop-blur-md lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-[#232a3b] p-2 text-slate-300 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold text-white">
                {pageTitle ? (isCeb ? pageTitle.labelCeb : pageTitle.labelEn) : 'FamilyOne'}
              </h1>
              <p className="hidden sm:block truncate text-[11px] text-slate-400">
                {db.clanName} · {db.originPlace} ·{' '}
                <span className="uppercase text-[#e5b454]">{activeClan.plan}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications((s) => !s)}
                title="Family Notifications"
                className="relative inline-flex items-center justify-center rounded-xl border border-[#2a3347] bg-[#11151f] p-2 text-slate-200 hover:border-[#e5b454]/50 hover:text-[#f3d285]"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {notifications.length}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-11 z-50 w-72 overflow-hidden rounded-2xl border border-[#2a3347] bg-[#11151f] shadow-2xl">
                  <div className="border-b border-[#232a3b] px-4 py-2.5 text-xs font-bold text-white">
                    Recent Family Alerts
                  </div>
                  <div className="max-h-64 divide-y divide-[#1f2637] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            setActiveTab(n.tab);
                            setShowNotifications(false);
                          }}
                          className="block w-full px-4 py-2.5 text-left text-xs transition hover:bg-white/5"
                        >
                          <p className="line-clamp-2 font-medium text-slate-200">{n.text}</p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {new Date(n.time).toLocaleString()}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleInstallApp}
              title={isCeb ? 'Download / Install FamilyOne' : 'Install FamilyOne App'}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#e5b454]/40 bg-[#e5b454]/10 px-3 py-2 text-xs font-bold text-[#f3d285] transition hover:bg-[#e5b454]/20"
            >
              <Download className="h-3.5 w-3.5" />
              {isCeb ? 'Install' : 'Install'}
            </button>
            {activeClan.passcode && activeTab !== 'superadmin' && (
              <button
                onClick={() =>
                  setUnlockedClanIds((prev) => ({ ...prev, [activeClan.id]: false }))
                }
                title={isCeb ? 'I-lock ang pamilya' : 'Lock family app'}
                className="inline-flex items-center gap-1 rounded-xl border border-[#2a3347] bg-[#11151f] px-2.5 py-2 text-xs text-slate-300 hover:border-[#e5b454]/50 hover:text-[#f3d285]"
              >
                <Lock className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => setActiveTab('qr')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#11151f] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#e5b454]/50 hover:text-[#f3d285]"
            >
              <QrCode className="h-3.5 w-3.5 text-[#e5b454]" />
              QR
            </button>
            <button
              onClick={() => setViewShell('hub')}
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-[#2a3347] bg-[#11151f] px-3 py-2 text-xs font-semibold text-slate-300 hover:border-[#e5b454]/50 hover:text-white"
            >
              Hub
            </button>
            {currentUser?.role === 'superadmin' && (
              <button
                onClick={() => setViewShell('superadmin')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
              >
                <Crown className="h-3.5 w-3.5" />
                Admin
              </button>
            )}
            <button
              onClick={() => {
                setEditingMember(null);
                setDefaultParent(undefined);
                setShowMemberModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-3.5 py-2 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isCeb ? 'Dugang Miyembro' : 'Add Member'}
              </span>
            </button>
          </div>
        </header>

        {storageWarning && (
          <div className="mx-4 mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 lg:mx-8">
            {storageWarning}
          </div>
        )}

        <main className="flex-1 px-4 py-6 pb-24 lg:pb-6 lg:px-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#e5b454]/25 bg-gradient-to-br from-[#171c29] via-[#11151f] to-[#1e170d] p-6 sm:p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2.5 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3 py-1 text-[11px] font-bold text-[#f3d285]">
                      <Sparkles className="h-3.5 w-3.5" />
                      All-in-One Family Tree SaaS · {activeClan.plan.toUpperCase()}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      {db.clanName}
                    </h2>
                    <p className="text-sm text-slate-300">{db.tagline}</p>
                    <p className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-[#e5b454]" />
                      {isCeb ? 'Sinugdanan:' : 'Origin:'} {db.originPlace}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => setActiveTab('tree')}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-5 py-3 text-sm font-bold text-[#090b10] transition hover:bg-[#f3d285]"
                    >
                      <GitFork className="h-4 w-4" />
                      {isCeb ? 'Ablihi ang Pyramid' : 'Open Family Tree'}
                    </button>
                    <button
                      onClick={() => setActiveTab('checker')}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#2f384e] bg-[#0d1018] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#e5b454]/50"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#e5b454]" />
                      {isCeb ? 'Susi sa Relasyon' : 'Check Blood Relation'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  {
                    label: isCeb ? 'Kinatibuk-ang Miyembro' : 'Total Members',
                    value: stats.totalMembers,
                    sub: `${stats.maxGen} ${isCeb ? 'ka Henerasyon' : 'Generations'}`,
                    icon: Users,
                  },
                  {
                    label: isCeb ? 'Nausab ang Apelyido' : 'Surname Changes Traced',
                    value: stats.surnameChangedCount,
                    sub: `${stats.surnames} ${isCeb ? 'ka apelyido' : 'active surnames'}`,
                    icon: ShieldCheck,
                  },
                  {
                    label: isCeb ? 'Mga Lugar / Nasud' : 'Countries & Branches',
                    value: stats.countries,
                    sub: `${stats.branches} ${isCeb ? 'ka branches' : 'branches'}`,
                    icon: Globe2,
                  },
                  {
                    label: isCeb ? 'Album Pictures' : 'Uploaded Photos',
                    value: stats.photos,
                    sub: `${stats.events} ${isCeb ? 'ka events' : 'events'}`,
                    icon: Camera,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-400">
                          {card.label}
                        </span>
                        <Icon className="h-4 w-4 text-[#e5b454]" />
                      </div>
                      <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
                        {card.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{card.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">
                      {isCeb
                        ? 'Mga Miyembro nga Nausab ang Apelyido'
                        : 'Traced Surname Changes'}
                    </h3>
                    <button
                      onClick={() => setActiveTab('members')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#e5b454] hover:text-[#f3d285]"
                    >
                      {isCeb ? 'Tan-awa tanan' : 'View all'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {db.members
                      .filter(hasSurnameChanged)
                      .slice(0, 5)
                      .map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setSelectedMemberId(m.id)}
                          className="flex w-full items-center gap-3 rounded-xl border border-[#232a3b] bg-[#0d1018] p-2.5 text-left transition hover:border-[#e5b454]/45"
                        >
                          <Avatar member={m} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">
                              {getDisplayName(m)}
                            </p>
                            <p className="text-[11px] text-amber-300">
                              {m.maidenName} → {m.currentSurname}
                            </p>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            Gen {m.generation}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e5b454]/25 bg-gradient-to-br from-[#161a26] to-[#11151f] p-5 space-y-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                    <Crown className="h-4 w-4 text-[#e5b454]" />
                    {isCeb
                      ? 'I-market sa Ubang Pamilya (Multi-Tenant)'
                      : 'Market FamilyOne to Other Families'}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isCeb
                      ? 'Pareho sa ChurchOne, daghang pamilya ang makahimo sa ilang kaugalingong private FamilyOne account. Ikaw ang Super Admin nga mag-manage sa ilang accounts ug plans.'
                      : 'Just like ChurchOne, other families can create their own private FamilyOne account while you remain the Super Admin managing accounts and plans.'}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => setShowCreateClanModal(true)}
                      className="rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
                    >
                      + {isCeb ? 'Create Family Account' : 'Create Family Account'}
                    </button>
                    <button
                      onClick={() => setActiveTab('superadmin')}
                      className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-4 py-2 text-xs font-semibold text-white hover:border-[#e5b454]/50"
                    >
                      {isCeb ? 'Ablihi ang Super Admin' : 'Open Super Admin'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <MyProfileView
              currentUser={currentUser}
              clanName={db.clanName}
              members={db.members}
              postCount={(db.posts || []).length}
              onUpdateMember={handleUpdateMemberPatch}
              onCreateMemberForProfile={handleCreateMemberForProfile}
              onOpenChat={() => setActiveTab('chat')}
              onOpenFeed={() => setActiveTab('feed')}
              onOpenTree={() => setActiveTab('tree')}
              onEditFullMember={(m) => {
                setEditingMember(m);
                setDefaultParent(undefined);
                setShowMemberModal(true);
              }}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
              onCheckRelation={openRelationCheckerFor}
            />
          )}

          {activeTab === 'feed' && (
            <FeedView
              lang={lang}
              clanName={db.clanName}
              members={db.members}
              posts={db.posts || []}
              onAddPost={handleAddPost}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
              onDeletePost={handleDeletePost}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              lang={lang}
              clanName={db.clanName}
              messages={db.chatMessages || []}
              onSendMessage={handleSendMessage}
              onDeleteMessage={handleDeleteMessage}
            />
          )}

          {activeTab === 'qr' && (
            <QrInviteView
              lang={lang}
              clan={activeClan}
              onUpdatePasscode={handleUpdatePasscode}
            />
          )}

          {activeTab === 'tree' && (
            <FamilyTreeView
              lang={lang}
              members={db.members}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
              onAddMember={() => {
                setEditingMember(null);
                setDefaultParent(undefined);
                setShowMemberModal(true);
              }}
            />
          )}

          {activeTab === 'checker' && (
            <RelationCheckerView
              lang={lang}
              members={db.members}
              initialPersonAId={checkerInitialA}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
            />
          )}

          {activeTab === 'members' && (
            <MembersView
              lang={lang}
              members={db.members}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
              onAddMember={() => {
                setEditingMember(null);
                setDefaultParent(undefined);
                setShowMemberModal(true);
              }}
              onCheckRelation={openRelationCheckerFor}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryView
              lang={lang}
              members={db.members}
              photos={db.photos}
              onAddPhoto={handleAddPhoto}
              onDeletePhoto={handleDeletePhoto}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
            />
          )}

          {activeTab === 'fund' && (
            <FundView
              lang={lang}
              clanName={db.clanName}
              goals={db.fundGoals || []}
              transactions={db.fundTransactions || []}
              onAddGoal={handleAddFundGoal}
              onDeleteGoal={handleDeleteFundGoal}
              onAddTransaction={handleAddFundTx}
              onDeleteTransaction={handleDeleteFundTx}
            />
          )}

          {activeTab === 'locations' && (
            <LocationsView
              lang={lang}
              members={db.members}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
            />
          )}

          {activeTab === 'events' && (
            <EventsView
              lang={lang}
              members={db.members}
              events={db.events}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onSelectMember={(m) => setSelectedMemberId(m.id)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              lang={lang}
              db={db}
              onUpdateClanInfo={(info) => setDb((prev) => ({ ...prev, ...info }))}
              onImportDb={(nextDb) => setDb(nextDb)}
              onResetSample={() => setDb(DEFAULT_FAMILY_DB)}
            />
          )}

          {activeTab === 'superadmin' && null}
        </main>

        {/* Facebook-style Mobile Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#1e2433] bg-[#0c0f17]/95 px-2 py-2 backdrop-blur-md lg:hidden no-print">
          {[
            { id: 'feed' as NavTab, icon: MessageSquareHeart, label: 'Feed' },
            { id: 'tree' as NavTab, icon: GitFork, label: 'Tree' },
            { id: 'chat' as NavTab, icon: MessageCircle, label: 'Chat' },
            { id: 'checker' as NavTab, icon: ShieldCheck, label: 'Trace' },
            { id: 'profile' as NavTab, icon: UserCircle2, label: 'Profile' },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'superadmin') {
                    setViewShell('superadmin');
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold transition ${
                  active ? 'text-[#f3d285]' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {showCreateClanModal && (
        <CreateClanModal
          lang={lang}
          paymentAccounts={platform.paymentAccounts}
          planPricing={platform.planPricing}
          onClose={() => setShowCreateClanModal(false)}
          onCreate={handleCreateClan}
        />
      )}
      {showInstallModal && (
        <InstallAppModal
          onClose={() => setShowInstallModal(false)}
          canPromptPwa={Boolean(installPrompt)}
          onPromptPwa={handlePromptPwa}
        />
      )}

      {showMemberModal && (
        <MemberModal
          lang={lang}
          members={db.members}
          editing={editingMember}
          defaultParentId={defaultParent}
          onClose={() => {
            setShowMemberModal(false);
            setEditingMember(null);
            setDefaultParent(undefined);
          }}
          onSave={handleSaveMember}
        />
      )}

      {selectedMember && (
        <MemberDetailDrawer
          lang={lang}
          member={selectedMember}
          members={db.members}
          photos={db.photos}
          onClose={() => setSelectedMemberId(null)}
          onEdit={(m) => {
            setEditingMember(m);
            setDefaultParent(undefined);
            setSelectedMemberId(null);
            setShowMemberModal(true);
          }}
          onDelete={handleDeleteMember}
          onSelectMember={(m) => setSelectedMemberId(m.id)}
          onCheckRelation={openRelationCheckerFor}
          onAddChild={(parent) => {
            setEditingMember(null);
            setDefaultParent({
              type: parent.gender === 'female' ? 'mother' : 'father',
              id: parent.id,
            });
            setSelectedMemberId(null);
            setShowMemberModal(true);
          }}
        />
      )}
    </div>
  );
}
