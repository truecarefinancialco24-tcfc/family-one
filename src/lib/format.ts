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
  const base = surnameChanged
    ? `${m.firstName} ${m.maidenName}–${m.currentSurname}`
    : `${m.firstName} ${m.currentSurname}`;
  return m.suffix ? `${base} ${m.suffix}` : base;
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
    m.suffix || '',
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

/**
 * Computes consistent family tree generations across ALL relationships:
 * - Every child is strictly (parent.gen + 1)
 * - Every spouse pair shares the EXACT same generation
 * - Co-parents sharing a child share the EXACT same generation
 * - Full & half-siblings share the EXACT same generation
 * - Normalized so the oldest generation is always Gen 1
 */
export function computeGenerations(members: FamilyMember[]): Map<string, number> {
  const gen = new Map<string, number>();
  if (members.length === 0) return gen;

  const byId = new Map(members.map((m) => [m.id, m]));
  for (const m of members) {
    gen.set(m.id, 1);
  }

  const align = (aId: string, bId: string): boolean => {
    const ga = gen.get(aId) ?? 1;
    const gb = gen.get(bId) ?? 1;
    if (ga === gb) return false;
    const maxG = Math.max(ga, gb);
    gen.set(aId, maxG);
    gen.set(bId, maxG);
    return true;
  };

  // Iterative constraint relaxation (converges quickly for any tree shape)
  const maxIter = Math.max(12, members.length * 3);
  for (let i = 0; i < maxIter; i++) {
    let changed = false;

    for (const m of members) {
      const f = m.fatherId && byId.has(m.fatherId) ? m.fatherId : undefined;
      const mo = m.motherId && byId.has(m.motherId) ? m.motherId : undefined;

      // Co-parents share the same generation
      if (f && mo && align(f, mo)) changed = true;

      // Child must be at least parent + 1
      let required = gen.get(m.id) ?? 1;
      if (f) required = Math.max(required, (gen.get(f) ?? 1) + 1);
      if (mo) required = Math.max(required, (gen.get(mo) ?? 1) + 1);
      if (required !== (gen.get(m.id) ?? 1)) {
        gen.set(m.id, required);
        changed = true;
      }

      // Spouses share the same generation
      for (const spId of m.spouseIds || []) {
        if (byId.has(spId) && align(m.id, spId)) {
          changed = true;
        }
      }
    }

    // Align full & half-siblings (share father OR mother)
    const byParent = new Map<string, string[]>();
    for (const m of members) {
      if (m.fatherId && byId.has(m.fatherId)) {
        const key = `f:${m.fatherId}`;
        if (!byParent.has(key)) byParent.set(key, []);
        byParent.get(key)!.push(m.id);
      }
      if (m.motherId && byId.has(m.motherId)) {
        const key = `m:${m.motherId}`;
        if (!byParent.has(key)) byParent.set(key, []);
        byParent.get(key)!.push(m.id);
      }
    }
    for (const group of byParent.values()) {
      for (let j = 1; j < group.length; j++) {
        if (align(group[0], group[j])) changed = true;
      }
    }

    if (!changed) break;
  }

  // Normalize so minimum generation is always 1
  let minGen = Infinity;
  for (const g of gen.values()) {
    if (g < minGen) minGen = g;
  }
  if (minGen > 1 && Number.isFinite(minGen)) {
    for (const [id, g] of gen.entries()) {
      gen.set(id, g - minGen + 1);
    }
  }

  return gen;
}
