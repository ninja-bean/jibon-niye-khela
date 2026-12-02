/**
 * Dhakaiya school & college catalog (Phase 4: SSC/HSC split).
 * Four schooling windows mirror the engine stages:
 *   elementary (6–11), middle (12–14), high / SSC (15–16), hsc / College (17–18).
 * Public schools/colleges are free (govt), flagship private/missionary institutes
 * carry tuition fees and smarts gates.
 */

export type SchoolStage = 'elementary' | 'middle' | 'high' | 'hsc';
export type SchoolPrestige = 1 | 2 | 3;

export interface SchoolDef {
  id: string;
  stage: SchoolStage;
  name: string;
  area: string;
  prestige: SchoolPrestige;
  /** Admission fee (৳0 for govt schools). */
  tuition: number;
  /** Minimum smarts for selective schools; undefined = open admission. */
  minSmarts?: number;
}

export const SCHOOLS: readonly SchoolDef[] = [
  // Elementary (age 6–11)
  { id: 'e_armanitola', stage: 'elementary', name: 'আরমানিটোলা সরকারি প্রাথমিক বিদ্যালয়', area: 'লক্ষ্মীবাজার', prestige: 1, tuition: 0 },
  { id: 'e_wari', stage: 'elementary', name: 'ওয়ারী সরকারি প্রাথমিক বিদ্যালয়', area: 'ওয়ারী', prestige: 1, tuition: 0 },
  { id: 'e_lalbagh', stage: 'elementary', name: 'লালবাগ আদর্শ প্রাথমিক বিদ্যালয়', area: 'লালবাগ', prestige: 2, tuition: 0 },
  { id: 'e_gregorian', stage: 'elementary', name: 'সেন্ট গ্রেগরি প্রাইমারি স্কুল', area: 'সদরঘাট', prestige: 3, tuition: 600, minSmarts: 35 },

  // Middle (age 12–14)
  { id: 'm_pogose', stage: 'middle', name: 'পোগোজ স্কুল', area: 'লক্ষ্মীবাজার', prestige: 1, tuition: 0 },
  { id: 'm_smriti', stage: 'middle', name: 'শহীদ স্মৃতি মডেল স্কুল', area: 'গেন্ডারিয়া', prestige: 1, tuition: 0 },
  { id: 'm_victoria', stage: 'middle', name: 'বাংলাবাজার ভিক্টোরিয়া স্কুল', area: 'বাংলাবাজার', prestige: 2, tuition: 0, minSmarts: 40 },
  { id: 'm_motijheel', stage: 'middle', name: 'মতিঝিল আইডিয়াল হাই স্কুল', area: 'মতিঝিল', prestige: 3, tuition: 750, minSmarts: 45 },

  // High / SSC (age 15–16)
  { id: 'h_collegiate', stage: 'high', name: 'ঢাকা কলেজিয়েট স্কুল', area: 'রমনা', prestige: 1, tuition: 0 },
  { id: 'h_muslim', stage: 'high', name: 'সরকারি মুসলিম হাই স্কুল', area: 'বাহাদুর শাহ পার্ক', prestige: 2, tuition: 0 },
  { id: 'h_siddheswari', stage: 'high', name: 'সিদ্ধেশ্বরী বয়েজ হাই স্কুল', area: 'মগবাজার', prestige: 2, tuition: 0 },
  { id: 'h_notredame', stage: 'high', name: 'মতিঝিল মডেল হাই স্কুল অ্যান্ড কলেজ', area: 'মতিঝিল', prestige: 3, tuition: 900, minSmarts: 55 },

  // HSC College (age 17–18)
  { id: 'c_dhakacollege', stage: 'hsc', name: 'ঢাকা কলেজ', area: 'নিউ মার্কেট', prestige: 2, tuition: 0 },
  { id: 'c_notredame', stage: 'hsc', name: 'নটর ডেম কলেজ', area: 'মতিঝিল', prestige: 3, tuition: 1_500, minSmarts: 65 },
  { id: 'c_viqarunnisa', stage: 'hsc', name: 'ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ', area: 'বেইলি রোড', prestige: 3, tuition: 1_500, minSmarts: 65 },
  { id: 'c_holycross', stage: 'hsc', name: 'হলি ক্রস কলেজ', area: 'তেজগাঁও', prestige: 3, tuition: 1_400, minSmarts: 60 },
  { id: 'c_rajuk', stage: 'hsc', name: 'রাজউক উত্তরা মডেল কলেজ', area: 'উত্তরা', prestige: 3, tuition: 1_600, minSmarts: 60 },
];

export const DEFAULT_SCHOOLS: Record<SchoolStage, SchoolDef> = {
  elementary: { id: 'e_armanitola', stage: 'elementary', name: 'আরমানিটোলা সরকারি প্রাথমিক বিদ্যালয়', area: 'লক্ষ্মীবাজার', prestige: 1, tuition: 0 },
  middle: { id: 'm_pogose', stage: 'middle', name: 'পোগোজ স্কুল', area: 'লক্ষ্মীবাজার', prestige: 1, tuition: 0 },
  high: { id: 'h_collegiate', stage: 'high', name: 'ঢাকা কলেজিয়েট স্কুল', area: 'রমনা', prestige: 1, tuition: 0 },
  hsc: { id: 'c_dhakacollege', stage: 'hsc', name: 'ঢাকা কলেজ', area: 'নিউ মার্কেট', prestige: 2, tuition: 0 },
};

export function findSchoolById(id: string): SchoolDef | undefined {
  return SCHOOLS.find((s) => s.id === id);
}

export function schoolsForStage(stage: SchoolStage): SchoolDef[] {
  return SCHOOLS.filter((s) => s.stage === stage);
}

export function defaultSchoolForStage(stage: SchoolStage): SchoolDef {
  return DEFAULT_SCHOOLS[stage];
}

/** School/college stage for an age, mirroring the engine's schooling windows. */
export function stageForAge(age: number): SchoolStage | null {
  if (age >= 6 && age <= 11) return 'elementary';
  if (age >= 12 && age <= 14) return 'middle';
  if (age >= 15 && age <= 16) return 'high';
  if (age >= 17 && age <= 18) return 'hsc';
  return null;
}

export const SCHOOL_STAGE_BADGES: Record<SchoolStage, string> = {
  elementary: 'প্রাথমিক বিদ্যালয়',
  middle: 'মাধ্যমিক বিদ্যালয়',
  high: 'উচ্চ বিদ্যালয়',
  hsc: 'কলেজ',
};

export const PRESTIGE_LABELS: Record<SchoolPrestige, string> = {
  1: 'সরকারি / সাধারণ',
  2: 'স্বনামধন্য',
  3: 'সেরা বিদ্যাপীঠ',
};