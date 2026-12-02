/**
 * Shared 8-stage Chibi SVG Builder (pure string + declarative spec).
 * Used identically by `<Avatar>` in React and by the HTML5 Canvas 2× PNG Share Card
 * generator so live UI and shared social cards match pixel-for-pixel.
 */

import type {
  AvatarAppearance,
  AvatarExtraId,
  AvatarHair,
  AvatarHairStyleId,
  AvatarOutfit,
  AvatarOutfitStyleId,
  Character,
  Tone,
} from '@/lib/engine/types';
import {
  AVATAR_BLUSH,
  AVATAR_CANE,
  AVATAR_CANE_GRIP,
  AVATAR_CAP_RED,
  AVATAR_CROWS_FEET,
  AVATAR_EYE,
  AVATAR_EYE_GLINT,
  AVATAR_GLASSES,
  AVATAR_INK,
  AVATAR_MOUTH,
  AVATAR_MOUTH_TONGUE,
  AVATAR_PACIFIER,
  AVATAR_PACIFIER_RING,
  AVATAR_TIE_RED,
  AVATAR_TIP_RED,
  AVATAR_WHITE,
  CHIBI_STAGE_LABELS,
  CHIBI_STAGE_PROPS,
  chibiStageForAge,
  CUSTOM_LIFE_HAIR_SWATCHES,
  CUSTOM_LIFE_OUTFIT_ACCENTS,
  CUSTOM_LIFE_OUTFIT_SWATCHES,
  type ChibiStage,
} from './palette';

export const AVATAR_VIEW_W = 140;
export const AVATAR_VIEW_H = 166;
export const AVATAR_HEAD_CX = 70;
export const AVATAR_HEAD_CY = 58;
export const AVATAR_HEAD_BASE_R = 29;

export interface ResolvedAvatarSpec {
  stage: ChibiStage;
  stageLabel: string;
  gender: 'male' | 'female';
  alive: boolean;
  skin: string;
  hairColor: string;
  outfitBase: string;
  outfitAccent: string;
  hairStyle: AvatarHairStyleId;
  outfitStyle: AvatarOutfitStyleId;
  extra: AvatarExtraId;
  headR: number;
  blush: boolean;
  glasses: boolean;
  cane: boolean;
  tone: Tone | null;
}

function defaultHairStyle(stage: ChibiStage, gender: 'male' | 'female'): AvatarHairStyleId {
  if (stage === 'infant') return 'short';
  if (gender === 'female') {
    if (stage === 'toddler' || stage === 'child') return 'bob';
    if (stage === 'senior' || stage === 'middle-aged') return 'bun';
    return 'long';
  }
  if (stage === 'teen') return 'spiky';
  if (stage === 'adult' || stage === 'middle-aged') return 'parted';
  return 'short';
}

function defaultOutfitStyle(stage: ChibiStage): AvatarOutfitStyleId {
  if (stage === 'child') return 'school';
  if (stage === 'adult') return 'office';
  if (stage === 'middle-aged' || stage === 'senior') return 'deshi';
  return 'casual';
}

export function resolveAvatarSpec(
  character: {
    age: number;
    gender: 'male' | 'female';
    alive: boolean;
    appearance?: AvatarAppearance;
  },
  tone: Tone | null = null,
): ResolvedAvatarSpec {
  const stage = chibiStageForAge(character.age);
  const props = CHIBI_STAGE_PROPS[stage];
  const gender = character.gender === 'female' ? 'female' : 'male';
  const hairKey = (character.appearance?.hair ?? 'cocoa') as AvatarHair;
  const outfitKey = (character.appearance?.outfit ?? 'sunshine') as AvatarOutfit;

  const hairColor =
    stage === 'senior' && !character.appearance?.hair
      ? CUSTOM_LIFE_HAIR_SWATCHES.silver
      : CUSTOM_LIFE_HAIR_SWATCHES[hairKey] ?? CUSTOM_LIFE_HAIR_SWATCHES.cocoa;

  const outfitBase =
    CUSTOM_LIFE_OUTFIT_SWATCHES[outfitKey] ?? CUSTOM_LIFE_OUTFIT_SWATCHES.sunshine;
  const outfitAccent =
    CUSTOM_LIFE_OUTFIT_ACCENTS[outfitKey] ?? CUSTOM_LIFE_OUTFIT_ACCENTS.sunshine;

  const hairStyle = character.appearance?.hairStyle ?? defaultHairStyle(stage, gender);
  const outfitStyle = character.appearance?.outfitStyle ?? defaultOutfitStyle(stage);
  const extra: AvatarExtraId =
    character.appearance?.extra ?? (props.glasses ? 'glasses' : 'none');

  return {
    stage,
    stageLabel: CHIBI_STAGE_LABELS[stage],
    gender,
    alive: character.alive,
    skin: props.skin,
    hairColor,
    outfitBase,
    outfitAccent,
    hairStyle,
    outfitStyle,
    extra,
    headR: Math.round(AVATAR_HEAD_BASE_R * props.headScale * 10) / 10,
    blush: props.blush || tone === 'good' || tone === 'funny',
    glasses:
      extra === 'glasses' ||
      (props.glasses && extra === 'none' && !character.appearance?.extra),
    cane: props.cane,
    tone,
  };
}

export function renderAvatarInnerMarkup(s: ResolvedAvatarSpec, bgFill?: string): string {
  const cx = AVATAR_HEAD_CX;
  const cy = AVATAR_HEAD_CY;
  const r = s.headR;
  const eyeOffset = r * 0.39;
  const eyeR = Math.max(4.1, r * 0.155);
  const eyeY = cy + r * 0.06;
  const stroke = `stroke="${AVATAR_INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;

  const torsoW = s.stage === 'infant' || s.stage === 'toddler' ? 46 : 54;
  const torsoX = cx - torsoW / 2;
  const torsoY = cy + r * 0.86;
  const torsoH = AVATAR_VIEW_H - torsoY - 8;

  const backHairParts: string[] = [];
  if (s.hairStyle === 'long') {
    backHairParts.push(
      `<rect x="${cx - r - 7}" y="${cy - r * 0.35}" width="16" height="${r * 1.65}" rx="8" fill="${s.hairColor}" ${stroke}/>`,
      `<rect x="${cx + r - 9}" y="${cy - r * 0.35}" width="16" height="${r * 1.65}" rx="8" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'bob') {
    backHairParts.push(
      `<rect x="${cx - r - 6}" y="${cy - r * 0.32}" width="14" height="${r * 1.15}" rx="7" fill="${s.hairColor}" ${stroke}/>`,
      `<rect x="${cx + r - 8}" y="${cy - r * 0.32}" width="14" height="${r * 1.15}" rx="7" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'bun') {
    backHairParts.push(
      `<circle cx="${cx}" cy="${cy - r * 1.12}" r="${r * 0.38}" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'braid') {
    backHairParts.push(
      `<circle cx="${cx - r * 0.85}" cy="${cy + r * 0.55}" r="7" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx - r * 0.9}" cy="${cy + r * 0.92}" r="6" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx - r * 0.92}" cy="${cy + r * 1.24}" r="5" fill="${s.outfitAccent}" ${stroke}/>`,
      `<circle cx="${cx + r * 0.85}" cy="${cy + r * 0.55}" r="7" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx + r * 0.9}" cy="${cy + r * 0.92}" r="6" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx + r * 0.92}" cy="${cy + r * 1.24}" r="5" fill="${s.outfitAccent}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'curly') {
    backHairParts.push(
      `<circle cx="${cx - r * 0.82}" cy="${cy - r * 0.45}" r="${r * 0.4}" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx + r * 0.82}" cy="${cy - r * 0.45}" r="${r * 0.4}" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx - r * 0.45}" cy="${cy - r * 0.9}" r="${r * 0.42}" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx + r * 0.45}" cy="${cy - r * 0.9}" r="${r * 0.42}" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'hijab') {
    backHairParts.push(
      `<path d="M ${cx - r - 7} ${cy - r * 0.15} Q ${cx - r - 9} ${cy - r * 1.25} ${cx} ${cy - r * 1.25} Q ${cx + r + 9} ${cy - r * 1.25} ${cx + r + 7} ${cy - r * 0.15} L ${cx + r + 10} ${torsoY + 26} Q ${cx} ${torsoY + 38} ${cx - r - 10} ${torsoY + 26} Z" fill="${s.hairColor}" ${stroke}/>`,
    );
  }

  const outfitParts: string[] = [
    `<circle cx="${torsoX - 5}" cy="${torsoY + 26}" r="7" fill="${s.skin}" ${stroke}/>`,
    `<circle cx="${torsoX + torsoW + 5}" cy="${torsoY + 26}" r="7" fill="${s.skin}" ${stroke}/>`,
    `<rect x="${torsoX}" y="${torsoY}" width="${torsoW}" height="${torsoH}" rx="12" fill="${s.outfitBase}" ${stroke}/>`,
  ];

  if (s.outfitStyle === 'school') {
    outfitParts.push(
      `<polygon points="${cx - 12},${torsoY} ${cx},${torsoY + 14} ${cx + 12},${torsoY}" fill="${AVATAR_WHITE}" ${stroke}/>`,
      `<polygon points="${cx - 4},${torsoY + 8} ${cx + 4},${torsoY + 8} ${cx + 5},${torsoY + 34} ${cx},${torsoY + 40} ${cx - 5},${torsoY + 34}" fill="${AVATAR_TIE_RED}" ${stroke}/>`,
    );
  } else if (s.outfitStyle === 'office') {
    outfitParts.push(
      `<polygon points="${torsoX + 8},${torsoY} ${cx},${torsoY + 26} ${torsoX + 20},${torsoY + 28}" fill="${s.outfitAccent}" ${stroke}/>`,
      `<polygon points="${torsoX + torsoW - 8},${torsoY} ${cx},${torsoY + 26} ${torsoX + torsoW - 20},${torsoY + 28}" fill="${s.outfitAccent}" ${stroke}/>`,
      `<polygon points="${cx - 4},${torsoY + 4} ${cx + 4},${torsoY + 4} ${cx + 5},${torsoY + 36} ${cx},${torsoY + 42} ${cx - 5},${torsoY + 36}" fill="${AVATAR_TIE_RED}" ${stroke}/>`,
    );
  } else if (s.outfitStyle === 'deshi') {
    if (s.gender === 'female') {
      outfitParts.push(
        `<path d="M ${torsoX + 4} ${torsoY + 2} L ${torsoX + torsoW - 6} ${torsoY + torsoH - 4} L ${torsoX + torsoW - 18} ${torsoY + torsoH - 4} L ${torsoX + 2} ${torsoY + 14} Z" fill="${s.outfitAccent}" ${stroke}/>`,
      );
    } else {
      outfitParts.push(
        `<rect x="${cx - 5}" y="${torsoY}" width="10" height="32" rx="4" fill="${s.outfitAccent}" ${stroke}/>`,
        `<circle cx="${cx}" cy="${torsoY + 11}" r="1.8" fill="${AVATAR_INK}"/>`,
        `<circle cx="${cx}" cy="${torsoY + 20}" r="1.8" fill="${AVATAR_INK}"/>`,
      );
    }
  } else {
    outfitParts.push(
      `<rect x="${cx - 14}" y="${torsoY + 1}" width="28" height="10" rx="5" fill="${s.outfitAccent}" ${stroke}/>`,
    );
  }

  if (s.cane) {
    outfitParts.push(
      `<path d="M ${torsoX + torsoW + 9} ${torsoY + torsoH - 2} L ${torsoX + torsoW + 9} ${torsoY + 18} A 6 6 0 0 1 ${torsoX + torsoW + 21} ${torsoY + 18}" fill="none" stroke="${AVATAR_INK}" stroke-width="5.5" stroke-linecap="round"/>`,
      `<path d="M ${torsoX + torsoW + 9} ${torsoY + torsoH - 2} L ${torsoX + torsoW + 9} ${torsoY + 18} A 6 6 0 0 1 ${torsoX + torsoW + 21} ${torsoY + 18}" fill="none" stroke="${AVATAR_CANE}" stroke-width="2.6" stroke-linecap="round"/>`,
      `<circle cx="${torsoX + torsoW + 15}" cy="${torsoY + 13}" r="2.2" fill="${AVATAR_CANE_GRIP}"/>`,
    );
  }

  const frontHairParts: string[] = [];
  if (s.hairStyle === 'bald') {
    frontHairParts.push(
      `<path d="M ${cx - r * 0.45} ${cy - r * 0.68} Q ${cx - r * 0.2} ${cy - r * 0.82} ${cx} ${cy - r * 0.72}" fill="none" stroke="${AVATAR_WHITE}" stroke-width="2.5" stroke-linecap="round"/>`,
    );
  } else if (s.hairStyle === 'spiky') {
    frontHairParts.push(
      `<path d="M ${cx - r * 0.96} ${cy - r * 0.18} L ${cx - r * 1.04} ${cy - r * 0.72} L ${cx - r * 0.56} ${cy - r * 0.65} L ${cx - r * 0.45} ${cy - r * 1.15} L ${cx} ${cy - r * 0.84} L ${cx + r * 0.35} ${cy - r * 1.18} L ${cx + r * 0.65} ${cy - r * 0.72} L ${cx + r * 1.02} ${cy - r * 0.75} L ${cx + r * 0.96} ${cy - r * 0.18} Q ${cx + r * 0.5} ${cy - r * 0.42} ${cx} ${cy - r * 0.35} Q ${cx - r * 0.5} ${cy - r * 0.42} ${cx - r * 0.96} ${cy - r * 0.18} Z" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'parted') {
    frontHairParts.push(
      `<path d="M ${cx - r * 0.98} ${cy - r * 0.16} Q ${cx - r * 1.02} ${cy - r * 1.05} ${cx} ${cy - r * 1.05} Q ${cx + r * 1.02} ${cy - r * 1.05} ${cx + r * 0.98} ${cy - r * 0.16} Q ${cx + r * 0.42} ${cy - r * 0.25} ${cx - r * 0.15} ${cy - r * 0.55} Q ${cx - r * 0.45} ${cy - r * 0.22} ${cx - r * 0.98} ${cy - r * 0.16} Z" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'hijab') {
    frontHairParts.push(
      `<path d="M ${cx - r * 0.98} ${cy - r * 0.22} Q ${cx} ${cy - r * 0.56} ${cx + r * 0.98} ${cy - r * 0.22} Q ${cx + r * 1.0} ${cy - r * 1.12} ${cx} ${cy - r * 1.12} Q ${cx - r * 1.0} ${cy - r * 1.12} ${cx - r * 0.98} ${cy - r * 0.22} Z" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else if (s.hairStyle === 'curly') {
    frontHairParts.push(
      `<circle cx="${cx}" cy="${cy - r * 0.85}" r="${r * 0.42}" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx - r * 0.55}" cy="${cy - r * 0.68}" r="${r * 0.32}" fill="${s.hairColor}" ${stroke}/>`,
      `<circle cx="${cx + r * 0.55}" cy="${cy - r * 0.68}" r="${r * 0.32}" fill="${s.hairColor}" ${stroke}/>`,
    );
  } else {
    frontHairParts.push(
      `<path d="M ${cx - r * 0.98} ${cy - r * 0.22} Q ${cx - r * 1.0} ${cy - r * 1.06} ${cx} ${cy - r * 1.06} Q ${cx + r * 1.0} ${cy - r * 1.06} ${cx + r * 0.98} ${cy - r * 0.22} Q ${cx + r * 0.52} ${cy - r * 0.46} ${cx} ${cy - r * 0.28} Q ${cx - r * 0.52} ${cy - r * 0.46} ${cx - r * 0.98} ${cy - r * 0.22} Z" fill="${s.hairColor}" ${stroke}/>`,
    );
  }

  if (s.stage === 'infant') {
    frontHairParts.push(
      `<path d="M ${cx - 4} ${cy - r * 1.0} Q ${cx + 2} ${cy - r * 1.32} ${cx + 10} ${cy - r * 1.12}" fill="none" stroke="${AVATAR_INK}" stroke-width="3" stroke-linecap="round"/>`,
    );
  }

  const faceParts: string[] = [];
  if (s.blush) {
    faceParts.push(
      `<ellipse cx="${cx - eyeOffset * 1.25}" cy="${eyeY + eyeR * 1.65}" rx="4.8" ry="2.6" fill="${AVATAR_BLUSH}" opacity="0.55"/>`,
      `<ellipse cx="${cx + eyeOffset * 1.25}" cy="${eyeY + eyeR * 1.65}" rx="4.8" ry="2.6" fill="${AVATAR_BLUSH}" opacity="0.55"/>`,
    );
  }

  if (!s.alive) {
    faceParts.push(
      `<path d="M ${cx - eyeOffset - 4.5} ${eyeY} Q ${cx - eyeOffset} ${eyeY + 4} ${cx - eyeOffset + 4.5} ${eyeY}" fill="none" stroke="${AVATAR_EYE}" stroke-width="2.6" stroke-linecap="round"/>`,
      `<path d="M ${cx + eyeOffset - 4.5} ${eyeY} Q ${cx + eyeOffset} ${eyeY + 4} ${cx + eyeOffset + 4.5} ${eyeY}" fill="none" stroke="${AVATAR_EYE}" stroke-width="2.6" stroke-linecap="round"/>`,
    );
  } else {
    faceParts.push(
      `<circle cx="${cx - eyeOffset}" cy="${eyeY}" r="${eyeR}" fill="${AVATAR_EYE}"/>`,
      `<circle cx="${cx + eyeOffset}" cy="${eyeY}" r="${eyeR}" fill="${AVATAR_EYE}"/>`,
      `<circle cx="${cx - eyeOffset - eyeR * 0.3}" cy="${eyeY - eyeR * 0.35}" r="${eyeR * 0.35}" fill="${AVATAR_EYE_GLINT}"/>`,
      `<circle cx="${cx + eyeOffset - eyeR * 0.3}" cy="${eyeY - eyeR * 0.35}" r="${eyeR * 0.35}" fill="${AVATAR_EYE_GLINT}"/>`,
    );
  }

  const browY = eyeY - eyeR * 1.75;
  if (s.tone === 'bad') {
    faceParts.push(
      `<path d="M ${cx - eyeOffset - 4} ${browY - 1} L ${cx - eyeOffset + 4} ${browY + 2}" fill="none" stroke="${AVATAR_INK}" stroke-width="2.2" stroke-linecap="round"/>`,
      `<path d="M ${cx + eyeOffset - 4} ${browY + 2} L ${cx + eyeOffset + 4} ${browY - 1}" fill="none" stroke="${AVATAR_INK}" stroke-width="2.2" stroke-linecap="round"/>`,
    );
  } else {
    faceParts.push(
      `<path d="M ${cx - eyeOffset - 4.5} ${browY} Q ${cx - eyeOffset} ${browY - 2.5} ${cx - eyeOffset + 4.5} ${browY}" fill="none" stroke="${AVATAR_INK}" stroke-width="2.2" stroke-linecap="round"/>`,
      `<path d="M ${cx + eyeOffset - 4.5} ${browY} Q ${cx + eyeOffset} ${browY - 2.5} ${cx + eyeOffset + 4.5} ${browY}" fill="none" stroke="${AVATAR_INK}" stroke-width="2.2" stroke-linecap="round"/>`,
    );
  }

  faceParts.push(
    `<path d="M ${cx - 1.5} ${eyeY + eyeR * 0.9} Q ${cx} ${eyeY + eyeR * 1.4} ${cx + 2} ${eyeY + eyeR * 0.9}" fill="none" stroke="${AVATAR_INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  );

  const mouthY = cy + r * 0.48;
  if (s.stage === 'infant') {
    faceParts.push(
      `<ellipse cx="${cx}" cy="${mouthY + 1}" rx="7.5" ry="5.5" fill="${AVATAR_PACIFIER}" ${stroke}/>`,
      `<circle cx="${cx}" cy="${mouthY + 1}" r="3.4" fill="${AVATAR_PACIFIER_RING}" stroke="${AVATAR_INK}" stroke-width="2"/>`,
    );
  } else if (!s.alive) {
    faceParts.push(
      `<line x1="${cx - 6}" y1="${mouthY}" x2="${cx + 6}" y2="${mouthY}" stroke="${AVATAR_MOUTH}" stroke-width="2.4" stroke-linecap="round"/>`,
    );
  } else if (s.tone === 'bad') {
    faceParts.push(
      `<path d="M ${cx - r * 0.22} ${mouthY + 3} Q ${cx} ${mouthY - 4} ${cx + r * 0.22} ${mouthY + 3}" fill="none" stroke="${AVATAR_MOUTH}" stroke-width="2.6" stroke-linecap="round"/>`,
    );
  } else if (s.tone === 'good' || s.tone === 'funny') {
    faceParts.push(
      `<path d="M ${cx - r * 0.26} ${mouthY - 1} Q ${cx} ${mouthY + 11} ${cx + r * 0.26} ${mouthY - 1} Z" fill="${AVATAR_MOUTH_TONGUE}" stroke="${AVATAR_INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
    );
  } else {
    faceParts.push(
      `<path d="M ${cx - r * 0.22} ${mouthY - 1} Q ${cx} ${mouthY + 7} ${cx + r * 0.22} ${mouthY - 1}" fill="none" stroke="${AVATAR_MOUTH}" stroke-width="2.6" stroke-linecap="round"/>`,
    );
  }

  if (s.extra === 'beard') {
    faceParts.push(
      `<path d="M ${cx - r * 0.72} ${cy + r * 0.18} Q ${cx - r * 0.55} ${cy + r * 1.05} ${cx} ${cy + r * 1.06} Q ${cx + r * 0.55} ${cy + r * 1.05} ${cx + r * 0.72} ${cy + r * 0.18} Q ${cx + r * 0.35} ${cy + r * 0.48} ${cx} ${cy + r * 0.42} Q ${cx - r * 0.35} ${cy + r * 0.48} ${cx - r * 0.72} ${cy + r * 0.18} Z" fill="${s.hairColor}" opacity="0.92" ${stroke}/>`,
    );
  }

  if (s.extra === 'tip') {
    faceParts.push(
      `<circle cx="${cx}" cy="${eyeY - eyeR * 2.1}" r="2.8" fill="${AVATAR_TIP_RED}" stroke="${AVATAR_INK}" stroke-width="1.4"/>`,
    );
  }

  if (s.glasses) {
    const gr = eyeR * 1.75;
    faceParts.push(
      `<g stroke="${AVATAR_GLASSES}" stroke-width="2.3" fill="none">`,
      `<rect x="${cx - eyeOffset - gr}" y="${eyeY - gr}" width="${gr * 2}" height="${gr * 1.75}" rx="4"/>`,
      `<rect x="${cx + eyeOffset - gr}" y="${eyeY - gr}" width="${gr * 2}" height="${gr * 1.75}" rx="4"/>`,
      `<line x1="${cx - eyeOffset + gr}" y1="${eyeY - 1}" x2="${cx + eyeOffset - gr}" y2="${eyeY - 1}"/>`,
      `</g>`,
    );
  }

  if (s.extra === 'cap') {
    faceParts.push(
      `<path d="M ${cx - r * 0.98} ${cy - r * 0.36} Q ${cx - r * 0.95} ${cy - r * 1.15} ${cx} ${cy - r * 1.15} Q ${cx + r * 0.95} ${cy - r * 1.15} ${cx + r * 0.98} ${cy - r * 0.36} Z" fill="${AVATAR_CAP_RED}" ${stroke}/>`,
      `<path d="M ${cx - r * 0.98} ${cy - r * 0.36} L ${cx + r * 1.32} ${cy - r * 0.3} Q ${cx + r * 1.18} ${cy - r * 0.08} ${cx + r * 0.4} ${cy - r * 0.18} Z" fill="${AVATAR_INK}"/>`,
    );
  }

  if (s.stage === 'senior') {
    faceParts.push(
      `<path d="M ${cx - r * 0.68} ${eyeY + eyeR * 1.5} q 4 3 8 1" fill="none" stroke="${AVATAR_CROWS_FEET}" stroke-width="1.6"/>`,
      `<path d="M ${cx + r * 0.68} ${eyeY + eyeR * 1.5} q -4 3 -8 1" fill="none" stroke="${AVATAR_CROWS_FEET}" stroke-width="1.6"/>`,
    );
  }

  const bg = bgFill
    ? `<rect x="0" y="0" width="${AVATAR_VIEW_W}" height="${AVATAR_VIEW_H}" rx="12" fill="${bgFill}"/>`
    : '';

  return `${bg}${backHairParts.join('')}${outfitParts.join('')}<rect x="${cx - 6}" y="${cy + r * 0.66}" width="12" height="16" rx="4" fill="${s.skin}" ${stroke}/><circle cx="${cx - r * 0.94}" cy="${eyeY}" r="${r * 0.17}" fill="${s.skin}" ${stroke}/><circle cx="${cx + r * 0.94}" cy="${eyeY}" r="${r * 0.17}" fill="${s.skin}" ${stroke}/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.skin}" ${stroke}/>${frontHairParts.join('')}${faceParts.join('')}`;
}

export function renderAvatarSvgString(
  character: Pick<Character, 'age' | 'gender' | 'alive' | 'appearance'>,
  options?: { tone?: Tone | null; bgFill?: string },
): string {
  const spec = resolveAvatarSpec(character, options?.tone ?? null);
  const deadFilter = !spec.alive ? ' style="opacity:0.75;filter:grayscale(0.9)"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AVATAR_VIEW_W} ${AVATAR_VIEW_H}" width="${AVATAR_VIEW_W}" height="${AVATAR_VIEW_H}"${deadFilter}>${renderAvatarInnerMarkup(spec, options?.bgFill)}</svg>`;
}
