import { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  HeartHandshake,
  ArrowDown,
  Search,
  RefreshCw,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { FamilyMember, Language } from '../types/family';
import { checkRelationship } from '../lib/relationship';
import { Avatar } from './Avatar';
import { getDisplayName, hasSurnameChanged, matchesSearch } from '../lib/format';

interface RelationCheckerViewProps {
  lang: Language;
  members: FamilyMember[];
  initialPersonAId?: string;
  onSelectMember: (m: FamilyMember) => void;
}

export function RelationCheckerView({
  lang,
  members,
  initialPersonAId,
  onSelectMember,
}: RelationCheckerViewProps) {
  const isCeb = lang === 'ceb';

  const [personAId, setPersonAId] = useState(
    initialPersonAId || members.find((m) => m.id === 'g6-1')?.id || members[0]?.id || ''
  );
  const [personBId, setPersonBId] = useState(
    members.find((m) => m.id === 'g6-2')?.id || members[1]?.id || ''
  );
  const [searchA, setSearchA] = useState('');
  const [searchB, setSearchB] = useState('');

  const filteredA = useMemo(
    () => members.filter((m) => matchesSearch(m, searchA)),
    [members, searchA]
  );
  const filteredB = useMemo(
    () => members.filter((m) => matchesSearch(m, searchB)),
    [members, searchB]
  );

  const result = useMemo(() => {
    if (!personAId || !personBId) return null;
    return checkRelationship(personAId, personBId, members);
  }, [personAId, personBId, members]);

  const swap = () => {
    setPersonAId(personBId);
    setPersonBId(personAId);
  };

  const quickExamples = [
    {
      labelCeb: 'Apo-sa-Tuhod 1 (Gonzales) ↔ Apo-sa-Tuhod 2 (Reyes)',
      labelEn: 'Apo-sa-Tuhod 1 (Gonzales) ↔ Apo-sa-Tuhod 2 (Reyes)',
      a: 'g6-1',
      b: 'g6-2',
    },
    {
      labelCeb: 'Apo 1A (Gonzales) ↔ Apo 2A (Reyes) — 1st Cousins',
      labelEn: 'Apo 1A (Gonzales) ↔ Apo 2A (Reyes) — 1st Cousins',
      a: 'g5-1',
      b: 'g5-3',
    },
    {
      labelCeb: 'Apo 4A (Santos) ↔ Apo 6A (Bautista) — 1st Cousins',
      labelEn: 'Apo 4A (Santos) ↔ Apo 6A (Bautista) — 1st Cousins',
      a: 'g5-5',
      b: 'g5-6',
    },
    {
      labelCeb: 'Lolo (#1) ↔ Lola (Magtiayon)',
      labelEn: 'Lolo (#1) ↔ Lola (Married)',
      a: 'g3-lolo',
      b: 'g3-lola',
    },
  ].filter(
    (ex) => members.some((m) => m.id === ex.a) && members.some((m) => m.id === ex.b)
  );

  const bannerStyle =
    result?.severity === 'close_blood'
      ? 'border-rose-500/50 bg-rose-500/12 text-rose-100'
      : result?.severity === 'distant_blood'
      ? 'border-amber-500/50 bg-amber-500/12 text-amber-100'
      : result?.severity === 'marriage'
      ? 'border-sky-500/40 bg-sky-500/10 text-sky-100'
      : result?.severity === 'none'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
      : 'border-[#2a3347] bg-[#11151f] text-slate-200';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#e5b454]/25 bg-gradient-to-br from-[#161a26] via-[#11151f] to-[#1a150e] p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3 py-1 text-xs font-semibold text-[#f3d285]">
              <ShieldAlert className="h-3.5 w-3.5" />
              {isCeb
                ? 'Anti-Uyab2 / Pagsusi sa Dugo'
                : 'Bloodline & Consanguinity Checker'}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-white">
              {isCeb
                ? 'Susiha Kung Kadugo Ba Sila'
                : 'Trace If Two People Are Blood-Related'}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {isCeb
                ? 'Maskin lahi na ang family name (tungod sa kasal o bag-ong apelyido) o lagyo na kaayo ang lugar, i-trace gihapon sa FamilyOne ang ilang tinuod nga katigulangan aron malikayan ang pag-uyab-uyab sulod sa pamilya.'
                : 'Even when surnames change after marriage or relatives live far apart abroad, FamilyOne traces biological ancestors to detect shared bloodlines and prevent accidental relationships within the clan.'}
            </p>
          </div>
          <button
            onClick={swap}
            className="self-start inline-flex items-center gap-2 rounded-xl border border-[#2a3347] bg-[#0d1018] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#e5b454]/50 hover:text-[#f3d285]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {isCeb ? 'I-baylo (Swap)' : 'Swap Pair'}
          </button>
        </div>

        {/* Quick examples */}
        {quickExamples.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <Sparkles className="h-3 w-3 text-[#e5b454]" />
              {isCeb ? 'Sulayi ni:' : 'Quick test:'}
            </span>
            {quickExamples.map((ex) => (
              <button
                key={ex.a + ex.b}
                onClick={() => {
                  setPersonAId(ex.a);
                  setPersonBId(ex.b);
                  setSearchA('');
                  setSearchB('');
                }}
                className="rounded-full border border-[#2a3347] bg-[#0d1018]/90 px-3 py-1 text-[11px] text-slate-300 transition hover:border-[#e5b454]/60 hover:text-[#f3d285]"
              >
                {isCeb ? ex.labelCeb : ex.labelEn}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            label: isCeb ? 'Unang Tawo (Person A)' : 'Person A',
            value: personAId,
            setValue: setPersonAId,
            search: searchA,
            setSearch: setSearchA,
            list: filteredA,
            accent: 'border-sky-500/30',
          },
          {
            label: isCeb ? 'Ikaduhang Tawo (Person B)' : 'Person B',
            value: personBId,
            setValue: setPersonBId,
            search: searchB,
            setSearch: setSearchB,
            list: filteredB,
            accent: 'border-[#e5b454]/30',
          },
        ].map((slot) => {
          const selected = members.find((m) => m.id === slot.value);
          return (
            <div
              key={slot.label}
              className={`rounded-2xl border ${slot.accent} bg-[#11151f] p-4 space-y-3`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {slot.label}
                </span>
                {selected && (
                  <span className="text-[11px] font-mono text-[#e5b454]">
                    {selected.bloodlineId}
                  </span>
                )}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  value={slot.search}
                  onChange={(e) => slot.setSearch(e.target.value)}
                  placeholder={
                    isCeb
                      ? 'Pangitaa pinaagi sa pangalan, maiden name, o lugar...'
                      : 'Search by name, maiden surname, alias, or place...'
                  }
                  className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
                />
              </div>

              <select
                value={slot.value}
                onChange={(e) => slot.setValue(e.target.value)}
                className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2.5 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                {slot.list.map((m) => (
                  <option key={m.id} value={m.id}>
                    {getDisplayName(m)}
                    {hasSurnameChanged(m) ? ` (Maiden: ${m.maidenName})` : ''} —{' '}
                    {m.province || m.country || 'Unknown'} · {m.bloodlineId}
                  </option>
                ))}
              </select>

              {selected && (
                <button
                  onClick={() => onSelectMember(selected)}
                  className="flex w-full items-center gap-3 rounded-xl border border-[#232a3b] bg-[#0d1018] p-3 text-left transition hover:border-[#e5b454]/40"
                >
                  <Avatar member={selected} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-white">
                      {getDisplayName(selected)}
                    </p>
                    {hasSurnameChanged(selected) && (
                      <p className="text-[11px] font-medium text-amber-300">
                        {isCeb ? 'Apelyido sa Pagkatawo:' : 'Birth surname:'}{' '}
                        {selected.maidenName}
                      </p>
                    )}
                    <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {selected.currentLocation || selected.birthPlace || '—'} · Gen{' '}
                      {selected.generation}
                    </p>
                  </div>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Verdict Banner */}
      {result && (
        <div className={`rounded-2xl border p-6 space-y-4 ${bannerStyle}`}>
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="shrink-0">
              {result.severity === 'close_blood' && (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
                  <ShieldAlert className="h-8 w-8" />
                </div>
              )}
              {result.severity === 'distant_blood' && (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
                  <AlertTriangle className="h-8 w-8" />
                </div>
              )}
              {result.severity === 'marriage' && (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
                  <HeartHandshake className="h-8 w-8" />
                </div>
              )}
              {result.severity === 'none' && (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                  <ShieldCheck className="h-8 w-8" />
                </div>
              )}
            </div>

            <div className="flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-black/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider">
                  {result.degreeLabel}
                </span>
                {result.isBloodRelated && (
                  <span className="rounded-full bg-black/30 px-2.5 py-0.5 text-xs font-semibold">
                    ~{result.bloodPercentage}% {isCeb ? 'pareho ug dugo' : 'shared DNA'}
                  </span>
                )}
                {result.surnameChangedAlongPath && result.isBloodRelated && (
                  <span className="rounded-full border border-amber-300/40 bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-100">
                    {isCeb
                      ? '⚠ Nausab ang Apelyido apan KADUGO Gihapon!'
                      : '⚠ Surname Changed — Still Blood-Related!'}
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-extrabold">
                {isCeb ? result.titleCeb : result.titleEn}
              </h2>
              <p className="text-sm leading-relaxed opacity-95">
                {isCeb ? result.adviceCeb : result.adviceEn}
              </p>
            </div>
          </div>

          {/* Common Ancestors & Lineage Paths */}
          {result.isBloodRelated &&
            result.severity !== 'self' &&
            result.commonAncestors.length > 0 && (
              <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-5 space-y-4">
                <div className="text-center">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#f3d285]">
                    {isCeb
                      ? 'Pareho nga Katigulangan (Common Ancestor/s)'
                      : 'Shared Common Ancestor(s)'}
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-3">
                    {result.commonAncestors.map((anc) => (
                      <button
                        key={anc.id}
                        onClick={() => onSelectMember(anc)}
                        className="flex items-center gap-2.5 rounded-xl border border-[#e5b454]/45 bg-[#1a1f2e] px-4 py-2 text-left transition hover:bg-[#232a3b]"
                      >
                        <Avatar member={anc} size="sm" />
                        <div>
                          <p className="text-sm font-bold text-white">
                            {getDisplayName(anc)}
                          </p>
                          <p className="text-[11px] text-[#f3d285]">
                            {isCeb ? 'Pagkatawo:' : 'Born:'} {anc.maidenName} · Gen{' '}
                            {anc.generation}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Two lineage columns descending from Common Ancestor */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {[
                    {
                      title: `${isCeb ? 'Kaliwat paingon kang' : 'Lineage to'} ${result.personA.firstName}`,
                      chain: [...result.pathFromA].reverse(),
                    },
                    {
                      title: `${isCeb ? 'Kaliwat paingon kang' : 'Lineage to'} ${result.personB.firstName}`,
                      chain: [...result.pathFromB].reverse(),
                    },
                  ].map((branch) => (
                    <div
                      key={branch.title}
                      className="rounded-xl border border-white/10 bg-[#0d1018]/90 p-4"
                    >
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        {branch.title}
                      </p>
                      <div className="space-y-2">
                        {branch.chain.map((node, idx) => (
                          <div key={node.id}>
                            <button
                              onClick={() => onSelectMember(node)}
                              className="flex w-full items-center gap-2.5 rounded-lg border border-[#232a3b] bg-[#141926] p-2 text-left transition hover:border-[#e5b454]/45"
                            >
                              <Avatar member={node} size="xs" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-bold text-white">
                                  {getDisplayName(node)}
                                </p>
                                <p className="truncate text-[10px] text-slate-400">
                                  {hasSurnameChanged(node)
                                    ? `${node.maidenName} → ${node.currentSurname}`
                                    : node.maidenName}
                                  {node.currentLocation
                                    ? ` · ${node.currentLocation.split(',')[0]}`
                                    : ''}
                                </p>
                              </div>
                              <span className="text-[10px] font-mono text-[#e5b454]">
                                G{node.generation}
                              </span>
                            </button>
                            {idx < branch.chain.length - 1 && (
                              <div className="flex justify-center py-0.5 text-[#e5b454]/70">
                                <ArrowDown className="h-3.5 w-3.5" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Marriage path */}
          {!result.isBloodRelated && result.marriagePath && (
            <div className="rounded-xl border border-white/10 bg-black/25 p-4">
              <p className="mb-2 text-xs font-semibold text-sky-200">
                {isCeb ? 'Sumpay pinaagi sa kasal:' : 'Connected via marriage path:'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {result.marriagePath.map((node, i) => (
                  <div key={node.id} className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectMember(node)}
                      className="rounded-lg border border-sky-500/30 bg-[#11151f] px-3 py-1.5 text-xs font-semibold text-white hover:border-sky-400"
                    >
                      {getDisplayName(node)}
                    </button>
                    {i < result.marriagePath!.length - 1 && (
                      <span className="text-sky-300">→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
