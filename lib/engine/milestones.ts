/**
 * Proactive Lifecycle Milestone Modals (Phase 4.1 — Guided Addiction Loop).
 *
 * Pure engine detector + resolvers for 6 major Bangladeshi life transitions:
 *   1. Age 6  — Primary School Admission
 *   2. Age 15 — SSC Department Choice (বিজ্ঞান / ব্যবসায় / মানবিক)
 *   3. Age 17 — SSC Result & Dhaka HSC College Admission
 *   4. Age 19 — HSC Result & 4-Path Crossroads
 *   5. University Graduation — Convocation Modal (degree-accurate copy)
 *   6. Age 60 — Retirement & Legacy Planning
 *
 * Pure TS, zero React/DOM imports, seeded RNG only.
 */

import { formatBdGpa, SUBJECTS, type MajorField } from './events/categories/education';
import { retireFromCareer } from './events/categories/career';
import { applyStatEffects } from './stats';
import type { RNG } from './rng';
import type {
  Character,
  LifecycleMilestoneId,
  MilestoneModal,
  Tone,
} from './types';

function markMilestoneSeen(character: Character, id: LifecycleMilestoneId): void {
  const seen = character.completedMilestones ?? [];
  if (!seen.includes(id)) {
    character.completedMilestones = [...seen, id];
  }
}

function convocationDetails(major: string): { title: string; badge: string; copy: string } {
  switch (major as MajorField) {
    case 'medicine':
      return {
        title: 'ডাক্তার সাহেব! সমাবর্তন সম্পন্ন!',
        badge: 'এমবিবিএস (MBBS)',
        copy: 'কঠোর সাধনা শেষে স্টেথোস্কোপ গলায় তুললা! এখন হাসপাতাল আর মানবসেবার দুনিয়া তোমার অপেক্ষায়!',
      };
    case 'stem':
      return {
        title: 'ইঞ্জিনিয়ার সাহেব! সমাবর্তন সম্পন্ন!',
        badge: 'বি.এসসি ইঞ্জিনিয়ারিং',
        copy: 'বুয়েট-টেকের ঝড়-ঝাপটা পেরিয়ে প্রকৌশলী ডিগ্রি অর্জিত! এবার প্রজেক্ট, কোড আর স্থাপনায় বাজিমাত করো!',
      };
    case 'law':
      return {
        title: 'ব্যারিস্টার / উকিল সাহেব! সমাবর্তন সম্পন্ন!',
        badge: 'এলএলবি (LL.B)',
        copy: 'আইন ও ন্যায়ের মন্ত্রে দীক্ষিত হইলা! এবার আদালত পাড়ায় কালো কোট পইরা নামার সময়!',
      };
    case 'business':
      return {
        title: 'কর্পোরেট বস! সমাবর্তন সম্পন্ন!',
        badge: 'বিবিএ (BBA)',
        copy: 'ব্যবসা, ব্যাংকিং ও কর্পোরেট স্ট্র্যাটেজির তুরুপের তাস এখন তোমার হাতে! মতিঝিল-গুলশানের দুনিয়া ডাকছে!',
      };
    default:
      return {
        title: 'শিল্পী ও বুদ্ধিজীবী! সমাবর্তন সম্পন্ন!',
        badge: SUBJECTS[(major as MajorField) || 'arts']?.label ?? 'স্নাতক',
        copy: 'সংস্কৃতি, সাংবাদিকতা, চলচ্চিত্র ও মননের জগতে নতুন দিগন্ত খুললো! এবার সৃষ্টিশীল ক্যারিয়ার গড়ার পালা!',
      };
  }
}

/**
 * Inspects `(prev, next)` character transition after `ageUp` and emits any
 * newly reached lifecycle milestone modal(s), deduped by `completedMilestones`.
 */
export function collectAgeMilestones(
  prev: Character,
  next: Character,
): MilestoneModal[] {
  if (!next.alive) return [];
  const seen = new Set(next.completedMilestones ?? []);
  const out: MilestoneModal[] = [];

  // 1. Age 6 — Primary School Admission
  if (prev.age < 6 && next.age >= 6 && next.education.stage === 'elementary' && !seen.has('age_6_primary')) {
    markMilestoneSeen(next, 'age_6_primary');
    out.push({
      id: 'age_6_primary',
      title: 'স্কুলে ভর্তির বেলা হইছে!',
      subtitle: 'বয়স ৬ পার হইলো — ছেলেবেলার প্রথম স্কুলে ভর্তি হইবা কোন ধাঁচের?',
      badge: 'বয়স ৬ · প্রাথমিক শিক্ষা',
      highlights: [
        'সরকারি প্রাথমিক বিদ্যালয় একদম ফ্রি (মহল্লার পরিবেশ)',
        'প্রাইভেট / মিশনারি স্কুলে বুদ্ধি দ্রুত বাড়ে (টিউশন ফি লাগে)',
      ],
    });
  }

  // 2. Age 15 — SSC Department Choice (Huge Bangladesh Hook!)
  if (
    prev.age < 15 &&
    next.age >= 15 &&
    next.education.stage === 'high' &&
    next.education.enrolled &&
    !seen.has('age_15_ssc_group')
  ) {
    markMilestoneSeen(next, 'age_15_ssc_group');
    out.push({
      id: 'age_15_ssc_group',
      title: 'ক্লাস নাইন! এসএসসি বিভাগ বাছাও',
      subtitle: 'তোমার এসএসসি গ্রুপের ওপরেই নির্ভর করবে ভবিষ্যতে ডাক্তার, ইঞ্জিনিয়ার, ব্যাংকার নাকি শিল্পী হইবা!',
      badge: 'বয়স ১৫ · মাধ্যমিক (SSC)',
      highlights: [
        'বিজ্ঞান — ডাক্তারি, ইঞ্জিনিয়ারিংসহ সব দরজা খোলা',
        'ব্যবসায় শিক্ষা — ব্যাংকিং, CA ও কর্পোরেট দুনিয়া',
        'মানবিক — সাংবাদিকতা, চলচ্চিত্র, সংগীত ও আইন',
      ],
    });
  }

  // 3. Age 17 — SSC Result & Dhaka HSC College Admission
  if (
    prev.age < 17 &&
    next.age >= 17 &&
    next.education.stage === 'hsc' &&
    !seen.has('age_17_hsc_college')
  ) {
    markMilestoneSeen(next, 'age_17_hsc_college');
    const gpaDisplay = formatBdGpa(next.education.gpa);
    out.push({
      id: 'age_17_hsc_college',
      title: 'এসএসসি পরীক্ষার ফলাফল প্রকাশিত!',
      subtitle: `দারুণ খবর! এসএসসি পাসের পর এবার ঢাকার নামকরা কলেজে এইচএসসিতে ভর্তি হওয়ার পালা!`,
      badge: 'বয়স ১৭ · এইচএসসি কলেজ ভর্তি',
      gpaDisplay,
      highlights: [
        'নটর ডেম কলেজ (মতিঝিল) · ভিকারুননিসা নূন · ঢাকা কলেজ',
        'হলি ক্রস কলেজ · রাজউক উত্তরা মডেল কলেজ',
      ],
    });
  }

  // 4. Age 19 — HSC Result & 4-Path Life Crossroads
  if (
    prev.age < 19 &&
    next.age >= 19 &&
    next.education.stage !== 'dropped' &&
    !seen.has('age_19_crossroads')
  ) {
    markMilestoneSeen(next, 'age_19_crossroads');
    const gpaDisplay = formatBdGpa(next.education.gpa);
    out.push({
      id: 'age_19_crossroads',
      title: 'এইচএসসি পাস! জীবনের চার রাস্তা সামনে',
      subtitle: 'কলেজের গণ্ডি পেরিয়ে এবার সাবালক জীবনে পা রাখলা — কোন পথে আগাইবা?',
      badge: 'বয়স ১৯ · জীবনের মোড়',
      gpaDisplay,
      highlights: [
        'বিশ্ববিদ্যালয়ে ভর্তি হও (বুয়েট, ডিএমসি, ঢাবি, আইবিএ, এনএসইউ)',
        'চাকরি খুঁজো / নিজের ব্যবসা / বিদেশে চেষ্টা করো',
      ],
    });
  }

  // 5. University Graduation — Convocation Modal
  const finishedUndergradNow =
    !prev.education.completedStages?.includes('undergraduate') &&
    prev.education.stage === 'undergraduate' &&
    !prev.education.graduated &&
    (next.education.completedStages?.includes('undergraduate') ||
      (next.education.stage === 'undergraduate' && next.education.graduated));

  if (finishedUndergradNow && !seen.has('uni_graduation')) {
    markMilestoneSeen(next, 'uni_graduation');
    const info = convocationDetails(next.education.major);
    out.push({
      id: 'uni_graduation',
      title: info.title,
      subtitle: info.copy,
      badge: `সমাবর্তন · ${info.badge}`,
      major: next.education.major,
      gpaDisplay: formatBdGpa(next.education.gpa),
    });
  }

  // 6. Age 60 — Retirement & Legacy Planning
  if (prev.age < 60 && next.age >= 60 && !seen.has('age_60_retirement')) {
    markMilestoneSeen(next, 'age_60_retirement');
    out.push({
      id: 'age_60_retirement',
      title: 'ষাট বছর পূর্ণ! প্রবীণ জীবনের পরিকল্পনা',
      subtitle: 'দীর্ঘ কর্মময় জীবন পেরিয়ে ষাটের কোঠায় — অবসর, কনসাল্টিং নাকি সম্পত্তির উইল সাজাইবা?',
      badge: 'বয়স ৬০ · অবসর ও উত্তরাধিকার',
      highlights: [
        'পেনশন নিয়া অবসরে শান্তিতে বিশ্রাম',
        'কনসালট্যান্ট হিসেবে অভিজ্ঞতার রোজগার চালিয়ে যাওয়া',
        'সন্তানদের জন্য স্পষ্ট উইল লিপিবদ্ধ করা',
      ],
    });
  }

  return out;
}

/** Applies Abroad track attempt for the Age 19 crossroads milestone. */
export function attemptStudyWorkAbroad(
  character: Character,
  rng: RNG,
): { ok: boolean; text: string; tone: Tone } {
  const score = character.stats.smarts * 0.6 + (character.money >= 25_000 ? 25 : 0);
  if (score >= 45 && rng.chance(0.55)) {
    const grant = rng.rangeInt(35_000, 95_000);
    applyStatEffects(character, { money: grant, smarts: 8, happiness: 14, fame: 8 });
    if (!character.flags.includes('moved_away')) character.flags.push('moved_away');
    if (!character.flags.includes('traveler')) character.flags.push('traveler');
    const text = `স্কলারশিপ ও ওয়ার্ক-পারমিট মিলে গেল! বিদেশে পার্ট-টাইম ও অভিজ্ঞতায় ৳${grant.toLocaleString()} সাশ্রয় আর গ্লোবাল স্কিল অর্জন করলা!`;
    character.history.push({ age: character.age, text, tone: 'good' });
    return { ok: true, text, tone: 'good' };
  }

  applyStatEffects(character, { smarts: 3, happiness: -4 });
  const text = `ভিসা ইন্টারভিউতে ফাইল আটকে গেল — তবে প্রস্তুতিতে ইংরেজি ও আইইএলটিএস স্কিল ঠিকই বাড়লো! দেশেই নতুন লক্ষ্য ধরো।`;
  character.history.push({ age: character.age, text, tone: 'neutral' });
  return { ok: false, text, tone: 'neutral' };
}

/** Executes Age 60 retirement / consulting / will actions cleanly. */
export function resolveSeniorLegacyChoice(
  character: Character,
  action: 'retire' | 'consulting' | 'write_will',
): { ok: boolean; text: string; tone: Tone } {
  if (action === 'retire') {
    retireFromCareer(character);
    const pension = 120_000;
    applyStatEffects(character, { money: pension, happiness: 15, health: 8 });
    const text = `সম্মানের সাথে অবসর নিলা! পেনশন ও প্রভিডেন্ট ফান্ড বাবদ ৳${pension.toLocaleString()} হাতে আসলো — এবার পরিবারের সাথে নিরিবিলি সময়।`;
    character.history.push({ age: character.age, text, tone: 'good' });
    return { ok: true, text, tone: 'good' };
  }

  if (action === 'consulting') {
    const fee = 85_000;
    applyStatEffects(character, { money: fee, fame: 6, karma: 5 });
    const text = `অবসরে না গিয়া উপদেষ্টা ও কনসালট্যান্ট হিসেবে কাজ চালাইয়া যাওয়ার সিদ্ধান্ত নিলা — অভিজ্ঞতার সম্মানী ৳${fee.toLocaleString()}!`;
    character.history.push({ age: character.age, text, tone: 'good' });
    return { ok: true, text, tone: 'good' };
  }

  if (!character.flags.includes('will_written')) {
    character.flags.push('will_written');
  }
  applyStatEffects(character, { karma: 10, happiness: 10 });
  const text = `উকিল ডাইকা সাদা কাগজে আনুষ্ঠানিক উইল (Will) সই করলা — উত্তরাধিকারীদের মধ্যে যেন কোনো জমি-বাড়ি নিয়া গোলমাল না বাঁধে!`;
  character.history.push({ age: character.age, text, tone: 'good' });
  return { ok: true, text, tone: 'good' };
}
