import { describe, expect, it } from 'vitest';
import { EVENT_REGISTRY } from '@/content/events';
import { ALL_FALLBACK_EVENTS, getFallbackEvent } from '@/lib/ai/fallbackBank';
import { simulateLife } from '@/lib/engine/aging';
import { createCharacter } from '@/lib/engine/character';
import {
  getRecentEventIdSet,
  hasDeceased,
  hasLiving,
  isEmployed,
  recordEventInHistory,
} from '@/lib/engine/events/eligibility';
import {
  drawYearlyEventsFrom,
  EVENT_COOLDOWN_YEARS,
  resolveEventChoice,
} from '@/lib/engine/events/registry';
import { renderTemplate } from '@/lib/engine/events/template';
import {
  GENDER_LOCALIZE_DICTIONARY,
  getGenderTokens,
  localizeText,
} from '@/lib/engine/localize';
import { RNG } from '@/lib/engine/rng';
import type { Character, LifeEventDef } from '@/lib/engine/types';
import {
  CURRENT_SCHEMA_VERSION,
  defaultSaveState,
  deserializeState,
  migrateSave,
  serializeState,
} from '@/lib/save/schema';

const ALL_EVENTS: readonly LifeEventDef[] = [...EVENT_REGISTRY, ...ALL_FALLBACK_EVENTS];
const BY_ID = new Map<string, LifeEventDef>(ALL_EVENTS.map((e) => [e.id, e]));

const nfc = (s: string) => s.normalize('NFC');
const eventText = (ev: LifeEventDef): string =>
  nfc([ev.text, ...ev.choices.flatMap((c) => [c.text, c.outcomeText])].join(' '));

const BANNED_HYGIENE_PATTERNS: Array<[string, RegExp]> = [
  ['বোকাচোদা', /বোকাচোদা/u],
  ['বালের', /বালের/u],
  ['standalone বাল', /(?<![\u0980-\u09FF])বাল(?![\u0980-\u09FF])/u],
  ['জিউইশ', /জিউইশ/u],
  ['হস্তমৈথুন', /হস্তমৈথুন/u],
  ['মাস্টারবেশন', /মাস্টারবেশন/u],
  ['অন্ডকোষ/অণ্ডকোষ', /অ(?:ন্ড|ণ্ড)কোষ/u],
  ['গু-*', /গু-মুত|গু-মাখা|গু-এর|গু-বয়|গু-মানুষ|গু-মুখা|গু-বিজ্ঞানী|গু-ওয়াচিং|গু-খোর|গুয়া/u],
  ['প্যান্টের চেইন', /প্যান্টের\s*চেইন/u],
  ['হাগু', /হাগু/u],
  ['মুত/মুইতা', /(?<![\u0980-\u09FF])(?:মুত|মুইতা|মুততে|মুতের|মুতা-[\u0980-\u09FF]+)/u],
  ['পাদ', /(?<![\u0980-\u09FF])পাদ(?![\u0980-\u09FF])/u],
  ['চুদুর বুদুর', /চুদুর\s*বুদুর/u],
  ['লুচ্চা/লুচুমি/লুচ্ছামি', /লুচ্চা|লুচুমি|লুচ্ছামি/u],
  ['ন্যাংটা/উলংগ', /ন্যাংটা|উলংগ/u],
  ['হারামজাদা', /হারামজাদা/u],
  ['সেক্স/পর্ন/কোকোল্ড', /সেক্স|পর্ন|কোকোল্ড/u],
  ['নুনু/পাছা/হোগা', /নুনু|পাছা|হোগ[াু]/u],
  ['হিজড়া', /হিজ(?:ড়|ড়)া/u],
  ['শুয়োর/কুত্তা', /শু(?:য়|য়)োর|কুত্তা/u],
  ['লেডি-বয়', /লেডি-ব(?:য়|য়)/u],
  ['চটি বই', /চটি বই/u],
];

const WESTERN_LEAK_TOKENS = [
  'জুরি',
  'কনটেম্পট',
  'কন্টেম্প',
  'অ্যাটিক',
  'সুরডোভ',
  'সাওয়ারডো',
  'মারফি রেডিও',
  'কাঠবিড়াল',
  'jury',
  'attic',
  'sourdough',
].map(nfc);

const MALE_ONLY_ON_ANY_PATTERNS: Array<[string, RegExp]> = [
  ['লুঙ্গি', /লুঙ্গি/u],
  ['দাদু', /(?<![\u0980-\u09FF])দাদু(?![\u0980-\u09FF])/u],
  ['বুড়ি/বুড়ি', /বু(?:ড়ি|ড়ি)/u],
  ['ভদ্র পোলা', /ভদ্র\s*পোলা/u],
  ['ভাইয়া/ভাইয়া', /ভাই(?:য়া|য়া)/u],
  ['বউ', /(?<![\u0980-\u09FF])বউ(?![\u0980-\u09FF]|য়ের|য়ের)/u],
  ['পোলা standalone', /(?<![\u0980-\u09FF])পোলা(?:রা|রে|র|পাইন)?(?![\u0980-\u09FF])/u],
];

const GENERIC_OUTCOME = nfc('এই সিদ্ধান্তে তোর দিনডা একটু আরাম আর মজায় গেল');

const OFFICE_FIRING_RETIRE_RX =
  /(?:অফিসের ডেস্কে|অফিসের মিটিং|অফিসে প্রমোশন|অফিসের অ্যানুয়াল রিভিউ|অফিসের ফাইল|অফিসের শ্রমিক|অফিসের গালায়|অফিসের চাকরি|চাকরিটা আর থাকবো না|অফিস থিকা বরখাস্ত|অফিসের ১০ বছর পূর্তি|জেনারেল ম্যানেজার|ডাইরেক্টর পোস্ট|অ্যাপ্রাইজালের টাইম|হেডহান্টার|এনবিআর থিকা|ইনকাম ট্যাক্সের লাল নোটিশ|ট্যাক্স অডিটের নোটিশ)/u;
const SPOUSE_MARRIED_RX =
  /(?:তোর বউ|তোমার বউ|বউয়ের|বউয়ের|ওয়াইফি|ওয়াইফি|শ্বশুর-শাশুড়ি|শ্বশুরবাড়ি|হানিমুন|দাম্পত্য|ডিভোর্সের|বিয়ার ৫ বছর|বিয়ার ১০ বছর|বিয়ার ৫০ বছর|বিয়ের বর্ষপূর্তি|বিয়ের বার্ষিকী)/u;
const CHILD_GRANDCHILD_RX =
  /(?:তোর সন্তান|সন্তানরে কানাডা|পিটিএ ইলেকশন|অভিভাবক সভা|নাতি-নাতনি|নাতিরে|নাতনির|দত্তক)/u;
const ASSET_LOAN_RX =
  /(?:ফ্লাট জব্ধ|শেয়ার বাজার ধস|শেয়ার মার্কেট|জমিদার বাড়ি|নতুন গাড়ির পেছনের|ব্যাংক ও বিকাশ লোন|ফ্ল্যাটের মুরুব্বি)/u;

describe('Gate 2 — Event Hygiene, Sanitization & Localization', () => {
  it('contains 0 occurrences of banned profanity, slurs, or gross vulgarity', () => {
    const violations: string[] = [];
    for (const ev of ALL_EVENTS) {
      const txt = eventText(ev);
      for (const [label, rx] of BANNED_HYGIENE_PATTERNS) {
        if (rx.test(txt)) violations.push(`${ev.id}:${label}`);
      }
    }
    expect(violations).toEqual([]);
  }, 30_000);

  it('contains 0 Western/BitLife cultural leaks', () => {
    const violations: string[] = [];
    for (const ev of ALL_EVENTS) {
      const txt = eventText(ev).toLowerCase();
      for (const token of WESTERN_LEAK_TOKENS) {
        if (txt.includes(token.toLowerCase())) violations.push(`${ev.id}:${token}`);
      }
    }
    expect(violations).toEqual([]);
  }, 30_000);

  it('contains 0 generic boilerplate outcome sentences across all events', () => {
    const leaks = ALL_EVENTS.filter((ev) => eventText(ev).includes(GENERIC_OUTCOME)).map(
      (ev) => ev.id,
    );
    expect(leaks).toEqual([]);
  });

  it('contains 0 male-only Bangla tokens inside gender=any events', () => {
    const violations: string[] = [];
    for (const ev of ALL_EVENTS) {
      if (ev.gender && ev.gender !== 'any') continue;
      const txt = eventText(ev);
      for (const [label, rx] of MALE_ONLY_ON_ANY_PATTERNS) {
        if (rx.test(txt)) violations.push(`${ev.id}:${label}`);
      }
    }
    expect(violations).toEqual([]);
  }, 30_000);

  it('marks >= 85% of BOTH EVENT_REGISTRY and ALL_FALLBACK_EVENTS with oncePerLife: true', () => {
    const regPct = EVENT_REGISTRY.filter((e) => e.oncePerLife).length / EVENT_REGISTRY.length;
    const fbPct = ALL_FALLBACK_EVENTS.filter((e) => e.oncePerLife).length / ALL_FALLBACK_EVENTS.length;
    expect(regPct).toBeGreaterThanOrEqual(0.85);
    expect(fbPct).toBeGreaterThanOrEqual(0.85);
  });

  it('includes >= 40 authentic female-protagonist events spanning childhood through senior years', () => {
    const femaleEvents = ALL_EVENTS.filter((e) => e.gender === 'female');
    expect(femaleEvents.length).toBeGreaterThanOrEqual(40);
    for (const stage of ['childhood', 'teen', 'young-adult', 'adult', 'senior'] as const) {
      expect(femaleEvents.some((e) => e.category === stage), stage).toBe(true);
    }
  });

  it('100% of career/NBR, spouse/marriage, child/grandchild, and asset/loan keyword events have explicit gates', () => {
    const ungated: string[] = [];
    for (const ev of ALL_EVENTS) {
      const txt = eventText(ev);
      const hasGate = Boolean(
        ev.predicate ||
          (ev.requiredFlags && ev.requiredFlags.length > 0) ||
          (ev.relationshipState && ev.relationshipState.length > 0),
      );
      if (
        ev.id !== 'ya_mother_emotional_blackmail' &&
        (OFFICE_FIRING_RETIRE_RX.test(txt) ||
          SPOUSE_MARRIED_RX.test(txt) ||
          CHILD_GRANDCHILD_RX.test(txt) ||
          ASSET_LOAN_RX.test(txt)) &&
        !hasGate
      ) {
        ungated.push(ev.id);
      }
    }
    expect(ungated).toEqual([]);
  });

  it('lib/engine/localize.ts translates gender/religion tokens cleanly and overrides with live NPC names', () => {
    const { character: she } = createCharacter(11, { gender: 'female', religion: 'hinduism' });
    const { character: he } = createCharacter(12, { gender: 'male', religion: 'islam' });

    const femaleOut = localizeText(
      '{{youth}} {{title}} {{attire}} {{grandparent}} {{elder_spouse}} {{prayer_place}}',
      she,
    );
    expect(femaleOut).toBe('মাইয়া আপু শাড়ি দাদী বুড়া মন্দির');

    const maleOut = localizeText(
      '{{youth}} {{title}} {{attire}} {{grandparent}} {{elder_spouse}} {{prayer_place}}',
      he,
    );
    expect(maleOut).toBe('পোলা ভাই লুঙ্গি দাদু বুড়ি মসজিদ');

    // Named NPC beats role default
    const namedOut = renderTemplate('{{spouse}} আর {{attire}}', new RNG(1), { spouse: 'রাহিম' }, she);
    expect(namedOut).toBe('রাহিম আর শাড়ি');

    // All dictionary keys exist for both genders without unresolved {{...}}
    for (const key of Object.keys(GENDER_LOCALIZE_DICTIONARY)) {
      expect(getGenderTokens('male')[key as keyof typeof GENDER_LOCALIZE_DICTIONARY]).toBeTruthy();
      expect(getGenderTokens('female')[key as keyof typeof GENDER_LOCALIZE_DICTIONARY]).toBeTruthy();
      expect(localizeText(`{{${key}}}`, she)).not.toContain('{{');
    }
  });

  it('schema v4 & recentEventIds survive save/reload without allowing oncePerLife re-fires', () => {
    const { character, rng } = createCharacter(77);
    character.age = 35;
    recordEventInHistory(character, 'ad_job_fired_shock', 30);
    expect(character.recentEventIds).toContain('ad_job_fired_shock');

    const raw = serializeState(defaultSaveState(77, rng.getState(), character));
    const reloaded = deserializeState(raw);
    expect(reloaded.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(getRecentEventIdSet(reloaded.character).has('ad_job_fired_shock')).toBe(true);

    // Even if recentEventHistory is trimmed, recentEventIds keeps blocking oncePerLife
    reloaded.character.recentEventHistory = [];
    reloaded.character.career.jobId = 'software_dev';
    const drawn = drawYearlyEventsFrom(
      [BY_ID.get('ad_job_fired_shock')!],
      reloaded.character,
      rng,
    );
    expect(drawn).toEqual([]);

    // Legacy v3 save without recentEventIds migrates cleanly
    const legacyV3 = {
      schemaVersion: 3,
      savedAt: '2026-10-01T00:00:00.000Z',
      seed: 77,
      rngState: 1,
      character: { ...character, recentEventIds: undefined },
      pendingEvents: [],
      currentEventIndex: 0,
      familyTree: { selfId: 's', members: [], edges: [] },
    };
    const migrated = migrateSave(legacyV3);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.character.recentEventIds).toContain('ad_job_fired_shock');
  });
});

describe('Gate 2 — 200-Life Headless Invariant Audit', () => {
  const FATHER_LIVING_IDS = new Set([
    'ad_reconnect_parent',
    'ad_family_aging_parent_care',
    'ad_family_elder_pilgrimage',
    'ad_job_vs_business',
    'ya_father_business_shop',
  ]);
  const FATHER_DECEASED_IDS = new Set(['ad_family_sibling_property_split']);

  function checkFiredEventInvariants(
    ev: LifeEventDef,
    char: Character,
    seenOnce: Set<string>,
    lastSeenAge: Map<string, number>,
    violations: string[],
  ): void {
    // 1. oncePerLife never repeats
    if (ev.oncePerLife) {
      if (seenOnce.has(ev.id)) {
        violations.push(`repeatOncePerLife:${ev.id}@age${char.age}`);
      }
      seenOnce.add(ev.id);
    } else if (ev.category !== 'universal') {
      const prev = lastSeenAge.get(ev.id);
      if (prev !== undefined && char.age - prev < EVENT_COOLDOWN_YEARS) {
        violations.push(`cooldown<30:${ev.id}@age${char.age}(prev=${prev})`);
      }
      lastSeenAge.set(ev.id, char.age);
    }

    const txt = eventText(ev);

    // 2. Unemployed never get office/corporate/firing/NBR events
    if (!isEmployed(char) && OFFICE_FIRING_RETIRE_RX.test(txt) && !ev.requiredFlags?.includes('major_stem')) {
      violations.push(`unemployedLeak:${ev.id}@age${char.age}`);
    }

    // 3. Single / childless never get spouse/marriage/child/grandchild events
    const hasSpouse = hasLiving(char, 'spouse');
    const hasChild = char.relationships.some((r) => r.alive && r.relation === 'child');
    if (!hasSpouse && SPOUSE_MARRIED_RX.test(txt)) {
      violations.push(`singleSpouseLeak:${ev.id}@age${char.age}`);
    }
    if (!hasChild && CHILD_GRANDCHILD_RX.test(txt) && ev.id !== 'ya_mother_emotional_blackmail') {
      violations.push(`childlessLeak:${ev.id}@age${char.age}`);
    }

    // 4. Dead vs living parent checks
    if (!hasLiving(char, 'father') && FATHER_LIVING_IDS.has(ev.id)) {
      violations.push(`deadFatherCallLeak:${ev.id}@age${char.age}`);
    }
    if (!hasDeceased(char, 'father') && FATHER_DECEASED_IDS.has(ev.id)) {
      violations.push(`livingFatherInheritLeak:${ev.id}@age${char.age}`);
    }

    // 5. Raw template tokens never leak
    if (txt.includes('{{') || txt.includes('}}')) {
      violations.push(`rawToken:${ev.id}@age${char.age}`);
    }
  }

  it('simulates 200 diverse lives (employed/unemployed, single/married, bereaved/intact) with 0 invariant violations', () => {
    const violations: string[] = [];

    for (let i = 0; i < 200; i++) {
      const gender = i % 2 === 0 ? 'male' : 'female';
      const religion = i % 4 < 2 ? 'islam' : 'hinduism';
      const isSingleUnemployedCohort = i >= 100 && i < 150; // 50 explicitly unemployed & single/childless
      const isBereavedOrEmployedCohort = i >= 150;

      const { character, rng } = createCharacter(5000 + i, { gender, religion });
      const seenRegOnce = new Set<string>();
      const seenFbOnce = new Set<string>();
      const lastSeenAge = new Map<string, number>();

      for (let age = 0; age <= 95 && character.alive; age++) {
        character.age = age;

        // Enforce cohort fixtures dynamically so every life stress-tests the exact boundary
        if (isSingleUnemployedCohort) {
          character.career.jobId = null;
          character.relationships = character.relationships.filter(
            (r) => r.relation !== 'spouse' && r.relation !== 'partner' && r.relation !== 'dating' && r.relation !== 'child',
          );
          character.flags = character.flags.filter(
            (f) => !['has_spouse', 'has_partner', 'has_child', 'job_office', 'job_business'].includes(f),
          );
        } else if (isBereavedOrEmployedCohort && age === 35) {
          // Kill father at age 35 to test dead-father inheritance eligibility vs dead-NPC non-appearance
          const dad = character.relationships.find((r) => r.relation === 'father');
          if (dad) dad.alive = false;
        }

        const drawn = drawYearlyEventsFrom(EVENT_REGISTRY, character, rng);
        for (const ev of drawn) {
          checkFiredEventInvariants(ev, character, seenRegOnce, lastSeenAge, violations);
        }
        for (const ev of drawn) {
          const choice = rng.pick(ev.choices);
          resolveEventChoice(character, ev, choice.id, { rng });
        }

        const fb = getFallbackEvent({
          age,
          seed: 9000 + i * 200 + age,
          religion,
          character,
          recentEventIds: character.recentEventIds,
        });
        checkFiredEventInvariants(fb, character, seenFbOnce, new Map(), violations);
        recordEventInHistory(character, fb.id, age);
      }
    }

    expect(violations).toEqual([]);
  }, 30_000);

  it('full engine simulateLife(seed) remains deterministic and completes cleanly', () => {
    const a = simulateLife(1234);
    const b = simulateLife(1234);
    expect(a.age).toBe(b.age);
    expect(a.causeOfDeath).toBe(b.causeOfDeath);
    expect(a.recentEventIds).toEqual(b.recentEventIds);
  });
});
