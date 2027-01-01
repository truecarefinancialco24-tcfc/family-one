import React, { useMemo, useState } from 'react';
import { CalendarDays, Plus, Cake, MapPin, Trash2 } from 'lucide-react';
import { FamilyEvent, FamilyMember, Language } from '../types/family';
import { Avatar } from './Avatar';
import { getDisplayName } from '../lib/format';

interface EventsViewProps {
  lang: Language;
  members: FamilyMember[];
  events: FamilyEvent[];
  onAddEvent: (ev: Omit<FamilyEvent, 'id' | 'createdAt'>) => void;
  onDeleteEvent: (id: string) => void;
  onSelectMember: (m: FamilyMember) => void;
}

export function EventsView({
  lang,
  members,
  events,
  onAddEvent,
  onDeleteEvent,
  onSelectMember,
}: EventsViewProps) {
  const isCeb = lang === 'ceb';
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<FamilyEvent['type']>('reunion');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  const upcomingBirthdays = useMemo(() => {
    const today = new Date();
    const list = members
      .filter((m) => m.isLiving && m.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(m.birthDate))
      .map((m) => {
        const [, mm, dd] = m.birthDate!.split('-').map(Number);
        let next = new Date(today.getFullYear(), mm - 1, dd);
        if (next < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
          next = new Date(today.getFullYear() + 1, mm - 1, dd);
        }
        const daysAway = Math.round(
          (next.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
            (1000 * 60 * 60 * 24)
        );
        return { member: m, next, daysAway };
      })
      .sort((a, b) => a.daysAway - b.daysAway)
      .slice(0, 6);
    return list;
  }, [members]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    onAddEvent({
      title: title.trim(),
      type,
      date,
      location: location.trim() || undefined,
      description: description.trim() || undefined,
    });
    setTitle('');
    setDate('');
    setLocation('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Events List */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between rounded-2xl border border-[#232a3b] bg-[#11151f] p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <CalendarDays className="h-5 w-5 text-[#e5b454]" />
              {isCeb ? 'Mga Kalihukan ug Reunions' : 'Family Events & Reunions'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {isCeb
                ? 'Iskedyul sa reunions, anibersaryo, ug paghandom sa pamilya.'
                : 'Schedule reunions, anniversaries, and memorial gatherings.'}
            </p>
          </div>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#e5b454] px-4 py-2 text-xs font-bold text-[#090b10] hover:bg-[#f3d285]"
          >
            <Plus className="h-4 w-4" />
            {isCeb ? 'Dugang Event' : 'Add Event'}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#e5b454]/30 bg-[#11151f] p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder={isCeb ? 'Titulo sa Event *' : 'Event Title *'}
                className="sm:col-span-2 rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FamilyEvent['type'])}
                className="rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              >
                <option value="reunion">Reunion</option>
                <option value="anniversary">Anniversary</option>
                <option value="birthday">Birthday</option>
                <option value="memorial">Memorial</option>
                <option value="other">Other</option>
              </select>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={isCeb ? 'Lugar' : 'Location'}
                className="sm:col-span-2 rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isCeb ? 'Detalye...' : 'Details...'}
                className="sm:col-span-2 rounded-lg border border-[#2a3347] bg-[#0b0e15] px-3 py-2 text-sm text-white focus:border-[#e5b454] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-[#2a3347] px-3 py-1.5 text-xs text-slate-300"
              >
                {isCeb ? 'Kansela' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#e5b454] px-4 py-1.5 text-xs font-bold text-[#090b10]"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {events
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#e5b454]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#f3d285]">
                      {ev.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">{ev.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-white">{ev.title}</h3>
                  {ev.location && (
                    <p className="flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-[#e5b454]" />
                      {ev.location}
                    </p>
                  )}
                  {ev.description && (
                    <p className="text-xs text-slate-300 leading-relaxed">{ev.description}</p>
                  )}
                </div>
                <button
                  onClick={() => onDeleteEvent(ev.id)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* Upcoming Birthdays */}
      <div className="rounded-2xl border border-[#232a3b] bg-[#11151f] p-5 space-y-3 h-fit">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white border-b border-[#232a3b] pb-3">
          <Cake className="h-4 w-4 text-[#e5b454]" />
          {isCeb ? 'Sunod nga mga Birthdays' : 'Upcoming Birthdays'}
        </h3>
        <div className="space-y-2.5">
          {upcomingBirthdays.map(({ member, next, daysAway }) => (
            <button
              key={member.id}
              onClick={() => onSelectMember(member)}
              className="flex w-full items-center gap-3 rounded-xl border border-[#232a3b] bg-[#0d1018] p-2.5 text-left transition hover:border-[#e5b454]/45"
            >
              <Avatar member={member} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">
                  {getDisplayName(member)}
                </p>
                <p className="text-[11px] text-slate-400">
                  {next.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </p>
              </div>
              <span className="rounded-full bg-[#e5b454]/15 px-2 py-0.5 text-[10px] font-bold text-[#f3d285]">
                {daysAway === 0 ? (isCeb ? 'Karon!' : 'Today!') : `${daysAway}d`}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
