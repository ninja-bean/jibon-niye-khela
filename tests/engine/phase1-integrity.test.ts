import { describe, expect, it, vi, beforeEach } from 'vitest';
import { EVENT_REGISTRY } from '@/content/events';
import { createCharacter } from '@/lib/engine/character';
import { RNG } from '@/lib/engine/rng';
import {
  getEligibleEventsFrom,
  resolveEventChoice,
} from '@/lib/engine/events/registry';
import {
  hasActiveLoan,
  hasAssetCategory,
  hasChildInAgeRange,
  hasDeceased,
  hasGrandchild,
  hasLiving,
  isEmployed,
} from '@/lib/engine/events/eligibility';
import { renderTemplate } from '@/lib/engine/events/template';
import { applyForJob, assignJobDirect, fireFromJob } from '@/lib/engine/events/categories/career';
import { applyLegalFine, commitCrime, CRIMES, imprisonCharacter } from '@/lib/engine/events/categories/crime';
import { buyAsset } from '@/lib/engine/events/categories/assets';
import { takeLoan } from '@/lib/engine/finance';
import {
  AI_FETCH_TIMEOUT_MS,
  fetchEventForYear,
  isAiDisabledForSession,
  resetAiSessionCircuitBreaker,
} from '@/lib/ai/contentOrchestrator';
import { migrateSave, CURRENT_SCHEMA_VERSION } from '@/lib/save/schema';
import type { LifeEventDef } from '@/lib/engine/types';

function makeEvent(overrides: Partial<LifeEventDef> & { id: string }): LifeEventDef {
  return {
    text: 'পরীক্ষামূলক ঘটনা',
    minAge: 0,
    maxAge: 100,
    weight: 10,
    tone: 'neutral',
    category: 'adult',
    choices: [
      {
        id: 'c1',
        text: 'পছন্দ',
        effects: {},
        outcomeText: 'ফলাফল সম্পন্ন।',
        tone: 'neutral',
      },
    ],
    ...overrides,
  };
}

describe('Phase 1 — BUG-03: Binding StatEffects & visual deltas', () => {
  it('firing event clears career.jobId, removes job flags, sets unemployed, and logs delta chip', () => {
    const { character } = createCharacter(101);
    character.age = 30;
    assignJobDirect(character, 'office_admin');
    expect(character.career.jobId).toBe('office_admin');
    expect(character.flags).toContain('job_office');

    const fireEvent = makeEvent({
      id: 'test_fire',
      choices: [
        {
          id: 'fired',
          text: 'অপমান হজম করো',
          effects: {
            happiness: -10,
            careerAction: { type: 'fire', reasonBn: 'অফিস রাজনীতি' },
          },
          outcomeText: 'অফিস থিকা বরখাস্ত করলো।',
          tone: 'bad',
        },
      ],
    });

    const res = resolveEventChoice(character, fireEvent, 'fired');
    expect(character.career.jobId).toBeNull();
    expect(character.flags).not.toContain('job_office');
    expect(character.flags).toContain('unemployed');
    expect(res.deltas.some((d) => d.labelBn === 'চাকরি শেষ')).toBe(true);
    const last = character.history[character.history.length - 1];
    expect(last.deltas?.some((d) => d.labelBn === 'চাকরি শেষ')).toBe(true);
    expect(last.deltas?.some((d) => d.labelBn === 'সুখ' && d.value === '-10')).toBe(true);
  });

  it('expulsion event clears education.enrolled, marks dropped, and logs delta', () => {
    const { character } = createCharacter(102);
    character.age = 14;
    character.education.enrolled = true;
    character.education.stage = 'high';
    character.flags.push('student');

    const expelEvent = makeEvent({
      id: 'test_expel',
      choices: [
        {
          id: 'expel_me',
          text: 'পালিয়ে যাও',
          effects: {
            happiness: -15,
            educationAction: { type: 'expel', reasonBn: 'শৃঙ্খলাভঙ্গ' },
          },
          outcomeText: 'স্কুল থেকে বহিষ্কার করলো।',
          tone: 'bad',
        },
      ],
    });

    resolveEventChoice(character, expelEvent, 'expel_me');
    expect(character.education.enrolled).toBe(false);
    expect(character.education.stage).toBe('dropped');
    expect(character.flags).toContain('education_expelled');
    expect(character.flags).not.toContain('student');
    const last = character.history[character.history.length - 1];
    expect(last.deltas?.some((d) => d.labelBn === 'বহিষ্কৃত')).toBe(true);
  });

  it('legalAction jail sets in_jail only when years > 0 and vacates active job', () => {
    const { character } = createCharacter(103);
    character.age = 28;
    assignJobDirect(character, 'programmer');

    imprisonCharacter(character, 0, 'সতর্কতা');
    expect(character.flags).toContain('criminal_record');
    expect(character.flags).not.toContain('in_jail');
    expect(character.career.jobId).toBe('programmer');

    const jailEvent = makeEvent({
      id: 'test_jail',
      choices: [
        {
          id: 'jailed',
          text: 'আত্মসমর্পণ',
          effects: {
            legalAction: { type: 'jail', years: 2, offenseBn: 'আদালত অবমাননা' },
          },
          outcomeText: '২ বছরের জেল হইলো।',
          tone: 'bad',
        },
      ],
    });

    resolveEventChoice(character, jailEvent, 'jailed');
    expect(character.flags).toContain('in_jail');
    expect(character.career.jobId).toBeNull();
    const last = character.history[character.history.length - 1];
    expect(last.deltas?.some((d) => d.labelBn === 'কারাদণ্ড')).toBe(true);
  });

  it('legalAction fine, healthAction hospitalize, familyAction divorce & adoptChild mutate real state', () => {
    const { character, rng } = createCharacter(104);
    character.age = 32;
    character.money = 2_000;
    character.flags.push('has_spouse', 'is_married');
    character.relationships.push({
      id: 'sp1',
      relation: 'spouse',
      name: 'মিতু বেগম',
      age: 29,
      alive: true,
      meter: 80,
      metAge: 25,
      romanceStage: 'spouse',
    });

    const ev = makeEvent({
      id: 'test_combo',
      choices: [
        {
          id: 'c1',
          text: 'সব মিটাও',
          effects: {
            legalAction: { type: 'fine', amount: 200 },
            healthAction: { type: 'hospitalize', cost: 300, conditionBn: 'চোট' },
            familyAction: { type: 'divorce' },
          },
          outcomeText: 'সব ঘটে গেলো।',
          tone: 'bad',
        },
      ],
    });

    resolveEventChoice(character, ev, 'c1', { rng });
    expect(character.money).toBe(1_500);
    expect(character.flags).toContain('divorced');
    expect(character.flags).not.toContain('is_married');
    expect(character.relationships.find((r) => r.id === 'sp1')?.relation).toBe('ex');

    const adoptEv = makeEvent({
      id: 'test_adopt',
      choices: [
        {
          id: 'c1',
          text: 'দত্তক নাও',
          effects: { addFlag: 'has_child', familyAction: { type: 'adoptChild' } },
          outcomeText: 'নতুন সন্তান এলো।',
          tone: 'good',
        },
      ],
    });
    resolveEventChoice(character, adoptEv, 'c1', { rng });
    expect(character.relationships.some((r) => r.relation === 'child' && r.alive)).toBe(true);
    void applyLegalFine;
    void fireFromJob;
  });

  it('commitCrime never sets in_jail when rolled sentenceYears is 0', () => {
    let sawZeroYearCatch = false;
    for (let seed = 1; seed < 500; seed++) {
      const { character, rng } = createCharacter(seed);
      character.age = 20;
      character.reputation.karma = 100;
      const out = commitCrime(character, rng, 'shoplift');
      if (out.arrested && out.jailYears === 0) {
        sawZeroYearCatch = true;
        expect(character.flags).not.toContain('in_jail');
        expect(character.criminalRecord[0].served).toBe(true);
        break;
      }
    }
    expect(sawZeroYearCatch).toBe(true);
  });
});

describe('Phase 1 — BUG-06 & BUG-11: Eligibility helpers & non-empty template fallbacks', () => {
  it('predicates accurately classify living/deceased relations, job, children, loans & assets', () => {
    const { character, rng } = createCharacter(201);
    character.age = 45;
    const father = character.relationships.find((r) => r.relation === 'father')!;
    expect(hasLiving(character, 'father')).toBe(true);
    expect(hasDeceased(character, 'father')).toBe(false);

    father.alive = false;
    expect(hasLiving(character, 'father')).toBe(false);
    expect(hasDeceased(character, 'father')).toBe(true);

    expect(isEmployed(character)).toBe(false);
    assignJobDirect(character, 'fastfood');
    expect(isEmployed(character)).toBe(true);
    character.flags.push('retired');
    expect(isEmployed(character)).toBe(false);

    character.relationships.push({
      id: 'kid1',
      relation: 'child',
      name: 'রাফি',
      age: 10,
      alive: true,
      meter: 80,
      metAge: 35,
    });
    expect(hasChildInAgeRange(character, 6, 17)).toBe(true);
    expect(hasChildInAgeRange(character, 18, 25)).toBe(false);
    expect(hasGrandchild(character)).toBe(false);
    character.relationships.push({
      id: 'kid2',
      relation: 'child',
      name: 'তাহমিদ',
      age: 26,
      alive: true,
      meter: 80,
      metAge: 19,
    });
    expect(hasGrandchild(character)).toBe(true);

    expect(hasActiveLoan(character)).toBe(false);
    takeLoan(character, rng, 10_000, 'personal');
    expect(hasActiveLoan(character)).toBe(true);

    expect(hasAssetCategory(character, 'car')).toBe(false);
    buyAsset(character, rng, 'car');
    expect(hasAssetCategory(character, 'car')).toBe(true);
  });

  it('renderTemplate replaces empty/whitespace strings with FALLBACK_LABELS cleanly', () => {
    const rng = new RNG(99);
    const out1 = renderTemplate('{{university}}র ক্যান্টিন', rng, { university: '' });
    expect(out1).toBe('ভার্সিটির ক্যান্টিন');
    const out2 = renderTemplate('{{father}} আর {{spouse}}', rng, { father: '   ', spouse: '' });
    expect(out2).toBe('আব্বু আর সঙ্গী');
    const out3 = renderTemplate('{{mother}} ডাকতাছে', rng);
    expect(out3).toBe('আম্মা ডাকতাছে');
  });

  it('deceased NPCs fail {{role}} eligibility checks unless event is posthumous', () => {
    const { character } = createCharacter(202);
    character.age = 35;
    const father = character.relationships.find((r) => r.relation === 'father')!;
    father.alive = false;

    const livingFatherEv = makeEvent({
      id: 'ev_living_father',
      text: '{{father}} ডাকে কথা কইতে।',
    });
    const posthumousEv = makeEvent({
      id: 'ev_dead_father',
      text: '{{father}}-র স্মৃতি মনে পড়ে।',
      tags: ['posthumous'],
    });

    expect(getEligibleEventsFrom([livingFatherEv], character)).toEqual([]);
    expect(getEligibleEventsFrom([posthumousEv], character)).toHaveLength(1);
    expect(EVENT_REGISTRY.length).toBeGreaterThan(0);
  });
});

describe('Phase 1 — BUG-16: Engine action age & jail gates', () => {
  it('blocks jailed characters from jobs, loans, and buying assets', () => {
    const { character, rng } = createCharacter(301);
    character.age = 25;
    character.money = 200_000;
    character.stats.smarts = 90;
    character.flags.push('in_jail');

    expect(applyForJob(character, rng, 'fastfood').hired).toBe(false);
    expect(takeLoan(character, rng, 5_000, 'personal').ok).toBe(false);
    expect(buyAsset(character, rng, 'car').bought).toBe(false);
  });

  it('age-16 minor cannot take a bank loan; age-10 child cannot commit 18+ crimes', () => {
    const { character, rng } = createCharacter(302);
    character.age = 16;
    expect(takeLoan(character, rng, 5_000, 'personal').ok).toBe(false);

    character.age = 10;
    const heist = CRIMES.find((c) => c.id === 'heist')!;
    expect(heist.minAge).toBe(18);
    const out = commitCrime(character, rng, 'heist');
    expect(out.arrested).toBe(false);
    expect(out.reward).toBe(0);
    expect(out.text).toContain('১৮');
  });
});

describe('Phase 1 — Save schema v2 -> v3 migration & BUG-15 AI circuit breaker', () => {
  beforeEach(() => {
    resetAiSessionCircuitBreaker();
    vi.restoreAllMocks();
  });

  it('migrates v2 saves losslessly to schemaVersion 3', () => {
    const { character } = createCharacter(401);
    const v2 = {
      schemaVersion: 2,
      savedAt: '2026-10-01T00:00:00.000Z',
      seed: 401,
      rngState: 12,
      character,
      pendingEvents: [],
      currentEventIndex: 0,
      familyTree: { selfId: 'self', members: [], edges: [] },
    };
    const migrated = migrateSave(v2);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.character).toEqual(character);
  });

  it('trips session circuit breaker on 503 and bypasses fetch immediately on subsequent years', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: false }), { status: 503 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const { character } = createCharacter(402);
    expect(AI_FETCH_TIMEOUT_MS).toBe(2500);
    expect(isAiDisabledForSession()).toBe(false);

    const res1 = await fetchEventForYear(character, 18);
    expect(res1.source).toBe('fallback');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(isAiDisabledForSession()).toBe(true);

    // Subsequent milestone year must serve local fallback immediately with 0 fetch calls
    const res2 = await fetchEventForYear(character, 30);
    expect(res2.source).toBe('fallback');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts hung /api/generate-event requests at 2500ms timeout', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockImplementation(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const { character } = createCharacter(403);
    const pending = fetchEventForYear(character, 18);
    await vi.advanceTimersByTimeAsync(AI_FETCH_TIMEOUT_MS + 10);
    const result = await pending;
    expect(result.source).toBe('fallback');
    vi.useRealTimers();
  });
});
