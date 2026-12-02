import type { Character, EducationStage, LifeEventDef, Religion } from '@/lib/engine/types';
import { SAVINGS_RATE } from '@/lib/engine/finance';
import { generateFamilyTree, type FamilyTree } from '@/lib/engine/family';
import { ALL_RELIGIONS } from '@/lib/engine/religionCopy';

export const CURRENT_SCHEMA_VERSION = 6;

export interface SaveStateV2 {
  schemaVersion: 2;
  savedAt: string;
  seed: number;
  rngState: number;
  character: Character;
  /** Full event definitions awaiting a player choice — kept JSON-serializable (Gate 2). */
  pendingEvents: LifeEventDef[];
  /** Index into pendingEvents of the event currently on screen. */
  currentEventIndex: number;
  /**
   * Household family tree (init.md M4 #3, DESIGN.md §9). Added in schema v2;
   * a v1 save migrates by regenerating it deterministically from the seed.
   */
  familyTree: FamilyTree;
}

export interface SaveStateV3 {
  schemaVersion: 3;
  savedAt: string;
  seed: number;
  rngState: number;
  character: Character;
  pendingEvents: LifeEventDef[];
  currentEventIndex: number;
  familyTree: FamilyTree;
}

export interface SaveStateV4 {
  schemaVersion: 4;
  savedAt: string;
  seed: number;
  rngState: number;
  character: Character;
  pendingEvents: LifeEventDef[];
  currentEventIndex: number;
  familyTree: FamilyTree;
}

export interface SaveStateV5 {
  schemaVersion: 5;
  savedAt: string;
  seed: number;
  rngState: number;
  character: Character;
  pendingEvents: LifeEventDef[];
  currentEventIndex: number;
  familyTree: FamilyTree;
}

export interface SaveStateV6 {
  schemaVersion: 6;
  savedAt: string;
  seed: number;
  rngState: number;
  character: Character;
  pendingEvents: LifeEventDef[];
  currentEventIndex: number;
  familyTree: FamilyTree;
}

export type SaveState = SaveStateV6;

function isCharacterLike(value: unknown): value is Character {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.stats === 'object' &&
    v.stats !== null &&
    typeof v.age === 'number' &&
    typeof v.alive === 'boolean' &&
    Array.isArray(v.traits)
  );
}

function isLifeEventLike(value: unknown): value is LifeEventDef {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.text === 'string' &&
    typeof v.minAge === 'number' &&
    typeof v.maxAge === 'number' &&
    typeof v.weight === 'number' &&
    Array.isArray(v.choices)
  );
}

function isFamilyTreeLike(value: unknown): value is FamilyTree {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.selfId === 'string' &&
    Array.isArray(v.members) &&
    Array.isArray(v.edges) &&
    v.members.every(
      (m) =>
        typeof m === 'object' &&
        m !== null &&
        typeof (m as Record<string, unknown>).id === 'string' &&
        typeof (m as Record<string, unknown>).name === 'string' &&
        typeof (m as Record<string, unknown>).bond === 'number',
    )
  );
}

export function serializeState(state: SaveState): string {
  return JSON.stringify(state);
}

export function deserializeState(raw: string): SaveState {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Save file is not a valid object');
  }

  const migrated = migrateSave(parsed);
  const state = migrated as SaveState;

  if (state.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    throw new Error(`Unsupported schema version: ${state.schemaVersion}`);
  }
  if (!isCharacterLike(state.character)) {
    throw new Error('Save file has an invalid character payload');
  }
  if (state.pendingEvents !== undefined && !Array.isArray(state.pendingEvents)) {
    throw new Error('Save file has an invalid pending-events payload');
  }
  if (state.pendingEvents && state.pendingEvents.some((e) => !isLifeEventLike(e))) {
    throw new Error('Save file contains a malformed pending event');
  }
  if (!isFamilyTreeLike(state.familyTree)) {
    throw new Error('Save file has an invalid family-tree payload');
  }

  return state;
}

const VALID_RELIGIONS = new Set<string>(ALL_RELIGIONS);

function backfillCompletedStages(character: Character): EducationStage[] {
  if (Array.isArray(character.education?.completedStages)) {
    return character.education.completedStages;
  }
  const completed: EducationStage[] = [];
  const flags = new Set(character.flags ?? []);
  const stage = character.education?.stage ?? 'none';
  if (flags.has('education_elementary')) completed.push('elementary');
  if (flags.has('education_middle')) completed.push('middle');
  if (
    flags.has('education_high') ||
    stage === 'hsc' ||
    stage === 'undergraduate' ||
    stage === 'graduate' ||
    stage === 'vocational'
  ) {
    completed.push('high');
  }
  if (flags.has('education_hsc') || stage === 'undergraduate' || stage === 'graduate') {
    completed.push('hsc');
  }
  if (stage === 'vocational' && character.education?.graduated) {
    completed.push('vocational');
  }
  if ((stage === 'undergraduate' && character.education?.graduated) || stage === 'graduate') {
    completed.push('undergraduate');
  }
  if (stage === 'graduate' && character.education?.graduated) {
    completed.push('graduate');
  }
  return Array.from(new Set(completed));
}

function normalizeCharacter(character: Character, backfillEducation: boolean): Character {
  const existing = character.recentEventIds ?? [];
  const fromHistory = (character.recentEventHistory ?? []).map((r) => r.id);
  const merged = Array.from(new Set([...existing, ...fromHistory]));
  const religion: Religion =
    typeof character.religion === 'string' && VALID_RELIGIONS.has(character.religion)
      ? character.religion
      : 'islam';
  const rawStats = (character.stats ?? {}) as Partial<Character['stats']>;
  const rawRep = (character.reputation ?? {}) as Partial<Character['reputation']>;
  const rawEdu = (character.education ?? {}) as Partial<Character['education']>;
  const rawCareer = (character.career ?? {}) as Partial<Character['career']>;
  const rawFinance = (character.finance ?? {}) as Partial<NonNullable<Character['finance']>>;

  const normalized: Character = {
    ...character,
    gender: character.gender === 'female' ? 'female' : 'male',
    religion,
    money: typeof character.money === 'number' && Number.isFinite(character.money) ? character.money : 0,
    stats: {
      health: typeof rawStats.health === 'number' ? rawStats.health : 70,
      happiness: typeof rawStats.happiness === 'number' ? rawStats.happiness : 70,
      smarts: typeof rawStats.smarts === 'number' ? rawStats.smarts : 60,
      looks: typeof rawStats.looks === 'number' ? rawStats.looks : 60,
    },
    education: {
      stage: rawEdu.stage ?? 'none',
      enrolled: Boolean(rawEdu.enrolled),
      gpa: typeof rawEdu.gpa === 'number' ? rawEdu.gpa : 0,
      major: typeof rawEdu.major === 'string' ? rawEdu.major : '',
      graduated: Boolean(rawEdu.graduated),
      ...(Array.isArray(rawEdu.completedStages) ? { completedStages: rawEdu.completedStages } : {}),
      ...(rawEdu.school ? { school: rawEdu.school } : {}),
      ...(rawEdu.university ? { university: rawEdu.university } : {}),
    },
    career: {
      jobId: rawCareer.jobId ?? null,
      performance: typeof rawCareer.performance === 'number' ? rawCareer.performance : 50,
      yearsAtJob: typeof rawCareer.yearsAtJob === 'number' ? rawCareer.yearsAtJob : 0,
      ...(typeof rawCareer.tier === 'number' ? { tier: rawCareer.tier } : {}),
    },
    reputation: {
      fame: typeof rawRep.fame === 'number' ? rawRep.fame : 0,
      karma: typeof rawRep.karma === 'number' ? rawRep.karma : 50,
    },
    finance: {
      savings: typeof rawFinance.savings === 'number' ? rawFinance.savings : 0,
      savingsRate: typeof rawFinance.savingsRate === 'number' ? rawFinance.savingsRate : SAVINGS_RATE,
      loans: Array.isArray(rawFinance.loans) ? rawFinance.loans : [],
      bankruptcies: typeof rawFinance.bankruptcies === 'number' ? rawFinance.bankruptcies : 0,
      ...(typeof rawFinance.bankruptcyBlockUntilAge === 'number'
        ? { bankruptcyBlockUntilAge: rawFinance.bankruptcyBlockUntilAge }
        : {}),
    },
    relationships: Array.isArray(character.relationships) ? character.relationships : [],
    assets: Array.isArray(character.assets) ? character.assets : [],
    criminalRecord: Array.isArray(character.criminalRecord) ? character.criminalRecord : [],
    flags: Array.isArray(character.flags) ? character.flags : [],
    history: Array.isArray(character.history) ? character.history : [],
    statHistory: Array.isArray(character.statHistory) ? character.statHistory : [],
  };
  if (backfillEducation && !Array.isArray(normalized.education.completedStages)) {
    normalized.education = {
      ...normalized.education,
      completedStages: backfillCompletedStages(normalized),
    };
  }
  if (character.recentEventIds !== undefined || merged.length > 0) {
    normalized.recentEventIds = merged;
  }
  return normalized;
}

export function migrateSave(data: unknown): SaveStateV6 {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Save file is empty or corrupted');
  }

  const record = data as Record<string, unknown>;

  if (record.schemaVersion === 6) {
    if (isCharacterLike(record.character)) {
      return {
        ...(record as object),
        character: normalizeCharacter(record.character, false),
      } as unknown as SaveStateV6;
    }
    return record as unknown as SaveStateV6;
  }

  // v5 / v4 / v3 / v2 -> v6: normalize 4-religion values, recentEventIds, and completedStages.
  if (
    record.schemaVersion === 5 ||
    record.schemaVersion === 4 ||
    record.schemaVersion === 3 ||
    record.schemaVersion === 2
  ) {
    return {
      ...(record as object),
      ...(isCharacterLike(record.character)
        ? { character: normalizeCharacter(record.character, true) }
        : {}),
      schemaVersion: 6,
    } as unknown as SaveStateV6;
  }

  // v1 -> v6: rebuild the household tree deterministically from the seed so a
  // legacy save keeps its exact character but gains a consistent family (DESIGN §9).
  if (record.schemaVersion === 1) {
    const v1 = record as unknown as { character: Character; seed: number };
    if (!isCharacterLike(v1.character) || typeof v1.seed !== 'number') {
      throw new Error('Save file is empty or corrupted');
    }
    return {
      ...(record as object),
      character: normalizeCharacter(v1.character, true),
      familyTree: generateFamilyTree(v1.character, v1.seed),
      schemaVersion: 6,
    } as unknown as SaveStateV6;
  }

  throw new Error(`No migration path for schema version ${String(record.schemaVersion)}`);
}

export function defaultSaveState(
  seed: number,
  rngState: number,
  character: Character,
  pendingEvents: LifeEventDef[] = [],
  currentEventIndex = 0,
  familyTree: FamilyTree | null = null,
): SaveState {
  return {
    schemaVersion: 6,
    savedAt: new Date().toISOString(),
    seed,
    rngState,
    character,
    pendingEvents,
    currentEventIndex,
    familyTree: familyTree ?? generateFamilyTree(character, seed),
  };
}