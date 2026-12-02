/**
 * Life Ambitions ("জীবনের স্বপ্ন" — Phase 4 commercial retention loop).
 *
 * Players pick a lifelong dream at Age 15+ (from RightRail or milestone cards).
 * Pure engine evaluation computes percentage completion, checks achievement on
 * the yearly systems tick, and rewards an end-of-life Ribbon.
 */

import { netWorth } from './finance';
import { applyStatEffects } from './stats';
import type { AmbitionId, Character, Tone } from './types';

export interface AmbitionDef {
  id: AmbitionId;
  title: string;
  subtitle: string;
  targetSummary: string;
  recommendedGroup: string;
}

export interface AmbitionProgress {
  pct: number;
  achieved: boolean;
  statusLabel: string;
}

export const AMBITIONS: readonly AmbitionDef[] = [
  {
    id: 'kotipoti_businessman',
    title: 'কোটিপতি ব্যবসায়ী',
    subtitle: 'শূন্য থেকে শুরু কইরা ঢাকার বুকে নিজের ব্যবসা সাম্রাজ্য ও কোটি টাকার সম্পদ গড়ো।',
    targetSummary: 'মোট সম্পদ ৳১,০০,০০,০০০+',
    recommendedGroup: 'ব্যবসায় শিক্ষা / স্টার্টআপ',
  },
  {
    id: 'bcs_cadre',
    title: 'বিসিএস ক্যাডার',
    subtitle: 'বিসিএস প্রশাসন, পুলিশ বা পররাষ্ট্র ক্যাডারে যোগ দিয়া দেশের সেবা করো।',
    targetSummary: 'বিসিএস / পররাষ্ট্র ক্যাডার চাকরি',
    recommendedGroup: 'যেকোনো বিভাগ + স্নাতক',
  },
  {
    id: 'famous_doctor',
    title: 'বিখ্যাত ডাক্তার',
    subtitle: 'এমবিবিএস পাস কইরা মানুষের জীবন বাঁচাও ও দেশসেরা চিকিৎসক হও।',
    targetSummary: 'ডাক্তার/সার্জন পদ + খ্যাতি ৬০+',
    recommendedGroup: 'বিজ্ঞান + মেডিকেল',
  },
  {
    id: 'superstar',
    title: 'দেশসেরা সুপারস্টার',
    subtitle: 'সিনেমা, গান, ক্রিকেট বা মিডিয়ায় নাম ফাটায়া সারা দেশে পরিচিতি পাও।',
    targetSummary: 'খ্যাতি ৮০+ ও মিডিয়া/খেলাধুলা পেশা',
    recommendedGroup: 'মানবিক / খেলাধুলা',
  },
  {
    id: 'happy_family',
    title: 'সুখী ও সচ্ছল পরিবার',
    subtitle: 'আপনজনদের ভালোবাসা, নিজস্ব ফ্ল্যাট-বাড়ি আর ২+ সন্তান নিয়া প্রশান্ত সংসার।',
    targetSummary: 'বিবাহিত + ২ সন্তান + নিজস্ব বাড়ি + খাতির ৭৫+',
    recommendedGroup: 'যেকোনো পথ',
  },
  {
    id: 'underworld_don',
    title: 'আন্ডারওয়ার্ল্ড ডন',
    subtitle: 'অন্ধকার জগতের অলিগলি শাসন কইরা ভয় আর দাপটের রাজত্ব গড়ো।',
    targetSummary: '৫+ অপরাধ, কর্মফল ≤ ২০ ও সম্পদ ৳১০,০০,০০০+',
    recommendedGroup: 'ঝুঁকিপূর্ণ পথ',
  },
];

export function ambitionById(id: AmbitionId): AmbitionDef | undefined {
  return AMBITIONS.find((a) => a.id === id);
}

const BCS_JOB_IDS = new Set(['bcs_admin', 'bcs_police', 'diplomat']);
const STAR_JOB_IDS = new Set([
  'entertainer',
  'film_director',
  'musician',
  'pro_athlete',
  'content_creator',
]);

export function evaluateAmbitionProgress(character: Character, id?: AmbitionId): AmbitionProgress {
  const targetId = id ?? character.ambition?.id;
  if (!targetId) {
    return { pct: 0, achieved: false, statusLabel: 'স্বপ্ন নির্ধারিত হয়নি' };
  }

  if (character.ambition?.id === targetId && character.ambition.achieved) {
    return { pct: 100, achieved: true, statusLabel: 'স্বপ্ন পূরণ হইছে!' };
  }

  switch (targetId) {
    case 'kotipoti_businessman': {
      const worth = Math.max(0, netWorth(character));
      const target = 10_000_000;
      const pct = Math.min(100, Math.round((worth / target) * 100));
      const achieved = worth >= target;
      return {
        pct,
        achieved,
        statusLabel: achieved
          ? 'কোটি টাকার মাইলফলক ছুঁইছো!'
          : `সম্পদ ৳${worth.toLocaleString()} / ৳১,০০,০০,০০০`,
      };
    }

    case 'bcs_cadre': {
      const inBcs = Boolean(character.career.jobId && BCS_JOB_IDS.has(character.career.jobId));
      const hasUndergrad =
        character.education.completedStages?.includes('undergraduate') ||
        (character.education.stage === 'undergraduate' && character.education.graduated) ||
        character.education.stage === 'graduate';
      const hasHsc =
        hasUndergrad ||
        character.education.completedStages?.includes('hsc') ||
        character.education.stage === 'undergraduate';
      const pct = inBcs ? 100 : hasUndergrad ? 70 : hasHsc ? 35 : 15;
      return {
        pct,
        achieved: inBcs,
        statusLabel: inBcs
          ? 'বিসিএস ক্যাডার হিসেবে নিযুক্ত!'
          : hasUndergrad
            ? 'স্নাতক শেষ — এখন বিসিএস ক্যাডারে আবেদন করো'
            : 'আগে স্নাতক (অনার্স) সম্পন্ন করো',
      };
    }

    case 'famous_doctor': {
      const isDoc = character.career.jobId === 'doctor' || character.career.jobId === 'surgeon';
      const fame = character.reputation.fame;
      const achieved = isDoc && fame >= 60;
      const pct = achieved
        ? 100
        : isDoc
          ? Math.min(95, 50 + Math.round((fame / 60) * 45))
          : character.education.major === 'medicine'
            ? 35
            : 10;
      return {
        pct,
        achieved,
        statusLabel: achieved
          ? 'দেশসেরা চিকিৎসক হিসেবে পরিচিত!'
          : isDoc
            ? `খ্যাতি ${fame}/৬০ (ডাক্তার পদ অর্জিত)`
            : 'ডাক্তারি পড়ে এমবিবিএস/সার্জন হও',
      };
    }

    case 'superstar': {
      const isStarJob = Boolean(character.career.jobId && STAR_JOB_IDS.has(character.career.jobId));
      const fame = character.reputation.fame;
      const achieved = isStarJob && fame >= 80;
      const pct = achieved
        ? 100
        : Math.min(95, (isStarJob ? 35 : 0) + Math.round((Math.min(80, fame) / 80) * 60));
      return {
        pct,
        achieved,
        statusLabel: achieved
          ? 'সারা দেশের সুপারস্টার!'
          : `খ্যাতি ${fame}/৮০ ${isStarJob ? '· মিডিয়া/খেলায় সক্রিয়' : '· পারফর্মার/তারকা পেশা নাও'}`,
      };
    }

    case 'happy_family': {
      const hasSpouse = character.relationships.some((r) => r.alive && (r.relation === 'spouse' || r.relation === 'partner'));
      const children = character.relationships.filter((r) => r.alive && r.relation === 'child');
      const ownsHome = character.flags.includes('has_house') || character.assets.some((a) => a.kind === 'home');
      const avgBond =
        children.length > 0
          ? Math.round(children.reduce((s, r) => s + r.meter, 0) / children.length)
          : 50;
      const achieved = hasSpouse && children.length >= 2 && ownsHome && avgBond >= 75;
      let score = 0;
      if (hasSpouse) score += 25;
      score += Math.min(2, children.length) * 20;
      if (ownsHome) score += 25;
      if (avgBond >= 75) score += 10;
      return {
        pct: achieved ? 100 : Math.min(95, score),
        achieved,
        statusLabel: achieved
          ? 'সুখী পরিবারের স্বপ্ন পূরণ!'
          : `সঙ্গী ${hasSpouse ? '✓' : '✗'} · সন্তান ${children.length}/২ · বাড়ি ${ownsHome ? '✓' : '✗'}`,
      };
    }

    case 'underworld_don': {
      const crimes = character.criminalRecord.length;
      const lowKarma = character.reputation.karma <= 20;
      const wealth = Math.max(0, netWorth(character));
      const achieved = crimes >= 5 && lowKarma && wealth >= 1_000_000;
      const crimePct = Math.min(40, Math.round((crimes / 5) * 40));
      const wealthPct = Math.min(40, Math.round((wealth / 1_000_000) * 40));
      const karmaPct = lowKarma ? 20 : 0;
      return {
        pct: achieved ? 100 : Math.min(95, crimePct + wealthPct + karmaPct),
        achieved,
        statusLabel: achieved
          ? 'অন্ধকার জগতের অবিসংবাদিত ডন!'
          : `অপরাধ ${crimes}/৫ · কর্মফল ${character.reputation.karma} (≤২০) · সম্পদ ৳${wealth.toLocaleString()}`,
      };
    }
  }
}

export function selectAmbition(
  character: Character,
  id: AmbitionId,
): { ok: boolean; text: string; tone: Tone } {
  if (!character.alive) {
    return { ok: false, text: 'মারা যাওয়ার পর আর নতুন স্বপ্ন দেখার সুযোগ নাই।', tone: 'bad' };
  }
  if (character.age < 15) {
    return { ok: false, text: '১৫ বছর বয়সের আগে জীবনের বড় স্বপ্ন ঠিক করা যায় না!', tone: 'neutral' };
  }
  const def = ambitionById(id);
  if (!def) {
    return { ok: false, text: 'এই স্বপ্ন তালিকাতে নাই।', tone: 'neutral' };
  }
  const progress = evaluateAmbitionProgress(character, id);
  character.ambition = {
    id,
    chosenAge: character.age,
    achieved: progress.achieved,
    ...(progress.achieved ? { achievedAge: character.age } : {}),
  };
  if (progress.achieved && !character.flags.includes('ambition_fulfilled')) {
    character.flags.push('ambition_fulfilled');
  }
  const text = `জীবনের নতুন স্বপ্ন ঠিক করলা: "${def.title}" — ${def.targetSummary}!`;
  character.history.push({ age: character.age, text, tone: 'good' });
  return { ok: true, text, tone: 'good' };
}

export function tickAmbition(character: Character): { text: string; tone: Tone } | null {
  if (!character.alive || !character.ambition || character.ambition.achieved) return null;
  const progress = evaluateAmbitionProgress(character, character.ambition.id);
  if (!progress.achieved) return null;

  const def = ambitionById(character.ambition.id);
  character.ambition.achieved = true;
  character.ambition.achievedAge = character.age;
  if (!character.flags.includes('ambition_fulfilled')) {
    character.flags.push('ambition_fulfilled');
  }
  applyStatEffects(character, { happiness: 20, fame: 15 });
  return {
    text: `অবিশ্বাস্য অর্জন! তোমার জীবনের স্বপ্ন "${def?.title ?? 'লক্ষ্য'}" আজ পূর্ণ হইলো — চারিদিকে শুধু তোমারই জয়জয়কার!`,
    tone: 'good',
  };
}
