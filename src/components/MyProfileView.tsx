import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Edit3,
  MessageCircle,
  Plus,
  MapPin,
  Briefcase,
  Calendar,
  Phone,
  GitFork,
  Users,
  Heart,
  BadgeCheck,
  ShieldCheck,
  ArrowRight,
  UserPlus,
  X,
} from 'lucide-react';
import { FamilyMember, PlatformUser } from '../types/family';
import { Avatar } from './Avatar';
import { compressImageFile } from '../lib/image';
import { computeGenerations, getDisplayName, hasSurnameChanged } from '../lib/format';

interface MyProfileViewProps {
  currentUser: PlatformUser | null;
  clanName: string;
  members: FamilyMember[];
  postCount: number;
  onUpdateMember: (
    memberId: string,
    patch: Partial<FamilyMember>
  ) => void;
  onCreateMemberForProfile: (
    data: Omit<FamilyMember, 'id' | 'bloodlineId' | 'createdAt' | 'updatedAt'>
  ) => string;
  onOpenChat: () => void;
  onOpenFeed: () => void;
  onOpenTree: () => void;
  onEditFullMember: (m: FamilyMember) => void;
  onSelectMember: (m: FamilyMember) => void;
  onCheckRelation: (memberId: string) => void;
}

function getAge(birthDate?: string): number | null {
  if (!birthDate) return null;
  const match = birthDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const today = new Date();
  const dob = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age >= 0 ? age : null;
}

export function MyProfileView({
  currentUser,
  clanName,
  members,
  postCount,
  onUpdateMember,
  onCreateMemberForProfile,
  onOpenChat,
  onOpenFeed,
  onOpenTree,
  onEditFullMember,
  onSelectMember,
  onCheckRelation,
}: MyProfileViewProps) {
  const coverRef = useRef<HTMLInputElement>(null);
  const avatarRef = useRef<HTMLInputElement>(null);

  const [showQuickFamily, setShowQuickFamily] = useState<'father' | 'mother' | 'sibling' | 'spouse' | 'child' | null>(null);
  const [relName, setRelName] = useState('');
  const [relMiddleName, setRelMiddleName] = useState('');
  const [relSuffix, setRelSuffix] = useState('');
  const [relSurname, setRelSurname] = useState('');
  const [relBirthDate, setRelBirthDate] = useState('');
  const [relIsLiving, setRelIsLiving] = useState(true);
  const [relLocation, setRelLocation] = useState('');
  const [relGender, setRelGender] = useState<'male' | 'female'>('male');
  const [siblingType, setSiblingType] = useState<'full' | 'half_father' | 'half_mother'>('full');
  const [existingPickId, setExistingPickId] = useState('');

  // Find or match the signed-in user's FamilyMember node
  const myMember = useMemo(() => {
    if (!currentUser) return members[0] || null;
    const byEmail = members.find(
      (m) =>
        (m.email && m.email.toLowerCase() === currentUser.emailOrPhone.toLowerCase()) ||
        (m.phone && m.phone === currentUser.emailOrPhone)
    );
    if (byEmail) return byEmail;
    const first = currentUser.name.split(/\s+/)[0]?.toLowerCase() || '';
    const byName = members.find(
      (m) =>
        `${m.firstName} ${m.currentSurname}`.toLowerCase() === currentUser.name.toLowerCase() ||
        (first && m.firstName.toLowerCase() === first)
    );
    return byName || null;
  }, [currentUser, members]);

  const genMap = useMemo(() => computeGenerations(members), [members]);
  const liveGen = (m: FamilyMember) => genMap.get(m.id) || m.generation || 1;
  const byId = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const father = myMember?.fatherId ? byId.get(myMember.fatherId) : undefined;
  const mother = myMember?.motherId ? byId.get(myMember.motherId) : undefined;
  const spouses = myMember
    ? (myMember.spouseIds || []).map((id) => byId.get(id)).filter(Boolean) as FamilyMember[]
    : [];
  const siblings = myMember
    ? members
        .filter(
          (m) =>
            m.id !== myMember.id &&
            ((myMember.fatherId && m.fatherId === myMember.fatherId) ||
              (myMember.motherId && m.motherId === myMember.motherId))
        )
        .map((m) => {
          const sameFather = Boolean(myMember.fatherId && m.fatherId === myMember.fatherId);
          const sameMother = Boolean(myMember.motherId && m.motherId === myMember.motherId);
          const label =
            sameFather && sameMother
              ? 'Full'
              : sameFather
              ? 'Half (Father)'
              : 'Half (Mother)';
          return { member: m, label, isHalf: !(sameFather && sameMother) };
        })
    : [];
  const children = myMember
    ? members.filter((m) => m.fatherId === myMember.id || m.motherId === myMember.id)
    : [];

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !myMember) return;
    const url = await compressImageFile(file, 1100, 0.78);
    onUpdateMember(myMember.id, { coverDataUrl: url });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !myMember) return;
    const url = await compressImageFile(file, 640, 0.8);
    onUpdateMember(myMember.id, { photoDataUrl: url });
  };

  const handleCreateMyNode = () => {
    const parts = (currentUser?.name || 'Family Member').trim().split(/\s+/);
    const firstName = parts[0] || 'Member';
    const surname = parts.length > 1 ? parts.slice(1).join(' ') : clanName.split(/\s+/)[0] || 'Family';
    onCreateMemberForProfile({
      firstName,
      maidenName: surname,
      currentSurname: surname,
      previousNames: [],
      gender: 'male',
      isLiving: true,
      generation: 1,
      spouseIds: [],
      email: currentUser?.emailOrPhone.includes('@') ? currentUser.emailOrPhone : undefined,
      phone: !currentUser?.emailOrPhone.includes('@') ? currentUser?.emailOrPhone : undefined,
      branchName: `${surname} Branch`,
    });
  };

  const handleLinkOrAddRelative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myMember || !showQuickFamily) return;

    let targetId = existingPickId;
    if (!targetId) {
      if (!relName.trim()) return;
      const surname = relSurname.trim() || myMember.maidenName;
      // Estimate generation automatically based on relationship & age
      const estGen =
        showQuickFamily === 'father' || showQuickFamily === 'mother'
          ? Math.max(1, myMember.generation - 1)
          : showQuickFamily === 'child'
          ? myMember.generation + 1
          : myMember.generation;

      targetId = onCreateMemberForProfile({
        firstName: relName.trim(),
        middleName: relMiddleName.trim() || undefined,
        suffix: relSuffix.trim() || undefined,
        maidenName: surname,
        currentSurname: surname,
        previousNames: [],
        gender:
          showQuickFamily === 'father'
            ? 'male'
            : showQuickFamily === 'mother'
            ? 'female'
            : relGender,
        birthDate: relBirthDate || undefined,
        isLiving: relIsLiving,
        generation: estGen,
        fatherId:
          showQuickFamily === 'child' && myMember.gender !== 'female'
            ? myMember.id
            : showQuickFamily === 'sibling' &&
              (siblingType === 'full' || siblingType === 'half_father')
            ? myMember.fatherId
            : undefined,
        motherId:
          showQuickFamily === 'child' && myMember.gender === 'female'
            ? myMember.id
            : showQuickFamily === 'sibling' &&
              (siblingType === 'full' || siblingType === 'half_mother')
            ? myMember.motherId
            : undefined,
        spouseIds: showQuickFamily === 'spouse' ? [myMember.id] : [],
        branchName: myMember.branchName,
        currentLocation: relLocation.trim() || myMember.currentLocation,
      });
    } else if (showQuickFamily === 'child') {
      onUpdateMember(
        targetId,
        myMember.gender === 'female' ? { motherId: myMember.id } : { fatherId: myMember.id }
      );
    } else if (showQuickFamily === 'sibling') {
      const sibPatch: Partial<FamilyMember> = {};
      if (myMember.fatherId && (siblingType === 'full' || siblingType === 'half_father')) {
        sibPatch.fatherId = myMember.fatherId;
      }
      if (myMember.motherId && (siblingType === 'full' || siblingType === 'half_mother')) {
        sibPatch.motherId = myMember.motherId;
      }
      if (Object.keys(sibPatch).length > 0) {
        onUpdateMember(targetId, sibPatch);
      }
    }

    if (showQuickFamily === 'father') {
      onUpdateMember(myMember.id, { fatherId: targetId });
    } else if (showQuickFamily === 'mother') {
      onUpdateMember(myMember.id, { motherId: targetId });
    } else if (showQuickFamily === 'spouse') {
      const nextSpouses = Array.from(new Set([...(myMember.spouseIds || []), targetId]));
      onUpdateMember(myMember.id, { spouseIds: nextSpouses });
    }

    setRelName('');
    setRelMiddleName('');
    setRelSuffix('');
    setRelSurname('');
    setRelBirthDate('');
    setRelIsLiving(true);
    setRelLocation('');
    setSiblingType('full');
    setExistingPickId('');
    setShowQuickFamily(null);
  };

  // Empty state if signed-in user hasn't created their profile node yet
  if (!myMember) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#e5b454]/30 bg-[#11151f] p-8 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e5b454]/15 text-[#f3d285]">
          <UserPlus className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-extrabold text-white">Create Your Member Profile</h2>
        <p className="text-xs text-slate-400">
          Set up your personal profile in <strong className="text-white">{clanName}</strong> so
          you can add your parents, spouse, and children — they will automatically appear in the
          Family Tree!
        </p>
        <button
          onClick={handleCreateMyNode}
          className="inline-flex items-center gap-2 rounded-xl bg-[#e5b454] px-6 py-3 text-sm font-bold text-[#090b10] hover:bg-[#f3d285]"
        >
          <Plus className="h-4 w-4" />
          Activate My Profile
        </button>
      </div>
    );
  }

  const age = getAge(myMember.birthDate);

  return (
    <div className="mx-auto max-w-xl space-y-5">
      {/* Header row matching ChurchOne */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-white">Member Profile</h2>
        <button
          onClick={() => onEditFullMember(myMember)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#e5b454] px-4 py-1.5 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Edit My Profile
        </button>
      </div>

      {/* Main Facebook / ChurchOne-style Profile Card */}
      <div className="overflow-hidden rounded-3xl border border-[#232a3b] bg-[#11151f] shadow-2xl">
        {/* Cover photo */}
        <div className="relative h-44 w-full bg-gradient-to-br from-[#23293b] via-[#131824] to-[#2a2010]">
          {myMember.coverDataUrl && (
            <img
              src={myMember.coverDataUrl}
              alt="Cover"
              className="h-full w-full object-cover"
            />
          )}
          <input
            ref={coverRef}
            type="file"
            accept="image/*"
            onChange={handleCoverUpload}
            className="hidden"
          />
          <button
            onClick={() => coverRef.current?.click()}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-black"
          >
            <Camera className="h-3.5 w-3.5" />
            Edit Cover
          </button>
        </div>

        {/* Avatar overlapping cover */}
        <div className="relative px-5 pb-6 text-center">
          <div className="-mt-14 mb-3 inline-block relative">
            <Avatar
              member={myMember}
              size="xl"
              className="h-28 w-28 border-4 border-[#11151f] shadow-xl"
            />
            <input
              ref={avatarRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <button
              onClick={() => avatarRef.current?.click()}
              className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#11151f] bg-[#1e2433] text-white hover:bg-[#e5b454] hover:text-[#090b10]"
              title="Change Profile Photo"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <h1 className="flex items-center justify-center gap-1.5 text-2xl font-extrabold text-white">
            {getDisplayName(myMember)}
            <BadgeCheck className="h-5 w-5 text-sky-400" />
          </h1>

          <p className="mt-0.5 text-xs text-slate-400">
            {myMember.occupation || 'Family Member'}
            {myMember.branchName ? ` · ${myMember.branchName}` : ''}
          </p>

          <p className="mt-2 text-xs text-slate-300">
            <strong className="text-white">{children.length}</strong> children ·{' '}
            <strong className="text-white">{postCount}</strong> posts ·{' '}
            <span className="font-mono text-[#f3d285]">{myMember.bloodlineId}</span>
          </p>

          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="rounded-full bg-[#e5b454]/15 px-3 py-0.5 text-[11px] font-bold text-[#f3d285]">
              Gen {liveGen(myMember)}
            </span>
            {age !== null && (
              <span className="rounded-full bg-sky-500/15 px-3 py-0.5 text-[11px] font-bold text-sky-300">
                {age} yrs old
              </span>
            )}
            <span className="rounded-full bg-emerald-500/15 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
              {myMember.isLiving ? 'Active' : 'Deceased'}
            </span>
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-5 grid grid-cols-[1fr_1fr_auto] gap-2">
            <button
              onClick={onOpenFeed}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1877f2] px-3 py-2.5 text-xs font-bold text-white hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Create Post
            </button>
            <button
              onClick={onOpenChat}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#1a2030] px-3 py-2.5 text-xs font-bold text-white hover:border-[#e5b454]/50"
            >
              <MessageCircle className="h-4 w-4 text-sky-400" />
              Chatbox
            </button>
            <button
              onClick={() => onEditFullMember(myMember)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2a3347] bg-[#1a2030] text-slate-200 hover:border-[#e5b454]/50"
            >
              <Edit3 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* At a Glance Card */}
      <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">At a glance</h3>
          <button
            onClick={() => onEditFullMember(myMember)}
            className="text-xs font-semibold text-sky-400 hover:underline"
          >
            Edit details
          </button>
        </div>
        <div className="space-y-2.5 text-xs text-slate-300">
          <p className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-[#e5b454]" />
            <span>
              Lives in <strong className="text-white">{myMember.currentLocation || 'Not set'}</strong>
            </span>
          </p>
          {hasSurnameChanged(myMember) && (
            <p className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
              <span>
                Birth / Maiden Surname:{' '}
                <strong className="text-amber-300">{myMember.maidenName}</strong>
              </span>
            </p>
          )}
          <p className="flex items-center gap-2.5">
            <Briefcase className="h-4 w-4 text-[#e5b454]" />
            <span>
              Work: <strong className="text-white">{myMember.occupation || 'Not set'}</strong>
            </span>
          </p>
          <p className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[#e5b454]" />
            <span>
              Born{' '}
              <strong className="text-white">
                {myMember.birthDate || 'Not set'}
                {age !== null ? ` (${age} yrs)` : ''}
              </strong>
            </span>
          </p>
          {myMember.phone && (
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#e5b454]" />
              <span className="text-white">{myMember.phone}</span>
            </p>
          )}
        </div>
      </div>

      {/* DIRECT FAMILY (Auto-syncs into the Family Tree!) */}
      <div className="rounded-2xl border border-[#e5b454]/30 bg-[#11151f] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Users className="h-4 w-4 text-[#e5b454]" />
              My Direct Family (Auto-Sync to Tree)
            </h3>
            <p className="text-[11px] text-slate-400">
              Add your parents, spouse, and children here — they automatically appear in the
              Family Tree in the right generation!
            </p>
          </div>
          <button
            onClick={onOpenTree}
            className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#e5b454]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#f3d285] hover:bg-[#e5b454]/25"
          >
            <GitFork className="h-3.5 w-3.5" />
            View Tree
          </button>
        </div>

        {/* Parents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            { role: 'father' as const, label: 'Father', person: father },
            { role: 'mother' as const, label: 'Mother', person: mother },
          ].map((slot) => (
            <div
              key={slot.role}
              className="rounded-xl border border-[#232a3b] bg-[#0b0e15] p-3 flex items-center justify-between gap-2"
            >
              {slot.person ? (
                <button
                  onClick={() => onSelectMember(slot.person!)}
                  className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                >
                  <Avatar member={slot.person} size="sm" />
                  <div className="min-w-0">
                    <p className="text-[10px] text-[#e5b454] font-semibold uppercase">
                      {slot.label}
                    </p>
                    <p className="truncate text-xs font-bold text-white">
                      {getDisplayName(slot.person)}
                    </p>
                  </div>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setRelGender(slot.role === 'mother' ? 'female' : 'male');
                    setShowQuickFamily(slot.role);
                  }}
                  className="flex w-full items-center justify-between text-xs text-slate-400 hover:text-[#f3d285]"
                >
                  <span>+ Add {slot.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Siblings (Mga Igsoon) */}
        <div className="rounded-xl border border-[#232a3b] bg-[#0b0e15] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-amber-300">
              Siblings ({siblings.length})
            </span>
            <button
              onClick={() => setShowQuickFamily('sibling')}
              className="text-[11px] font-semibold text-[#e5b454] hover:underline"
            >
              + Add Sibling
            </button>
          </div>
          {siblings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {siblings.map(({ member: s, label, isHalf }) => (
                <button
                  key={s.id}
                  onClick={() => onSelectMember(s)}
                  className="flex items-center gap-2 rounded-lg bg-[#141926] px-2.5 py-2 text-left hover:border-[#e5b454]/40 border border-transparent"
                >
                  <Avatar member={s} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white">{getDisplayName(s)}</p>
                    <p className="text-[10px] text-slate-400">
                      Gen {liveGen(s)} ·{' '}
                      <span className={isHalf ? 'text-amber-300 font-semibold' : 'text-emerald-300'}>
                        {label}
                      </span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-slate-500">
              No siblings linked yet. Add your father/mother first so siblings auto-link!
            </p>
          )}
        </div>

        {/* Spouse */}
        <div className="rounded-xl border border-[#232a3b] bg-[#0b0e15] p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-rose-300">
              <Heart className="h-3 w-3" /> Spouse
            </span>
            <button
              onClick={() => setShowQuickFamily('spouse')}
              className="text-[11px] font-semibold text-[#e5b454] hover:underline"
            >
              + Add / Link
            </button>
          </div>
          {spouses.length > 0 ? (
            <div className="space-y-1.5">
              {spouses.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => onSelectMember(sp)}
                  className="flex w-full items-center gap-2.5 text-left"
                >
                  <Avatar member={sp} size="xs" />
                  <span className="text-xs font-bold text-white">{getDisplayName(sp)}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-slate-500">No spouse linked yet.</p>
          )}
        </div>

        {/* Children */}
        <div className="rounded-xl border border-[#232a3b] bg-[#0b0e15] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-sky-300">
              Children ({children.length})
            </span>
            <button
              onClick={() => setShowQuickFamily('child')}
              className="text-[11px] font-semibold text-[#e5b454] hover:underline"
            >
              + Add Child
            </button>
          </div>
          {children.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {children.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectMember(c)}
                  className="flex items-center gap-2 rounded-lg bg-[#141926] px-2.5 py-2 text-left hover:border-[#e5b454]/40 border border-transparent"
                >
                  <Avatar member={c} size="xs" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{getDisplayName(c)}</p>
                    <p className="text-[10px] text-slate-400">Gen {liveGen(c)}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-slate-500">No children added yet.</p>
          )}
        </div>

        <button
          onClick={() => onCheckRelation(myMember.id)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e5b454]/40 bg-[#e5b454]/10 py-2.5 text-xs font-bold text-[#f3d285] hover:bg-[#e5b454]/20"
        >
          <ShieldCheck className="h-4 w-4" />
          Check My Blood Relation With Anyone
        </button>
      </div>

      {/* Quick Add / Link Direct Family Modal */}
      {showQuickFamily && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleLinkOrAddRelative}
            className="w-full max-w-md rounded-2xl border border-[#2a3347] bg-[#11151f] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white capitalize">
                Add / Link {showQuickFamily}
              </h3>
              <button type="button" onClick={() => setShowQuickFamily(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {showQuickFamily === 'sibling' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#f3d285]">
                  Sibling Type
                </label>
                <select
                  value={siblingType}
                  onChange={(e) =>
                    setSiblingType(e.target.value as 'full' | 'half_father' | 'half_mother')
                  }
                  className="w-full rounded-xl border border-[#e5b454]/40 bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                >
                  <option value="full">Full Sibling (Same Father &amp; Mother)</option>
                  <option value="half_father">Half-Sibling (Same Father only)</option>
                  <option value="half_mother">Half-Sibling (Same Mother only)</option>
                </select>
              </div>
            )}

            {members.filter((m) => m.id !== myMember.id).length > 0 && (
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Link Existing Member in Tree (Optional)
                </label>
                <select
                  value={existingPickId}
                  onChange={(e) => setExistingPickId(e.target.value)}
                  className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white"
                >
                  <option value="">— Or create new below —</option>
                  {members
                    .filter((m) => m.id !== myMember.id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {getDisplayName(m)} (Gen {m.generation})
                      </option>
                    ))}
                </select>
              </div>
            )}

            {!existingPickId && (
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      First Name *
                    </label>
                    <input
                      required
                      value={relName}
                      onChange={(e) => setRelName(e.target.value)}
                      placeholder="e.g. Ernesto"
                      className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Middle Name
                    </label>
                    <input
                      value={relMiddleName}
                      onChange={(e) => setRelMiddleName(e.target.value)}
                      placeholder="e.g. Santos"
                      className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      {showQuickFamily === 'mother'
                        ? 'Maiden Surname *'
                        : 'Surname *'}
                    </label>
                    <input
                      value={relSurname}
                      onChange={(e) => setRelSurname(e.target.value)}
                      placeholder={myMember.maidenName}
                      className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-[#f3d285]">
                      Suffix (Jr. / Sr. / III)
                    </label>
                    <select
                      value={relSuffix}
                      onChange={(e) => setRelSuffix(e.target.value)}
                      className="w-full rounded-xl border border-[#e5b454]/40 bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    >
                      <option value="">None</option>
                      <option value="Jr.">Jr.</option>
                      <option value="Sr.">Sr.</option>
                      <option value="II">II</option>
                      <option value="III">III</option>
                      <option value="IV">IV</option>
                      <option value="V">V</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Birth Date
                    </label>
                    <input
                      type="date"
                      value={relBirthDate}
                      onChange={(e) => setRelBirthDate(e.target.value)}
                      className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Status
                    </label>
                    <select
                      value={relIsLiving ? 'living' : 'deceased'}
                      onChange={(e) => setRelIsLiving(e.target.value === 'living')}
                      className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    >
                      <option value="living">Living</option>
                      <option value="deceased">Deceased</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className={showQuickFamily === 'child' || showQuickFamily === 'spouse' || showQuickFamily === 'sibling' ? '' : 'col-span-2'}>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Current Location / Origin
                    </label>
                    <input
                      value={relLocation}
                      onChange={(e) => setRelLocation(e.target.value)}
                      placeholder="e.g. Ozamiz City / Cebu"
                      className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                    />
                  </div>
                  {(showQuickFamily === 'child' || showQuickFamily === 'spouse' || showQuickFamily === 'sibling') && (
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Gender
                      </label>
                      <select
                        value={relGender}
                        onChange={(e) => setRelGender(e.target.value as 'male' | 'female')}
                        className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#e5b454] py-2.5 text-sm font-bold text-[#090b10]"
            >
              Save &amp; Sync to Family Tree
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
