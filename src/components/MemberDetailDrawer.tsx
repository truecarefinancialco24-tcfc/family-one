import {
  X,
  Edit3,
  Trash2,
  MapPin,
  Calendar,
  ShieldCheck,
  Briefcase,
  Phone,
  Mail,
  GitFork,
  Heart,
  Users,
  Tag,
} from 'lucide-react';
import { FamilyMember, FamilyPhoto, Language } from '../types/family';
import { Avatar } from './Avatar';
import { getBirthYear, getDeathYear, getDisplayName, hasSurnameChanged } from '../lib/format';

interface MemberDetailDrawerProps {
  lang: Language;
  member: FamilyMember;
  members: FamilyMember[];
  photos: FamilyPhoto[];
  onClose: () => void;
  onEdit: (m: FamilyMember) => void;
  onDelete: (id: string) => void;
  onSelectMember: (m: FamilyMember) => void;
  onCheckRelation: (memberId: string) => void;
  onAddChild: (parent: FamilyMember) => void;
}

export function MemberDetailDrawer({
  lang,
  member,
  members,
  photos,
  onClose,
  onEdit,
  onDelete,
  onSelectMember,
  onCheckRelation,
  onAddChild,
}: MemberDetailDrawerProps) {
  const isCeb = lang === 'ceb';
  const byId = new Map(members.map((m) => [m.id, m]));
  const father = member.fatherId ? byId.get(member.fatherId) : undefined;
  const mother = member.motherId ? byId.get(member.motherId) : undefined;
  const spouses = (member.spouseIds || []).map((id) => byId.get(id)).filter(Boolean) as FamilyMember[];
  const children = members.filter(
    (m) => m.fatherId === member.id || m.motherId === member.id
  );
  const siblings = members.filter(
    (m) =>
      m.id !== member.id &&
      ((member.fatherId && m.fatherId === member.fatherId) ||
        (member.motherId && m.motherId === member.motherId))
  );
  const taggedPhotos = photos.filter((p) => p.taggedMemberIds.includes(member.id));
  const surnameChanged = hasSurnameChanged(member);

  const birthYear = getBirthYear(member);
  const deathYear = getDeathYear(member);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#232a3b] bg-[#11151f] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232a3b] px-5 py-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-2.5 py-0.5 text-xs font-semibold text-[#f3d285]">
            <Tag className="h-3 w-3" />
            {member.bloodlineId} · Gen {member.generation}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(member)}
              className="rounded-lg p-2 text-slate-300 transition hover:bg-white/5 hover:text-[#f3d285]"
              title={isCeb ? 'Usba' : 'Edit'}
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    isCeb
                      ? `Sigurado ka nga tangtangon si ${getDisplayName(member)}?`
                      : `Delete ${getDisplayName(member)} from the family tree?`
                  )
                ) {
                  onDelete(member.id);
                }
              }}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
              title={isCeb ? 'Tangtanga' : 'Delete'}
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Profile header */}
          <div className="flex items-center gap-4">
            <Avatar member={member} size="xl" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-white leading-tight">
                {member.firstName} {member.currentSurname}
              </h2>
              {member.nickname && (
                <p className="text-xs text-slate-400">“{member.nickname}”</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {surnameChanged && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                    {isCeb ? 'Apelyido sa Pagkatawo:' : 'Maiden:'} {member.maidenName}
                  </span>
                )}
                {member.branchName && (
                  <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300">
                    {member.branchName}
                  </span>
                )}
                {!member.isLiving && (
                  <span className="rounded-full border border-slate-600 bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                    {isCeb ? 'Mitaliwan' : 'Deceased'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions: Trace Relation + Add Child */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onCheckRelation(member.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#e5b454] px-3 py-2.5 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
            >
              <ShieldCheck className="h-4 w-4" />
              {isCeb ? 'Susi sa Dugo' : 'Check Relation'}
            </button>
            <button
              onClick={() => onAddChild(member)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#e5b454]/45 bg-[#e5b454]/10 px-3 py-2.5 text-xs font-bold text-[#f3d285] transition hover:bg-[#e5b454]/20"
            >
              <Users className="h-4 w-4" />
              {isCeb ? '+ Dugang Anak' : '+ Add Child'}
            </button>
          </div>

          {/* Info list */}
          <div className="space-y-2.5 rounded-xl border border-[#232a3b] bg-[#0d1018] p-4 text-sm">
            {(birthYear || member.birthDate) && (
              <div className="flex items-start gap-2.5 text-slate-300">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b454]" />
                <span>
                  {member.birthDate || birthYear}
                  {!member.isLiving && (deathYear ? ` — ${member.deathDate || deathYear}` : '')}
                </span>
              </div>
            )}
            {member.birthPlace && (
              <div className="flex items-start gap-2.5 text-slate-300">
                <GitFork className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b454]" />
                <span>
                  <span className="text-slate-500">{isCeb ? 'Gikan sa: ' : 'Origin: '}</span>
                  {member.birthPlace}
                </span>
              </div>
            )}
            {member.currentLocation && (
              <div className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b454]" />
                <span>
                  <span className="text-slate-500">{isCeb ? 'Karon: ' : 'Lives in: '}</span>
                  {member.currentLocation}
                </span>
              </div>
            )}
            {member.occupation && (
              <div className="flex items-start gap-2.5 text-slate-300">
                <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b454]" />
                <span>{member.occupation}</span>
              </div>
            )}
            {member.phone && (
              <div className="flex items-start gap-2.5 text-slate-300">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b454]" />
                <span>{member.phone}</span>
              </div>
            )}
            {member.email && (
              <div className="flex items-start gap-2.5 text-slate-300">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b454]" />
                <span>{member.email}</span>
              </div>
            )}
          </div>

          {member.previousNames?.length > 0 && (
            <div>
              <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isCeb ? 'Ubang Pangalan / Aliases' : 'Previous Names & Aliases'}
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {member.previousNames.map((n) => (
                  <span
                    key={n}
                    className="rounded-lg border border-[#2a3347] bg-[#0b0e15] px-2.5 py-1 text-xs text-slate-300"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          )}

          {member.bio && (
            <div className="rounded-xl border border-[#232a3b] bg-[#0d1018] p-4">
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isCeb ? 'Sugilanon / Notes' : 'Family Story'}
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">{member.bio}</p>
            </div>
          )}

          {/* Parents */}
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Users className="h-3.5 w-3.5 text-[#e5b454]" />
              {isCeb ? 'Mga Ginikanan (Bloodline)' : 'Biological Parents'}
            </h4>
            {father || mother ? (
              <div className="space-y-2">
                {[father, mother].filter(Boolean).map((p) => (
                  <button
                    key={p!.id}
                    onClick={() => onSelectMember(p!)}
                    className="flex w-full items-center gap-3 rounded-xl border border-[#232a3b] bg-[#0d1018] p-2.5 text-left transition hover:border-[#e5b454]/40"
                  >
                    <Avatar member={p!} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {getDisplayName(p!)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {p!.id === member.fatherId
                          ? isCeb
                            ? 'Amahan'
                            : 'Father'
                          : isCeb
                          ? 'Inahan'
                          : 'Mother'}{' '}
                        · {isCeb ? 'Pagkatawo:' : 'Born:'} {p!.maidenName}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {isCeb ? 'Walay narekord nga ginikanan (Root ancestor).' : 'No parents recorded (Root ancestor).'}
              </p>
            )}
          </div>

          {/* Spouse */}
          {spouses.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Heart className="h-3.5 w-3.5 text-rose-400" />
                {isCeb ? 'Bana / Asawa' : 'Spouse'}
              </h4>
              <div className="space-y-2">
                {spouses.map((sp) => (
                  <button
                    key={sp.id}
                    onClick={() => onSelectMember(sp)}
                    className="flex w-full items-center gap-3 rounded-xl border border-[#232a3b] bg-[#0d1018] p-2.5 text-left transition hover:border-[#e5b454]/40"
                  >
                    <Avatar member={sp} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {getDisplayName(sp)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {isCeb ? 'Apelyido sa Pagkatawo:' : 'Maiden:'} {sp.maidenName}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Siblings (Full vs Half-Sibling clear badges!) */}
          {siblings.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isCeb ? 'Mga Igsoon' : 'Siblings'} ({siblings.length})
              </h4>
              <div className="grid grid-cols-1 gap-1.5">
                {siblings.map((s) => {
                  const sameF = Boolean(member.fatherId && s.fatherId === member.fatherId);
                  const sameM = Boolean(member.motherId && s.motherId === member.motherId);
                  const badge =
                    sameF && sameM
                      ? 'Full'
                      : sameF
                      ? 'Half (Father)'
                      : 'Half (Mother)';
                  return (
                    <button
                      key={s.id}
                      onClick={() => onSelectMember(s)}
                      className="flex items-center gap-2.5 rounded-xl border border-[#232a3b] bg-[#0d1018] px-3 py-2 text-left transition hover:border-[#e5b454]/40"
                    >
                      <Avatar member={s} size="xs" />
                      <span className="truncate text-sm text-white">{getDisplayName(s)}</span>
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          sameF && sameM
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Children */}
          {children.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isCeb ? 'Mga Anak' : 'Children'} ({children.length})
              </h4>
              <div className="grid grid-cols-1 gap-1.5">
                {children.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectMember(c)}
                    className="flex items-center gap-2.5 rounded-xl border border-[#232a3b] bg-[#0d1018] px-3 py-2 text-left transition hover:border-[#e5b454]/40"
                  >
                    <Avatar member={c} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-white">{getDisplayName(c)}</p>
                    </div>
                    <span className="text-[10px] text-slate-400">Gen {c.generation}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tagged Photos */}
          {taggedPhotos.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {isCeb ? 'Mga Hulagway' : 'Tagged Photos'} ({taggedPhotos.length})
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {taggedPhotos.map((p) => (
                  <div
                    key={p.id}
                    className="aspect-square overflow-hidden rounded-lg border border-[#232a3b] bg-black"
                  >
                    <img src={p.dataUrl} alt={p.title} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
