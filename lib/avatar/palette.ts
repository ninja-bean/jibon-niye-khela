/**
 * Avatar visual palette & 8-stage Chibi wardrobe tokens (pure data).
 * All hex codes for avatars live exclusively here so components stay
 * token-pure (verified by `tests/ui/concepts.test.ts`).
 */

import type { LifeStage } from '@/lib/engine/life';
import type {
  AvatarExtraId,
  AvatarHair,
  AvatarHairStyleId,
  AvatarOutfit,
  AvatarOutfitStyleId,
} from '@/lib/engine/types';

export type HairStyle = 'short' | 'long' | 'bob' | 'bald-ish';

export type ChibiStage =
  | 'infant'
  | 'toddler'
  | 'child'
  | 'teen'
  | 'young-adult'
  | 'adult'
  | 'middle-aged'
  | 'senior';

export interface AvatarVisuals {
  skin: string;
  hair: string;
  hairHighlight: string;
  outfit: string;
  outfitAccent: string;
  hairStyle: HairStyle;
  headScale: number;
  glasses: boolean;
}

const SKIN = {
  baby: '#FAD1B0',
  child: '#F4C198',
  teen: '#ECAE7D',
  adult: '#E29E6B',
  senior: '#D49263',
};

const HAIR = {
  brown: '#5C3A21',
  darkBrown: '#3E2516',
  chestnut: '#8D4925',
  black: '#1F1F24',
  salt: '#6F737A',
  gray: '#D5D8DD',
  burgundy: '#881337',
  blonde: '#D97706',
};

const OUTFIT = {
  onesie: '#FACC15',
  tshirt: '#2563EB',
  hoodie: '#9333EA',
  tee: '#16A34A',
  shirt: '#3B82F6',
  cardigan: '#F97316',
  cardiganDark: '#64748B',
};

const FEMALE_BIAS: Record<HairStyle, boolean> = {
  long: true,
  bob: true,
  short: false,
  'bald-ish': false,
};

function visuals(
  stage: LifeStage,
  gender: 'male' | 'female',
  partial: Omit<AvatarVisuals, 'hairStyle' | 'headScale' | 'glasses'> & {
    hairStyle?: HairStyle;
    headScale?: number;
    glasses?: boolean;
  },
): AvatarVisuals {
  const wish = partial.hairStyle ?? (gender === 'female' ? 'long' : 'short');
  return {
    skin: partial.skin,
    hair: partial.hair,
    hairHighlight: partial.hairHighlight,
    outfit: partial.outfit,
    outfitAccent: partial.outfitAccent,
    hairStyle: wish,
    headScale: partial.headScale ?? 1,
    glasses: partial.glasses ?? false,
  };
}

/** Seven engine stages kept compatible with `tests/avatar/palette.test.ts`. */
export const AVATAR_PALETTE: Record<LifeStage, Record<'male' | 'female', AvatarVisuals>> = {
  infant: {
    male: visuals('infant', 'male', {
      skin: SKIN.baby,
      hair: HAIR.brown,
      hairHighlight: HAIR.chestnut,
      outfit: OUTFIT.onesie,
      outfitAccent: '#FEF08A',
      hairStyle: 'bald-ish',
      headScale: 1.2,
    }),
    female: visuals('infant', 'female', {
      skin: SKIN.baby,
      hair: HAIR.brown,
      hairHighlight: HAIR.chestnut,
      outfit: OUTFIT.onesie,
      outfitAccent: '#FEF08A',
      hairStyle: 'bald-ish',
      headScale: 1.2,
    }),
  },
  child: {
    male: visuals('child', 'male', {
      skin: SKIN.child,
      hair: HAIR.brown,
      hairHighlight: HAIR.chestnut,
      outfit: OUTFIT.tshirt,
      outfitAccent: '#DBEAFE',
      hairStyle: 'short',
      headScale: 1.1,
    }),
    female: visuals('child', 'female', {
      skin: SKIN.child,
      hair: HAIR.chestnut,
      hairHighlight: HAIR.brown,
      outfit: OUTFIT.tshirt,
      outfitAccent: '#FCE7F3',
      hairStyle: 'bob',
      headScale: 1.1,
    }),
  },
  teen: {
    male: visuals('teen', 'male', {
      skin: SKIN.teen,
      hair: HAIR.darkBrown,
      hairHighlight: HAIR.black,
      outfit: OUTFIT.hoodie,
      outfitAccent: '#EDE9FE',
      hairStyle: 'short',
      headScale: 1.05,
    }),
    female: visuals('teen', 'female', {
      skin: SKIN.teen,
      hair: HAIR.black,
      hairHighlight: HAIR.darkBrown,
      outfit: OUTFIT.hoodie,
      outfitAccent: '#FCE7F3',
      hairStyle: 'long',
      headScale: 1.05,
    }),
  },
  'young-adult': {
    male: visuals('young-adult', 'male', {
      skin: SKIN.adult,
      hair: HAIR.darkBrown,
      hairHighlight: HAIR.brown,
      outfit: OUTFIT.tee,
      outfitAccent: '#DCFCE7',
      hairStyle: 'short',
      headScale: 1,
    }),
    female: visuals('young-adult', 'female', {
      skin: SKIN.adult,
      hair: HAIR.darkBrown,
      hairHighlight: HAIR.chestnut,
      outfit: OUTFIT.tee,
      outfitAccent: '#FFE4E6',
      hairStyle: 'long',
      headScale: 1,
    }),
  },
  adult: {
    male: visuals('adult', 'male', {
      skin: SKIN.adult,
      hair: HAIR.black,
      hairHighlight: HAIR.darkBrown,
      outfit: OUTFIT.shirt,
      outfitAccent: '#DBEAFE',
      hairStyle: 'short',
      headScale: 0.99,
    }),
    female: visuals('adult', 'female', {
      skin: SKIN.adult,
      hair: HAIR.darkBrown,
      hairHighlight: HAIR.brown,
      outfit: OUTFIT.shirt,
      outfitAccent: '#FCE7F3',
      hairStyle: 'long',
      headScale: 0.99,
    }),
  },
  'middle-aged': {
    male: visuals('middle-aged', 'male', {
      skin: SKIN.adult,
      hair: HAIR.salt,
      hairHighlight: HAIR.gray,
      outfit: OUTFIT.cardigan,
      outfitAccent: '#FFEDD5',
      hairStyle: 'short',
      headScale: 0.97,
      glasses: true,
    }),
    female: visuals('middle-aged', 'female', {
      skin: SKIN.adult,
      hair: HAIR.salt,
      hairHighlight: HAIR.gray,
      outfit: OUTFIT.cardigan,
      outfitAccent: '#FFE4E6',
      hairStyle: 'bob',
      headScale: 0.97,
      glasses: true,
    }),
  },
  senior: {
    male: visuals('senior', 'male', {
      skin: SKIN.senior,
      hair: HAIR.gray,
      hairHighlight: '#F1F5F9',
      outfit: OUTFIT.cardiganDark,
      outfitAccent: '#E2E8F0',
      hairStyle: 'short',
      headScale: 0.95,
      glasses: true,
    }),
    female: visuals('senior', 'female', {
      skin: SKIN.senior,
      hair: HAIR.gray,
      hairHighlight: '#F1F5F9',
      outfit: OUTFIT.cardiganDark,
      outfitAccent: '#F8FAFC',
      hairStyle: 'bob',
      headScale: 0.95,
      glasses: true,
    }),
  },
};

export function avatarVisualsFor(stage: LifeStage, gender: 'male' | 'female'): AvatarVisuals {
  return AVATAR_PALETTE[stage][gender];
}

export const AVATAR_STAGES: readonly LifeStage[] = [
  'infant',
  'child',
  'teen',
  'young-adult',
  'adult',
  'middle-aged',
  'senior',
];

/** 8 Visual Chibi Stages cleanly differentiating toddlers & schoolers. */
export function chibiStageForAge(age: number): ChibiStage {
  if (age <= 2) return 'infant';
  if (age <= 5) return 'toddler';
  if (age <= 12) return 'child';
  if (age <= 17) return 'teen';
  if (age <= 25) return 'young-adult';
  if (age <= 45) return 'adult';
  if (age <= 64) return 'middle-aged';
  return 'senior';
}

export const CHIBI_STAGE_LABELS: Record<ChibiStage, string> = {
  infant: 'শিশু',
  toddler: 'খোকা-খুকু',
  child: 'বাল্যকাল',
  teen: 'কিশোর',
  'young-adult': 'তরুণ',
  adult: 'সাবালক',
  'middle-aged': 'মধ্যবয়সী',
  senior: 'প্রবীণ',
};

export const CHIBI_STAGE_PROPS: Record<
  ChibiStage,
  { skin: string; headScale: number; blush: boolean; glasses: boolean; cane: boolean }
> = {
  infant: { skin: SKIN.baby, headScale: 1.22, blush: true, glasses: false, cane: false },
  toddler: { skin: SKIN.baby, headScale: 1.15, blush: true, glasses: false, cane: false },
  child: { skin: SKIN.child, headScale: 1.09, blush: true, glasses: false, cane: false },
  teen: { skin: SKIN.teen, headScale: 1.03, blush: false, glasses: false, cane: false },
  'young-adult': { skin: SKIN.adult, headScale: 1.0, blush: false, glasses: false, cane: false },
  adult: { skin: SKIN.adult, headScale: 0.98, blush: false, glasses: false, cane: false },
  'middle-aged': { skin: SKIN.adult, headScale: 0.97, blush: false, glasses: true, cane: false },
  senior: { skin: SKIN.senior, headScale: 0.95, blush: false, glasses: true, cane: true },
};

/** 6 Toy-Block Hair Swatches */
export const CUSTOM_LIFE_HAIR_SWATCHES: Record<AvatarHair, string> = {
  cocoa: HAIR.brown,
  midnight: HAIR.black,
  chestnut: HAIR.chestnut,
  silver: HAIR.gray,
  burgundy: HAIR.burgundy,
  blonde: HAIR.blonde,
};

export const HAIR_COLOR_OPTIONS: Array<{ id: AvatarHair; label: string; hex: string }> = [
  { id: 'cocoa', label: 'কোকো', hex: CUSTOM_LIFE_HAIR_SWATCHES.cocoa },
  { id: 'midnight', label: 'কালো', hex: CUSTOM_LIFE_HAIR_SWATCHES.midnight },
  { id: 'chestnut', label: 'বাদামি', hex: CUSTOM_LIFE_HAIR_SWATCHES.chestnut },
  { id: 'silver', label: 'রুপালি', hex: CUSTOM_LIFE_HAIR_SWATCHES.silver },
  { id: 'burgundy', label: 'মেহেদি', hex: CUSTOM_LIFE_HAIR_SWATCHES.burgundy },
  { id: 'blonde', label: 'সোনালি', hex: CUSTOM_LIFE_HAIR_SWATCHES.blonde },
];

/** 6 Toy-Block Outfit Swatches */
export const CUSTOM_LIFE_OUTFIT_SWATCHES: Record<AvatarOutfit, string> = {
  sunshine: '#FACC15',
  mint: '#16A34A',
  lavender: '#9333EA',
  coral: '#F97316',
  cobalt: '#2563EB',
  crimson: '#E53935',
};

export const CUSTOM_LIFE_OUTFIT_ACCENTS: Record<AvatarOutfit, string> = {
  sunshine: '#FEF08A',
  mint: '#BBF7D0',
  lavender: '#E9D5FF',
  coral: '#FED7AA',
  cobalt: '#BFDBFE',
  crimson: '#FECACA',
};

export const OUTFIT_COLOR_OPTIONS: Array<{
  id: AvatarOutfit;
  label: string;
  base: string;
  accent: string;
}> = [
  {
    id: 'sunshine',
    label: 'হলুদ',
    base: CUSTOM_LIFE_OUTFIT_SWATCHES.sunshine,
    accent: CUSTOM_LIFE_OUTFIT_ACCENTS.sunshine,
  },
  {
    id: 'mint',
    label: 'সবুজ',
    base: CUSTOM_LIFE_OUTFIT_SWATCHES.mint,
    accent: CUSTOM_LIFE_OUTFIT_ACCENTS.mint,
  },
  {
    id: 'lavender',
    label: 'বেগুনি',
    base: CUSTOM_LIFE_OUTFIT_SWATCHES.lavender,
    accent: CUSTOM_LIFE_OUTFIT_ACCENTS.lavender,
  },
  {
    id: 'coral',
    label: 'কমলা',
    base: CUSTOM_LIFE_OUTFIT_SWATCHES.coral,
    accent: CUSTOM_LIFE_OUTFIT_ACCENTS.coral,
  },
  {
    id: 'cobalt',
    label: 'নীল',
    base: CUSTOM_LIFE_OUTFIT_SWATCHES.cobalt,
    accent: CUSTOM_LIFE_OUTFIT_ACCENTS.cobalt,
  },
  {
    id: 'crimson',
    label: 'লাল',
    base: CUSTOM_LIFE_OUTFIT_SWATCHES.crimson,
    accent: CUSTOM_LIFE_OUTFIT_ACCENTS.crimson,
  },
];

export const HAIR_STYLE_OPTIONS: Array<{
  id: AvatarHairStyleId;
  label: string;
  group: 'male' | 'female';
}> = [
  { id: 'short', label: 'ছোট', group: 'male' },
  { id: 'spiky', label: 'স্পাইকি', group: 'male' },
  { id: 'parted', label: 'সিঁথি', group: 'male' },
  { id: 'curly', label: 'কোঁকড়া', group: 'male' },
  { id: 'bald', label: 'টাক', group: 'male' },
  { id: 'long', label: 'লম্বা', group: 'female' },
  { id: 'bob', label: 'বব কাট', group: 'female' },
  { id: 'bun', label: 'খোঁপা', group: 'female' },
  { id: 'braid', label: 'বেণী', group: 'female' },
  { id: 'hijab', label: 'হিজাব', group: 'female' },
];

export const OUTFIT_STYLE_OPTIONS: Array<{ id: AvatarOutfitStyleId; label: string }> = [
  { id: 'casual', label: 'ক্যাজুয়াল' },
  { id: 'school', label: 'ইউনিফর্ম' },
  { id: 'office', label: 'অফিস স্যুট' },
  { id: 'deshi', label: 'দেশি পোশাক' },
];

export const EXTRA_OPTIONS: Array<{ id: AvatarExtraId; label: string }> = [
  { id: 'none', label: 'স্বাভাবিক' },
  { id: 'glasses', label: 'চশমা' },
  { id: 'cap', label: 'ক্যাপ' },
  { id: 'tip', label: 'টিপ' },
  { id: 'beard', label: 'দাড়ি-গোঁফ' },
];

/** Fixed ink colors used by Avatar SVG layers */
export const AVATAR_INK = '#141414';
export const AVATAR_EYE = '#141414';
export const AVATAR_EYE_GLINT = '#FFFFFF';
export const AVATAR_BLUSH = '#FB7185';
export const AVATAR_MOUTH = '#141414';
export const AVATAR_MOUTH_TONGUE = '#EF4444';
export const AVATAR_GLASSES = '#141414';
export const AVATAR_CROWS_FEET = '#7C5338';
export const AVATAR_PACIFIER = '#38BDF8';
export const AVATAR_PACIFIER_RING = '#FACC15';
export const AVATAR_CAP_RED = '#E53935';
export const AVATAR_TIP_RED = '#DC2626';
export const AVATAR_CANE = '#78350F';
export const AVATAR_CANE_GRIP = '#FACC15';
export const AVATAR_TIE_RED = '#DC2626';
export const AVATAR_WHITE = '#FFFFFF';

export { FEMALE_BIAS };
