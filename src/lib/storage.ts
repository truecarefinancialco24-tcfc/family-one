import { ClanAccount, ClanPlan, FamilyDatabase, FamilyMember, PlatformState } from '../types/family';

const STORAGE_KEY = 'family-one-gonzales-v3';
const PLATFORM_KEY = 'family-one-platform-v4';

const now = new Date().toISOString();

function makeMember(
  partial: Partial<FamilyMember> & Pick<FamilyMember, 'id' | 'bloodlineId' | 'firstName' | 'maidenName' | 'gender' | 'generation'>
): FamilyMember {
  return {
    currentSurname: partial.maidenName,
    previousNames: [],
    isLiving: partial.generation >= 4,
    spouseIds: [],
    country: 'Philippines',
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

const MEMBERS: FamilyMember[] = [
  // GEN 1 — Lolo sa akong Lolo (Great-Great-Grandparents)
  makeMember({
    id: 'g1-m',
    bloodlineId: 'G1-0001',
    firstName: 'Lolo sa Lolo',
    maidenName: 'Gonzales',
    nickname: 'Katigulangan',
    gender: 'male',
    isLiving: false,
    generation: 1,
    branchName: 'Gonzales Root',
    birthPlace: 'Pilipinas (usba sa tinuod nga lugar)',
    currentLocation: 'Origin Branch',
    spouseIds: ['g1-f'],
    bio: 'Pinaka-unang katigulangan sa Gonzales Clan. I-click ang Edit aron ibutang ang tinuod nga pangalan, lugar, ug picture.',
  }),
  makeMember({
    id: 'g1-f',
    bloodlineId: 'G1-0002',
    firstName: 'Lola sa Lolo',
    maidenName: '(Apelyido sa Pagkatawo)',
    currentSurname: 'Gonzales',
    gender: 'female',
    isLiving: false,
    generation: 1,
    branchName: 'Gonzales Root',
    spouseIds: ['g1-m'],
    bio: 'Asawa sa pinaka-unang katigulangan sa Gonzales Clan. I-edit aron mabutang ang tinuod nga pangalan ug maiden surname.',
  }),

  // GEN 2 — Papa ni Lolo ug Mama ni Lolo (Great-Grandparents)
  makeMember({
    id: 'g2-m',
    bloodlineId: 'G2-0001',
    firstName: 'Papa ni Lolo',
    maidenName: 'Gonzales',
    gender: 'male',
    isLiving: false,
    generation: 2,
    fatherId: 'g1-m',
    motherId: 'g1-f',
    spouseIds: ['g2-f'],
    branchName: 'Gonzales Root',
    bio: 'Amahan sa atong Lolo ug sa iyang 8 ka mga igsoon (9 sila tanan). I-edit para sa tinuod nga pangalan.',
  }),
  makeMember({
    id: 'g2-f',
    bloodlineId: 'G2-0002',
    firstName: 'Mama ni Lolo',
    maidenName: '(Maiden Name)',
    currentSurname: 'Gonzales',
    gender: 'female',
    isLiving: false,
    generation: 2,
    spouseIds: ['g2-m'],
    branchName: 'Gonzales Root',
    bio: 'Inahan sa atong Lolo ug sa iyang 8 ka mga igsoon. Importante ibutang ang iyang maiden surname aron ma-trace pod ang habig sa mama.',
  }),

  // GEN 3 — Lolo + Mga Igsoon ni Lolo (9 sila tanan!) + Lola
  makeMember({
    id: 'g3-lolo',
    bloodlineId: 'G3-0001',
    firstName: 'Lolo (#1)',
    maidenName: 'Gonzales',
    gender: 'male',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    spouseIds: ['g3-lola'],
    branchName: 'Lolo Branch',
    bio: 'Atong Lolo nga amahan sa 8 ka mga anak. I-edit para sa tinuod nga pangalan ug picture.',
  }),
  makeMember({
    id: 'g3-lola',
    bloodlineId: 'G3-0002',
    firstName: 'Lola',
    maidenName: '(Maiden Name)',
    currentSurname: 'Gonzales',
    gender: 'female',
    isLiving: false,
    generation: 3,
    spouseIds: ['g3-lolo'],
    branchName: 'Lolo Branch',
    bio: 'Atong Lola nga inahan sa 8 ka mga anak ni Lolo.',
  }),
  makeMember({
    id: 'g3-s2',
    bloodlineId: 'G3-0003',
    firstName: 'Igsoon #2',
    maidenName: 'Gonzales',
    gender: 'male',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #2 Branch',
    bio: 'Ikaduhang igsoon ni Lolo. I-click ang "+ Dugang Anak" para ma-add iyang mga anak ug apo.',
  }),
  makeMember({
    id: 'g3-s3',
    bloodlineId: 'G3-0004',
    firstName: 'Igsoon #3',
    maidenName: 'Gonzales',
    currentSurname: 'Branch 3',
    gender: 'female',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #3 Branch',
    bio: 'Ikatulong igsoon ni Lolo (pananglitan kung babaye ug nausab ang apelyido human naminyo).',
  }),
  makeMember({
    id: 'g3-s4',
    bloodlineId: 'G3-0005',
    firstName: 'Igsoon #4',
    maidenName: 'Gonzales',
    gender: 'male',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #4 Branch',
    bio: 'Ikaupat nga igsoon ni Lolo.',
  }),
  makeMember({
    id: 'g3-s5',
    bloodlineId: 'G3-0006',
    firstName: 'Igsoon #5',
    maidenName: 'Gonzales',
    currentSurname: 'Branch 5',
    gender: 'female',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #5 Branch',
    bio: 'Ikalimang igsoon ni Lolo.',
  }),
  makeMember({
    id: 'g3-s6',
    bloodlineId: 'G3-0007',
    firstName: 'Igsoon #6',
    maidenName: 'Gonzales',
    gender: 'male',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #6 Branch',
    bio: 'Ikaunom nga igsoon ni Lolo.',
  }),
  makeMember({
    id: 'g3-s7',
    bloodlineId: 'G3-0008',
    firstName: 'Igsoon #7',
    maidenName: 'Gonzales',
    currentSurname: 'Branch 7',
    gender: 'female',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #7 Branch',
    bio: 'Ikapitong igsoon ni Lolo.',
  }),
  makeMember({
    id: 'g3-s8',
    bloodlineId: 'G3-0009',
    firstName: 'Igsoon #8',
    maidenName: 'Gonzales',
    gender: 'male',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #8 Branch',
    bio: 'Ikawalong igsoon ni Lolo.',
  }),
  makeMember({
    id: 'g3-s9',
    bloodlineId: 'G3-0010',
    firstName: 'Igsoon #9',
    maidenName: 'Gonzales',
    currentSurname: 'Branch 9',
    gender: 'female',
    isLiving: false,
    generation: 3,
    fatherId: 'g2-m',
    motherId: 'g2-f',
    branchName: 'Igsoon #9 Branch',
    bio: 'Ikasiyam nga igsoon ni Lolo (kung 8 ra sila tanan, pwede ra ni tangtangon).',
  }),

  // GEN 4 — Mga Anak ni Lolo (8 sila tanan!)
  makeMember({
    id: 'g4-1',
    bloodlineId: 'G4-0001',
    firstName: 'Anak #1',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #1 Branch',
    bio: 'Panganay nga anak ni Lolo ug Lola.',
  }),
  makeMember({
    id: 'g4-2',
    bloodlineId: 'G4-0002',
    firstName: 'Anak #2',
    maidenName: 'Gonzales',
    currentSurname: 'Reyes',
    gender: 'female',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #2 Branch',
    bio: 'Ikaduhang anak ni Lolo. Sample: nausab ang apelyido human naminyo (Gonzales → Reyes).',
  }),
  makeMember({
    id: 'g4-3',
    bloodlineId: 'G4-0003',
    firstName: 'Anak #3',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #3 Branch',
    bio: 'Ikatulong anak ni Lolo ug Lola.',
  }),
  makeMember({
    id: 'g4-4',
    bloodlineId: 'G4-0004',
    firstName: 'Anak #4',
    maidenName: 'Gonzales',
    currentSurname: 'Santos',
    gender: 'female',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #4 Branch',
    bio: 'Ikaupat nga anak ni Lolo. Sample: nausab ang apelyido (Gonzales → Santos).',
  }),
  makeMember({
    id: 'g4-5',
    bloodlineId: 'G4-0005',
    firstName: 'Anak #5',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #5 Branch',
    bio: 'Ikalimang anak ni Lolo ug Lola.',
  }),
  makeMember({
    id: 'g4-6',
    bloodlineId: 'G4-0006',
    firstName: 'Anak #6',
    maidenName: 'Gonzales',
    currentSurname: 'Bautista',
    gender: 'female',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #6 Branch',
    bio: 'Ikaunom nga anak ni Lolo. Sample: nausab ang apelyido (Gonzales → Bautista).',
  }),
  makeMember({
    id: 'g4-7',
    bloodlineId: 'G4-0007',
    firstName: 'Anak #7',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #7 Branch',
    bio: 'Ikapitong anak ni Lolo ug Lola.',
  }),
  makeMember({
    id: 'g4-8',
    bloodlineId: 'G4-0008',
    firstName: 'Anak #8',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 4,
    fatherId: 'g3-lolo',
    motherId: 'g3-lola',
    branchName: 'Anak #8 Branch',
    bio: 'Kamanghoran (ika-8) nga anak ni Lolo ug Lola.',
  }),

  // GEN 5 — Mga Apo ni Lolo (gikan sa mga anak ni Lolo)
  makeMember({
    id: 'g5-1',
    bloodlineId: 'G5-0001',
    firstName: 'Apo 1A',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 5,
    fatherId: 'g4-1',
    branchName: 'Anak #1 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #1.',
  }),
  makeMember({
    id: 'g5-2',
    bloodlineId: 'G5-0002',
    firstName: 'Apo 1B',
    maidenName: 'Gonzales',
    gender: 'female',
    generation: 5,
    fatherId: 'g4-1',
    branchName: 'Anak #1 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #1.',
  }),
  makeMember({
    id: 'g5-3',
    bloodlineId: 'G5-0003',
    firstName: 'Apo 2A',
    maidenName: 'Reyes',
    gender: 'female',
    generation: 5,
    motherId: 'g4-2',
    branchName: 'Anak #2 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #2 (Reyes na ang apelyido apan Gonzales gihapon sa dugo!).',
  }),
  makeMember({
    id: 'g5-4',
    bloodlineId: 'G5-0004',
    firstName: 'Apo 3A',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 5,
    fatherId: 'g4-3',
    branchName: 'Anak #3 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #3.',
  }),
  makeMember({
    id: 'g5-5',
    bloodlineId: 'G5-0005',
    firstName: 'Apo 4A',
    maidenName: 'Santos',
    gender: 'male',
    generation: 5,
    motherId: 'g4-4',
    branchName: 'Anak #4 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #4 (Santos ang apelyido apan Gonzales sa dugo).',
  }),
  makeMember({
    id: 'g5-6',
    bloodlineId: 'G5-0006',
    firstName: 'Apo 6A',
    maidenName: 'Bautista',
    gender: 'female',
    generation: 5,
    motherId: 'g4-6',
    branchName: 'Anak #6 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #6 (Bautista ang apelyido apan Gonzales sa dugo).',
  }),
  makeMember({
    id: 'g5-7',
    bloodlineId: 'G5-0007',
    firstName: 'Apo 8A',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 5,
    fatherId: 'g4-8',
    branchName: 'Anak #8 Branch',
    bio: 'Apo ni Lolo gikan kang Anak #8.',
  }),

  // GEN 6 — Mga Apo sa Tuhod (Great-Grandchildren / Bag-ong Henerasyon)
  makeMember({
    id: 'g6-1',
    bloodlineId: 'G6-0001',
    firstName: 'Apo-sa-Tuhod 1',
    maidenName: 'Gonzales',
    gender: 'male',
    generation: 6,
    fatherId: 'g5-1',
    branchName: 'Anak #1 Branch',
    bio: '6th generation gikan sa Lolo sa Lolo.',
  }),
  makeMember({
    id: 'g6-2',
    bloodlineId: 'G6-0002',
    firstName: 'Apo-sa-Tuhod 2',
    maidenName: 'Reyes',
    gender: 'female',
    generation: 6,
    motherId: 'g5-3',
    branchName: 'Anak #2 Branch',
    bio: '6th generation — 2nd cousin ni Apo-sa-Tuhod 1 maskin Reyes ang apelyido!',
  }),
  makeMember({
    id: 'g6-3',
    bloodlineId: 'G6-0003',
    firstName: 'Apo-sa-Tuhod 3',
    maidenName: 'Santos',
    gender: 'male',
    generation: 6,
    fatherId: 'g5-5',
    branchName: 'Anak #4 Branch',
    bio: '6th generation — Santos ang apelyido apan Gonzales gihapon sa dugo.',
  }),
  makeMember({
    id: 'g6-4',
    bloodlineId: 'G6-0004',
    firstName: 'Apo-sa-Tuhod 4',
    maidenName: 'Bautista',
    gender: 'female',
    generation: 6,
    motherId: 'g5-6',
    branchName: 'Anak #6 Branch',
    bio: '6th generation — Bautista ang apelyido apan Gonzales gihapon sa dugo.',
  }),
];

export const DEFAULT_FAMILY_DB: FamilyDatabase = {
  clanName: 'Gonzales Clan',
  originPlace: 'Pilipinas (I-edit sa Settings)',
  tagline: 'Gikan sa Lolo sa Lolo hangtod sa mga Apo — Usa ka Dugo, Usa ka Kaliwat',
  nextSequence: 35,
  members: MEMBERS,
  photos: [],
  events: [
    {
      id: 'e1',
      title: 'Grand Gonzales Clan Reunion 2027',
      type: 'reunion',
      date: '2027-05-15',
      location: 'Family Origin (I-edit)',
      description:
        'Pag-tapok sa tanang branches gikan sa 8–9 ka igsoon ni Lolo ug 8 ka anak ni Lolo aron magkaila ang mga bag-ong henerasyon.',
      createdAt: now,
    },
  ],
};

export function loadFamilyDb(): FamilyDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_FAMILY_DB;
    const parsed = JSON.parse(raw) as FamilyDatabase;
    if (!parsed || !Array.isArray(parsed.members)) {
      return DEFAULT_FAMILY_DB;
    }
    return parsed;
  } catch {
    return DEFAULT_FAMILY_DB;
  }
}

export function saveFamilyDb(db: FamilyDatabase): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Storage quota exceeded. Please export a backup or remove large photos.',
    };
  }
}

export function generateBloodlineId(seq: number): string {
  return `F1-${String(seq).padStart(4, '0')}`;
}

export function slugifyClanName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'family-clan';
}

export function createBlankClanDb(clanName: string, originPlace: string): FamilyDatabase {
  const ts = new Date().toISOString();
  const surname = clanName.split(/\s+/)[0] || 'Family';
  return {
    clanName,
    originPlace,
    tagline: 'Usa ka Dugo, Usa ka Kaliwat — Bisan Asa sa Kalibutan',
    nextSequence: 3,
    members: [
      {
        id: `root-m-${Date.now()}`,
        bloodlineId: 'G1-0001',
        firstName: 'Lolo',
        maidenName: surname,
        currentSurname: surname,
        previousNames: [],
        gender: 'male',
        isLiving: false,
        generation: 1,
        branchName: 'Origin Branch',
        birthPlace: originPlace,
        currentLocation: originPlace,
        country: 'Philippines',
        spouseIds: [],
        bio: `Unang katigulangan sa ${clanName}. I-click ang Edit aron ibutang ang tinuod nga pangalan ug picture.`,
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    photos: [],
    events: [],
  };
}

export function createClanAccount(payload: {
  clanName: string;
  originPlace: string;
  ownerName: string;
  ownerEmail: string;
  plan: ClanPlan;
  passcode?: string;
}): ClanAccount {
  return {
    id: `clan-${Date.now()}`,
    slug: slugifyClanName(payload.clanName),
    ownerName: payload.ownerName,
    ownerEmail: payload.ownerEmail,
    plan: payload.plan,
    status: 'active',
    passcode: payload.passcode,
    createdAt: new Date().toISOString(),
    db: createBlankClanDb(payload.clanName, payload.originPlace),
  };
}

export function getDefaultPlatformState(): PlatformState {
  return {
    activeClanId: '',
    adminName: 'Ptr. Cris Gonzales',
    adminEmail: 'cris.gonzales101492@gmail.com',
    adminPassword: 'admin1234',
    superAdminPin: '1234',
    approvalGate: false,
    planPricing: {
      basicTrialMonths: 6,
      advanceMonthly: 199,
      proMonthly: 399,
      yearlyDiscountPct: 30,
    },
    paymentAccounts: {
      gcashName: 'CR*S M.',
      gcashNumber: '0936-730-1620',
      mayaName: '',
      mayaNumber: '',
      bankName: '',
      bankAccountName: '',
      bankAccountNumber: '',
    },
    upgradeRequests: [],
    featureRequests: [],
    clans: [],
  };
}

export function loadPlatformState(): PlatformState {
  try {
    const raw = localStorage.getItem(PLATFORM_KEY);
    if (!raw) return getDefaultPlatformState();
    const parsed = JSON.parse(raw) as PlatformState;
    if (!parsed || !Array.isArray(parsed.clans)) {
      return getDefaultPlatformState();
    }
    return parsed;
  } catch {
    return getDefaultPlatformState();
  }
}

export function savePlatformState(state: PlatformState): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(PLATFORM_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Storage quota exceeded. Please export a backup or remove large photos.',
    };
  }
}
