import { describe, expect, it } from 'vitest';
import { EVENT_REGISTRY } from '@/content/events';
import {
  ALL_FALLBACK_EVENTS,
  getFallbackEvent,
  isFallbackEventContextEligible,
} from '@/lib/ai/fallbackBank';
import { createCharacter } from '@/lib/engine/character';
import type { LifeEventDef, Religion } from '@/lib/engine/types';

const ALL_EVENTS: readonly LifeEventDef[] = [...EVENT_REGISTRY, ...ALL_FALLBACK_EVENTS];
const BY_ID = new Map<string, LifeEventDef>();
for (const event of ALL_EVENTS) {
  BY_ID.set(event.id, event);
  for (const choice of event.choices) BY_ID.set(choice.id, event);
}

function eventText(event: LifeEventDef): string {
  return [event.text, ...event.choices.flatMap((choice) => [choice.text, choice.outcomeText])].join(' ');
}

function effectiveReligion(event: LifeEventDef): Religion | 'any' {
  if (event.religion && event.religion !== 'any') return event.religion;
  const flags = event.requiredFlags ?? [];
  if (flags.includes('religion_muslim')) return 'islam';
  if (flags.includes('religion_hindu')) return 'hinduism';
  if (flags.includes('religion_christian')) return 'christianity';
  if (flags.includes('religion_buddhist')) return 'buddhism';
  return 'any';
}

// These are intentionally gender-neutral despite containing a spouse word or
// a relative-in-law word that a crude text scan would flag.
const NEUTRAL_ALLOWLIST = new Set([
  'se_widowhood_kind', // authored as "বউ/স্বামী"
  'ad_romance_flirty_colleague_lunch', // "বস-এর বউ" is the boss's wife
  'se_birdwatching_sanctuary', // "আন্টির জামাই" is the aunt's son-in-law
  'se_spouse_care', // intentionally authored as "বুড়ির/বুড়ার" for either gender
]);

// High-confidence player-directed address leaks that were found in a full-text
// audit. Each regression is asserted to stay gone after the neutral rewrites.
const FIXED_PLAYER_ADDRESS_LEAKS: ReadonlyArray<readonly [string, RegExp]> = [
  ['ya_bank_loan_credit_card', /(স্যার|আপু)/u],
  ['ad_job_fired_shock', /ভাই,/u],
  ['ad_crime_numbers_dodge', /ভাই!/u],
  ['ad_finance_cousin_loan_request', /মামা,/u],
  ['ad_marriage_proposal', /(বাব্বু|দাদা,)/u],
  ['ad_fee_pay', /বাব্বু/u],
  ['ad_prize_proud', /বাব্বু/u],
  ['ad_politics_help', /বোবা-ভাই/u],
  ['ad_lifestyle_historic_home_restoration', /হেরিটেজ বাবু/u],
  ['hydro_share_harvest', /বিষ-মামা/u],
  ['dh_18_04', /(Senior|ভাই,)/iu],
  ['ya_cng_fare_meter', /মামা,/u],
  ['cng_walk_exercise', /গু-মামা/u],
  ['humble_dhakaiya_answer', /["“]\s*স্যার,/u],
  ['introduce_bravely', /হবু বউ/u],
  ['ya_first_job_interview', /ভাতিজা/u],
  ['ya_friend_debt_ghost', /["“]\s*মামা,/u],
  ['excuse_tight_budget', /["“]\s*মামা,/u],
  ['ya_overseas_visa_agency', /["“][^"”]*মামা!/u],
  ['burn_kabab_black', /["“][^"”]*মামা!/u],
  ['crush_salam_bhai', /["“]\s*মামা,/u],
  ['pass_tissue_note', /বমি-মামা/u],
  ['groupphoto_fun', /সর্দি-মামা/u],
  ['acne_toothpaste', /পুঁজ-মামা/u],
  ['beat_bus_driver', /হাগু-মামা/u],
  ['blame_gas_take_antacid', /মুতা-মামা/u],
  ['congratulate_warmly', /["“]\s*মামা,/u],
  ['frustrated_horn_bang', /ভাইয়া/u],
  ['teen_sakrain_fire_eating', /ভাতিজা/u],
  ['se_legacy_write', /দাদু/u],
  ['genealogy_chart', /দাদু/u],
  ['story_theatrical_voices', /দাদু/u],
  ['secret_sweaty_money', /বজ্জাত দাদু/u],
  ['roast_the_groom', /দাদু/u],
  ['donate_to_public_library', /লেজেন্ড দাদু/u],
  ['feed_daal_reward', /ভাইয়া/u],
  ['ad_boom_hold', /ভাইবা/u],
  ['ad_crime_refuse', /সৎ পোলার লাহান/u],
  ['ad_crime_help', /ভাইবা/u],
  ['gardenapp_nature', /পাগল ভাইবা/u],
  ['confess_honest_truth', /সৎ পোলার লাহান/u],
  ['promo_sabotage_rival', /গু-মাস্টার/u],
  ['property_generous_compromise', /মহান পোলার লাহান/u],
  ['guitar_gift_child', /বাপ হিসেবে/u],
  ['ad_romance_unplanned_pregnancy_talk', /সন্তানের বাপ/u],
  ['registry_bribe_refuse', /সৎ পোলার লাহান/u],
  ['tantrum_breathe', /আইনস্টাইনের হালাতো ভাই/u],
  ['library_card_take', /কুঁজো বুইড়া/u],
  ['babydance_shy', /ভদ্র পোলাপাইনের লাহান/u],
  ['cushion_coin_ask', /সৎ পোলার লাহান/u],
  ['comic_stealth', /কমিক কিং/u],
  ['se_downsize_stay', /ন্যাংটা বুইড়া/u],
  ['se_reading_lead', /লুচ্চা বুইড়া/u],
  ['se_sage_listen', /ভাইবা|ভায়াগ্রা/u],
  ['se_widow_memory', /ভাইবা|ভায়াগ্রা/u],
  ['techclass_stay', /ভালো পোলার লাহান|লুচ্চা বুইড়া/u],
  ['crush_smile', /ফইন্নি রোমিও/u],
  ['dh_18_05_b', /আমি তো এখনো পোলা/u],
  ['ya_street_fuchka_challenge', /বাপের বেটা/u],
  ['fuchka_sensible_mild', /হাফ-লেডিস/u],
  ['child_exam_math_fail', /নবাবের ব্যাটা/u],
  ['aim_bullseye_marble', /চুদির ভাই/u],
  ['miss_marble_dust', /গু-মামা/u],
  ['brave_laugh', /বংশের পোলা/u],
  ['infant_chilli_bite', /চকলেট ভাইবা/u],
  ['feed_daal_reward', /পিজিয়ন কিং/u],
  ['clown_mirror_laugh', /জোকার ব্যাটা/u],
  ['eavesdrop_in_laws_gossip', /খিটখিটে বুইড়া/u],
  ['strip_oil_massage_crow', /ল্যান্ডিং প্যাড ভাইবা/u],
  ['line_patience', /ভদ্র পোলার লাহান/u],
  ['kacchi_bhai_treat', /বাপের বেটা/u],
  ['excuse_tight_budget', /আইনস্টাইনের হালাতো ভাই/u],
  ['hug_mother_promise', /মাইয়া আনো/u],
  ['claim_insurance_calmly', /ভদ্র পোলার লাহান/u],
  ['se_pension_steady', /বুইড়া/u],
  ['techclass_stay', /লুচ্চা বৃদ্ধ/u],
  ['se_birdwatching_sanctuary', /লুচ্চা বৃদ্ধ/u],
  ['politely_decline_card', /লুচ্চা হালায়/u],
  ['infant_birth_dhaka', /হালায়/u],
  ['teen_science_fair', /হালায়/u],
  ['ya_uni_freshman', /হালায়/u],
];

// Valid reactions to a third party, never a nickname for the player.
const PLAYER_NICKNAME_ALLOWLIST = new Set<string>([]);
const PLAYER_NICKNAME_PATTERN = /"[^"]*-(?:মামা|ভাই|বাবু|দাদা|আপু|স্যার)"/u;

// Only Bangla-block characters, digits, whitespace, punctuation/symbols and
// explicit Bangla conjunct format characters may remain in player-facing copy.
const BANGLA_ONLY = /^[\u0980-\u09FF0-9\s\u200C\u200D\p{P}\p{S}]*$/u;
const MIXED_SCRIPT_MARKERS = [/<\/Tone>/iu, /উপre/u, /মyধ্যে/u, /\uFFFD/u];
const PLACEHOLDER = /\{\{[^}]+\}\}|\$\{[^}]+\}/gu;

function playerFacingText(event: LifeEventDef): string {
  return eventText(event).replace(PLACEHOLDER, '');
}

const STRONG_MALE_PATTERNS = [
  /তোর বউ/u,
  /তোমার বউ/u,
  /ওয়াইফি/u,
  /ওয়াইফি/u,
  /বউয়ের ব্রা/u,
  /বউয়ের ব্রা/u,
  /শ্বশুর-শাশুড়ি/u,
  /পোলার\s*লাহান/u,
  /পোলাপাইনের\s*লাহান/u,
  /বাপের\s*বেটা/u,
  /ভাইবা/u,
  /ভায়াগ্রা|ভায়াগ্রা/u,
  /বংশের\s*পোলা/u,
  /কমিক\s*কিং/u,
  /পিজিয়ন\s*কিং/u,
  /জোকার\s*ব্যাটা/u,
  /নবাবের\s*ব্যাটা/u,
  /চুদির\s*ভাই/u,
  /হাফ-লেডিস/u,
  /সন্তানের\s*বাপ/u,
  /বাপ\s*হিসেবে/u,
  /আইনস্টাইনের\s*হালাতো\s*ভাই/u,
  /ফইন্নি\s*রোমিও/u,
  /গু-মাস্টার/u,
  /মহান\s*পোলা/u,
  /সৎ\s*পোলা/u,
  /ভদ্র\s*পোলা/u,
  /ভালো\s*পোলা/u,
  /কাজের\s*পোলাই/u,
  /তোর\s*বুড়ি/u,
  /বউয়ের\s*লগে|বউয়ের\s*লগে/u,
  /বুড়ি\s*তোরে/u,
  /বুড়ি\s*তোর\s/u,
];

const ISLAM_PATTERNS = [
  /ঈদ/u,
  /কোরবানি/u,
  /কোরবানির/u,
  /মসজিদ/u,
  /নামাজ/u,
  /আজান/u,
  /রোজার মাসে/u,
  /শবে বরাত/u,
  /ইফতার/u,
];

const HINDU_PATTERNS = [
  /দুর্গাপূজা/u,
  /জন্মাষ্টমী/u,
  /শ্রীকৃষ্ণ/u,
  /মন্দির/u,
  /ধুনুচি/u,
  /শাঁখারীবাজার/u,
];

describe('Audit — text-level identity tagging', () => {
  it('every strongly male-voiced event is tagged gender=male', () => {
    const leaks = ALL_EVENTS.filter((event) => {
      if (NEUTRAL_ALLOWLIST.has(event.id)) return false;
      return STRONG_MALE_PATTERNS.some((pattern) => pattern.test(eventText(event)));
    })
      .filter((event) => event.gender !== 'male')
      .map((event) => event.id);

    expect(leaks).toEqual([]);
  });

  it('the specific events fixed in this pass keep their male tag', () => {
    const fixedMaleIds = [
      'ad_career_burnout_sabbatical',
      'adult_child_school_bribe',
      'adult_ancestral_land_dispute',
      'adult_share_market_crash',
      'adult_midlife_gym_crush',
      'adult_in_laws_extended_stay',
      'adult_pension_scheme_dps',
      'adult_tax_audit_notice',
      'senior_spoil_grandkids',
      'senior_arthritis_knee_pain',
      'senior_hearing_aid_adjustment',
      'senior_granddaughter_wedding_gift',
      'senior_scam_call_lottery',
      'senior_cataract_eye_surgery',
      'senior_old_photo_album',
      'ad_empty_nest',
      'se_golden_wedding_jubilee',
      'senior_golden_anniversary',
      'ya_dating_dhanmondi_lake',
      'ya_matchmaker_proposal_ghotok',
      'ya_dating_boat_buriganga',
      'ya_wedding_kabin_bargain',
    ];
    for (const id of fixedMaleIds) {
      expect(BY_ID.get(id)?.gender, `${id} must be male-only`).toBe('male');
    }
  });

  it('every Islamic cultural event is tagged for Islam', () => {
    const leaks = ALL_EVENTS.filter((event) =>
      ISLAM_PATTERNS.some((pattern) => pattern.test(eventText(event))),
    )
      .filter((event) => effectiveReligion(event) !== 'islam')
      .map((event) => event.id);

    expect(leaks).toEqual([]);
  });

  it('every Hindu cultural event is tagged for Hinduism', () => {
    const leaks = ALL_EVENTS.filter((event) =>
      HINDU_PATTERNS.some((pattern) => pattern.test(eventText(event))),
    )
      .filter((event) => effectiveReligion(event) !== 'hinduism')
      .map((event) => event.id);

    expect(leaks).toEqual([]);
  });

  it('the formerly universal Eid/festival event no longer names a specific faith', () => {
    expect(eventText(BY_ID.get('dh_22_06')!)).not.toMatch(/ঈদ/u);
  });

  it('no event uses the male-coded হালা vocative', () => {
    const leaks = ALL_EVENTS.filter((event) =>
      /হালা|হালায়|হালায়/u.test(eventText(event)),
    ).map((event) => event.id);
    expect(leaks).toEqual([]);
  });

  it('gender-neutral events avoid male-only clothing and spouse labels', () => {
    const patterns = [/লুঙ্গি/u, /বুইড়া/u, /লুচ্চা\s*বৃদ্ধ/u, /ন্যাংটা\s*বৃদ্ধ/u];
    const leaks = ALL_EVENTS.filter((event) => !event.gender || event.gender === 'any')
      .filter((event) => patterns.some((pattern) => pattern.test(eventText(event))))
      .map((event) => event.id);
    expect(leaks).toEqual([]);
  });
});

describe('Audit — player-directed address and script integrity', () => {
  it('keeps every confirmed gendered-address leak fixed', () => {
    const leaks: string[] = [];
    for (const [id, pattern] of FIXED_PLAYER_ADDRESS_LEAKS) {
      const event = BY_ID.get(id);
      if (!event) {
        leaks.push(`${id}: missing event`);
        continue;
      }
      if (pattern.test(eventText(event))) leaks.push(id);
    }
    expect(leaks).toEqual([]);
  });

  it('never gives the player a gendered nickname', () => {
    const leaks = ALL_EVENTS.filter((event) => {
      if (PLAYER_NICKNAME_ALLOWLIST.has(event.id)) return false;
      return PLAYER_NICKNAME_PATTERN.test(eventText(event));
    }).map((event) => event.id);
    expect(leaks).toEqual([]);
  });

  it('writes every player-facing string in Bangla Unicode script', () => {
    const leaks = ALL_EVENTS.filter((event) => !BANGLA_ONLY.test(playerFacingText(event))).map(
      (event) => event.id,
    );
    expect(leaks).toEqual([]);
  });

  it('contains no broken mixed-script markers', () => {
    const leaks = ALL_EVENTS.filter((event) =>
      MIXED_SCRIPT_MARKERS.some((pattern) => pattern.test(eventText(event))),
    ).map((event) => event.id);
    expect(leaks).toEqual([]);
  });
});

describe('Audit — fallback isolation at runtime', () => {
  it('honours the explicit religion field even when only a religion is supplied', () => {
    const islamOnlyEvent = BY_ID.get('adult_daughter_wedding_arrangements')!;
    expect(islamOnlyEvent.religion).toBe('islam');
    expect(isFallbackEventContextEligible(islamOnlyEvent, { religion: 'hinduism' })).toBe(false);
    expect(isFallbackEventContextEligible(islamOnlyEvent, { religion: 'islam' })).toBe(true);
  });

  it('honours gender tags when a character is supplied', () => {
    const maleOnlyEvent = BY_ID.get('ya_dating_dhanmondi_lake')!;
    const { character: she } = createCharacter(7, { gender: 'female', religion: 'islam' });
    const { character: he } = createCharacter(7, { gender: 'male', religion: 'islam' });
    expect(isFallbackEventContextEligible(maleOnlyEvent, { character: she })).toBe(false);
    expect(isFallbackEventContextEligible(maleOnlyEvent, { character: he })).toBe(true);
  });

  it('never draws a male-only or opposite-faith fallback event across all four identities', () => {
    const maleOnlyIds = new Set(ALL_EVENTS.filter((e) => e.gender === 'male').map((e) => e.id));
    const islamOnlyIds = new Set(
      ALL_EVENTS.filter((e) => effectiveReligion(e) === 'islam').map((e) => e.id),
    );
    const hinduOnlyIds = new Set(
      ALL_EVENTS.filter((e) => effectiveReligion(e) === 'hinduism').map((e) => e.id),
    );

    const violations: string[] = [];
    let seed = 0;
    for (const religion of ['islam', 'hinduism', 'christianity', 'buddhism'] as const) {
      for (const gender of ['male', 'female'] as const) {
        const { character } = createCharacter(seed, { gender, religion });
        const recentEventIds: string[] = [];
        for (let age = 0; age <= 110; age++) {
          character.age = age;
          const event = getFallbackEvent({
            age,
            seed: seed + age,
            religion,
            character,
            recentEventIds,
          });
          if (maleOnlyIds.has(event.id) && gender !== 'male') {
            violations.push(`gender:${event.id}@${age} ${gender}/${religion}`);
          }
          if (islamOnlyIds.has(event.id) && religion !== 'islam') {
            violations.push(`islam:${event.id}@${age} ${gender}/${religion}`);
          }
          if (hinduOnlyIds.has(event.id) && religion !== 'hinduism') {
            violations.push(`hindu:${event.id}@${age} ${gender}/${religion}`);
          }
          recentEventIds.push(event.id);
        }
        seed += 100;
      }
    }

    expect(violations).toEqual([]);
  });
});
