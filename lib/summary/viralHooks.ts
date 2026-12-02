/**
 * Viral Social Share Hooks, Toy-Block Card Theme Mapping & URL-safe `/s` Codec.
 * Zero React/DOM dependencies — runs identically on client Canvas & SSR `/s`.
 */

import { RIBBONS } from '@/lib/engine/achievements';
import { careerTitle } from '@/lib/engine/events/categories/career';
import { SUBJECTS, type MajorField } from '@/lib/engine/events/categories/education';
import { netWorth } from '@/lib/engine/finance';
import { formatCauseOfDeath, toBanglaDigits } from '@/lib/engine/localize';
import type { AvatarAppearance, Character, Gender, Religion } from '@/lib/engine/types';
import { rankForLife } from '@/lib/ui/rank';

export type FateArchetypeId =
  | 'early_tragedy'
  | 'kotipoti_legend'
  | 'jail_bird'
  | 'chokro_chalak'
  | 'premik_pagol'
  | 'bajar_survivor'
  | 'shadharon_nayok';

export type CardThemeKey =
  | 'kotipoti'
  | 'bajar_survivor'
  | 'ideal_life'
  | 'celebrity'
  | 'classic_dhaka';

export interface ArchetypeVisualSpec {
  id: FateArchetypeId;
  cardTheme: CardThemeKey;
  stamp: string;
  titlePrefix: string;
  accentHex: string;
  badgeHex: string;
  headerBgHex: string;
  headerTextHex: string;
  brickBgClass: string;
  brickTextClass: string;
  studColor: 'yellow' | 'red' | 'green' | 'purple' | 'blue' | 'orange';
  ogImagePath: string;
}

export const ARCHETYPE_SPECS: Record<FateArchetypeId, ArchetypeVisualSpec> = {
  kotipoti_legend: {
    id: 'kotipoti_legend',
    cardTheme: 'kotipoti',
    stamp: 'ট্যাকার পাহাড়',
    titlePrefix: 'ঢাকাইয়া নবাব',
    accentHex: '#FACC15',
    badgeHex: '#FACC15',
    headerBgHex: '#FACC15',
    headerTextHex: '#141414',
    brickBgClass: 'bg-brick-yellow',
    brickTextClass: 'text-ink',
    studColor: 'yellow',
    ogImagePath: '/og/kotipoti.png',
  },
  early_tragedy: {
    id: 'early_tragedy',
    cardTheme: 'bajar_survivor',
    stamp: 'অকালে পটল',
    titlePrefix: 'স্বল্পায়ু ট্র্যাজেডি',
    accentHex: '#E53935',
    badgeHex: '#F97316',
    headerBgHex: '#E53935',
    headerTextHex: '#FFFFFF',
    brickBgClass: 'bg-brick-red',
    brickTextClass: 'text-white',
    studColor: 'red',
    ogImagePath: '/og/bajar_survivor.png',
  },
  jail_bird: {
    id: 'jail_bird',
    cardTheme: 'bajar_survivor',
    stamp: 'জেল-খাটা',
    titlePrefix: 'লাল দালান পেরিয়ে',
    accentHex: '#F97316',
    badgeHex: '#FACC15',
    headerBgHex: '#F97316',
    headerTextHex: '#141414',
    brickBgClass: 'bg-brick-orange',
    brickTextClass: 'text-ink',
    studColor: 'orange',
    ogImagePath: '/og/bajar_survivor.png',
  },
  bajar_survivor: {
    id: 'bajar_survivor',
    cardTheme: 'bajar_survivor',
    stamp: 'বাঁশ-যোদ্ধা',
    titlePrefix: 'সংগ্রামী জীবন',
    accentHex: '#E53935',
    badgeHex: '#FACC15',
    headerBgHex: '#F97316',
    headerTextHex: '#141414',
    brickBgClass: 'bg-brick-orange',
    brickTextClass: 'text-ink',
    studColor: 'orange',
    ogImagePath: '/og/bajar_survivor.png',
  },
  premik_pagol: {
    id: 'premik_pagol',
    cardTheme: 'ideal_life',
    stamp: 'সুখের সংসার',
    titlePrefix: 'প্রেম ও সংসারী',
    accentHex: '#16A34A',
    badgeHex: '#FACC15',
    headerBgHex: '#16A34A',
    headerTextHex: '#141414',
    brickBgClass: 'bg-brick-green',
    brickTextClass: 'text-ink',
    studColor: 'green',
    ogImagePath: '/og/ideal_life.png',
  },
  chokro_chalak: {
    id: 'chokro_chalak',
    cardTheme: 'celebrity',
    stamp: 'ভাইরাল তারকা',
    titlePrefix: 'মহল্লার সেনসেশন',
    accentHex: '#9333EA',
    badgeHex: '#FACC15',
    headerBgHex: '#9333EA',
    headerTextHex: '#FFFFFF',
    brickBgClass: 'bg-brick-purple',
    brickTextClass: 'text-white',
    studColor: 'purple',
    ogImagePath: '/og/celebrity.png',
  },
  shadharon_nayok: {
    id: 'shadharon_nayok',
    cardTheme: 'classic_dhaka',
    stamp: 'আসল ঢাকাইয়া',
    titlePrefix: 'জিন্দেগির খতিয়ান',
    accentHex: '#2563EB',
    badgeHex: '#FACC15',
    headerBgHex: '#2563EB',
    headerTextHex: '#FFFFFF',
    brickBgClass: 'bg-brick-blue',
    brickTextClass: 'text-white',
    studColor: 'blue',
    ogImagePath: '/og/classic_dhaka.png',
  },
};

export interface ViralShareHook {
  archetype: FateArchetypeId;
  spec: ArchetypeVisualSpec;
  stamp: string;
  hookHeadline: string;
  curiositySubline: string;
  challengePrompt: string;
  badgeText: string;
  causeText: string;
  worthText: string;
  peakStatLabel: string;
  ogImagePath: string;
  captionText: (shareUrl: string) => string;
}

export interface LifeSharePayload {
  v: 1;
  n: string;
  a: number;
  g: Gender;
  r: Religion;
  d: string;
  k: string;
  w: number;
  t: FateArchetypeId;
  s: string;
  h: string;
  rb: string[];
  dt: {
    hl: number;
    hp: number;
    sm: number;
    lk: number;
  };
  cr?: string;
  ed?: string;
  ap?: AvatarAppearance;
}

/** Strips any lone UTF-16 surrogates or U+FFFD replacement chars before encoding/sharing. */
export function sanitizeShareText(raw: string): string {
  return raw.replace(/\uFFFD/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g, '').trim();
}

/** Resolves a public HTTPS origin cleanly so Facebook Sharer never sees http://localhost. */
export function getPublicShareOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '');
  if (typeof window === 'undefined') {
    if (configured) return configured;
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
    return 'https://jibon-niye-khela.vercel.app';
  }
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return configured || 'https://jibon-niye-khela.vercel.app';
  }
  return window.location.origin.replace(/\/+$/, '');
}

export function detectFateArchetype(character: Character): FateArchetypeId {
  const worth = netWorth(character);
  if (character.age < 30) return 'early_tragedy';
  if (worth >= 5_000_000 || character.money >= 5_000_000) return 'kotipoti_legend';
  if (character.criminalRecord.length >= 2 || character.flags.includes('in_jail')) return 'jail_bird';
  if (character.reputation.fame >= 65) return 'chokro_chalak';
  const romanticCount = character.relationships.filter((rel) =>
    ['spouse', 'partner', 'dating'].includes(rel.relation),
  ).length;
  if (romanticCount >= 2 || character.flags.includes('married')) return 'premik_pagol';
  if (worth < 0 || character.stats.happiness <= 25) return 'bajar_survivor';
  return 'shadharon_nayok';
}

function formatWorthBn(worth: number): string {
  const absFormatted = toBanglaDigits(Math.abs(Math.round(worth)).toLocaleString('en-IN'));
  return worth < 0 ? `-৳${absFormatted}` : `৳${absFormatted}`;
}

function computePeakStat(character: Character): string {
  const samples = character.statHistory.length
    ? character.statHistory
    : [
        {
          age: character.age,
          health: character.stats.health,
          happiness: character.stats.happiness,
          smarts: character.stats.smarts,
          looks: character.stats.looks,
        },
      ];
  let bestLabel = 'স্বাস্থ্য';
  let bestScore = -1;
  const labels: Array<{ key: 'health' | 'happiness' | 'smarts' | 'looks'; name: string }> = [
    { key: 'smarts', name: 'বুদ্ধি' },
    { key: 'happiness', name: 'সুখ' },
    { key: 'health', name: 'স্বাস্থ্য' },
    { key: 'looks', name: 'চেহারা' },
  ];
  for (const s of samples) {
    for (const l of labels) {
      if (s[l.key] > bestScore) {
        bestScore = Math.round(s[l.key]);
        bestLabel = l.name;
      }
    }
  }
  return `সর্বোচ্চ ${bestLabel} ${toBanglaDigits(Math.max(0, bestScore))}/১০০`;
}

export function buildViralShareHook(character: Character): ViralShareHook {
  const archetype = detectFateArchetype(character);
  const spec = ARCHETYPE_SPECS[archetype];
  const ageBn = toBanglaDigits(character.age);
  const worth = netWorth(character);
  const worthText = formatWorthBn(worth);
  const causeText = formatCauseOfDeath(character.causeOfDeath);
  const badgeText = rankForLife(character);
  const peakStatLabel = computePeakStat(character);
  const fullName = `${character.name} ${character.surname}`.trim();

  let hookHeadline = '';
  let curiositySubline = '';

  switch (archetype) {
    case 'early_tragedy':
      hookHeadline = `মাত্র ${ageBn} বছরেই খেলা খতম!`;
      curiositySubline = `${causeText} কেড়ে নিলো ${fullName}-র জীবন — পকেটে ছিল ${worthText}।`;
      break;
    case 'kotipoti_legend':
      hookHeadline = `${ageBn} বছরের জিন্দেগিতে ${worthText} কামাই!`;
      curiositySubline = `${fullName} ঢাকার বুকে রাজত্ব চালাইয়া ওপারে গেল (${causeText})।`;
      break;
    case 'jail_bird':
      hookHeadline = `জেলের ভাত থিকা ${worthText} — এ কেমন জীবন!`;
      curiositySubline = `${toBanglaDigits(character.criminalRecord.length)}টি মামলার খতিয়ান নিয়া ${ageBn} বছরে যবনিকা।`;
      break;
    case 'chokro_chalak':
      hookHeadline = `নাম-ডাক ${toBanglaDigits(character.reputation.fame)}/১০০ নিয়া বিদায়!`;
      curiositySubline = `মহল্লা মাতানো ${fullName}-র জিন্দেগি থামলো ${ageBn} বছরে (${causeText})।`;
      break;
    case 'premik_pagol':
      hookHeadline = `প্রেম, সংসার আর ${worthText} — শেষে কী টিকলো?`;
      curiositySubline = `${ageBn} বছর বাঁচার পর (${causeText}) ${fullName}-র খতিয়ান জমা পড়লো।`;
      break;
    case 'bajar_survivor':
      hookHeadline = `${ageBn} বছর বাঁশ খাইয়া শেষে পকেটে ${worthText}!`;
      curiositySubline = `চড়াই-উতরাই পেরিয়েও ${causeText}-তে থামলো ${fullName}-র গল্প।`;
      break;
    default:
      hookHeadline = `${ageBn} বছরের খাঁটি ঢাকাইয়া জিন্দেগি শেষ!`;
      curiositySubline = `${badgeText} হিসেবে বিদায় — পকেটে ${worthText}, কারণ: ${causeText}।`;
      break;
  }

  const challengePrompt = 'তুমি কি এর চেয়ে ভালো বাঁচতে পারবা?';

  const captionText = (shareUrl: string) =>
    sanitizeShareText(
      [
        `■ জিন্দেগির খতিয়ান: ${fullName} [${spec.stamp}]`,
        `» ${hookHeadline}`,
        `★ বয়স: ${ageBn} বছর | নীট সম্পদ: ${worthText} | পদবি: ${badgeText}`,
        `✦ শেষ পরিণতি: ${causeText}`,
        ``,
        `চ্যালেঞ্জ: ${challengePrompt}`,
        `তোমার নিজের ঢাকার জীবন শুরু করো (১০০% ফ্রি):`,
        shareUrl,
      ].join('\n'),
    );

  return {
    archetype,
    spec,
    stamp: spec.stamp,
    hookHeadline,
    curiositySubline,
    challengePrompt,
    badgeText,
    causeText,
    worthText,
    peakStatLabel,
    ogImagePath: spec.ogImagePath,
    captionText,
  };
}

export function buildLifeSharePayload(
  character: Character,
  ribbons: string[],
): LifeSharePayload {
  const hook = buildViralShareHook(character);
  const rawMajor = character.education.major;
  const majorLabel = rawMajor ? (SUBJECTS[rawMajor as MajorField]?.label ?? rawMajor) : undefined;
  const career = character.career.jobId ? careerTitle(character) : undefined;
  const ribbonNames = ribbons
    .map((id) => RIBBONS.find((r) => r.id === id)?.name)
    .filter((v): v is string => Boolean(v))
    .slice(0, 4);

  return {
    v: 1,
    n: sanitizeShareText(`${character.name} ${character.surname}`),
    a: Math.max(0, Math.min(150, Math.round(character.age))),
    g: character.gender,
    r: character.religion,
    d: hook.causeText,
    k: hook.badgeText,
    w: Math.round(netWorth(character)),
    t: hook.archetype,
    s: hook.stamp,
    h: hook.hookHeadline,
    rb: ribbonNames,
    dt: {
      hl: Math.round(character.stats.health),
      hp: Math.round(character.stats.happiness),
      sm: Math.round(character.stats.smarts),
      lk: Math.round(character.stats.looks),
    },
    ...(career ? { cr: career } : {}),
    ...(majorLabel ? { ed: majorLabel } : {}),
    ...(character.appearance ? { ap: character.appearance } : {}),
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u: string): Uint8Array {
  const padded = b64u.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64u.length + 3) % 4);
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(padded, 'base64'));
  }
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function encodeLifeSharePayload(payload: LifeSharePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeLifeSharePayload(token: string | null | undefined): LifeSharePayload | null {
  if (!token || typeof token !== 'string' || token.length > 4096) return null;
  try {
    const bytes = base64UrlToBytes(token.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<LifeSharePayload>;
    if (
      !parsed ||
      parsed.v !== 1 ||
      typeof parsed.n !== 'string' ||
      typeof parsed.a !== 'number' ||
      typeof parsed.t !== 'string' ||
      !(parsed.t in ARCHETYPE_SPECS) ||
      !parsed.dt
    ) {
      return null;
    }
    return {
      v: 1,
      n: sanitizeShareText(parsed.n).slice(0, 64),
      a: Math.max(0, Math.min(150, Math.round(parsed.a))),
      g: parsed.g === 'female' ? 'female' : 'male',
      r:
        parsed.r === 'hinduism' ||
        parsed.r === 'christianity' ||
        parsed.r === 'buddhism'
          ? parsed.r
          : 'islam',
      d: typeof parsed.d === 'string' ? sanitizeShareText(parsed.d).slice(0, 80) : 'স্বাভাবিক মৃত্যু',
      k: typeof parsed.k === 'string' ? sanitizeShareText(parsed.k).slice(0, 60) : 'ঢাকাইয়া জীবন',
      w: typeof parsed.w === 'number' && Number.isFinite(parsed.w) ? Math.round(parsed.w) : 0,
      t: parsed.t as FateArchetypeId,
      s:
        typeof parsed.s === 'string'
          ? sanitizeShareText(parsed.s).slice(0, 40)
          : ARCHETYPE_SPECS[parsed.t as FateArchetypeId].stamp,
      h: typeof parsed.h === 'string' ? sanitizeShareText(parsed.h).slice(0, 120) : '',
      rb: Array.isArray(parsed.rb)
        ? parsed.rb.filter((x): x is string => typeof x === 'string').map(sanitizeShareText).slice(0, 6)
        : [],
      dt: {
        hl: Math.max(0, Math.min(100, Math.round(Number(parsed.dt.hl) || 0))),
        hp: Math.max(0, Math.min(100, Math.round(Number(parsed.dt.hp) || 0))),
        sm: Math.max(0, Math.min(100, Math.round(Number(parsed.dt.sm) || 0))),
        lk: Math.max(0, Math.min(100, Math.round(Number(parsed.dt.lk) || 0))),
      },
      ...(typeof parsed.cr === 'string' ? { cr: sanitizeShareText(parsed.cr).slice(0, 60) } : {}),
      ...(typeof parsed.ed === 'string' ? { ed: sanitizeShareText(parsed.ed).slice(0, 60) } : {}),
      ...(parsed.ap && typeof parsed.ap === 'object' ? { ap: parsed.ap } : {}),
    };
  } catch {
    return null;
  }
}

export function buildShareChallengeUrl(
  origin: string,
  character: Character,
  ribbons: string[],
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const token = encodeLifeSharePayload(buildLifeSharePayload(character, ribbons));
  return `${cleanOrigin}/s?d=${token}`;
}

export function buildFacebookShareUrl(shareUrl: string, quote: string): string {
  const params = new URLSearchParams({
    u: shareUrl,
    quote: sanitizeShareText(quote),
  });
  return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`;
}

export function buildWhatsAppShareUrl(shareUrl: string, caption: string): string {
  const cleanCaption = sanitizeShareText(caption);
  const text = cleanCaption.includes(shareUrl) ? cleanCaption : `${cleanCaption}\n${shareUrl}`;
  const params = new URLSearchParams({ text });
  return `https://wa.me/?${params.toString()}`;
}
