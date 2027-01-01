import { useMemo } from 'react';
import { Globe2, MapPin } from 'lucide-react';
import { FamilyMember, Language } from '../types/family';
import { Avatar } from './Avatar';
import { getDisplayName, hasSurnameChanged } from '../lib/format';

interface LocationsViewProps {
  lang: Language;
  members: FamilyMember[];
  onSelectMember: (m: FamilyMember) => void;
}

export function LocationsView({ lang, members, onSelectMember }: LocationsViewProps) {
  const isCeb = lang === 'ceb';

  const byCountry = useMemo(() => {
    const map = new Map<string, FamilyMember[]>();
    for (const m of members) {
      const c = m.country?.trim() || (isCeb ? 'Wala mabutang' : 'Unspecified');
      if (!map.has(c)) map.set(c, []);
      map.get(c)!.push(m);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [members, isCeb]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Globe2 className="h-5 w-5 text-[#e5b454]" />
          {isCeb
            ? 'Mga Lugar ug Branches sa Pamilya'
            : 'Family Branches & Global Locations'}
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          {isCeb
            ? 'Makita diri asa na nagpuyo ang atong mga kadugo — maskin tua sa laing probinsya o abroad.'
            : 'See where every branch of the family lives across provinces and countries worldwide.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {byCountry.map(([country, list]) => (
          <div
            key={country}
            className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#232a3b] pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#e5b454]" />
                <h3 className="text-base font-bold text-white">{country}</h3>
              </div>
              <span className="rounded-full bg-[#e5b454]/15 px-2.5 py-0.5 text-xs font-bold text-[#f3d285]">
                {list.length} {isCeb ? 'ka miyembro' : 'members'}
              </span>
            </div>

            <div className="space-y-2">
              {list.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onSelectMember(m)}
                  className="flex w-full items-center gap-3 rounded-xl border border-[#232a3b] bg-[#0d1018] p-2.5 text-left transition hover:border-[#e5b454]/45"
                >
                  <Avatar member={m} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {getDisplayName(m)}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {m.currentLocation || m.province || '—'}
                      {hasSurnameChanged(m) ? ` · Born ${m.maidenName}` : ''}
                    </p>
                  </div>
                  <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-[#e5b454]">
                    G{m.generation}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
