import { describe, expect, it } from 'vitest';
import {
  BUDDHIST_FEMALE_NAMES,
  BUDDHIST_MALE_NAMES,
  BUDDHIST_SURNAMES,
  CHRISTIAN_FEMALE_NAMES,
  CHRISTIAN_MALE_NAMES,
  CHRISTIAN_SURNAMES,
} from '@/content/names';
import { buildFuneralEvent } from '@/content/events/funeral';
import { DEFAULT_SCHOOLS, SCHOOLS } from '@/content/education/schools';
import { ageNonFamilyNpcs, ageUp, killCharacter } from '@/lib/engine/aging';
import { createCharacter } from '@/lib/engine/character';
import { resolveEventChoice } from '@/lib/engine/events/registry';
import { commitCrime, tickCrime } from '@/lib/engine/events/categories/crime';
import { tickEducation } from '@/lib/engine/events/categories/education';
import { relationLabel } from '@/lib/engine/family';
import { takeLoan } from '@/lib/engine/finance';
import {
  formatCauseOfDeath,
  formatOffenseLabel,
  formatTraitLabel,
  toBanglaDigits,
} from '@/lib/engine/localize';
import { ALL_RELIGIONS, religionCopyFor } from '@/lib/engine/religionCopy';
import {
  askOutCandidate,
  getWeddingTierOptions,
  makeOfficialPartner,
  proposeMarriage,
  WEDDING_TOTAL_COST,
} from '@/lib/engine/romance';
import { RNG } from '@/lib/engine/rng';
import { CURRENT_SCHEMA_VERSION, migrateSave } from '@/lib/save/schema';
import { rankForLife } from '@/lib/ui/rank';
import { relLabel } from '@/lib/ui/relations';

const ISLAMIC_ONLY_LEAK_RE =
  /(মরহুম|কবরে নামার আগে|নামাজে জানাজা|আজিমপুর কবরস্থান|বনানী কবরস্থান|মিরপুর শাহী কবরস্থান|তারা মসজিদ|বায়তুল মোকাররম|কাজী অফিস|নিকাহ|মাগফিরাত|\bআব্বা\b|\bআম্মা\b|ইন্নালিল্লাহি)/u;

describe('Phase 3 / BUG-08 — 4-Religion Localization & Zero Islamic Leaks', () => {
  it('supports Christianity and Buddhism with authentic Bangladeshi name pools, flags, and parent copy', () => {
    const { character: christianGirl } = createCharacter(101, {
      religion: 'christianity',
      gender: 'female',
    });
    expect(christianGirl.religion).toBe('christianity');
    expect(christianGirl.flags).toContain('religion_christian');
    expect(CHRISTIAN_FEMALE_NAMES).toContain(christianGirl.name);
    expect(CHRISTIAN_SURNAMES).toContain(christianGirl.surname);
    expect(christianGirl.history[0].text).toContain('ঈশ্বরের');

    const { character: buddhistBoy } = createCharacter(102, {
      religion: 'buddhism',
      gender: 'male',
    });
    expect(buddhistBoy.religion).toBe('buddhism');
    expect(buddhistBoy.flags).toContain('religion_buddhist');
    expect(BUDDHIST_MALE_NAMES).toContain(buddhistBoy.name);
    expect(BUDDHIST_SURNAMES).toContain(buddhistBoy.surname);
    expect(buddhistBoy.history[0].text).toContain('মৈত্রী');

    const christianSon = createCharacter(103, { religion: 'christianity', gender: 'male' }).character;
    expect(CHRISTIAN_MALE_NAMES).toContain(christianSon.name);
    const buddhistDaughter = createCharacter(104, { religion: 'buddhism', gender: 'female' }).character;
    expect(BUDDHIST_FEMALE_NAMES).toContain(buddhistDaughter.name);

    expect(relationLabel({ id: 'm', name: 'M', gender: 'female', role: 'mother', age: 40, alive: true, bond: 80, metAge: 0, lastSpentAge: 0 }, 'christianity')).toBe('মা');
    expect(relationLabel({ id: 'f', name: 'F', gender: 'male', role: 'father', age: 45, alive: true, bond: 80, metAge: 0, lastSpentAge: 0 }, 'buddhism')).toBe('বাবা');
    expect(relLabel('mother', { religion: 'hinduism' })).toBe('মা');
    expect(relLabel('father', { religion: 'christianity' })).toBe('বাবা');
  });

  it('produces 0 Islamic-only strings across Hindu, Christian, and Buddhist full simulations and rituals', () => {
    for (const religion of ['hinduism', 'christianity', 'buddhism'] as const) {
      const { character, rng } = createCharacter(700 + ALL_RELIGIONS.indexOf(religion), {
        gender: 'female',
        religion,
      });
      while (character.alive && character.age < 90) {
        const { firedEvents } = ageUp(character, rng);
        for (const ev of firedEvents) {
          resolveEventChoice(character, ev, ev.choices[0].id);
        }
      }
      if (character.alive) {
        killCharacter(character, 'old age');
      }

      const funeral = buildFuneralEvent({ name: 'স্বজন', roleLabel: 'বাবা', religion });
      const worship = religionCopyFor(religion).worshipActionOutcome(12, 10);
      const rankDead = rankForLife(character);
      const rankRich = rankForLife({ ...character, alive: true, reputation: { fame: 90, karma: 60 } });

      const allText = [
        ...character.history.map((h) => h.text),
        funeral.text,
        ...funeral.choices.map((c) => `${c.text} ${c.outcomeText}`),
        worship,
        rankDead,
        rankRich,
        religionCopyFor(religion).endOfLifeMoneyLabel,
      ].join('\n');

      expect(allText, `Islamic leak found for ${religion}`).not.toMatch(ISLAMIC_ONLY_LEAK_RE);
    }
  });
});

describe('Phase 3 / BUG-20 & BUG-22 — Bangla Formatting, Zero English Leaks & Fixed Typos', () => {
  it('translates death causes, traits, crime offenses, school exit, and peer NPC deaths cleanly into Bangla', () => {
    expect(toBanglaDigits('1/2 2026')).toBe('১/২ ২০২৬');
    expect(formatCauseOfDeath('old age')).toBe('বার্ধক্যজনিত মৃত্যু');
    expect(formatCauseOfDeath('health_complications')).toBe('শারীরিক জটিলতা');
    expect(formatCauseOfDeath('accident')).toBe('দুর্ঘটনা');
    expect(formatCauseOfDeath('crime')).toBe('অপরাধজনিত সহিংসতা');
    expect(formatTraitLabel('sunbeam')).toBe('হাসিখুশি');
    expect(formatTraitLabel('creative')).toBe('সৃজনশীল');
    expect(formatTraitLabel('ambitious')).toBe('উচ্চাকাঙ্ক্ষী');
    expect(formatTraitLabel('stargazer')).toBe('স্বপ্নবাজ');
    expect(formatOffenseLabel('racket')).toBe('পরিবহন সিন্ডিকেটের তোলাবাজি');

    const { character, rng } = createCharacter(301);
    character.age = 20;
    character.criminalRecord.push({ offense: 'racket', age: 20, sentenceYears: 3, served: false });
    character.flags.push('in_jail');

    const blockedCrime = commitCrime(character, rng, 'shoplift');
    expect(blockedCrime.text).not.toContain('already inside');

    const jailTick = tickCrime(character);
    expect(jailTick?.text).toContain('পরিবহন সিন্ডিকেটের তোলাবাজি');
    expect(jailTick?.text).not.toContain('racket');

    character.flags = character.flags.filter((f) => f !== 'in_jail');
    character.education = { stage: 'high', enrolled: true, gpa: 3.4, major: '', graduated: false };
    character.age = 18;
    const grad = tickEducation(character, rng);
    expect(grad?.text).not.toContain('School is out');

    character.relationships.push({
      id: 'cm_1',
      relation: 'classmate',
      name: 'সজীব রায়',
      age: 99,
      alive: true,
      meter: 50,
      metAge: 10,
    });
    for (let i = 0; i < 30 && character.relationships.find((r) => r.id === 'cm_1')?.alive; i++) {
      ageNonFamilyNpcs(character, new RNG(500 + i));
    }
    const npcDeathLog = character.history.find((h) => h.text.includes('সজীব রায়'))?.text ?? '';
    expect(npcDeathLog).not.toContain('(classmate)');

    killCharacter(character, 'health complications');
    const deathLog = character.history[character.history.length - 1].text;
    expect(deathLog).toContain('শারীরিক জটিলতা');
    expect(deathLog).not.toContain('Life came to an end');
  });

  it('fixes school areas and loan typo', () => {
    const notreDame = SCHOOLS.find((s) => s.id === 'h_notredame');
    const collegiate = SCHOOLS.find((s) => s.id === 'h_collegiate');
    expect(notreDame?.area).toBe('মতিঝিল');
    expect(collegiate?.area).toBe('রমনা');
    expect(DEFAULT_SCHOOLS.high.area).toBe('রমনা');

    const { character, rng } = createCharacter(305);
    character.age = 22;
    const loan = takeLoan(character, rng, 10_000, 'personal');
    expect(loan.ok).toBe(true);
    expect(loan.text).toContain('সুদে');
    expect(loan.text).not.toContain('সোদে');
  });
});

describe('Phase 3 / BUG-21 & Schema v5 — Wedding Tiers, Affair Flagging & Migration', () => {
  it('supports 3 wedding ceremony tiers with exact cost deductions tailored by religion', () => {
    for (const [style, expectedCost] of [
      ['simple_court', 5_000],
      ['family_ceremony', 50_000],
      ['grand_hall', 250_000],
    ] as const) {
      const { character, rng } = createCharacter(400);
      character.religion = 'christianity';
      character.gender = 'female';
      character.age = 27;
      character.money = 300_000;
      character.relationships.push({
        id: 'p1',
        relation: 'partner',
        romanceStage: 'partner',
        name: 'ডেভিড কস্তা',
        age: 28,
        alive: true,
        meter: 95,
        metAge: 23,
      });

      const tiers = getWeddingTierOptions('christianity');
      const tier = tiers.find((t) => t.style === style)!;
      expect(tier.cost).toBe(expectedCost);
      expect(WEDDING_TOTAL_COST[style]).toBe(expectedCost);

      const res = proposeMarriage(character, null, 'p1', rng, style);
      expect(res.ok).toBe(true);
      expect(character.money).toBe(300_000 - expectedCost);
      expect(res.text).not.toMatch(/নিকাহ|কাজী/);
      expect(res.text).toContain('স্বামী');
    }
  });

  it('prevents accidental polygamy and flags married dating as পরকীয়া with Karma penalty', () => {
    const { character } = createCharacter(410, { religion: 'hinduism', gender: 'male' });
    character.age = 30;
    character.stats.looks = 95;
    character.money = 10_000;
    const karmaBefore = character.reputation.karma;

    character.relationships.push({
      id: 'spouse_1',
      relation: 'spouse',
      romanceStage: 'spouse',
      name: 'অনন্যা রায়',
      age: 28,
      alive: true,
      meter: 80,
      metAge: 24,
    });
    character.flags.push('is_married', 'has_spouse');

    let affairResult: ReturnType<typeof askOutCandidate> | undefined;
    for (let s = 1; s < 30; s++) {
      const trial = structuredClone(character);
      const res = askOutCandidate(
        trial,
        {
          id: `aff_${s}`,
          name: 'তিথি দে',
          gender: 'female',
          age: 26,
          archetype: 'ডিজাইনার',
          isCelebrity: false,
          looks: 70,
          smarts: 70,
        },
        new RNG(s),
      );
      if (res.ok) {
        affairResult = res;
        expect(res.isAffair).toBe(true);
        expect(res.relationship?.isAffair).toBe(true);
        expect(res.text).toContain('পরকীয়া');
        expect(trial.reputation.karma).toBe(karmaBefore - 15);
        const officialTry = makeOfficialPartner(trial, res.relationship!.id, new RNG(s + 10));
        expect(officialTry.ok).toBe(false);
        break;
      }
    }
    expect(affairResult).toBeDefined();
  });

  it('migrates v4 saves losslessly to schemaVersion 5', () => {
    const { character } = createCharacter(515, { religion: 'buddhism' });
    const migrated = migrateSave({
      schemaVersion: 4,
      savedAt: '2026-11-29T00:00:00.000Z',
      seed: 515,
      rngState: 0,
      character,
      pendingEvents: [],
      currentEventIndex: 0,
      familyTree: { selfId: character.id, members: [], edges: [] },
    });
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.character.religion).toBe('buddhism');
  });
});
