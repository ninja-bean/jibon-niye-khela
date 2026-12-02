import type { Gender, Religion } from './types';

export type ReligionFlag =
  | 'religion_muslim'
  | 'religion_hindu'
  | 'religion_christian'
  | 'religion_buddhist';

export interface ReligionCopy {
  religion: Religion;
  religionLabelBn: string;
  religionFlag: ReligionFlag;
  /** Parent labels matching Bangladeshi cultural usage per faith. */
  father: string;
  mother: string;
  /** Worship venue & action copy (used in Health / Spiritual tab & prompt/template localization). */
  worshipPlace: string;
  prayerPlaceShort: string;
  worshipSectionTitle: string;
  worshipButtonLabel: string;
  worshipActionOutcome: (karmaGain: number, happyGain: number) => string;
  /** Pilgrimage, festival & cultural blessing tokens. */
  pilgrimage: string;
  pilgrimageWish: string;
  guardianBlessing: string;
  festival: string;
  birthBlessing: string;
  babyBlessingExclamation: string;
  /** Marriage, ritual & divorce copy. */
  weddingVenue: string;
  weddingRitual: string;
  marriageAuthorityShort: string;
  underageMarriageStop: string;
  simpleCeremonyRite: string;
  familyCeremonyRite: string;
  grandHallCeremonyRite: string;
  divorceTerm: string;
  divorceNarrative: (partnerName: string, settlement: number) => string;
  /** Death, funeral, high-fame & end-of-life display copy (never leak Islamic strings into non-Muslim runs). */
  deathFuneral: string;
  deceasedTitle: string;
  endOfLifeMoneyLabel: string;
  highFameRank: string;
}

export const RELIGION_COPY: Record<Religion, ReligionCopy> = {
  islam: {
    religion: 'islam',
    religionLabelBn: 'ইসলাম',
    religionFlag: 'religion_muslim',
    father: 'আব্বা',
    mother: 'আম্মা',
    worshipPlace: 'বায়তুল মোকাররম / পাড়ার মসজিদ',
    prayerPlaceShort: 'মসজিদ',
    worshipSectionTitle: 'ইবাদত ও আধ্যাত্মিকতা',
    worshipButtonLabel: 'বায়তুল মোকাররম ও পাড়ার মসজিদে নামাজ ও খাস দোয়া (কর্ম ও সুখ বাড়বে)',
    worshipActionOutcome: (karmaGain, happyGain) =>
      `বায়তুল মোকাররম ও পাড়ার মসজিদে খুশুখুজুর লগে নামাজ আদায় করলা এবং দেশ ও পরিবারের জন্য খাস দোয়া করলা। অন্তরে গভীর প্রশান্তি নেমে আসলো! (+${karmaGain} কর্ম, +${happyGain} সুখ)`,
    pilgrimage: 'হজ ও ওমরাহ',
    pilgrimageWish: 'হজের নিয়ত',
    guardianBlessing: 'ইনশাল্লাহ',
    festival: 'ঈদ',
    birthBlessing:
      'পাড়ার মুরব্বিরা কইলো—"মাশাল্লাহ, এক্কেরে চাঁদের টুকরা, তয় চিল্লাচিল্লি দেখলে মনে হয় আস্ত সাইরেন!"',
    babyBlessingExclamation: 'আলহামদুলিল্লাহ!',
    weddingVenue: 'কাজী অফিস / কমিউনিটি সেন্টার',
    weddingRitual: 'আকদ ও ওলিমা',
    marriageAuthorityShort: 'কাজী সাব',
    underageMarriageStop: 'বিয়া করার বয়স ১৮ হওয়ার আগে কাজী অফিস তোমারে খেদাইয়া দিবো!',
    simpleCeremonyRite: 'পরদিন কাজী অফিসে হাজির হইয়া আনুষ্ঠানিকভাবে আকদ ও নিকাহ সম্পন্ন হইলো!',
    familyCeremonyRite:
      'কাজী অফিস ও পারিবারিক মহফিলের পর আকদ ও ওলিমার মাধ্যমে ধুমধামে বিয়া সম্পন্ন হইলো!',
    grandHallCeremonyRite:
      'পুরান ঢাকার অভিজাত কমিউনিটি সেন্টারে শত শত অতিথির উপস্থিতিতে আকদ, ওলিমা ও মহা-আয়োজনে বিয়া সম্পন্ন হইলো!',
    divorceTerm: 'তালাক / বিচ্ছেদ',
    divorceNarrative: (partnerName, settlement) =>
      `কাজী অফিসে গিয়া ${partnerName}-এর লগে তালাকের কাগজ সই করলা। দেনমোহর আর দেনা-পাওনা বাবদ ৳${settlement} পরিশোধ কইরা তোমরা আলাদা হইয়া গেলা।`,
    deathFuneral: 'আজিমপুর কবরস্থানে জানাজা ও দাফন',
    deceasedTitle: 'মরহুম / পরলোকগত',
    endOfLifeMoneyLabel: 'ওপারে যাওয়ার আগে হাতে-গণা টাকা',
    highFameRank: 'মহল্লার ডন ও খলিফা',
  },
  hinduism: {
    religion: 'hinduism',
    religionLabelBn: 'হিন্দুধর্ম',
    religionFlag: 'religion_hindu',
    father: 'বাবা',
    mother: 'মা',
    worshipPlace: 'ঢাকেশ্বরী মন্দির / কালীমন্দির',
    prayerPlaceShort: 'মন্দির',
    worshipSectionTitle: 'পূজা-অর্চনা ও ধর্মীয় আচার',
    worshipButtonLabel: 'ঢাকেশ্বরী মন্দির / কালীমন্দিরে পূজা ও পুষ্পাঞ্জলি (কর্ম ও সুখ বাড়বে)',
    worshipActionOutcome: (karmaGain, happyGain) =>
      `ঢাকেশ্বরী মন্দিরে গিয়া ভক্তিভরে প্রণাম করলা ও পুষ্পাঞ্জলি দিলা। অন্তরে গভীর আত্মিক শান্তি পাইলা! (+${karmaGain} কর্ম, +${happyGain} সুখ)`,
    pilgrimage: 'তীর্থযাত্রা (কাশী/গয়া)',
    pilgrimageWish: 'তীর্থযাত্রার মানত',
    guardianBlessing: 'ভগবানের কৃপায়',
    festival: 'পূজা',
    birthBlessing:
      'পাড়ার মুরব্বিরা উলুধ্বনি দিয়া কইলো—"ভগবানের কী লীলা, ফুটফুটে একখান চাঁদের লাহান বাচ্চা, তয় চিল্লাচিল্লিতে পুরা বাড়ি কাঁপাইতাছে!"',
    babyBlessingExclamation: 'হরিবোল!',
    weddingVenue: 'বিয়ের মণ্ডপ / সাতপাক',
    weddingRitual: 'শুভদৃষ্টি ও মালাবদল',
    marriageAuthorityShort: 'পুরোহিত মশাই ও মুরব্বিরা',
    underageMarriageStop: '১৮ বছর পূর্ণ হওয়ার আগে বিয়ের পিঁড়িতে বসতে গেলে মুরব্বিরাই তোমারে থামায়া দিবো!',
    simpleCeremonyRite: 'আদালতের রেজিস্ট্রারের সামনে সই-সাবুদ আর আংটি বদলে সাদামাটা বিয়ে সম্পন্ন হইলো!',
    familyCeremonyRite:
      'বিয়ের মণ্ডপে শাঁখ, উলুধ্বনি, শুভদৃষ্টি ও মালাবদলের পর সাত পাকে বাঁধা পড়লো সংসার!',
    grandHallCeremonyRite:
      'রাজকীয় বিয়ের মণ্ডপ ও কনভেনশন হলে ঢাক-ঢোল, শুভদৃষ্টি, মালাবদল আর বিশাল প্রীতিভোজের মধ্য দিয়া সাত পাকে বিয়া সম্পন্ন হইলো!',
    divorceTerm: 'বিবাহ বিচ্ছেদ',
    divorceNarrative: (partnerName, settlement) =>
      `পারিবারিক আদালত ও মুরব্বিদের উপস্থিতিতে ${partnerName}-এর লগে বিবাহ বিচ্ছেদের কাগজ সই করলা। খোরপোশ ও দেনা-পাওনা বাবদ ৳${settlement} মিটাইয়া আলাদা হইলা।`,
    deathFuneral: 'পোস্তগোলা শ্মশানে শেষকৃত্য ও দাহ',
    deceasedTitle: 'স্বর্গীয় / পরলোকগত',
    endOfLifeMoneyLabel: 'ওপারে যাওয়ার আগে হাতে-গণা টাকা',
    highFameRank: 'মহল্লার প্রাণ ও গণ্যমান্য ব্যক্তিত্ব',
  },
  christianity: {
    religion: 'christianity',
    religionLabelBn: 'খ্রিস্টধর্ম',
    religionFlag: 'religion_christian',
    father: 'বাবা',
    mother: 'মা',
    worshipPlace: 'তেজগাঁও গির্জা',
    prayerPlaceShort: 'গির্জা',
    worshipSectionTitle: 'প্রার্থনা ও গির্জা',
    worshipButtonLabel: 'তেজগাঁও গির্জায় প্রার্থনা ও মোমবাতি প্রজ্বলন (কর্ম ও সুখ বাড়বে)',
    worshipActionOutcome: (karmaGain, happyGain) =>
      `তেজগাঁও গির্জায় গিয়া নীরবে প্রার্থনা করলা আর শান্তির মোমবাতি জ্বালাইলা। মনটা বেশ প্রশান্ত হইলো! (+${karmaGain} কর্ম, +${happyGain} সুখ)`,
    pilgrimage: 'জেরুজালেম / ভ্যাটিকান তীর্থ',
    pilgrimageWish: 'তীর্থযাত্রার মানত',
    guardianBlessing: 'ঈশ্বরের কৃপায়',
    festival: 'বড়দিন',
    birthBlessing:
      'পাড়া-পড়শিরা আশীর্বাদ কইরা কইলো—"ঈশ্বরের অশেষ কৃপায় এক্কেরে দেবশিশুর লাহান বাচ্চা, তয় চিল্লাচিল্লি শুনলে পুরা মহল্লা জাগিয়া উঠে!"',
    babyBlessingExclamation: 'ঈশ্বরের কৃপায়!',
    weddingVenue: 'গির্জা (চার্চ ওয়েডিং)',
    weddingRitual: 'আংটি বদল ও শপথ',
    marriageAuthorityShort: 'ফাদার ও নিবন্ধক',
    underageMarriageStop: '১৮ বছরের আগে চার্চ বা রেজিস্ট্রি অফিসে বিয়ের অনুমতি কোনোভাবেই মিলবো না!',
    simpleCeremonyRite: 'বিবাহ নিবন্ধন অফিসে সই-সাবুদ আর ছোট্ট আংটি বদলের মাধ্যমে সাদামাটা বিয়ে সম্পন্ন হইলো!',
    familyCeremonyRite:
      'তেজগাঁও গির্জায় ফাদারের আশীর্বাদ, আংটি বদল ও শপথ পাঠের পর পরিবারের সবার সাথে বিয়া সম্পন্ন হইলো!',
    grandHallCeremonyRite:
      'গির্জায় চার্চ ওয়েডিং ও শপথ শেষে বিলাসবহুল কনভেনশন হলে কেক কাটা, সংগীত ও জমকালো ভোজের মাধ্যমে বিয়া সম্পন্ন হইলো!',
    divorceTerm: 'বিবাহ বিচ্ছেদ',
    divorceNarrative: (partnerName, settlement) =>
      `আইনজীবীর মাধ্যমে আদালতে ${partnerName}-এর লগে বিবাহ বিচ্ছেদ চূড়ান্ত করলা। ভরণপোষণ ও সমঝোতা বাবদ ৳${settlement} পরিশোধ কইরা নতুন পথে পা বাড়াইলা।`,
    deathFuneral: 'খ্রিস্টান কবরস্থানে প্রার্থনা ও সমাধি',
    deceasedTitle: 'পরলোকগত',
    endOfLifeMoneyLabel: 'ওপারে যাওয়ার আগে হাতে-গণা টাকা',
    highFameRank: 'মহল্লার প্রাণ ও গণ্যমান্য ব্যক্তিত্ব',
  },
  buddhism: {
    religion: 'buddhism',
    religionLabelBn: 'বৌদ্ধধর্ম',
    religionFlag: 'religion_buddhist',
    father: 'বাবা',
    mother: 'মা',
    worshipPlace: 'ধর্মরাজিক বৌদ্ধ বিহার',
    prayerPlaceShort: 'বিহার',
    worshipSectionTitle: 'ধ্যান, শ্রদ্ধা ও বৌদ্ধ বিহার',
    worshipButtonLabel: 'ধর্মরাজিক বৌদ্ধ বিহারে প্রার্থনা ও প্রদীপ প্রজ্বলন (কর্ম ও সুখ বাড়বে)',
    worshipActionOutcome: (karmaGain, happyGain) =>
      `ধর্মরাজিক বৌদ্ধ বিহারে গিয়া প্রদীপ জ্বালাইলা আর নীরবে ধ্যান ও মৈত্রী প্রার্থনা করলা। মন-প্রাণ ভইরা গেলো! (+${karmaGain} কর্ম, +${happyGain} সুখ)`,
    pilgrimage: 'বুদ্ধগয়া ও লুম্বিনী তীর্থ',
    pilgrimageWish: 'তীর্থযাত্রার মানত',
    guardianBlessing: 'বুদ্ধের আশীর্বাদে',
    festival: 'বুদ্ধ পূর্ণিমা',
    birthBlessing:
      'মুরব্বিরা মৈত্রী আশীর্বাদ দিয়া কইলো—"অপূর্ব শান্ত একখান মুখ, তয় কান্নার আওয়াজ শুনলে মনে হয় পাড়ার সব পাখি ডাইকা উঠলো!"',
    babyBlessingExclamation: 'সাধু! সাধু!',
    weddingVenue: 'বৌদ্ধ বিহার ও সামাজিক অনুষ্ঠান',
    weddingRitual: 'মঙ্গলসূত্র ও আশীর্বাদ',
    marriageAuthorityShort: 'ভান্তে ও সমাজপতিরা',
    underageMarriageStop: '১৮ বছর পূর্ণ হওয়ার আগে বিয়ের পিঁড়িতে বসতে গেলে সমাজপতিরা তোমারে নিষেধ করবো!',
    simpleCeremonyRite: 'কোর্ট রেজিস্ট্রি ও প্রবীণদের মঙ্গলাশীর্র্বাদে সাদামাটাভাবে বিয়া সম্পন্ন হইলো!',
    familyCeremonyRite:
      'বৌদ্ধ বিহারে মঙ্গলসূত্র পাঠ, পবিত্র সুতা বাঁধা ও মুরব্বিদের আশীর্বাদে পারিবারিকভাবে বিয়া সম্পন্ন হইলো!',
    grandHallCeremonyRite:
      'ধর্মীয় মঙ্গলসূত্র ও আশীর্বাদ শেষে জাঁকজমকপূর্ণ কনভেনশন হলে শত শত অতিথির প্রীতিভোজের মধ্য দিয়া বিয়া সম্পন্ন হইলো!',
    divorceTerm: 'বিবাহ বিচ্ছেদ',
    divorceNarrative: (partnerName, settlement) =>
      `সামাজিক ও পারিবারিক আদালতের মাধ্যমে ${partnerName}-এর লগে বিবাহ বিচ্ছেদ নিষ্পত্তি করলা। সমঝোতা বাবদ ৳${settlement} মিটাইয়া দুজনে আলাদা হইলা।`,
    deathFuneral: 'বৌদ্ধ রীতিতে অন্ত্যেষ্টিক্রিয়া',
    deceasedTitle: 'পরলোকগত',
    endOfLifeMoneyLabel: 'ওপারে যাওয়ার আগে হাতে-গণা টাকা',
    highFameRank: 'মহল্লার প্রাণ ও গণ্যমান্য ব্যক্তিত্ব',
  },
};

export const ALL_RELIGIONS: readonly Religion[] = ['islam', 'hinduism', 'christianity', 'buddhism'];

export const ALL_RELIGION_FLAGS: readonly ReligionFlag[] = [
  'religion_muslim',
  'religion_hindu',
  'religion_christian',
  'religion_buddhist',
];

export function religionCopyFor(religion?: Religion | string): ReligionCopy {
  if (religion && religion in RELIGION_COPY) {
    return RELIGION_COPY[religion as Religion];
  }
  return RELIGION_COPY.islam;
}

export function religionFlagFor(religion?: Religion): ReligionFlag {
  return religionCopyFor(religion).religionFlag;
}

export function spouseLabelFor(partnerGender?: Gender, playerGender?: Gender): string {
  const effectivePartnerGender =
    partnerGender ?? (playerGender === 'male' ? 'female' : playerGender === 'female' ? 'male' : undefined);
  if (effectivePartnerGender === 'female') return 'বউ';
  if (effectivePartnerGender === 'male') return 'স্বামী';
  return 'জীবনসঙ্গী';
}
