export const MUSLIM_MALE_NAMES = [
  'আদনান',
  'তানভীর',
  'সাব্বির',
  'মেহেদী',
  'রফিক',
  'নাঈম',
  'জাহিদ',
  'সালমান',
  'ইমরান',
  'রুবেল',
  'সিদ্দিক',
  'ফারহান',
  'রাকীন',
  'তানজিম',
  'নাবিল',
  'মারুফ',
  'কাশেম',
  'কালা মানিক',
  'রমিজ',
  'শাকিল',
  'জুবায়ের',
  'ফাহিম',
  'হাসান',
  'মাহমুদ',
] as const;

export const MUSLIM_FEMALE_NAMES = [
  'নুসরাত',
  'মীম',
  'সাদিয়া',
  'রিয়া',
  'ফাহিমা',
  'ফারজানা',
  'নাদিয়া',
  'শিরিন',
  'আম্বিয়া',
  'মালিহা',
  'সাথী',
  'তানজিলা',
  'ফারিয়া',
  'জান্নাত',
  'সুমাইয়া',
  'আয়েশা',
  'আফসানা',
  'রাবেয়া',
  'ফাতেমা',
] as const;

export const MUSLIM_SURNAMES = [
  'রহমান',
  'হোসেন',
  'ইসলাম',
  'খান',
  'আহমেদ',
  'চৌধুরী',
  'সরকার',
  'মিয়া',
  'তালুকদার',
  'শিকদার',
  'বেপারী',
  'ভূঁইয়া',
  'মোল্লা',
  'উদ্দিন',
  'কাজী',
  'মজুমদার',
] as const;

export const HINDU_MALE_NAMES = [
  'কৌশিক',
  'দিপু',
  'অয়ন',
  'শুভ',
  'পার্থ',
  'জয়',
  'সৌরভ',
  'রাহুল',
  'অনীক',
  'প্রীতম',
  'সজীব',
  'অভিজিৎ',
  'সায়ন',
  'চিরঞ্জিত',
  'রবিন',
] as const;

export const HINDU_FEMALE_NAMES = [
  'প্রমা',
  'দীপা',
  'সূচনা',
  'ওর্পা',
  'মৌলী',
  'রূপসা',
  'নিশা',
  'ঝর্ণা',
  'শ্রাবণী',
  'পূজা',
  'তিথি',
  'অনন্যা',
  'দেবশ্রী',
  'প্রিয়াঙ্কা',
  'বর্ণালী',
] as const;

export const HINDU_SURNAMES = [
  'দাস',
  'পাল',
  'বিশ্বাস',
  'মণ্ডল',
  'রায়',
  'বণিক',
  'চক্রবর্তী',
  'সূত্রধর',
  'ঘোষ',
  'সেন',
  'দে',
  'ভৌমিক',
  'সাহা',
  'কর্মকার',
] as const;

export const CHRISTIAN_MALE_NAMES = [
  'রবার্ট',
  'জন',
  'পিটার',
  'মাইকেল',
  'অ্যান্থনি',
  'রোহান',
  'স্যামুয়েল',
  'ডেভিড',
  'গ্যাব্রিয়েল',
  'সাইমন',
  'ভিনসেন্ট',
  'অ্যালবার্ট',
] as const;

export const CHRISTIAN_FEMALE_NAMES = [
  'মারিয়া',
  'রোজি',
  'রিতা',
  'নিপা',
  'মেরি',
  'এঞ্জেলা',
  'সোফিয়া',
  'সিলভিয়া',
  'গ্রেস',
  'ন্যান্সি',
  'ক্রিস্টিনা',
  'ক্লারা',
] as const;

export const CHRISTIAN_SURNAMES = [
  'গমেজ',
  'রোজারিও',
  'কস্তা',
  "ডি'ক্রুজ",
  'পেরেরা',
  'পালমা',
  'রিবেরু',
  'টলেন্টিনো',
  'ফার্ন্দান্দেজ',
  'কোরাইয়া',
] as const;

export const BUDDHIST_MALE_NAMES = [
  'সুমন',
  'রতন',
  'প্রিয়',
  'অশোক',
  'তুষার',
  'অভয়',
  'বোধি',
  'জ্যোতি',
  'নিলয়',
  'উজ্জ্বল',
  'সৌমেন',
  'দীপঙ্কর',
] as const;

export const BUDDHIST_FEMALE_NAMES = [
  'প্রজ্ঞা',
  'মৈত্রী',
  'সুচরিতা',
  'তৃষা',
  'সুপর্ণা',
  'উর্মিলা',
  'রুপালী',
  'কৃপা',
  'পূর্বা',
  'চন্দ্রা',
  'সঙ্ঘমিত্রা',
  'নিবেদিতা',
] as const;

export const BUDDHIST_SURNAMES = [
  'বড়ুয়া',
  'চাকমা',
  'মারমা',
  'তঞ্চঙ্গ্যা',
  'সিংহ',
  'মুৎসুদ্দী',
  'দেওয়ান',
  'ত্রিপুরা',
  'খীসা',
  'ভিক্ষু',
] as const;

export interface ReligionNamePools {
  male: readonly string[];
  female: readonly string[];
  surnames: readonly string[];
}

export function religionNamePools(religion?: 'islam' | 'hinduism' | 'christianity' | 'buddhism'): ReligionNamePools {
  switch (religion) {
    case 'hinduism':
      return { male: HINDU_MALE_NAMES, female: HINDU_FEMALE_NAMES, surnames: HINDU_SURNAMES };
    case 'christianity':
      return { male: CHRISTIAN_MALE_NAMES, female: CHRISTIAN_FEMALE_NAMES, surnames: CHRISTIAN_SURNAMES };
    case 'buddhism':
      return { male: BUDDHIST_MALE_NAMES, female: BUDDHIST_FEMALE_NAMES, surnames: BUDDHIST_SURNAMES };
    case 'islam':
    default:
      return { male: MUSLIM_MALE_NAMES, female: MUSLIM_FEMALE_NAMES, surnames: MUSLIM_SURNAMES };
  }
}

// Aggregated lists for backward compatibility
export const MALE_NAMES = [
  ...MUSLIM_MALE_NAMES,
  ...HINDU_MALE_NAMES,
  ...CHRISTIAN_MALE_NAMES,
  ...BUDDHIST_MALE_NAMES,
] as const;
export const FEMALE_NAMES = [
  ...MUSLIM_FEMALE_NAMES,
  ...HINDU_FEMALE_NAMES,
  ...CHRISTIAN_FEMALE_NAMES,
  ...BUDDHIST_FEMALE_NAMES,
] as const;
export const SURNAMES = [
  ...MUSLIM_SURNAMES,
  ...HINDU_SURNAMES,
  ...CHRISTIAN_SURNAMES,
  ...BUDDHIST_SURNAMES,
] as const;
