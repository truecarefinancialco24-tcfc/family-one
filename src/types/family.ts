export type Language = 'ceb' | 'en';

export type Gender = 'male' | 'female' | 'other';

export interface FamilyMember {
  id: string;
  /** Permanent Bloodline ID that NEVER changes even after marriage/relocation */
  bloodlineId: string;
  firstName: string;
  middleName?: string;
  /** Name suffix such as Jr., Sr., II, III, IV, V */
  suffix?: string;
  /** Permanent birth / maiden surname */
  maidenName: string;
  /** Current legal / married surname */
  currentSurname: string;
  /** Previous surnames, aliases, or nicknames for tracing */
  previousNames: string[];
  nickname?: string;
  gender: Gender;
  birthDate?: string;
  deathDate?: string;
  isLiving: boolean;
  birthPlace?: string;
  currentLocation?: string;
  province?: string;
  country?: string;
  branchName?: string;
  generation: number;
  fatherId?: string;
  motherId?: string;
  spouseIds: string[];
  photoDataUrl?: string;
  coverDataUrl?: string;
  phone?: string;
  email?: string;
  occupation?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyPhoto {
  id: string;
  title: string;
  caption?: string;
  year?: string;
  location?: string;
  generationTag?: string;
  taggedMemberIds: string[];
  dataUrl: string;
  uploadedBy?: string;
  createdAt: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  type: 'reunion' | 'birthday' | 'anniversary' | 'memorial' | 'other';
  date: string;
  location?: string;
  description?: string;
  createdAt: string;
}

export interface FamilyComment {
  id: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface FamilyPost {
  id: string;
  authorName: string;
  authorBranch?: string;
  location?: string;
  caption: string;
  photoDataUrl?: string;
  taggedMemberIds: string[];
  likes: number;
  likedByMe?: boolean;
  comments: FamilyComment[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderBranch?: string;
  text: string;
  photoDataUrl?: string;
  createdAt: string;
}

export interface FundGoal {
  id: string;
  title: string;
  category: 'reunion' | 'support' | 'savings' | 'memorial';
  targetAmount: number;
  targetDate?: string;
  notes?: string;
  createdAt: string;
}

export interface FundTransaction {
  id: string;
  type: 'contribution' | 'expense';
  goalId?: string;
  memberName: string;
  amount: number;
  method?: 'GCash' | 'Maya' | 'Bank' | 'Cash';
  note?: string;
  date: string;
  createdAt: string;
}

export interface FamilyDatabase {
  clanName: string;
  originPlace: string;
  tagline: string;
  nextSequence: number;
  members: FamilyMember[];
  photos: FamilyPhoto[];
  events: FamilyEvent[];
  posts?: FamilyPost[];
  chatMessages?: ChatMessage[];
  fundGoals?: FundGoal[];
  fundTransactions?: FundTransaction[];
}

export type RelationSeverity =
  | 'self'
  | 'close_blood'     // Parent/child, sibling, uncle/aunt, 1st/2nd cousin
  | 'distant_blood'   // 3rd+ cousin or distant common ancestor
  | 'marriage'        // In-law / spouse (no shared blood in recorded tree)
  | 'none';           // No recorded relationship found

export interface RelationResult {
  personA: FamilyMember;
  personB: FamilyMember;
  isBloodRelated: boolean;
  severity: RelationSeverity;
  titleCeb: string;
  titleEn: string;
  adviceCeb: string;
  adviceEn: string;
  degreeLabel: string;
  commonAncestors: FamilyMember[];
  pathFromA: FamilyMember[]; // A -> ... -> LCA
  pathFromB: FamilyMember[]; // B -> ... -> LCA
  surnameChangedAlongPath: boolean;
  marriagePath?: FamilyMember[];
  bloodPercentage: number; // Approximate coefficient of relationship (e.g. 50%, 25%, 12.5%, 3.125%)
}

export type NavTab =
  | 'dashboard'
  | 'profile'
  | 'feed'
  | 'chat'
  | 'tree'
  | 'checker'
  | 'members'
  | 'gallery'
  | 'fund'
  | 'qr'
  | 'locations'
  | 'events'
  | 'settings'
  | 'superadmin';

export type ClanPlan = 'free' | 'pro' | 'legacy';
export type ClanStatus = 'pending' | 'active' | 'suspended' | 'archived';

export interface ClanAddOns {
  feed: boolean;
  chatbox: boolean;
  qrInvite: boolean;
}

export interface PlanPricing {
  basicTrialMonths: number;
  advanceMonthly: number;
  proMonthly: number;
  yearlyDiscountPct: number;
}

export interface ClanAccount {
  id: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  plan: ClanPlan;
  billingCycle?: 'monthly' | 'yearly';
  verified?: boolean;
  addOns?: ClanAddOns;
  status: ClanStatus;
  passcode?: string;
  paymentRef?: string;
  createdAt: string;
  db: FamilyDatabase;
}

export interface PaymentAccounts {
  gcashName: string;
  gcashNumber: string;
  mayaName: string;
  mayaNumber: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
}

export interface UpgradeRequest {
  id: string;
  clanId: string;
  clanName: string;
  requestedPlan: ClanPlan;
  amount: number;
  method: 'GCash' | 'Maya' | 'Bank';
  referenceNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface FeatureRequest {
  id: string;
  clanName: string;
  submittedBy: string;
  title: string;
  details: string;
  status: 'open' | 'planned' | 'done';
  createdAt: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  emailOrPhone: string;
  password: string;
  role: 'superadmin' | 'owner' | 'member';
  clanId?: string;
  clanName?: string;
  status: 'active' | 'pending' | 'blocked';
  createdAt: string;
}

export interface PlatformState {
  activeClanId: string;
  adminName?: string;
  adminEmail?: string;
  adminPassword?: string;
  superAdminPin: string;
  approvalGate?: boolean;
  planPricing?: PlanPricing;
  paymentAccounts?: PaymentAccounts;
  upgradeRequests?: UpgradeRequest[];
  featureRequests?: FeatureRequest[];
  users?: PlatformUser[];
  clans: ClanAccount[];
}
