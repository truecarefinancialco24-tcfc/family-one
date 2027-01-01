import { useMemo, useState } from 'react';
import {
  MapPin,
  Plus,
  Search,
  Filter,
  GitFork,
  ArrowRight,
  Printer,
  LayoutGrid,
  Network,
} from 'lucide-react';
import { FamilyMember, Language } from '../types/family';
import { Avatar } from './Avatar';
import {
  getBirthYear,
  getDeathYear,
  getDisplayName,
  hasSurnameChanged,
  matchesSearch,
} from '../lib/format';

interface FamilyTreeViewProps {
  lang: Language;
  members: FamilyMember[];
  onSelectMember: (m: FamilyMember) => void;
  onAddMember: () => void;
}

export function FamilyTreeView({
  lang,
  members,
  onSelectMember,
  onAddMember,
}: FamilyTreeViewProps) {
  const isCeb = lang === 'ceb';
  const [viewMode, setViewMode] = useState<'pyramid' | 'cards'>('pyramid');
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [highlightSurnameChanges, setHighlightSurnameChanges] = useState(true);

  const byId = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const branches = useMemo(() => {
    const set = new Set<string>();
    members.forEach((m) => {
      if (m.branchName) set.add(m.branchName);
    });
    return Array.from(set).sort();
  }, [members]);

  const groupedByGeneration = useMemo(() => {
    const filtered = members.filter((m) => {
      if (branchFilter !== 'ALL' && m.branchName !== branchFilter) return false;
      return matchesSearch(m, search);
    });
    const map = new Map<number, FamilyMember[]>();
    for (const m of filtered) {
      const g = m.generation || 1;
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(m);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([gen, list]) => [
        gen,
        list.slice().sort((x, y) => {
          const ax = x.birthDate || '9999';
          const ay = y.birthDate || '9999';
          if (ax !== ay) return ax.localeCompare(ay);
          return x.firstName.localeCompare(y.firstName);
        }),
      ] as [number, FamilyMember[]]);
  }, [members, branchFilter, search]);

  const genShortLabel = (g: number) => {
    if (g === 1) return isCeb ? 'Gen 1 · Lolo sa Lolo' : 'Gen 1 · Great-Great-Grandparents';
    if (g === 2) return isCeb ? 'Gen 2 · Papa & Mama ni Lolo' : 'Gen 2 · Great-Grandparents';
    if (g === 3) return isCeb ? 'Gen 3 · Lolo & Mga Igsoon (9)' : 'Gen 3 · Grandfather & Siblings';
    if (g === 4) return isCeb ? 'Gen 4 · Mga Anak ni Lolo (8)' : 'Gen 4 · Children of Grandfather';
    if (g === 5) return isCeb ? 'Gen 5 · Mga Apo ni Lolo' : 'Gen 5 · Grandchildren';
    if (g === 6) return isCeb ? 'Gen 6 · Mga Apo sa Tuhod' : 'Gen 6 · Great-Grandchildren';
    return isCeb ? `Gen ${g} · Henerasyon` : `Gen ${g} · Descendants`;
  };

  const genLabel = (g: number) => {
    if (g === 1) return isCeb ? 'Gen 1 — Lolo sa akong Lolo (Root Ancestors)' : 'Gen 1 — Great-Great-Grandparents';
    if (g === 2) return isCeb ? 'Gen 2 — Papa ni Lolo ug Mama ni Lolo' : 'Gen 2 — Great-Grandparents';
    if (g === 3) return isCeb ? 'Gen 3 — Lolo ug mga Igsoon ni Lolo (9 tanan)' : 'Gen 3 — Grandfather & Siblings';
    if (g === 4) return isCeb ? 'Gen 4 — Mga Anak ni Lolo (8 tanan)' : 'Gen 4 — Children of Grandfather';
    if (g === 5) return isCeb ? 'Gen 5 — Mga Apo ni Lolo (gikan sa 8 ka anak)' : 'Gen 5 — Grandchildren';
    if (g === 6) return isCeb ? 'Gen 6 — Mga Apo sa Tuhod / Bag-ong Henerasyon' : 'Gen 6 — Great-Grandchildren';
    return isCeb ? `Gen ${g} — Sunod nga Henerasyon` : `Gen ${g} — Descendants`;
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-[#232a3b] bg-[#11151f] p-4 no-print">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {/* View mode toggle: Pyramid (Names Only) vs Cards */}
          <div className="inline-flex rounded-xl border border-[#2a3347] bg-[#0b0e15] p-1">
            <button
              onClick={() => setViewMode('pyramid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'pyramid'
                  ? 'bg-[#e5b454] text-[#090b10]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              {isCeb ? 'Pyramid (Pangalan)' : 'Pyramid (Names)'}
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'cards'
                  ? 'bg-[#e5b454] text-[#090b10]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {isCeb ? 'Cards (Detalye)' : 'Cards (Details)'}
            </button>
          </div>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isCeb
                  ? 'Pangitaa (pangalan, maiden, lugar)...'
                  : 'Search (name, maiden, place)...'
              }
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-1.5">
            <Filter className="h-3.5 w-3.5 text-[#e5b454]" />
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="bg-transparent text-xs font-medium text-white focus:outline-none"
            >
              <option value="ALL" className="bg-[#11151f]">
                {isCeb ? 'Tanang Branch' : 'All Branches'}
              </option>
              {branches.map((b) => (
                <option key={b} value={b} className="bg-[#11151f]">
                  {b}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={highlightSurnameChanges}
              onChange={(e) => setHighlightSurnameChanges(e.target.checked)}
              className="accent-[#e5b454]"
            />
            {isCeb ? 'Highlight nausab ang apelyido' : 'Highlight surname changes'}
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#e5b454]/40 hover:text-[#f3d285]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
          <button
            onClick={onAddMember}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
          >
            <Plus className="h-4 w-4" />
            {isCeb ? 'Dugang' : 'Add'}
          </button>
        </div>
      </div>

      {/* Empty state */}
      {groupedByGeneration.length === 0 ? (
        <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-12 text-center text-slate-400">
          {isCeb ? 'Walay nakita nga miyembro.' : 'No matching family members found.'}
        </div>
      ) : viewMode === 'pyramid' ? (
        /* PYRAMIDIC VIEW — NAMES ONLY (Click any name to open info & photos!) */
        <div className="overflow-x-auto rounded-3xl border border-[#232a3b] bg-gradient-to-b from-[#131722] via-[#0e121b] to-[#0b0e15] px-4 py-8 sm:px-8">
          <div className="mx-auto flex min-w-[320px] max-w-6xl flex-col items-center">
            <p className="mb-6 text-center text-xs text-slate-400 no-print">
              {isCeb
                ? 'I-click lang bisan kinsang pangalan aron makita dayon ang iyang kompleto nga info ug mga pictures.'
                : 'Click any name below to view full details, bloodline info, and photos.'}
            </p>

            {groupedByGeneration.map(([gen, genMembers], idx) => (
              <div key={gen} className="flex w-full flex-col items-center">
                {/* Connector stem from previous generation */}
                {idx > 0 && (
                  <div className="flex flex-col items-center w-full">
                    <div className="h-6 w-0.5 bg-[#e5b454]/60" />
                    <div
                      className="h-0.5 bg-[#e5b454]/40 transition-all"
                      style={{
                        width: `min(92%, ${Math.max(24, genMembers.length * 14)}%)`,
                      }}
                    />
                    <div className="h-3 w-0.5 bg-[#e5b454]/40" />
                  </div>
                )}

                {/* Generation Badge */}
                <span className="mb-3 rounded-full border border-[#e5b454]/30 bg-[#e5b454]/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#f3d285]">
                  {genShortLabel(gen)}
                </span>

                {/* Centered pyramid row of NAME-ONLY nodes */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  {genMembers.map((m) => {
                    const changed = hasSurnameChanged(m);
                    return (
                      <button
                        key={m.id}
                        onClick={() => onSelectMember(m)}
                        title={
                          isCeb
                            ? 'I-click aron makita ang info ug pictures'
                            : 'Click to view info & photos'
                        }
                        className={`group relative rounded-xl border px-4 py-2.5 text-center text-xs sm:text-sm font-bold shadow-md transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#e5b454]/15 ${
                          highlightSurnameChanges && changed
                            ? 'border-amber-400/60 bg-amber-500/12 text-amber-100 hover:border-amber-300 hover:bg-amber-500/20'
                            : 'border-[#2d364d] bg-[#141926] text-white hover:border-[#e5b454] hover:text-[#f3d285]'
                        }`}
                      >
                        <span className="whitespace-nowrap">{getDisplayName(m)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Legend */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 border-t border-[#1f2637] pt-5 text-[11px] text-slate-400 no-print">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[#2d364d] bg-[#141926]" />
                {isCeb ? 'Pareho og apelyido' : 'Same surname'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-amber-400/60 bg-amber-500/15" />
                {isCeb
                  ? 'Nausab ang apelyido (kadugo gihapon)'
                  : 'Surname changed (still bloodline)'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* DETAILED CARDS VIEW */
        <div className="space-y-6">
          {groupedByGeneration.map(([gen, genMembers], idx) => (
            <div key={gen} className="relative">
              {idx > 0 && (
                <div className="mb-3 flex justify-center">
                  <div className="h-7 w-0.5 bg-gradient-to-b from-[#e5b454]/60 to-[#e5b454]/15" />
                </div>
              )}

              <div className="rounded-2xl border border-[#232a3b] bg-[#11151f]/80 p-5">
                <div className="mb-4 flex items-center justify-between border-b border-[#232a3b] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e5b454]/15 text-xs font-extrabold text-[#f3d285]">
                      G{gen}
                    </span>
                    <h3 className="text-sm font-bold text-white">{genLabel(gen)}</h3>
                  </div>
                  <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                    {genMembers.length} {isCeb ? 'ka tawo' : 'members'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {genMembers.map((m) => {
                    const father = m.fatherId ? byId.get(m.fatherId) : undefined;
                    const mother = m.motherId ? byId.get(m.motherId) : undefined;
                    const changed = hasSurnameChanged(m);
                    const bYear = getBirthYear(m);
                    const dYear = getDeathYear(m);

                    return (
                      <button
                        key={m.id}
                        onClick={() => onSelectMember(m)}
                        className={`group flex flex-col rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg ${
                          highlightSurnameChanges && changed
                            ? 'border-amber-400/45 bg-gradient-to-br from-[#191815] to-[#121622] hover:border-amber-300'
                            : 'border-[#232a3b] bg-[#0d1018] hover:border-[#e5b454]/50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Avatar member={m} size="md" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-mono text-[#e5b454]">
                                {m.bloodlineId}
                              </span>
                              {!m.isLiving && (
                                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-400">
                                  †{dYear || ''}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-sm font-bold text-white group-hover:text-[#f3d285]">
                              {getDisplayName(m)}
                            </p>
                            {bYear && (
                              <p className="text-[11px] text-slate-400">
                                b. {bYear}
                                {m.nickname ? ` · “${m.nickname}”` : ''}
                              </p>
                            )}
                          </div>
                        </div>

                        {changed && (
                          <div className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/12 px-2 py-1 text-[10px] font-semibold text-amber-200">
                            <span>{m.maidenName}</span>
                            <ArrowRight className="h-3 w-3 shrink-0" />
                            <span>{m.currentSurname}</span>
                          </div>
                        )}

                        {(father || mother) && (
                          <div className="mt-2.5 flex items-start gap-1.5 text-[11px] text-slate-400">
                            <GitFork className="mt-0.5 h-3 w-3 shrink-0 text-[#e5b454]/80" />
                            <span className="line-clamp-2">
                              {isCeb ? 'Anak ni ' : 'Child of '}
                              {[father?.firstName, mother?.firstName]
                                .filter(Boolean)
                                .join(' & ')}
                              {mother ? ` (${mother.maidenName})` : ''}
                            </span>
                          </div>
                        )}

                        <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
                            {m.currentLocation?.split(',')[0] || m.province || '—'}
                          </span>
                          {m.branchName && (
                            <span className="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                              {m.branchName.replace(' Branch', '')}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
