/**
 * Career system engine (DESIGN.md §5.2, Phase 4 BD Career Tree & BDT Economy).
 *
 * Authentic 40-career Bangladesh job board covering all 5 university majors,
 * HSC/SSC/vocational paths, BCS cadres, creative industries (`major_arts`),
 * and 100% 3-to-5 tier CAREER_LADDERS with realistic annual & monthly BDT pay.
 * Strict degree-completion gating prevents enrolled-but-ungraduated students
 * from landing Doctor/Engineer/Law jobs (`BUG-17`).
 */

import type { RNG } from '@/lib/engine/rng';
import { applyStatEffects } from '@/lib/engine/stats';
import { isJailed } from '@/lib/engine/prison';
import { seedCoworkers } from '@/lib/engine/relationships';
import type { Character, Tone } from '@/lib/engine/types';

export type RequiredEducationLevel =
  | 'middle'
  | 'high'
  | 'hsc'
  | 'vocational'
  | 'undergraduate'
  | 'graduate';

export interface JobDef {
  id: string;
  title: string;
  minAge: number;
  /** Job-family flag from the shared vocabulary (job_retail, job_tech, …). */
  flag: string;
  requires?: {
    /** Highest schooling stage that must have been COMPLETED (dropped blocks). */
    education?: RequiredEducationLevel;
    minSmarts?: number;
    minLooks?: number;
    /** A trait id (hobby_sport, etc.). */
    trait?: string;
    /** A major flag required (major_law, major_medicine, major_arts, …). */
    major?: string;
    /** Any one of these major flags satisfies the seat (major_arts / major_stem …). */
    majorAny?: string[];
  };
  /** [min, max] base yearly BDT salary at entry tier. */
  salary: [number, number];
}

export interface JobApplicationResult {
  hired: boolean;
  jobId?: string;
  title?: string;
  text: string;
  tone: Tone;
}

export interface CareerOutcome {
  text: string;
  tone: Tone;
}

/**
 * 40+ authentic Dhaka & Bangladesh careers spanning entry trade (`৳18k/mo`),
 * vocational diplomas, all 5 university majors (with ≥5 dedicated `major_arts`
 * roles), BCS cadres, and graduate/executive peaks (`৳4.5L/mo`).
 */
export const JOB_BOARD: readonly JobDef[] = [
  // Open / Entry / Trade Tracks (৳16k–27k/mo base)
  { id: 'fastfood', title: 'কাচ্চি ও বিরিয়ানি বাবুর্চির সহকারী', minAge: 16, flag: 'job_service', salary: [192_000, 264_000] },
  { id: 'retail_clerk', title: 'চকবাজার ও নিউমার্কেট সেলসম্যান', minAge: 16, flag: 'job_retail', salary: [198_000, 276_000] },
  { id: 'hustle_delivery', title: 'পাঠাও / ফুডপান্ডা রাইডার', minAge: 16, flag: 'job_service', requires: { minSmarts: 30 }, salary: [216_000, 324_000] },
  {
    id: 'entertainer',
    title: 'থিয়েটার ও স্ট্রিট পারফর্মার',
    minAge: 16,
    flag: 'job_entertainer',
    requires: { minLooks: 55 },
    salary: [240_000, 720_000],
  },
  {
    id: 'content_creator',
    title: 'কনটেন্ট ক্রিয়েটর / ইউটিউবার',
    minAge: 17,
    flag: 'job_entertainer',
    requires: { minSmarts: 45, minLooks: 45 },
    salary: [240_000, 1_200_000],
  },
  {
    id: 'warehouse',
    title: 'সদরঘাট গুদাম ও স্টক সহকারী',
    minAge: 18,
    flag: 'job_trade',
    requires: { education: 'middle' },
    salary: [216_000, 288_000],
  },
  {
    id: 'construction_app',
    title: 'নির্মাণ সুপারভাইজার / কন্ট্রাক্টর',
    minAge: 18,
    flag: 'job_trade',
    requires: { education: 'middle' },
    salary: [240_000, 360_000],
  },
  {
    id: 'garments_operator',
    title: 'গার্মেন্টস প্রোডাকশন সুপারভাইজার',
    minAge: 18,
    flag: 'job_trade',
    requires: { education: 'middle' },
    salary: [228_000, 336_000],
  },
  {
    id: 'office_admin',
    title: 'মতিঝিলের অফিস এক্সিকিউটিভ',
    minAge: 18,
    flag: 'job_office',
    requires: { education: 'high' },
    salary: [264_000, 420_000],
  },
  {
    id: 'tech_support',
    title: 'নবাবপুর হার্ডওয়্যার ও নেটওয়ার্ক টেকনিশিয়ান',
    minAge: 18,
    flag: 'job_tech',
    requires: { education: 'high', minSmarts: 55 },
    salary: [288_000, 480_000],
  },
  {
    id: 'bank_teller',
    title: 'ব্যাংক ও মোবাইল ব্যাংকিং অফিসার',
    minAge: 19,
    flag: 'job_finance',
    requires: { education: 'hsc', minSmarts: 52 },
    salary: [336_000, 540_000],
  },
  {
    id: 'freelancer',
    title: 'ফ্রিল্যান্সার / রিমোট ওয়েব ডেভেলপার',
    minAge: 19,
    flag: 'job_tech',
    requires: { education: 'hsc', minSmarts: 55 },
    salary: [360_000, 900_000],
  },
  {
    id: 'soldier',
    title: 'বাংলাদেশ সেনাবাহিনী রিক্রুট',
    minAge: 18,
    flag: 'job_military',
    salary: [300_000, 600_000],
  },
  {
    id: 'illustrator',
    title: 'নীলক্ষেত কমার্শিয়াল আর্টিস্ট',
    minAge: 18,
    flag: 'job_art',
    requires: { minSmarts: 50 },
    salary: [288_000, 540_000],
  },
  {
    id: 'side_business',
    title: 'বাকরখানি ও নিজের ছোট্ট ব্যবসা',
    minAge: 18,
    flag: 'job_business',
    requires: { minSmarts: 45 },
    salary: [264_000, 960_000],
  },
  {
    id: 'pro_athlete',
    title: 'পেশাদার ক্রিকেটার / ফুটবলার',
    minAge: 18,
    flag: 'job_sports',
    requires: { trait: 'hobby_sport', minLooks: 60 },
    salary: [480_000, 1_800_000],
  },

  // Vocational Diploma Tracks
  {
    id: 'nurse',
    title: 'মিটফোর্ড হাসপাতালের স্টাফ নার্স',
    minAge: 19,
    flag: 'job_medical',
    requires: { education: 'vocational', minSmarts: 55 },
    salary: [360_000, 560_000],
  },
  {
    id: 'chef',
    title: 'পাঁচতারকা হোটেল কালিনারি শেফ',
    minAge: 18,
    flag: 'job_service',
    requires: { education: 'vocational' },
    salary: [336_000, 600_000],
  },
  {
    id: 'electrician',
    title: 'সিনিয়র ইলেকট্রিশিয়ান ও মেকানিক',
    minAge: 18,
    flag: 'job_trade',
    requires: { education: 'vocational' },
    salary: [312_000, 540_000],
  },

  // STEM Major Careers (requires completed undergraduate degree)
  {
    id: 'programmer',
    title: 'সফটওয়্যার ইঞ্জিনিয়ার',
    minAge: 22,
    flag: 'job_tech',
    requires: { education: 'undergraduate', major: 'major_stem', minSmarts: 60 },
    salary: [660_000, 1_320_000],
  },
  {
    id: 'data_scientist',
    title: 'ডেটা সায়েন্টিস্ট ও এআই গবেষক',
    minAge: 24,
    flag: 'job_tech',
    requires: { education: 'undergraduate', major: 'major_stem', minSmarts: 80 },
    salary: [960_000, 1_920_000],
  },
  {
    id: 'civil_engineer',
    title: 'সিভিল ইঞ্জিনিয়ার ও আর্কিটেক্ট',
    minAge: 24,
    flag: 'job_tech',
    requires: { education: 'undergraduate', major: 'major_stem', minSmarts: 65 },
    salary: [600_000, 1_200_000],
  },
  {
    id: 'telecom_engineer',
    title: 'টেলিকম ও নেটওয়ার্ক ইঞ্জিনিয়ার',
    minAge: 22,
    flag: 'job_tech',
    requires: { education: 'undergraduate', major: 'major_stem', minSmarts: 65 },
    salary: [600_000, 1_140_000],
  },

  // Business Major Careers (requires completed undergraduate degree)
  {
    id: 'accountant',
    title: 'চার্টার্ড অ্যাকাউন্ট্যান্ট (CA)',
    minAge: 22,
    flag: 'job_finance',
    requires: { education: 'undergraduate', major: 'major_business', minSmarts: 60 },
    salary: [600_000, 1_200_000],
  },
  {
    id: 'banker',
    title: 'কর্পোরেট ব্যাংকার / ফাইন্যান্স অ্যানালিস্ট',
    minAge: 24,
    flag: 'job_finance',
    requires: { education: 'undergraduate', major: 'major_business', minSmarts: 65 },
    salary: [720_000, 1_440_000],
  },
  {
    id: 'garments_merchandiser',
    title: 'গার্মেন্টস মার্চেন্ডাইজার',
    minAge: 22,
    flag: 'job_business',
    requires: { education: 'undergraduate', major: 'major_business', minSmarts: 55 },
    salary: [540_000, 1_200_000],
  },
  {
    id: 'corporate_ceo',
    title: 'কর্পোরেট ম্যানেজমেন্ট ও ব্র্যান্ড এক্সিকিউটিভ',
    minAge: 25,
    flag: 'job_business',
    requires: { education: 'undergraduate', major: 'major_business', minSmarts: 75 },
    salary: [1_080_000, 2_160_000],
  },

  // Medicine Major Careers
  {
    id: 'doctor',
    title: 'এমবিবিএস বিশেষজ্ঞ ডাক্তার',
    minAge: 24,
    flag: 'job_medical',
    requires: { education: 'undergraduate', major: 'major_medicine', minSmarts: 75 },
    salary: [900_000, 1_920_000],
  },
  {
    id: 'pharmacist',
    title: 'ফার্মাসিস্ট / ফার্মেসি ম্যানেজার',
    minAge: 24,
    flag: 'job_medical',
    requires: { education: 'undergraduate', major: 'major_medicine', minSmarts: 70 },
    salary: [660_000, 1_260_000],
  },
  {
    id: 'surgeon',
    title: 'সার্জারি ও কনসালট্যান্ট বিশেষজ্ঞ (FCPS)',
    minAge: 26,
    flag: 'job_medical',
    requires: { education: 'graduate', major: 'major_medicine', minSmarts: 82 },
    salary: [1_440_000, 2_520_000],
  },

  // Law Major Careers
  {
    id: 'lawyer',
    title: 'জজ কোর্ট ও হাইকোর্ট অ্যাডভোকেট',
    minAge: 24,
    flag: 'job_legal',
    requires: { education: 'undergraduate', major: 'major_law', minSmarts: 70 },
    salary: [780_000, 1_680_000],
  },
  {
    id: 'magistrate',
    title: 'বাংলাদেশ জুডিশিয়াল সার্ভিস ম্যাজিস্ট্রেট',
    minAge: 25,
    flag: 'job_legal',
    requires: { education: 'undergraduate', major: 'major_law', minSmarts: 78 },
    salary: [720_000, 1_560_000],
  },

  // Arts / Humanities Major Dedicated Careers (≥5 dedicated major_arts roles)
  {
    id: 'journalist',
    title: 'সাংবাদিক (প্রিন্ট ও টিভি)',
    minAge: 22,
    flag: 'job_art',
    requires: { education: 'undergraduate', major: 'major_arts', minSmarts: 55 },
    salary: [480_000, 1_080_000],
  },
  {
    id: 'film_director',
    title: 'চলচ্চিত্র ও নাটক পরিচালক',
    minAge: 23,
    flag: 'job_entertainer',
    requires: { education: 'undergraduate', major: 'major_arts', minSmarts: 55 },
    salary: [540_000, 1_560_000],
  },
  {
    id: 'musician',
    title: 'সংগীতশিল্পী ও সুরকার',
    minAge: 22,
    flag: 'job_entertainer',
    requires: { education: 'undergraduate', major: 'major_arts', minSmarts: 45 },
    salary: [450_000, 1_440_000],
  },
  {
    id: 'graphic_designer',
    title: 'গ্রাফিক ও ইউআই/ইউএক্স ডিজাইনার',
    minAge: 22,
    flag: 'job_art',
    requires: { education: 'undergraduate', major: 'major_arts', minSmarts: 50 },
    salary: [480_000, 1_080_000],
  },
  {
    id: 'pr_strategist',
    title: 'মিডিয়া ও কালচারাল কমিউনিকেশন ডিরেক্টর',
    minAge: 24,
    flag: 'job_art',
    requires: { education: 'undergraduate', major: 'major_arts', minSmarts: 62 },
    salary: [600_000, 1_320_000],
  },

  // BCS Cadres, Teaching, NGO & Diplomacy
  {
    id: 'bcs_admin',
    title: 'বিসিএস প্রশাসন ক্যাডার',
    minAge: 24,
    flag: 'job_civil',
    requires: {
      education: 'undergraduate',
      majorAny: ['major_stem', 'major_business', 'major_arts', 'major_medicine', 'major_law'],
      minSmarts: 76,
    },
    salary: [660_000, 1_680_000],
  },
  {
    id: 'bcs_police',
    title: 'বিসিএস পুলিশ ক্যাডার',
    minAge: 24,
    flag: 'job_civil',
    requires: {
      education: 'undergraduate',
      majorAny: ['major_stem', 'major_business', 'major_arts', 'major_medicine', 'major_law'],
      minSmarts: 70,
      minLooks: 45,
    },
    salary: [660_000, 1_680_000],
  },
  {
    id: 'school_teacher',
    title: 'সরকারি কলেজ প্রভাষক (বিসিএস শিক্ষা)',
    minAge: 23,
    flag: 'job_academic',
    requires: {
      education: 'undergraduate',
      majorAny: ['major_arts', 'major_business', 'major_stem', 'major_law'],
      minSmarts: 60,
    },
    salary: [480_000, 960_000],
  },
  {
    id: 'university_teacher',
    title: 'বিশ্ববিদ্যালয়ের শিক্ষক ও গবেষক',
    minAge: 25,
    flag: 'job_academic',
    requires: {
      education: 'undergraduate',
      majorAny: ['major_stem', 'major_business', 'major_arts', 'major_medicine', 'major_law'],
      minSmarts: 75,
    },
    salary: [660_000, 1_440_000],
  },
  {
    id: 'ngo_worker',
    title: 'আন্তর্জাতিক এনজিও প্রজেক্ট অফিসার',
    minAge: 23,
    flag: 'job_office',
    requires: {
      education: 'undergraduate',
      majorAny: ['major_stem', 'major_business', 'major_arts', 'major_medicine', 'major_law'],
      minSmarts: 60,
    },
    salary: [600_000, 1_320_000],
  },
  {
    id: 'diplomat',
    title: 'বিসিএস পররাষ্ট্র ক্যাডার (কূটনীতিক)',
    minAge: 25,
    flag: 'job_civil',
    requires: { education: 'graduate', minSmarts: 80 },
    salary: [960_000, 2_160_000],
  },
  {
    id: 'politician',
    title: 'জনপ্রতিনিধি / রাজনীতিবিদ',
    minAge: 30,
    flag: 'job_politics',
    requires: { education: 'undergraduate', minSmarts: 70 },
    salary: [720_000, 2_160_000],
  },
];

export const ALL_JOB_FLAGS: readonly string[] = Array.from(new Set(JOB_BOARD.map((j) => j.flag)));

/**
 * Jobs closed to anyone with a criminal record (D — Phase 3.5).
 */
export const TRUST_BLOCKED_JOB_FLAGS: readonly string[] = [
  'job_politics',
  'job_legal',
  'job_military',
  'job_medical',
  'job_civil',
];

export const TRUST_BLOCKED_JOB_IDS: readonly string[] = JOB_BOARD.filter((j) =>
  TRUST_BLOCKED_JOB_FLAGS.includes(j.flag),
).map((j) => j.id);

export function hasCriminalRecord(character: Character): boolean {
  return character.flags.includes('criminal_record');
}

/**
 * Strict degree-completion check (`BUG-17` fix):
 * Enrolled 1st-year undergraduates (`graduated: false`, not in `completedStages`)
 * MUST NOT satisfy `'undergraduate'` or `'graduate'` requirements.
 */
export function hasCompletedEducation(
  character: Character,
  required: RequiredEducationLevel,
): boolean {
  const { stage, enrolled, graduated } = character.education;
  const completed = character.education.completedStages ?? [];
  const flags = character.flags;

  if (stage === 'dropped' && required !== 'middle') return false;

  const hasUndergrad =
    completed.includes('undergraduate') ||
    (stage === 'undergraduate' && graduated === true) ||
    stage === 'graduate' ||
    completed.includes('graduate');

  const hasGraduate =
    completed.includes('graduate') ||
    (stage === 'graduate' && graduated === true);

  const hasVocational =
    completed.includes('vocational') ||
    (stage === 'vocational' && !enrolled) ||
    (flags.includes('education_vocational') && !enrolled) ||
    hasUndergrad;

  const hasHsc =
    completed.includes('hsc') ||
    (stage === 'hsc' && !enrolled) ||
    (flags.includes('education_hsc') && !enrolled) ||
    stage === 'undergraduate' ||
    stage === 'graduate' ||
    hasUndergrad;

  const hasHigh =
    completed.includes('high') ||
    (stage === 'high' && !enrolled) ||
    (flags.includes('education_high') && !enrolled) ||
    stage === 'hsc' ||
    stage === 'vocational' ||
    stage === 'undergraduate' ||
    stage === 'graduate' ||
    hasHsc ||
    hasVocational;

  const hasMiddle =
    completed.includes('middle') ||
    ['middle', 'high', 'hsc', 'vocational', 'undergraduate', 'graduate'].includes(stage) ||
    flags.includes('education_middle') ||
    hasHigh;

  switch (required) {
    case 'middle':
      return hasMiddle;
    case 'high':
      return hasHigh;
    case 'hsc':
      return hasHsc;
    case 'vocational':
      return hasVocational;
    case 'undergraduate':
      return hasUndergrad;
    case 'graduate':
      return hasGraduate;
  }
}

export function isJobEligible(job: JobDef, character: Character): boolean {
  if (character.age < job.minAge) return false;
  if (hasCriminalRecord(character) && TRUST_BLOCKED_JOB_FLAGS.includes(job.flag)) return false;
  const req = job.requires;
  if (req) {
    if (req.education && !hasCompletedEducation(character, req.education)) {
      return false;
    }
    if (req.minSmarts != null && character.stats.smarts < req.minSmarts) return false;
    if (req.minLooks != null && character.stats.looks < req.minLooks) return false;
    if (req.trait && !character.traits.includes(req.trait) && !character.flags.includes(req.trait)) return false;
    if (req.major && !character.flags.includes(req.major)) return false;
    if (req.majorAny && !req.majorAny.some((m) => character.flags.includes(m))) return false;
  }
  return true;
}

export interface CareerLadderDef {
  jobId: string;
  /** 3 to 5 titles per ladder — index 0 = freshly hired. */
  titles: readonly string[];
  /** Salary multiplier per tier applied on top of base annual salary. */
  scales: readonly number[];
  /** Whether each promoted year feeds the public fame meter. */
  fameFeed: boolean;
}

/**
 * 100% Career Ladder Coverage: every single job in JOB_BOARD has 3 to 5 tiers
 * of progression with meaningful title upgrades & salary multipliers.
 */
export const CAREER_LADDERS: readonly CareerLadderDef[] = [
  // Open / Entry / Trade
  { jobId: 'fastfood', titles: ['কাচ্চির সহকারী বাবুর্চি', 'প্রধান বাবুর্চি', 'হোটেল কিচেন ম্যানেজার'], scales: [1, 1.35, 1.85], fameFeed: false },
  { jobId: 'retail_clerk', titles: ['শোরুম সেলসম্যান', 'সিনিয়র সেলস লিড', 'শো-রুম ম্যানেজার'], scales: [1, 1.35, 1.9], fameFeed: false },
  { jobId: 'hustle_delivery', titles: ['ডেলিভারি রাইডার', 'ক্যাপ্টেন রাইডার', 'জোনাল ফ্লিট সুপারভাইজার'], scales: [1, 1.35, 1.8], fameFeed: false },
  { jobId: 'entertainer', titles: ['নবীন মঞ্চশিল্পী', 'প্রখ্যাত অভিনেতা', 'জাতীয় সুপারস্টার'], scales: [1, 1.8, 3.2], fameFeed: true },
  { jobId: 'content_creator', titles: ['উদীয়মান ইউটিউবার', 'সিলভার প্লে-বাটন ক্রিয়েটর', 'গোল্ডেন ক্রিয়েটর', 'ভাইরাল মিডিয়া আইকন'], scales: [1, 1.6, 2.4, 3.5], fameFeed: true },
  { jobId: 'warehouse', titles: ['গুদাম সহকারী', 'স্টোর কিপার', 'লজিস্টিক্স ইন-চার্জ'], scales: [1, 1.3, 1.75], fameFeed: false },
  { jobId: 'construction_app', titles: ['নির্মাণ সুপারভাইজার', 'সাইট ফোরম্যান', 'নির্মাণ ঠিকাদার'], scales: [1, 1.45, 2.15], fameFeed: false },
  { jobId: 'garments_operator', titles: ['ফ্লোর সুপারভাইজার', 'লাইন চিফ', 'ফ্লোর প্রোডাকশন ইন-চার্জ'], scales: [1, 1.4, 1.95], fameFeed: false },
  { jobId: 'office_admin', titles: ['অফিস এক্সিকিউটিভ', 'সিনিয়র অ্যাডমিন অফিসার', 'অপারেশনস ম্যানেজার'], scales: [1, 1.4, 2.0], fameFeed: false },
  { jobId: 'tech_support', titles: ['হার্ডওয়্যার টেকনিশিয়ান', 'সিস্টেম সাপোর্ট স্পেশালিস্ট', 'আইটি সার্ভিস হেড'], scales: [1, 1.4, 2.05], fameFeed: false },
  { jobId: 'bank_teller', titles: ['ক্যাশ ও রিটেইল অফিসার', 'সিনিয়র কাস্টমার অফিসার', 'ব্রাঞ্চ অপারেশনস লিড'], scales: [1, 1.4, 2.0], fameFeed: false },
  { jobId: 'freelancer', titles: ['নতুন ফ্রিল্যান্সার', 'টপ-রেটেড সেলার', 'রিমোট টেক কনসালট্যান্ট', 'রিমোট এজেন্সি ফাউন্ডার'], scales: [1, 1.5, 2.2, 3.0], fameFeed: false },
  { jobId: 'soldier', titles: ['নতুন রিক্রুট', 'সার্জেন্ট / হাবিলদার', 'ক্যাপ্টেন', 'মেজর / লেফটেন্যান্ট কর্নেল'], scales: [1, 1.35, 1.85, 2.5], fameFeed: true },
  { jobId: 'illustrator', titles: ['কমার্শিয়াল আর্টিস্ট', 'সিনিয়র ইলাস্ট্রেটর', 'স্টুডিও ক্রিয়েটিভ লিড'], scales: [1, 1.4, 2.0], fameFeed: false },
  { jobId: 'side_business', titles: ['ক্ষুদ্র ব্যবসায়ী', 'ঢাকাইয়া পাইকারি উদ্যোক্তা', 'চেইন দোকানের মালিক', 'বাণিজ্যিক গ্রুপ চেয়ারম্যান'], scales: [1, 1.6, 2.4, 3.6], fameFeed: false },
  { jobId: 'pro_athlete', titles: ['ক্লাব খেলোয়াড়', 'জাতীয় দলের সদস্য', 'জাতীয় দলের অধিনায়ক', 'আন্তর্জাতিক ক্রিকেট তারকা'], scales: [1, 1.65, 2.4, 3.3], fameFeed: true },

  // Vocational
  { jobId: 'nurse', titles: ['জুনিয়র স্টাফ নার্স', 'রেজিস্টার্ড সিনিয়র নার্স', 'নার্সিং সুপারিনটেনডেন্ট'], scales: [1, 1.35, 1.9], fameFeed: false },
  { jobId: 'chef', titles: ['সহকারী শেফ', 'সু-শেফ (Sous Chef)', 'এক্সিকিউটিভ হেড শেফ'], scales: [1, 1.45, 2.1], fameFeed: false },
  { jobId: 'electrician', titles: ['জুনিয়র টেকনিশিয়ান', 'মাস্টার ইলেকট্রিশিয়ান', 'ইলেকট্রিক্যাল কন্ট্রাক্টর'], scales: [1, 1.4, 1.95], fameFeed: false },

  // STEM
  { jobId: 'programmer', titles: ['জুনিয়র সফটওয়্যার ইঞ্জিনিয়ার', 'সিনিয়র ইঞ্জিনিয়ার', 'টেক লিড', 'সফটওয়্যার আর্কিটেক্ট / CTO'], scales: [1, 1.45, 2.1, 3.1], fameFeed: false },
  { jobId: 'data_scientist', titles: ['ডেটা অ্যানালিস্ট', 'সিনিয়র ডেটা সায়েন্টিস্ট', 'এআই রিসার্চ লিড', 'চিফ এআই অফিসার'], scales: [1, 1.45, 2.1, 2.9], fameFeed: false },
  { jobId: 'civil_engineer', titles: ['জুনিয়র সিভিল ইঞ্জিনিয়ার', 'প্রজেক্ট ইঞ্জিনিয়ার', 'প্রিন্সিপাল আর্কিটেক্ট'], scales: [1, 1.45, 2.15], fameFeed: false },
  { jobId: 'telecom_engineer', titles: ['নেটওয়ার্ক ইঞ্জিনিয়ার', 'সিনিয়র কোর ইঞ্জিনিয়ার', 'চিফ টেকনোলজি ম্যানেজার'], scales: [1, 1.4, 2.05], fameFeed: false },

  // Business
  { jobId: 'accountant', titles: ['আর্টিকলড অ্যাসোসিয়েট', 'চার্টার্ড অ্যাকাউন্ট্যান্ট (CA)', 'অডিট ফার্ম পার্টনার'], scales: [1, 1.5, 2.3], fameFeed: false },
  { jobId: 'banker', titles: ['ম্যানেজমেন্ট ট্রেইনি অফিসার (MTO)', 'সিনিয়র এক্সিকিউটিভ', 'শাখা ব্যবস্থাপক', 'ডিএমডি (DMD)'], scales: [1, 1.45, 2.1, 3.0], fameFeed: false },
  { jobId: 'garments_merchandiser', titles: ['অ্যাসিস্ট্যান্ট মার্চেন্ডাইজার', 'সিনিয়র মার্চেন্ডাইজার', 'মার্চেন্ডাইজিং ম্যানেজার', 'জিএম (বায়িং হাউস)'], scales: [1, 1.4, 2.0, 2.8], fameFeed: false },
  { jobId: 'corporate_ceo', titles: ['অ্যাসিস্ট্যান্ট ব্র্যান্ড ম্যানেজার', 'হেড অব ডিপার্টমেন্ট', 'ম্যানেজিং ডিরেক্টর', 'গ্রুপ সিইও (CEO)'], scales: [1, 1.5, 2.25, 3.35], fameFeed: true },

  // Medicine
  { jobId: 'doctor', titles: ['মেডিকেল অফিসার', 'রেজিস্টার্ড এমবিবিএস চিকিৎসক', 'সিনিয়র কনসালট্যান্ট', 'চিফ মেডিকেল ডিরেক্টর'], scales: [1, 1.5, 2.2, 3.2], fameFeed: true },
  { jobId: 'pharmacist', titles: ['জুনিয়র ফার্মাসিস্ট', 'কোয়ালিটি অ্যাসিউরেন্স লিড', 'হেড অব ফার্মা প্রোডাকশন'], scales: [1, 1.4, 2.05], fameFeed: false },
  { jobId: 'surgeon', titles: ['অ্যাসোসিয়েট সার্জন', 'সিনিয়র সার্জারি বিশেষজ্ঞ', 'প্রফেসর ও চিফ সার্জন'], scales: [1, 1.55, 2.45], fameFeed: true },

  // Law
  { jobId: 'lawyer', titles: ['জুনিয়র অ্যাডভোকেট', 'হাইকোর্ট আইনজীবী', 'ব্যারিস্টার / সিনিয়র কাউন্সেল', 'প্রধান আইন উপদেষ্টা'], scales: [1, 1.45, 2.15, 3.0], fameFeed: false },
  { jobId: 'magistrate', titles: ['সহকারী জজ / জুডিশিয়াল ম্যাজিস্ট্রেট', 'সিনিয়র জুডিশিয়াল ম্যাজিস্ট্রেট', 'জেলা ও দায়রা জজ'], scales: [1, 1.5, 2.3], fameFeed: false },

  // Arts & Media
  { jobId: 'journalist', titles: ['শিক্ষানবিশ রিপোর্টার', 'সিনিয়র স্টাফ রিপোর্টার', 'নিউজ এডিটর', 'প্রধান সম্পাদক'], scales: [1, 1.45, 2.1, 2.8], fameFeed: true },
  { jobId: 'film_director', titles: ['সহকারী পরিচালক', 'নাটক ও ওটিটি নির্মাতা', 'পূর্ণদৈর্ঘ্য চলচ্চিত্র পরিচালক', 'জাতীয় পুরস্কারজয়ী নির্মাতা'], scales: [1, 1.55, 2.35, 3.4], fameFeed: true },
  { jobId: 'musician', titles: ['ব্যান্ড ভোকালিস্ট', 'প্লেব্যাক গায়ক', 'জনপ্রিয় অ্যালবাম তারকা', 'কিংবদন্তি সুরকার'], scales: [1, 1.6, 2.4, 3.3], fameFeed: true },
  { jobId: 'graphic_designer', titles: ['জুনিয়র গ্রাফিক ডিজাইনার', 'ইউআই/ইউএক্স ডিজাইনার', 'আর্ট ডিরেক্টর', 'ক্রিয়েটিভ ডিরেক্টর'], scales: [1, 1.45, 2.1, 2.8], fameFeed: false },
  { jobId: 'pr_strategist', titles: ['কালচারাল এক্সিকিউটিভ', 'মিডিয়া স্ট্র্যাটেজিস্ট', 'কমিউনিকেশন ডিরেক্টর'], scales: [1, 1.45, 2.15], fameFeed: false },

  // BCS Cadres, Academic, NGO & Diplomacy
  { jobId: 'bcs_admin', titles: ['সহকারী কমিশনার ও নির্বাহী ম্যাজিস্ট্রেট', 'উপজেলা নির্বাহী অফিসার (UNO)', 'জেলা প্রশাসক (DC)', 'যুগ্ম-সচিব', 'মন্ত্রিপরিষদ সচিব'], scales: [1, 1.35, 1.85, 2.4, 3.1], fameFeed: true },
  { jobId: 'bcs_police', titles: ['সহকারী পুলিশ সুপার (ASP)', 'অতিরিক্ত পুলিশ সুপার', 'পুলিশ সুপার (SP)', 'ডিআইজি', 'আইজিপি'], scales: [1, 1.35, 1.85, 2.4, 3.0], fameFeed: true },
  { jobId: 'school_teacher', titles: ['কলেজ প্রভাষক', 'সহকারী অধ্যাপক', 'অধ্যক্ষ (প্রিন্সিপাল)'], scales: [1, 1.4, 1.95], fameFeed: false },
  { jobId: 'university_teacher', titles: ['প্রভাষক (Lecturer)', 'সহকারী অধ্যাপক', 'সহযোগী অধ্যাপক', 'অধ্যাপক ও ডিন'], scales: [1, 1.4, 1.95, 2.6], fameFeed: true },
  { jobId: 'ngo_worker', titles: ['ফিল্ড কো-অর্ডিনেটর', 'প্রজেক্ট ম্যানেজার', 'কান্ট্রি ডিরেক্টর'], scales: [1, 1.5, 2.25], fameFeed: false },
  { jobId: 'diplomat', titles: ['সহকারী সচিব (পররাষ্ট্র)', 'ফার্স্ট সেক্রেটারি (দূতাবাস)', 'রাষ্ট্রদূত (Ambassador)'], scales: [1, 1.5, 2.3], fameFeed: true },
  { jobId: 'politician', titles: ['ওয়ার্ড কাউন্সিলর', 'উপজেলা চেয়ারম্যান', 'সংসদ সদস্য (MP)', 'পূর্ণ মন্ত্রী'], scales: [1, 1.65, 2.45, 3.2], fameFeed: true },
];

const LADDER_BY_JOB = new Map(CAREER_LADDERS.map((l) => [l.jobId, l]));

export function careerLadder(jobId: string): CareerLadderDef | undefined {
  return LADDER_BY_JOB.get(jobId);
}

/** Current tier title (or the plain job title when the job has no ladder). */
export function careerTitle(character: Character): string {
  const job = JOB_BOARD.find((j) => j.id === character.career.jobId);
  if (!job) return 'বেকার';
  const ladder = careerLadder(job.id);
  if (!ladder) return job.title;
  const tier = Math.min(character.career.tier ?? 0, ladder.titles.length - 1);
  return ladder.titles[tier];
}

/** Annual salary in BDT with performance & career tier multiplier baked in. */
export function annualSalary(job: JobDef, performance: number, tier = 0): number {
  const mid = (job.salary[0] + job.salary[1]) / 2;
  const base = Math.round(mid * (0.5 + performance / 100));
  const ladder = careerLadder(job.id);
  const scale = ladder ? ladder.scales[Math.min(tier, ladder.scales.length - 1)] : 1;
  return Math.round(base * scale);
}

/** Monthly BDT equivalent for authentic job-card display. */
export function monthlySalary(job: JobDef, performance = 55, tier = 0): number {
  return Math.round(annualSalary(job, performance, tier) / 12);
}

/** The eligible board shown to the player right now. */
export function getJobBoard(character: Character): readonly JobDef[] {
  return JOB_BOARD.filter((job) => isJobEligible(job, character));
}

export function applyForJob(
  character: Character,
  rng: RNG,
  jobId: string,
  reasonOverride?: string,
): JobApplicationResult {
  if (!character.alive) {
    return { hired: false, text: 'তুমি তো মারা গেছো! চাকরি খুঁজতে গেলে জব বোর্ডে তোর নাম কবর-পাথরে লেখা থাকবো!', tone: 'bad' };
  }
  if (isJailed(character)) {
    return { hired: false, text: 'জেলের গারদে বন্দি থাইকা চাকরির ইন্টারভিউ দিবা কীভাবে? আগে খালাস পাও!', tone: 'bad' };
  }
  const job = JOB_BOARD.find((j) => j.id === jobId);
  if (!job) {
    return { hired: false, text: 'ঐ নামে চাকরির অস্তিত্বই নাই মিয়া — সঠিক পদে আবেদন করো!', tone: 'neutral' };
  }
  if (!isJobEligible(job, character)) {
    if (hasCriminalRecord(character) && TRUST_BLOCKED_JOB_FLAGS.includes(job.flag)) {
      return { hired: false, text: `${job.title} পদের জন্য দরকার পুলিশি ছাড়পত্র। ক্রিমিনাল রেকর্ডের কারণে দরজা বন্ধ!`, tone: 'bad' };
    }
    return {
      hired: false,
      text: `${job.title} পদের যোগ্যতা (ডিগ্রি / বুদ্ধি / বয়স) এখনো পূরণ হয়নি — আগে ডিগ্রি ও স্কিল গুছাইয়া নাও!`,
      tone: 'neutral',
    };
  }

  let chance = 0.45 + (character.stats.smarts - 50) * 0.004 + (character.stats.looks - 50) * 0.002;
  if (hasCriminalRecord(character)) chance -= 0.15;
  if (job.requires?.trait && (character.traits.includes(job.requires.trait) || character.flags.includes(job.requires.trait))) chance += 0.1;
  if (job.requires?.major && character.flags.includes(job.requires.major)) chance += 0.1;
  if (job.requires?.majorAny?.some((m) => character.flags.includes(m))) chance += 0.1;
  const hireChance = Math.min(0.98, Math.max(0.15, chance));

  const hired = rng.chance(hireChance);
  if (hired) {
    const jobFlagSet = new Set(ALL_JOB_FLAGS);
    character.flags = character.flags.filter((f) => !jobFlagSet.has(f) && f !== 'unemployed' && f !== 'retired');
    character.career = { jobId: job.id, performance: 55, yearsAtJob: 0, tier: 0 };
    if (!character.flags.includes(job.flag)) character.flags.push(job.flag);
    const pay = annualSalary(job, 55, 0);
    const monthly = Math.round(pay / 12);
    return {
      hired: true,
      jobId: job.id,
      title: job.title,
      text: reasonOverride ?? `${job.title} পদে তোমার চাকরি হইয়া গেল! মাসে ≈৳${monthly.toLocaleString()} (বছরে ৳${pay.toLocaleString()}) বেতনে যাত্রা শুরু!`,
      tone: 'good',
    };
  }

  const rejectLines = [
    `${job.title} পদের ইন্টারভিউতে তোমারে দেইখা নিয়োগকর্তা কইলো—"অভিজ্ঞতা আরেকটু বাড়াইয়া আসো!"`,
    `${job.title} পদের ইন্টারভিউয়ার জানাইলো—"এবার শূন্যপদ সীমিত ছিল, পরের সার্কুলারে আবার চেষ্টা করো!"`,
    `${job.title} পদের ভাইভায় কঠিন টেকনিক্যাল প্রশ্নে আটকা পড়লা — এবার সুযোগ হাতছাড়া!`,
    `${job.title} পদের বোর্ডে তীব্র প্রতিযোগিতায় অল্পের জন্য তালিকা থেকে বাদ পড়লা!`,
  ];
  return { hired: false, text: rng.pick(rejectLines), tone: 'neutral' };
}

/** Works overtime to boost job performance at the cost of health and happiness. */
export function workOvertime(character: Character): { ok: boolean; text: string } {
  if (isJailed(character)) {
    return { ok: false, text: 'তুমি এহন জেলে বন্দি, অফিসের ওভারটাইম খাটবা কীভাবে?' };
  }
  if (!character.career.jobId) {
    return { ok: false, text: 'তোমার তো কোনো চাকরিই নাই, ওভারটাইম কার লাইগা খাটবা?' };
  }
  const job = JOB_BOARD.find((j) => j.id === character.career.jobId);
  const title = job?.title ?? 'কর্মস্থলে';

  character.career.performance = Math.min(100, character.career.performance + 15);
  character.stats.health = Math.max(0, character.stats.health - 5);
  character.stats.happiness = Math.max(0, character.stats.happiness - 5);

  const msg = `${title} কাজে রাত-দিন এক কইরা অতিরিক্ত ওভারটাইম খাটলা। বসের চোখে তোমার পারফরম্যান্স বাড়লো, তয় শরীলের অবস্থা কাহিল!`;
  character.history.push({ age: character.age, text: msg, tone: 'neutral' });
  return { ok: true, text: msg };
}

/** Sucks up to the boss for career favors and relationship boost. */
export function suckUpToBoss(character: Character, rng: RNG): { ok: boolean; text: string } {
  if (isJailed(character)) {
    return { ok: false, text: 'জেলের ভেতর বইসা বসের লগে খাতির জমানো যায় না!' };
  }
  if (!character.career.jobId) {
    return { ok: false, text: 'কোনো বসের অস্তিত্বই নাই, তেল মারবা কারে?' };
  }

  const roll = rng.next();
  if (roll > 0.35) {
    character.career.performance = Math.min(100, character.career.performance + 10);
    character.stats.happiness = Math.min(100, character.stats.happiness + 5);
    const msg = `বসরে চা-সিঙ্গারা খাওয়াইয়া মুখে মধু ঢাইলা খাতির জমানোর চেষ্টা সফল! বস একগাল হাইসা কইলো—"তোর মতো কাজের মানুষ দরকার!"`;
    character.history.push({ age: character.age, text: msg, tone: 'good' });
    return { ok: true, text: msg };
  }

  character.career.performance = Math.max(0, character.career.performance - 5);
  character.stats.happiness = Math.max(0, character.stats.happiness - 8);
  const failMsg = `বস তোমার তোষামোদি ধইরা ফালাইয়া খ্যাঁক কইরা উঠলো—"ফাঁকিবাজি বাদ দিয়া নিজের টেবিলে গিয়া কাম কর!"`;
  character.history.push({ age: character.age, text: failMsg, tone: 'bad' });
  return { ok: false, text: failMsg };
}

/** Asks for a salary raise based on performance and tenure. */
export function askForRaise(character: Character, rng: RNG): { ok: boolean; text: string } {
  if (isJailed(character)) {
    return { ok: false, text: 'জেলে থাইকা বেতন বাড়ানোর দরখাস্ত দিলে ওয়ার্ডেন হাসবো!' };
  }
  if (!character.career.jobId) {
    return { ok: false, text: 'চাকরি ছাড়া বেতন বাড়ানোর কথা ভাবাও পাপ!' };
  }

  const job = JOB_BOARD.find((j) => j.id === character.career.jobId);
  if (!job) return { ok: false, text: 'বেতন বাড়াইবার কথা ভাবতে তো আগে কোনো চাকরিই লাগবে!' };

  if (character.career.yearsAtJob < 1) {
    return { ok: false, text: 'চাকরিতে জয়েন কইরাই বেতন বাড়ানোর আবদার? মালিক তো খেদাইয়া দিবো!' };
  }

  if (character.career.performance < 55) {
    character.career.performance = Math.max(0, character.career.performance - 10);
    character.stats.happiness = Math.max(0, character.stats.happiness - 10);
    const scoldMsg = `মালিক তোমারে দেইখা চোখ রাঙাইয়া কইলো—"কাজে ফাঁকিবাজি মারোস, আবার বেতন বাড়াইতে আইছস?"`;
    character.history.push({ age: character.age, text: scoldMsg, tone: 'bad' });
    return { ok: false, text: scoldMsg };
  }

  const approved = character.career.performance >= 75 ? true : rng.chance(0.5);
  if (approved) {
    const boost = rng.rangeInt(15, 25);
    const baseAnnual = annualSalary(job, character.career.performance, character.career.tier ?? 0);
    const bonusMoney = Math.round(baseAnnual * (boost / 100));
    character.money += bonusMoney;
    character.stats.happiness = Math.min(100, character.stats.happiness + 15);
    const successMsg = `মালিক তোমার মেহনত দেইখা ${boost}% ইনক্রিমেন্টসহ ৳${bonusMoney.toLocaleString()} বোনাস দিলো! খুশিতে বুক ভইরা গেল!`;
    character.history.push({ age: character.age, text: successMsg, tone: 'good' });
    return { ok: true, text: successMsg };
  }

  character.stats.happiness = Math.max(0, character.stats.happiness - 5);
  const rejectMsg = `বস গম্ভীর হইয়া কইলো—"মার্কেটে মন্দা চলতাছে শোন, এহন এক পয়সাও বাড়ানো সম্ভব না, পরের বছর দেখুম।"`;
  character.history.push({ age: character.age, text: rejectMsg, tone: 'neutral' });
  return { ok: false, text: rejectMsg };
}

export function quitJob(character: Character): CareerOutcome & { quit: boolean } {
  if (!character.career.jobId) {
    return { quit: false, text: 'তোমার তো কোনো চাকরিই নাই, ছাড়বা কী?', tone: 'neutral' };
  }
  const job = JOB_BOARD.find((j) => j.id === character.career.jobId);
  character.career = { jobId: null, performance: 50, yearsAtJob: 0, tier: 0 };
  if (job) character.flags = character.flags.filter((f) => f !== job.flag);
  if (!character.flags.includes('unemployed')) character.flags.push('unemployed');
  return { quit: true, text: 'চাকরিতে ইস্তফা দিয়া দিলা! এহন নতুন লক্ষ্যে আগাইবার পালা!', tone: 'neutral' };
}

/**
 * Yearly maintenance: salary payday, years-at-job count, performance drift,
 * and the promotion / firing branches.
 */
export function tickCareer(character: Character, rng: RNG): CareerOutcome | null {
  if (!character.career.jobId) return null;
  const job = JOB_BOARD.find((j) => j.id === character.career.jobId);
  if (!job) return null;

  character.career.yearsAtJob += 1;
  if (character.career.yearsAtJob === 1) seedCoworkers(character, rng, 3);
  const pay = annualSalary(job, character.career.performance, character.career.tier ?? 0);
  applyStatEffects(character, { money: pay });

  const nextPerf = Math.max(0, Math.min(100, character.career.performance + rng.rangeInt(-5, 5)));
  character.career.performance = nextPerf;
  character.flags = character.flags.filter((f) => f !== 'perf_high' && f !== 'perf_low');
  if (nextPerf >= 80) character.flags.push('perf_high');
  else if (nextPerf <= 25) character.flags.push('perf_low');

  const ladder = careerLadder(job.id);
  const currentTier = character.career.tier ?? 0;
  const maxTier = ladder ? ladder.titles.length - 1 : 0;

  if (nextPerf >= 75 && currentTier < maxTier && rng.chance(0.3)) {
    const nextTier = Math.min(maxTier, currentTier + 1);
    character.career.tier = nextTier;
    character.career.performance = 62;
    const tierTitle = careerTitle(character);
    const nextMonthly = monthlySalary(job, 62, nextTier);
    const text = `পদোন্নতি! এহন তুমি ${tierTitle} (মাসে ≈৳${nextMonthly.toLocaleString()})!`;
    if (ladder?.fameFeed && nextTier > 0) {
      applyStatEffects(character, { fame: 12 + (nextTier - 1) * 6 });
    }
    return { text, tone: 'good' };
  }

  if (nextPerf <= 28 && character.career.yearsAtJob >= 1 && rng.chance(0.28)) {
    character.career = { jobId: null, performance: 50, yearsAtJob: 0, tier: 0 };
    character.flags = character.flags.filter((f) => f !== job.flag);
    if (!character.flags.includes('unemployed')) character.flags.push('unemployed');
    return { text: `${job.title} চাকরি থেইকা তোমারে বরখাস্ত করলো! এবার ঘুরে দাঁড়াইতে হইবো!`, tone: 'bad' };
  }

  return null;
}

/** Binding transition: terminate the character's current job immediately. */
export function fireFromJob(
  character: Character,
  reasonBn?: string,
): { fired: boolean; previousJobId: string | null; reasonBn?: string } {
  const prevId = character.career.jobId;
  if (!prevId) {
    return { fired: false, previousJobId: null, reasonBn };
  }
  const jobFlagSet = new Set(ALL_JOB_FLAGS);
  character.career = { jobId: null, performance: 50, yearsAtJob: 0, tier: 0 };
  character.flags = character.flags.filter(
    (f) => !jobFlagSet.has(f) && f !== 'perf_high' && f !== 'perf_low',
  );
  if (!character.flags.includes('unemployed')) {
    character.flags.push('unemployed');
  }
  return { fired: true, previousJobId: prevId, reasonBn };
}

/** Binding transition: promote the character on their current career ladder. */
export function promoteInCareer(character: Character): {
  promoted: boolean;
  tier: number;
  title: string;
} {
  if (!character.career.jobId) {
    return { promoted: false, tier: 0, title: '' };
  }
  const ladder = careerLadder(character.career.jobId);
  const currentTier = character.career.tier ?? 0;
  const maxTier = ladder ? ladder.titles.length - 1 : 0;
  const nextTier = Math.min(maxTier, currentTier + 1);
  character.career.tier = nextTier;
  character.career.performance = Math.min(100, Math.max(62, character.career.performance + 12));
  character.flags = character.flags.filter((f) => f !== 'perf_low');
  if (character.career.performance >= 80 && !character.flags.includes('perf_high')) {
    character.flags.push('perf_high');
  }
  if (ladder?.fameFeed && nextTier > currentTier) {
    applyStatEffects(character, { fame: 10 });
  }
  return { promoted: true, tier: nextTier, title: careerTitle(character) };
}

/** Binding transition: demote the character and drop performance. */
export function demoteInCareer(character: Character): { demoted: boolean; tier: number } {
  if (!character.career.jobId) {
    return { demoted: false, tier: 0 };
  }
  const nextTier = Math.max(0, (character.career.tier ?? 0) - 1);
  character.career.tier = nextTier;
  character.career.performance = Math.max(10, character.career.performance - 20);
  character.flags = character.flags.filter((f) => f !== 'perf_high');
  if (character.career.performance <= 25 && !character.flags.includes('perf_low')) {
    character.flags.push('perf_low');
  }
  return { demoted: true, tier: nextTier };
}

/** Binding transition: cleanly retire from active employment. */
export function retireFromCareer(character: Character): { retired: boolean } {
  const wasEmployed = Boolean(character.career.jobId);
  const jobFlagSet = new Set(ALL_JOB_FLAGS);
  character.career = { jobId: null, performance: 50, yearsAtJob: 0, tier: 0 };
  character.flags = character.flags.filter(
    (f) => !jobFlagSet.has(f) && f !== 'unemployed' && f !== 'perf_high' && f !== 'perf_low',
  );
  if (!character.flags.includes('retired')) {
    character.flags.push('retired');
  }
  return { retired: wasEmployed || character.flags.includes('retired') };
}

/** Binding transition: assign an explicit job directly from an event outcome. */
export function assignJobDirect(
  character: Character,
  jobId: string,
): { assigned: boolean; title: string } {
  if (!character.alive || isJailed(character)) {
    return { assigned: false, title: '' };
  }
  const job = JOB_BOARD.find((j) => j.id === jobId);
  if (!job) {
    return { assigned: false, title: '' };
  }
  const jobFlagSet = new Set(ALL_JOB_FLAGS);
  character.flags = character.flags.filter(
    (f) => !jobFlagSet.has(f) && f !== 'unemployed' && f !== 'retired',
  );
  character.career = { jobId: job.id, performance: 55, yearsAtJob: 0, tier: 0 };
  if (!character.flags.includes(job.flag)) {
    character.flags.push(job.flag);
  }
  return { assigned: true, title: job.title };
}
