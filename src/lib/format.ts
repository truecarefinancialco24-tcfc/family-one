import { FamilyMember } from '../types/family';

export function getDisplayName(m: FamilyMember): string {
  const parts = [m.firstName, m.currentSurname, m.suffix].filter(
    (p): p is string => Boolean(p && p.trim())
  );
  return parts.join(' ').trim();
}

export function getFullNameWithMaiden(m: FamilyMember): string {
  const surnameChanged =
    m.maidenName.trim().toLowerCase() !== m.currentSurname.trim().toLowerCase();
  if (surnameChanged) {
    return `${m.firstName} ${m.maidenName}–${m.currentSurname}`;
  }
  return `${m.firstName} ${m.currentSurname}`;
}

export function getInitials(m: FamilyMember): string {
  const first = m.firstName.trim()[0] || '?';
  const last = m.currentSurname.trim()[0] || '';
  return (first + last).toUpperCase();
}

export function hasSurnameChanged(m: FamilyMember): boolean {
  return (
    m.maidenName.trim().toLowerCase() !== m.currentSurname.trim().toLowerCase()
  );
}

export function getBirthYear(m: FamilyMember): string | null {
  if (!m.birthDate) return null;
  const match = m.birthDate.match(/^\d{4}/);
  return match ? match[0] : null;
}

export function getDeathYear(m: FamilyMember): string | null {
  if (!m.deathDate) return null;
  const match = m.deathDate.match(/^\d{4}/);
  return match ? match[0] : null;
}

export function matchesSearch(m: FamilyMember, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    m.bloodlineId,
    m.firstName,
    m.middleName || '',
    m.maidenName,
    m.currentSurname,
    m.nickname || '',
    ...(m.previousNames || []),
    m.birthPlace || '',
    m.currentLocation || '',
    m.province || '',
    m.country || '',
    m.branchName || '',
    m.occupation || '',
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export function computeGenerations(members: FamilyMember[]): Map<string, number> {
  const byId = new Map(members.map((m) => [m.id, m]));
  const memo = new Map<string, number>();

  function depth(id: string, visiting = new Set<string>()): number {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return 1;
    visiting.add(id);

    const m = byId.get(id);
    if (!m) return 1;

    const pDepths: number[] = [];
    if (m.fatherId && byId.has(m.fatherId)) {
      pDepths.push(depth(m.fatherId, visiting));
    }
    if (m.motherId && byId.has(m.motherId)) {
      pDepths.push(depth(m.motherId, visiting));
    }

    const gen = pDepths.length > 0 ? Math.max(...pDepths) + 1 : m.generation || 1;
    memo.set(id, gen);
    return gen;
  }

  for (const m of members) {
    depth(m.id);
  }
  return memo;
}
