import React, { useState, useRef } from 'react';
import { X, Upload, Camera, Trash2, Info } from 'lucide-react';
import { FamilyMember, Gender, Language } from '../types/family';
import { compressImageFile } from '../lib/image';
import { getDisplayName } from '../lib/format';

interface MemberModalProps {
  lang: Language;
  members: FamilyMember[];
  editing?: FamilyMember | null;
  defaultParentId?: { type: 'father' | 'mother'; id: string };
  onClose: () => void;
  onSave: (data: Omit<FamilyMember, 'id' | 'bloodlineId' | 'createdAt' | 'updatedAt'>, existingId?: string) => void;
}

export function MemberModal({
  lang,
  members,
  editing,
  defaultParentId,
  onClose,
  onSave,
}: MemberModalProps) {
  const isCeb = lang === 'ceb';
  const fileRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(editing?.firstName || '');
  const [middleName, setMiddleName] = useState(editing?.middleName || '');
  const [suffix, setSuffix] = useState(editing?.suffix || '');
  const [maidenName, setMaidenName] = useState(editing?.maidenName || '');
  const [currentSurname, setCurrentSurname] = useState(editing?.currentSurname || '');
  const [nickname, setNickname] = useState(editing?.nickname || '');
  const [previousNamesText, setPreviousNamesText] = useState(
    (editing?.previousNames || []).join(', ')
  );
  const [gender, setGender] = useState<Gender>(editing?.gender || 'male');
  const [birthDate, setBirthDate] = useState(editing?.birthDate || '');
  const [deathDate, setDeathDate] = useState(editing?.deathDate || '');
  const [isLiving, setIsLiving] = useState(editing ? editing.isLiving : true);
  const [birthPlace, setBirthPlace] = useState(editing?.birthPlace || '');
  const [currentLocation, setCurrentLocation] = useState(editing?.currentLocation || '');
  const [province, setProvince] = useState(editing?.province || '');
  const [country, setCountry] = useState(editing?.country || 'Philippines');
  const [branchName, setBranchName] = useState(editing?.branchName || '');
  const [generation, setGeneration] = useState<number>(editing?.generation || 1);
  const [fatherId, setFatherId] = useState(
    editing?.fatherId || (defaultParentId?.type === 'father' ? defaultParentId.id : '')
  );
  const [motherId, setMotherId] = useState(
    editing?.motherId || (defaultParentId?.type === 'mother' ? defaultParentId.id : '')
  );
  const [spouseId, setSpouseId] = useState(editing?.spouseIds?.[0] || '');
  const [occupation, setOccupation] = useState(editing?.occupation || '');
  const [phone, setPhone] = useState(editing?.phone || '');
  const [email, setEmail] = useState(editing?.email || '');
  const [bio, setBio] = useState(editing?.bio || '');
  const [photoDataUrl, setPhotoDataUrl] = useState(editing?.photoDataUrl || '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const availableParents = members.filter((m) => m.id !== editing?.id);
  const males = availableParents.filter((m) => m.gender !== 'female');
  const females = availableParents.filter((m) => m.gender !== 'male');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImageFile(file, 720, 0.78);
      setPhotoDataUrl(compressed);
    } catch {
      setError(
        isCeb
          ? 'Dili ma-upload ang picture. Palihug pilia ang JPG o PNG file.'
          : 'Failed to process image. Please choose a valid JPG or PNG file.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      setError(isCeb ? 'Kinahanglan ang unang pangalan.' : 'First name is required.');
      return;
    }
    const cleanMaiden = maidenName.trim() || currentSurname.trim();
    const cleanCurrent = currentSurname.trim() || maidenName.trim();
    if (!cleanMaiden) {
      setError(
        isCeb
          ? 'Kinahanglan ang Apelyido sa Pagkatawo (Birth/Maiden Surname).'
          : 'Birth / Maiden Surname is required.'
      );
      return;
    }

    // Duplicate member protection (warn before saving duplicate names!)
    if (!editing) {
      const duplicate = members.find(
        (m) =>
          m.firstName.trim().toLowerCase() === firstName.trim().toLowerCase() &&
          (m.currentSurname.trim().toLowerCase() === cleanCurrent.toLowerCase() ||
            m.maidenName.trim().toLowerCase() === cleanMaiden.toLowerCase()) &&
          (m.suffix || '').trim().toLowerCase() === suffix.trim().toLowerCase()
      );
      if (duplicate) {
        const ok = window.confirm(
          `Possible duplicate found: "${duplicate.firstName} ${duplicate.currentSurname}${duplicate.suffix ? ' ' + duplicate.suffix : ''}" (${duplicate.bloodlineId}, Gen ${duplicate.generation}).\n\nAdd anyway?`
        );
        if (!ok) return;
      }
    }

    const previousNames = previousNamesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const spouseIds = spouseId ? [spouseId] : [];
    // Preserve any extra spouses when editing
    if (editing?.spouseIds && editing.spouseIds.length > 1) {
      for (const sp of editing.spouseIds.slice(1)) {
        if (sp !== spouseId) spouseIds.push(sp);
      }
    }

    onSave(
      {
        firstName: firstName.trim(),
        middleName: middleName.trim() || undefined,
        suffix: suffix.trim() || undefined,
        maidenName: cleanMaiden,
        currentSurname: cleanCurrent,
        previousNames,
        nickname: nickname.trim() || undefined,
        gender,
        birthDate: birthDate || undefined,
        deathDate: isLiving ? undefined : deathDate || undefined,
        isLiving,
        birthPlace: birthPlace.trim() || undefined,
        currentLocation: currentLocation.trim() || undefined,
        province: province.trim() || undefined,
        country: country.trim() || undefined,
        branchName: branchName.trim() || undefined,
        generation: Number(generation) || 1,
        fatherId: fatherId || undefined,
        motherId: motherId || undefined,
        spouseIds,
        photoDataUrl: photoDataUrl || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        occupation: occupation.trim() || undefined,
        bio: bio.trim() || undefined,
      },
      editing?.id
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#262f45] bg-[#11151f] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232a3b] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              {editing
                ? isCeb
                  ? 'Usba ang Miyembro'
                  : 'Edit Family Member'
                : isCeb
                ? 'Dugang Bag-ong Miyembro'
                : 'Add New Family Member'}
            </h2>
            <p className="text-xs text-slate-400">
              {editing
                ? `Bloodline ID: ${editing.bloodlineId}`
                : isCeb
                ? 'Permanenteng Bloodline ID awtomatikong ihatag aron ma-trace bisan mausab ang apelyido.'
                : 'A permanent Bloodline ID will be assigned so roots stay traceable across surname changes.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
              {error}
            </div>
          )}

          {/* Photo upload row */}
          <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-[#232a3b] bg-[#0d1018] p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#e5b454]/50 bg-[#171c29] flex items-center justify-center">
              {photoDataUrl ? (
                <img src={photoDataUrl} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <Camera className="h-7 w-7 text-slate-500" />
              )}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm font-semibold text-white">
                {isCeb ? 'Hulagway / Profile Picture' : 'Profile Picture'}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {isCeb
                  ? 'Mag-upload ug bag-ong picture aron mailhan sa mga sumusunod nga henerasyon.'
                  : 'Upload a clear photo so future generations can recognize this relative.'}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#e5b454] px-3 py-1.5 text-xs font-semibold text-[#090b10] transition hover:bg-[#f3d285] disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading
                    ? isCeb
                      ? 'Gi-proseso...'
                      : 'Processing...'
                    : isCeb
                    ? 'Pili og Picture'
                    : 'Upload Photo'}
                </button>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isCeb ? 'Kuhaa' : 'Remove'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Names & Permanent Maiden Surname */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg bg-[#e5b454]/10 border border-[#e5b454]/25 px-3 py-2 text-xs text-[#f3d285]">
              <Info className="h-4 w-4 shrink-0" />
              <span>
                {isCeb
                  ? 'Importante: Ibutang gyud ang Apelyido sa Pagkatawo (Maiden/Birth Surname) aron ma-trace gihapon ang dugo maskin maminyo ug mausab ang family name.'
                  : 'Important: Always record the Birth/Maiden Surname so bloodlines remain traceable even after marriage changes the surname.'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Unang Pangalan *' : 'First Name *'}
                </label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Ernesto"
                  className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Middle Name
                </label>
                <input
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  placeholder="e.g. Santos"
                  className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#f3d285]">
                  Suffix (Jr. / Sr. / III)
                </label>
                <select
                  value={suffix}
                  onChange={(e) => setSuffix(e.target.value)}
                  className="w-full rounded-lg border border-[#e5b454]/40 bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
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
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Angga / Nickname' : 'Nickname'}
                </label>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Nene"
                  className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#f3d285]">
                  {isCeb ? 'Apelyido sa Pagkatawo (Maiden) *' : 'Birth / Maiden Surname *'}
                </label>
                <input
                  value={maidenName}
                  onChange={(e) => {
                    setMaidenName(e.target.value);
                    if (!editing && !currentSurname) {
                      setCurrentSurname(e.target.value);
                    }
                  }}
                  placeholder="e.g. Villanueva"
                  className="w-full rounded-lg border border-[#e5b454]/40 bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Karon nga Apelyido (Married/Current) *' : 'Current / Married Surname *'}
                </label>
                <input
                  value={currentSurname}
                  onChange={(e) => setCurrentSurname(e.target.value)}
                  placeholder="e.g. Bautista"
                  className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb
                  ? 'Ubang Karaang Pangalan / Aliases (ibulag og comma)'
                  : 'Previous Names / Aliases (comma-separated)'}
              </label>
              <input
                value={previousNamesText}
                onChange={(e) => setPreviousNamesText(e.target.value)}
                placeholder="e.g. Elena Villanueva, Tita Len"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          </div>

          {/* Biological Parents & Spouse (THE BLOODLINE LINKS) */}
          <div className="rounded-xl border border-[#232a3b] bg-[#0d1018] p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#e5b454]">
              {isCeb ? 'Sumpay sa Dugo (Biological Parents & Spouse)' : 'Bloodline Links (Parents & Spouse)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Amahan (Father)' : 'Biological Father'}
                </label>
                <select
                  value={fatherId}
                  onChange={(e) => setFatherId(e.target.value)}
                  className="w-full rounded-lg border border-[#2a3347] bg-[#11151f] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                >
                  <option value="">{isCeb ? '— Walay napili —' : '— None / Unknown —'}</option>
                  {males.map((m) => (
                    <option key={m.id} value={m.id}>
                      {getDisplayName(m)} ({m.bloodlineId} · Gen {m.generation})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Inahan (Mother)' : 'Biological Mother'}
                </label>
                <select
                  value={motherId}
                  onChange={(e) => setMotherId(e.target.value)}
                  className="w-full rounded-lg border border-[#2a3347] bg-[#11151f] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                >
                  <option value="">{isCeb ? '— Walay napili —' : '— None / Unknown —'}</option>
                  {females.map((m) => (
                    <option key={m.id} value={m.id}>
                      {getDisplayName(m)} ({m.maidenName} · {m.bloodlineId})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Bana / Asawa (Spouse)' : 'Spouse (Partner)'}
                </label>
                <select
                  value={spouseId}
                  onChange={(e) => setSpouseId(e.target.value)}
                  className="w-full rounded-lg border border-[#2a3347] bg-[#11151f] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                >
                  <option value="">{isCeb ? '— Single / Walay napili —' : '— Single / None —'}</option>
                  {availableParents.map((m) => (
                    <option key={m.id} value={m.id}>
                      {getDisplayName(m)} ({m.bloodlineId})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  {isCeb ? 'Henerasyon (Generation #)' : 'Generation #'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={generation}
                  onChange={(e) => setGeneration(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#2a3347] bg-[#11151f] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Gender, Birth/Death, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Gender' : 'Gender'}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="male">{isCeb ? 'Lalaki (Male)' : 'Male'}</option>
                <option value="female">{isCeb ? 'Babaye (Female)' : 'Female'}</option>
                <option value="other">{isCeb ? 'Uban pa' : 'Other'}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Petsa sa Natawo' : 'Birth Date'}
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Kahimtang' : 'Status'}
              </label>
              <select
                value={isLiving ? 'living' : 'deceased'}
                onChange={(e) => setIsLiving(e.target.value === 'living')}
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="living">{isCeb ? 'Buhi pa (Living)' : 'Living'}</option>
                <option value="deceased">{isCeb ? 'Mitaliwan na (Deceased)' : 'Deceased'}</option>
              </select>
            </div>
          </div>

          {!isLiving && (
            <div className="max-w-xs">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Petsa sa Pagpanaw' : 'Date of Passing'}
              </label>
              <input
                type="date"
                value={deathDate}
                onChange={(e) => setDeathDate(e.target.value)}
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          )}

          {/* Location & Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Lugar Natawhan (Origin/Birthplace)' : 'Birthplace / Origin'}
              </label>
              <input
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder="e.g. Tagbilaran, Bohol"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Lugar Karon (Current Location)' : 'Current Location'}
              </label>
              <input
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                placeholder="e.g. Dubai, UAE"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Probinsya / Rehiyon' : 'Province / Region'}
              </label>
              <input
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="e.g. Cebu, Davao, Bohol"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Nasud (Country)' : 'Country'}
              </label>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. Philippines, Canada, UAE"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Branch sa Pamilya' : 'Family Branch'}
              </label>
              <input
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="e.g. Cebu Branch, Davao Branch"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Trabaho / Occupation' : 'Occupation'}
              </label>
              <input
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g. Teacher, Engineer, OFW"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {isCeb ? 'Phone / Contact (optional)' : 'Phone (optional)'}
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+63 9XX XXX XXXX"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Email (optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              {isCeb ? 'Sugilanon / Notes para sa bag-ong henerasyon' : 'Story / Notes for future generations'}
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={
                isCeb
                  ? 'Isulat diri ang history, asa gikan, o mga pahimangno...'
                  : 'Write family history, origins, or notes...'
              }
              className="w-full rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-[#232a3b] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#2a3347] px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              {isCeb ? 'Kansela' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#e5b454] px-5 py-2 text-sm font-bold text-[#090b10] transition hover:bg-[#f3d285]"
            >
              {editing
                ? isCeb
                  ? 'I-save ang Kausaban'
                  : 'Save Changes'
                : isCeb
                ? 'I-save sa Family Tree'
                : 'Add to Family Tree'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
