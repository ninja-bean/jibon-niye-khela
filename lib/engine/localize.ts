import { TRAITS } from '@/content/traits';
import type { Character, Gender, Religion } from './types';
import {
  RELIGION_COPY,
  religionCopyFor,
  spouseLabelFor,
} from './religionCopy';

/**
 * Gender & cultural localization dictionary (Phase 2 / Phase 3).
 * Replaces hardcoded masculine/single-faith Bangla terms with dynamic tokens
 * that adapt cleanly to the protagonist's gender and 4 Bangladeshi faiths.
 */
export const GENDER_LOCALIZE_DICTIONARY = {
  youth: { male: 'পোলা', female: 'মাইয়া' },
  good_youth: { male: 'ভদ্র পোলা', female: 'ভদ্র মাইয়া' },
  title: { male: 'ভাই', female: 'আপু' },
  elder_title: { male: 'ভাইয়া', female: 'আপু' },
  attire: { male: 'লুঙ্গি', female: 'শাড়ি' },
  formal_attire: { male: 'পাঞ্জাবি', female: 'জামদানি' },
  grandparent: { male: 'দাদু', female: 'দাদী' },
  grandparent_maternal: { male: 'নানু', female: 'নানী' },
  /** Protagonist referring to an aging spouse (`বুড়ি` for husband, `বুড়া` for wife). */
  elder_spouse: { male: 'বুড়ি', female: 'বুড়া' },
  /** Protagonist themselves in senior years. */
  self_elder: { male: 'বুড়া', female: 'বুড়ি' },
  spouse_ref: { male: 'বউ', female: 'স্বামী' },
  spouse_casual: { male: 'গিন্নি', female: 'সাহেব' },
  child_term: { male: 'বেটা', female: 'বেটি' },
  hero_title: { male: 'নবাব', female: 'বেগম' },
  uncle_aunt: { male: 'চাচা', female: 'খালা' },
} as const;

export type GenderTokenKey = keyof typeof GENDER_LOCALIZE_DICTIONARY;

const NEUTRAL_GENDER_FALLBACK: Record<GenderTokenKey, string> = {
  youth: 'মানুষ',
  good_youth: 'ভদ্র মানুষ',
  title: 'বন্ধু',
  elder_title: 'বন্ধু',
  attire: 'জামা-কাপড়',
  formal_attire: 'উৎসবের পোশাক',
  grandparent: 'দাদু-দাদী',
  grandparent_maternal: 'নানু-নানী',
  elder_spouse: 'সঙ্গী',
  self_elder: 'মুরব্বি',
  spouse_ref: 'সঙ্গী',
  spouse_casual: 'সঙ্গী',
  child_term: 'সন্তান',
  hero_title: 'সর্দার',
  uncle_aunt: 'মুরব্বি',
};

export const RELIGION_LOCALIZE_DICTIONARY = {
  prayer_place: {
    islam: RELIGION_COPY.islam.prayerPlaceShort,
    hinduism: RELIGION_COPY.hinduism.prayerPlaceShort,
    christianity: RELIGION_COPY.christianity.prayerPlaceShort,
    buddhism: RELIGION_COPY.buddhism.prayerPlaceShort,
  },
  guardian_blessing: {
    islam: RELIGION_COPY.islam.guardianBlessing,
    hinduism: RELIGION_COPY.hinduism.guardianBlessing,
    christianity: RELIGION_COPY.christianity.guardianBlessing,
    buddhism: RELIGION_COPY.buddhism.guardianBlessing,
  },
  festival: {
    islam: RELIGION_COPY.islam.festival,
    hinduism: RELIGION_COPY.hinduism.festival,
    christianity: RELIGION_COPY.christianity.festival,
    buddhism: RELIGION_COPY.buddhism.festival,
  },
  pilgrimage_wish: {
    islam: RELIGION_COPY.islam.pilgrimageWish,
    hinduism: RELIGION_COPY.hinduism.pilgrimageWish,
    christianity: RELIGION_COPY.christianity.pilgrimageWish,
    buddhism: RELIGION_COPY.buddhism.pilgrimageWish,
  },
} as const;

export type ReligionTokenKey = keyof typeof RELIGION_LOCALIZE_DICTIONARY;

const DEFAULT_ROLE_FALLBACKS: Record<string, string> = {
  spouse: 'সঙ্গী',
  partner: 'সঙ্গী',
  child: 'বাচ্চা',
  mother: 'আম্মা',
  father: 'আব্বু',
  sibling: 'ভাই-বোন',
  ex: 'প্রাক্তন',
  university: 'ভার্সিটি',
};

/** Returns gender-tailored Dhakaiya Bangla tokens for interpolation. */
export function getGenderTokens(gender: Gender): Record<GenderTokenKey, string> {
  const out = {} as Record<GenderTokenKey, string>;
  for (const key of Object.keys(GENDER_LOCALIZE_DICTIONARY) as GenderTokenKey[]) {
    out[key] = GENDER_LOCALIZE_DICTIONARY[key][gender];
  }
  return out;
}

/** Returns religion-tailored cultural tokens for interpolation across 4 faiths. */
export function getReligionTokens(religion: Religion): Record<ReligionTokenKey, string> {
  const out = {} as Record<ReligionTokenKey, string>;
  for (const key of Object.keys(RELIGION_LOCALIZE_DICTIONARY) as ReligionTokenKey[]) {
    const map = RELIGION_LOCALIZE_DICTIONARY[key] as Record<string, string>;
    out[key] = map[religion] ?? map.islam;
  }
  return out;
}

/** Combined gender + religion localization dictionary for a character. */
export function getLocalizationTokens(
  character?: Pick<Character, 'gender' | 'religion'>,
): Record<string, string> {
  if (!character) {
    return { ...NEUTRAL_GENDER_FALLBACK };
  }
  const faith = religionCopyFor(character.religion);
  return {
    ...getGenderTokens(character.gender),
    ...getReligionTokens(character.religion),
    mother: faith.mother,
    father: faith.father,
  };
}

/**
 * Replaces `{{token}}` placeholders in a Bangla template string using:
 * 1. Explicit `names` (e.g., living NPC names like spouse/father/child),
 * 2. Character-aware gender & religion tokens (`youth`, `title`, `attire`, etc.),
 * 3. Safe neutral defaults so no raw `{{...}}` token ever leaks into UI.
 */
export function localizeText(
  text: string,
  character?: Pick<Character, 'gender' | 'religion'>,
  names?: Record<string, string>,
): string {
  if (!text || !text.includes('{{')) return text;

  const tokens = getLocalizationTokens(character);

  return text.replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (match, key: string) => {
    const named = names?.[key];
    if (named && named.trim().length > 0) return named.trim();

    const localized = tokens[key];
    if (localized !== undefined) return localized;

    const roleFallback = DEFAULT_ROLE_FALLBACKS[key];
    if (roleFallback !== undefined) return roleFallback;

    return match;
  });
}

// ---------------------------------------------------------------------------
// Shared Pure Bangla Formatters (Phase 3 / BUG-20, BUG-22)
// Kept pure inside lib/engine so engine logs and React UI share one mapping.
// ---------------------------------------------------------------------------

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

/** Converts ASCII digits (0-9) in a string or number to Bengali numerals (০-৯). */
export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export const CAUSE_OF_DEATH_BN: Record<string, string> = {
  old_age: 'বার্ধক্যজনিত মৃত্যু',
  'old age': 'বার্ধক্যজনিত মৃত্যু',
  health_complications: 'শারীরিক জটিলতা',
  'health complications': 'শারীরিক জটিলতা',
  accident: 'দুর্ঘটনা',
  crime: 'অপরাধজনিত সহিংসতা',
  ended_quietly: 'নীরবে জীবনাবসান',
  'ended quietly': 'নীরবে জীবনাবসান',
  'test cause': 'অকাল প্রয়াণ',
};

export function formatCauseOfDeath(cause?: string): string {
  if (!cause) return CAUSE_OF_DEATH_BN.ended_quietly;
  const normalized = cause.trim().toLowerCase();
  if (CAUSE_OF_DEATH_BN[normalized]) return CAUSE_OF_DEATH_BN[normalized];
  if (CAUSE_OF_DEATH_BN[cause.trim()]) return CAUSE_OF_DEATH_BN[cause.trim()];
  // Preserve already-Bangla strings without passing through raw English tokens
  if (/[\u0980-\u09FF]/.test(cause)) return cause;
  return 'স্বাভাবিক জীবনাবসান';
}

export const OFFENSE_LABEL_BN: Record<string, string> = {
  shoplift: 'দোকানে ছিঁচকে চুরি',
  vandalism: 'বাসে হাফ পাস নিয়া গ্যাঞ্জাম',
  pickpocket: 'সদরঘাটের চিপা গলিতে পকেটমারি',
  auto_theft: 'মোটরবাইক ও রিকশার পার্টস চুরি',
  burglary: 'চকবাজারের গুদামে সিঁধেল চুরি',
  fraud: 'নকল দলিলের জমি জালিয়াতি',
  heist: 'তাঁতিবাজারের গহনার দোকানে ডাকাতি',
  racket: 'পরিবহন সিন্ডিকেটের তোলাবাজি',
};

export function formatOffenseLabel(offense: string): string {
  if (OFFENSE_LABEL_BN[offense]) return OFFENSE_LABEL_BN[offense];
  if (/[\u0980-\u09FF]/.test(offense)) return offense;
  return 'আইনভঙ্গ';
}

export const TRAIT_LABEL_BN: Record<string, string> = {
  ...Object.fromEntries(TRAITS.map((t) => [t.id, t.label])),
  creative: 'সৃজনশীল',
  sunbeam: 'হাসিখুশি',
  ambitious: 'উচ্চাকাঙ্ক্ষী',
  stargazer: 'স্বপ্নবাজ',
  athletic: 'ব্যায়ামবীর ও তেজি',
  charismatic: 'কথার জাদুকর',
  resilient: 'লড়াকু হিম্মত',
  scholar: 'বিদ্বান ও পড়ুয়া',
  charming: 'রসিক ও আকর্ষণীয়',
  funny: 'রসিক ও হাস্যরসাত্মক',
  lucky: 'কপালগুণে ভাগ্যবান',
  unlucky: 'দুর্ভাগ্য তাড়িত',
};

export function formatTraitLabel(traitId: string): string {
  if (TRAIT_LABEL_BN[traitId]) return TRAIT_LABEL_BN[traitId];
  if (/[\u0980-\u09FF]/.test(traitId)) return traitId;
  return 'বিশেষ স্বভাব';
}

export const RELATION_BASE_LABELS: Record<string, string> = {
  mother: 'মা',
  father: 'বাবা',
  grandparent: 'দাদা-নানারা',
  sibling: 'ভাই-বোন',
  spouse: 'জীবনসঙ্গী',
  child: 'সন্তান (ছেলে-মেয়ে)',
  partner: 'মনের মানুষ',
  friend: 'পাক্কা দোস্ত',
  pet: 'লাইফের পোষা সাথী',
  crush: 'ক্রাশ (পছন্দের জন)',
  dating: 'প্রেমের সম্পর্ক (ডেটিং)',
  ex: 'প্রাক্তন (সাবেক প্রেম)',
  classmate: 'সহপাঠী',
  former_classmate: 'সাবেক সহপাঠী',
  coworker: 'সহকর্মী',
};

export interface RelationLabelContext {
  religion?: Religion;
  playerGender?: Gender;
  partnerGender?: Gender;
}

/**
 * Pure relation label resolver for both engine logs (`ageNonFamilyNpcs`) and UI badges.
 * Resolves `spouse` to `বউ`/`স্বামী` (never `বউ / স্বামী`) and `mother`/`father` by faith.
 */
export function formatRelationLabel(relation: string, ctx?: RelationLabelContext): string {
  if (relation === 'spouse') {
    return spouseLabelFor(ctx?.partnerGender, ctx?.playerGender);
  }
  if (relation === 'mother' && ctx?.religion) {
    return religionCopyFor(ctx.religion).mother;
  }
  if (relation === 'father' && ctx?.religion) {
    return religionCopyFor(ctx.religion).father;
  }
  return RELATION_BASE_LABELS[relation] ?? 'পরিচিতজন';
}
