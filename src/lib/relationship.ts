import { FamilyMember, RelationResult } from '../types/family';

interface AncestorInfo {
  distance: number;
  path: string[]; // memberId -> ... -> ancestorId
}

/**
 * Traverses ONLY biological parent links (fatherId, motherId).
 * This guarantees bloodlines are NEVER broken even when surnames change
 * after marriage, adoption naming, or relocation abroad.
 */
function getAncestors(
  startId: string,
  memberMap: Map<string, FamilyMember>
): Map<string, AncestorInfo> {
  const visited = new Map<string, AncestorInfo>();
  const queue: Array<{ id: string; distance: number; path: string[] }> = [
    { id: startId, distance: 0, path: [startId] },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.id)) continue;
    visited.set(current.id, {
      distance: current.distance,
      path: current.path,
    });

    const member = memberMap.get(current.id);
    if (!member) continue;

    const parents = [member.fatherId, member.motherId].filter(
      (id): id is string => Boolean(id && memberMap.has(id))
    );

    for (const parentId of parents) {
      if (!visited.has(parentId)) {
        queue.push({
          id: parentId,
          distance: current.distance + 1,
          path: [...current.path, parentId],
        });
      }
    }
  }

  return visited;
}

/**
 * Checks if two people are connected purely via marriage (spouse/in-law)
 * using BFS across parent/child/spouse edges.
 */
function findMarriagePath(
  startId: string,
  targetId: string,
  memberMap: Map<string, FamilyMember>
): string[] | undefined {
  const adj = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a)!.add(b);
    adj.get(b)!.add(a);
  };

  for (const m of memberMap.values()) {
    if (m.fatherId && memberMap.has(m.fatherId)) link(m.id, m.fatherId);
    if (m.motherId && memberMap.has(m.motherId)) link(m.id, m.motherId);
    for (const sp of m.spouseIds || []) {
      if (memberMap.has(sp)) link(m.id, sp);
    }
  }

  const visited = new Set<string>([startId]);
  const queue: string[][] = [[startId]];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    if (last === targetId) return path;
    if (path.length > 7) continue; // cap traversal depth

    const neighbors = adj.get(last);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }

  return undefined;
}

function ordinalCeb(n: number): string {
  if (n === 1) return 'Una (1st)';
  if (n === 2) return 'Ikaduha (2nd)';
  if (n === 3) return 'Ikatulo (3rd)';
  if (n === 4) return 'Ikaupat (4th)';
  return `Ika-${n} (${n}th)`;
}

function ordinalEn(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function hasSurnameChange(path: FamilyMember[]): boolean {
  if (path.length < 2) return false;
  for (const m of path) {
    if (
      m.maidenName.trim().toLowerCase() !== m.currentSurname.trim().toLowerCase()
    ) {
      return true;
    }
  }
  const uniqueSurnames = new Set(
    path.map((m) => m.currentSurname.trim().toLowerCase())
  );
  return uniqueSurnames.size > 1;
}

export function checkRelationship(
  personAId: string,
  personBId: string,
  members: FamilyMember[]
): RelationResult | null {
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const personA = memberMap.get(personAId);
  const personB = memberMap.get(personBId);
  if (!personA || !personB) return null;

  if (personA.id === personB.id) {
    return {
      personA,
      personB,
      isBloodRelated: true,
      severity: 'self',
      titleCeb: 'Pareho nga Tawo',
      titleEn: 'Same Person',
      adviceCeb: 'Pilia ang duha ka lain-laing miyembro aron masusi ang ilang relasyon.',
      adviceEn: 'Please select two different family members to trace their relationship.',
      degreeLabel: 'Self',
      commonAncestors: [personA],
      pathFromA: [personA],
      pathFromB: [personB],
      surnameChangedAlongPath: false,
      bloodPercentage: 100,
    };
  }

  const ancA = getAncestors(personA.id, memberMap);
  const ancB = getAncestors(personB.id, memberMap);

  // Find all common ancestors
  const commonIds: Array<{ id: string; d1: number; d2: number; total: number }> = [];
  for (const [id, infoA] of ancA.entries()) {
    const infoB = ancB.get(id);
    if (infoB) {
      commonIds.push({
        id,
        d1: infoA.distance,
        d2: infoB.distance,
        total: infoA.distance + infoB.distance,
      });
    }
  }

  // Sort by closest total distance
  commonIds.sort((a, b) => a.total - b.total);

  if (commonIds.length > 0) {
    const closest = commonIds[0];
    const minD = Math.min(closest.d1, closest.d2);
    const maxD = Math.max(closest.d1, closest.d2);

    // Collect all lowest common ancestors at minimal distance (e.g. both parents or both grandparents)
    const lcaEntries = commonIds.filter(
      (c) => c.d1 === closest.d1 && c.d2 === closest.d2
    );
    const lcaIds = lcaEntries.map((c) => c.id);
    const commonAncestors = lcaIds
      .map((id) => memberMap.get(id)!)
      .filter(Boolean);

    // Approximate coefficient of relationship: sum of (1/2)^(d1 + d2) over unique LCAs
    const rawCoeff = lcaEntries.reduce(
      (acc, c) => acc + Math.pow(0.5, c.d1 + c.d2),
      0
    );
    const bloodPercentage = Math.min(100, Math.round(rawCoeff * 10000) / 100);

    const pathFromA = ancA
      .get(closest.id)!
      .path.map((id) => memberMap.get(id)!)
      .filter(Boolean);
    const pathFromB = ancB
      .get(closest.id)!
      .path.map((id) => memberMap.get(id)!)
      .filter(Boolean);

    const surnameChangedAlongPath =
      hasSurnameChange(pathFromA) ||
      hasSurnameChange(pathFromB) ||
      personA.currentSurname.trim().toLowerCase() !==
        personB.currentSurname.trim().toLowerCase();

    let titleCeb = '';
    let titleEn = '';
    let adviceCeb = '';
    let adviceEn = '';
    let degreeLabel = '';
    let severity: RelationResult['severity'] = 'close_blood';

    const isDirect = minD === 0;
    const isFull = lcaEntries.length >= 2;

    if (isDirect) {
      const steps = maxD;
      severity = 'close_blood';
      degreeLabel = `Direct Line (${steps}° removed)`;
      if (steps === 1) {
        titleCeb = 'Ginikanan ug Anak';
        titleEn = 'Parent & Child';
      } else if (steps === 2) {
        titleCeb = 'Lolo / Lola ug Apo';
        titleEn = 'Grandparent & Grandchild';
      } else if (steps === 3) {
        titleCeb = 'Apo sa Tuhod (Great-Grandparent & Child)';
        titleEn = 'Great-Grandparent & Great-Grandchild';
      } else {
        titleCeb = `Direkta nga Kaliwat (${steps} ka henerasyon)`;
        titleEn = `Direct Ancestor / Descendant (${steps} generations)`;
      }
      adviceCeb =
        'DILI PWEDE — Direkta kini nga dugo ug kaliwat. Likayi ang romantikong relasyon.';
      adviceEn =
        'NOT ALLOWED — Direct bloodline relative. Romantic relationship is strictly prohibited.';
    } else if (closest.d1 === 1 && closest.d2 === 1) {
      severity = 'close_blood';
      degreeLabel = isFull ? 'Full Siblings' : 'Half Siblings';
      titleCeb = isFull ? 'Magsoon (Puro nga Igsoon)' : 'Magsoon sa Amahan o Inahan (Half-Siblings)';
      titleEn = isFull ? 'Full Siblings' : 'Half-Siblings';
      adviceCeb =
        'DILI PWEDE — Magsoon sila sa dugo maskin pa ug magka-lain ang apelyido.';
      adviceEn =
        'NOT ALLOWED — They are biological siblings even if surnames differ.';
    } else if (minD === 1 && maxD >= 2) {
      severity = 'close_blood';
      const greats = maxD - 2;
      degreeLabel = greats === 0 ? 'Aunt/Uncle & Niece/Nephew' : `Great-${greats} Aunt/Uncle`;
      titleCeb =
        greats === 0
          ? 'Tiyo / Tiya ug Pag-umangkon'
          : `Lolo/Lola sa Tiyo/Tiya ug Apo sa Pag-umangkon`;
      titleEn =
        greats === 0
          ? 'Uncle / Aunt & Niece / Nephew'
          : `${'Great-'.repeat(greats)}Uncle/Aunt & Niece/Nephew`;
      adviceCeb =
        'DILI PWEDE — Suod kaayo nga kadugo. Likayi ang pag-uyab-uyab.';
      adviceEn =
        'NOT ALLOWED — Close blood relative. Romantic relationship should be avoided.';
    } else {
      // Cousins!
      const cousinDegree = minD - 1;
      const removed = Math.abs(closest.d1 - closest.d2);
      const removedCeb = removed === 0 ? '' : ` (lagyo ug ${removed} ka henerasyon)`;
      const removedEn = removed === 0 ? '' : ` ${removed}x removed`;

      degreeLabel = `${ordinalEn(cousinDegree)} Cousin${removedEn}`;
      titleCeb = `Ig-agaw sa ${ordinalCeb(cousinDegree)} Degree${removedCeb}`;
      titleEn = `${isFull ? '' : 'Half '}${ordinalEn(cousinDegree)} Cousins${removedEn}`;

      if (cousinDegree <= 2) {
        severity = 'close_blood';
        adviceCeb =
          cousinDegree === 1
            ? 'DILI PWEDE — First cousins sila! Maskin nausab ang family name o layo ang lugar, pareho gihapon sila ug dugo.'
            : 'MAG-AMPING / DILI GI-REKOMENDAR — Second cousins sila (pareho ug lolo/lola sa tuhod). Konsultaha ang mga tigulang sa pamilya.';
        adviceEn =
          cousinDegree === 1
            ? 'NOT ALLOWED — They are 1st cousins by blood even if surnames or locations differ.'
            : 'CAUTION / CLOSE KIN — They are 2nd cousins sharing great-grandparents. Consult family elders.';
      } else {
        severity = 'distant_blood';
        adviceCeb =
          'LAYO NGA KADUGO — Naa silay pareho nga katigulangan sa layo nga henerasyon. Palihug pakig-istorya sa mga tigulang sa pamilya.';
        adviceEn =
          'DISTANT BLOOD RELATIVE — They share a distant common ancestor. Please verify with family elders.';
      }
    }

    return {
      personA,
      personB,
      isBloodRelated: true,
      severity,
      titleCeb,
      titleEn,
      adviceCeb,
      adviceEn,
      degreeLabel,
      commonAncestors,
      pathFromA,
      pathFromB,
      surnameChangedAlongPath,
      bloodPercentage,
    };
  }

  // Not blood-related in recorded tree — check marriage / in-law path
  const marriageIds = findMarriagePath(personA.id, personB.id, memberMap);
  if (marriageIds) {
    const marriagePath = marriageIds
      .map((id) => memberMap.get(id)!)
      .filter(Boolean);
    const isDirectSpouse =
      personA.spouseIds.includes(personB.id) ||
      personB.spouseIds.includes(personA.id);

    return {
      personA,
      personB,
      isBloodRelated: false,
      severity: 'marriage',
      titleCeb: isDirectSpouse ? 'Magtiayon (Bana / Asawa)' : 'Pamilya sa Kasal (By Marriage)',
      titleEn: isDirectSpouse ? 'Spouses (Married)' : 'Related by Marriage (In-law)',
      adviceCeb: isDirectSpouse
        ? 'Magtiayon sila sa kasal — walay nakitang kadugo sa rekord.'
        : 'Walay nakita nga dugo sa rekord, apan sumpay sila tungod sa kasal sa pamilya.',
      adviceEn: isDirectSpouse
        ? 'They are married spouses with no recorded blood tie.'
        : 'No blood relation found in the recorded tree, connected only by marriage.',
      degreeLabel: isDirectSpouse ? 'Spouse' : 'In-law / Affinity',
      commonAncestors: [],
      pathFromA: [],
      pathFromB: [],
      surnameChangedAlongPath: false,
      marriagePath,
      bloodPercentage: 0,
    };
  }

  return {
    personA,
    personB,
    isBloodRelated: false,
    severity: 'none',
    titleCeb: 'Walay Nakitang Kadugo',
    titleEn: 'No Recorded Blood Relation',
    adviceCeb:
      'Walay nakita nga sumpay sa dugo sa kasamtangang family tree. Siguroha lang nga kompleto ang rekord sa mga lolo/lola sa duha ka habig.',
    adviceEn:
      'No bloodline connection was found in the recorded tree. Make sure both sides’ grandparents are fully recorded.',
    degreeLabel: 'No Match',
    commonAncestors: [],
    pathFromA: [],
    pathFromB: [],
    surnameChangedAlongPath: false,
    bloodPercentage: 0,
  };
}
