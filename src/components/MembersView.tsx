import { useMemo, useState } from 'react';
import { Search, Plus, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { FamilyMember, Language } from '../types/family';
import { Avatar } from './Avatar';
import { getDisplayName, hasSurnameChanged, matchesSearch } from '../lib/format';

interface MembersViewProps {
  lang: Language;
  members: FamilyMember[];
  onSelectMember: (m: FamilyMember) => void;
  onAddMember: () => void;
  onCheckRelation: (memberId: string) => void;
}

export function MembersView({
  lang,
  members,
  onSelectMember,
  onAddMember,
  onCheckRelation,
}: MembersViewProps) {
  const isCeb = lang === 'ceb';
  const [search, setSearch] = useState('');
  const [genFilter, setGenFilter] = useState('ALL');
  const [onlySurnameChanged, setOnlySurnameChanged] = useState(false);

  const generations = useMemo(() => {
    const s = new Set<number>();
    members.forEach((m) => s.add(m.generation));
    return Array.from(s).sort((a, b) => a - b);
  }, [members]);

  const filtered = useMemo(() => {
    return members
      .filter((m) => {
        if (genFilter !== 'ALL' && String(m.generation) !== genFilter) return false;
        if (onlySurnameChanged && !hasSurnameChanged(m)) return false;
        return matchesSearch(m, search);
      })
      .sort((a, b) => a.generation - b.generation || a.bloodlineId.localeCompare(b.bloodlineId));
  }, [members, search, genFilter, onlySurnameChanged]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-[#232a3b] bg-[#11151f] p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isCeb
                  ? 'Pangitaa (pangalan, maiden surname, alias, lugar, ID)...'
                  : 'Search name, maiden surname, alias, city, or ID...'
              }
              className="w-full rounded-xl border border-[#2a3347] bg-[#0b0e15] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-[#e5b454] focus:outline-none"
            />
          </div>

          <select
            value={genFilter}
            onChange={(e) => setGenFilter(e.target.value)}
            className="rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs font-medium text-white focus:border-[#e5b454] focus:outline-none"
          >
            <option value="ALL">{isCeb ? 'Tanang Henerasyon' : 'All Generations'}</option>
            {generations.map((g) => (
              <option key={g} value={String(g)}>
                Generation {g}
              </option>
            ))}
          </select>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={onlySurnameChanged}
              onChange={(e) => setOnlySurnameChanged(e.target.checked)}
              className="accent-[#e5b454]"
            />
            {isCeb ? 'Nausab ang apelyido' : 'Surname changed'}
          </label>
        </div>

        <button
          onClick={onAddMember}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10] transition hover:bg-[#f3d285]"
        >
          <Plus className="h-4 w-4" />
          {isCeb ? 'Dugang Miyembro' : 'Add Member'}
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#232a3b] bg-[#11151f]">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[#232a3b] bg-[#0d1018] text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">{isCeb ? 'Miyembro' : 'Member'}</th>
              <th className="px-4 py-3">{isCeb ? 'Apelyido (Origin → Now)' : 'Surname Trace'}</th>
              <th className="px-4 py-3">{isCeb ? 'Gen / Branch' : 'Gen / Branch'}</th>
              <th className="px-4 py-3">{isCeb ? 'Lugar' : 'Location'}</th>
              <th className="px-4 py-3 text-right">{isCeb ? 'Aksiyon' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2637]">
            {filtered.map((m) => {
              const changed = hasSurnameChanged(m);
              return (
                <tr
                  key={m.id}
                  onClick={() => onSelectMember(m)}
                  className="cursor-pointer transition hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar member={m} size="sm" />
                      <div>
                        <p className="font-semibold text-white">{getDisplayName(m)}</p>
                        <p className="text-[11px] font-mono text-[#e5b454]">{m.bloodlineId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {changed ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/12 px-2 py-0.5 text-xs font-medium text-amber-200">
                        {m.maidenName}
                        <ArrowRight className="h-3 w-3" />
                        {m.currentSurname}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">{m.maidenName}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-[#e5b454]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#f3d285]">
                      G{m.generation}
                    </span>{' '}
                    <span className="text-xs text-slate-400">{m.branchName || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {m.currentLocation || m.birthPlace || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCheckRelation(m.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e5b454]/35 bg-[#e5b454]/10 px-2.5 py-1 text-[11px] font-semibold text-[#f3d285] transition hover:bg-[#e5b454]/20"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {isCeb ? 'I-trace' : 'Trace'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-400">
            {isCeb ? 'Walay nakita nga rekord.' : 'No matching members found.'}
          </div>
        )}
      </div>
    </div>
  );
}
