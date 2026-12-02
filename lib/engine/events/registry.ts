import { EVENT_REGISTRY } from '@/content/events';
import { applyStatEffects } from '../stats';
import { getCharacterFlags } from '../traits';
import {
  buildEventNames,
  getRecentEventIdSet,
  getRelationshipState,
  hasRequiredTemplateEntities,
  isEventIdentityEligible,
  recordEventInHistory,
} from './eligibility';
import {
  assignJobDirect,
  demoteInCareer,
  fireFromJob,
  promoteInCareer,
  retireFromCareer,
} from './categories/career';
import { adjustGpa, expelFromSchool } from './categories/education';
import { applyLegalFine, imprisonCharacter } from './categories/crime';
import { hospitalizeCharacter } from './categories/health';
import {
  adoptChildFromEvent,
  forceDivorceFromEvent,
  killRelationByRole,
  type FamilyTree,
} from '../family';
import type { RNG } from '../rng';
import type {
  Character,
  EventLogDelta,
  LifeEventDef,
  RelationshipState,
} from '../types';
import { renderTemplate } from './template';

export { getRelationshipState };

const MAX_YEARLY_EVENTS = 3;
export const EVENT_COOLDOWN_YEARS = 30;

function isEventEligible(
  event: LifeEventDef,
  character: Character,
  flags: ReadonlySet<string>,
  relStates: ReadonlySet<RelationshipState>,
  recentIds: ReadonlySet<string>,
  lastFiredAge: ReadonlyMap<string, number>,
): boolean {
  if (character.age < event.minAge || character.age > event.maxAge) return false;

  // Gender / religion / flag targeting (single shared gate)
  if (!isEventIdentityEligible(event, character, flags)) return false;

  // Relationship-state gating
  if (event.relationshipState && !event.relationshipState.every((s) => relStates.has(s))) return false;
  if (event.antiRelationshipState && event.antiRelationshipState.some((s) => relStates.has(s))) return false;

  // Once-per-life: skip if this event has ever fired before (even across save/reload)
  if (event.oncePerLife && recentIds.has(event.id)) return false;

  // Dynamic live condition (e.g. "has a school-aged child")
  if (event.predicate && !event.predicate(character)) return false;

  // Entity requirement for dynamic {{role}} / {{university}} tokens
  if (!hasRequiredTemplateEntities(event, character)) return false;

  // Anti-repetition: exclude if fired within the last 30 years
  const prevAge = lastFiredAge.get(event.id);
  if (prevAge !== undefined && character.age - prevAge < EVENT_COOLDOWN_YEARS) {
    return false;
  }

  return true;
}

export function getEligibleEventsFrom(
  registry: readonly LifeEventDef[],
  character: Character
): LifeEventDef[] {
  const flags = new Set(getCharacterFlags(character));
  const relStates = new Set<RelationshipState>(getRelationshipState(character));
  const recentIds = getRecentEventIdSet(character);
  const lastFiredAge = new Map<string, number>();
  for (const rec of character.recentEventHistory ?? []) {
    lastFiredAge.set(rec.id, rec.age);
  }
  return registry.filter((event) =>
    isEventEligible(event, character, flags, relStates, recentIds, lastFiredAge),
  );
}

export function getEligibleEvents(character: Character): LifeEventDef[] {
  return getEligibleEventsFrom(EVENT_REGISTRY, character);
}

/** Weighted pick with no replacement; returns a new array without the picked item. */
export function pickWeighted(pool: readonly LifeEventDef[], rng: RNG): LifeEventDef {
  if (pool.length === 0) {
    throw new Error('Cannot pick from an empty event pool');
  }
  const totalWeight = pool.reduce((sum, event) => sum + Math.max(0, event.weight), 0);
  if (totalWeight <= 0) {
    throw new Error('Event pool has no positive weight');
  }
  let roll = rng.next() * totalWeight;
  for (const event of pool) {
    roll -= Math.max(0, event.weight);
    if (roll < 0) return event;
  }
  return pool[pool.length - 1];
}

export function drawYearlyEventsFrom(
  registry: readonly LifeEventDef[],
  character: Character,
  rng: RNG
): LifeEventDef[] {
  const eligible = getEligibleEventsFrom(registry, character);
  if (eligible.length === 0) return [];

  const count = rng.rangeInt(0, MAX_YEARLY_EVENTS);
  const pool = [...eligible];
  const drawn: LifeEventDef[] = [];
  const names = buildEventNames(character);

  for (let i = 0; i < count && pool.length > 0; i++) {
    const picked = pickWeighted(pool, rng);
    const rendered: LifeEventDef = {
      ...picked,
      text: renderTemplate(picked.text, rng, names, character),
      choices: picked.choices.map((c) => ({
        ...c,
        text: renderTemplate(c.text, rng, names, character),
        outcomeText: renderTemplate(c.outcomeText, rng, names, character),
      })),
    };
    drawn.push(rendered);

    recordEventInHistory(character, picked.id, character.age);

    pool.splice(pool.indexOf(picked), 1);
  }

  return drawn;
}

export function drawYearlyEvents(character: Character, rng: RNG): LifeEventDef[] {
  return drawYearlyEventsFrom(EVENT_REGISTRY, character, rng);
}

export interface ResolveEventChoiceOptions {
  rng?: RNG;
  familyTree?: FamilyTree | null;
}

export interface ResolveEventChoiceResult {
  deltas: EventLogDelta[];
  familyTree?: FamilyTree | null;
}

export interface NumericStatSnapshot {
  health: number;
  happiness: number;
  smarts: number;
  looks: number;
  money: number;
  fame: number;
  karma: number;
}

/** Captures core numeric vitals and resources before an action/event mutates them. */
export function snapshotNumericStats(character: Character): NumericStatSnapshot {
  return {
    health: character.stats.health,
    happiness: character.stats.happiness,
    smarts: character.stats.smarts,
    looks: character.stats.looks,
    money: character.money,
    fame: character.reputation.fame,
    karma: character.reputation.karma,
  };
}

/** Converts numeric stat/resource changes into Chronicle delta pill badges. */
export function diffNumericStatDeltas(
  before: NumericStatSnapshot,
  after: Character,
): EventLogDelta[] {
  const deltas: EventLogDelta[] = [];
  const pushNumDelta = (labelBn: string, diff: number, prefix = '') => {
    if (diff === 0) return;
    const absText = prefix ? `${prefix}${Math.abs(diff).toLocaleString()}` : `${Math.abs(diff)}`;
    deltas.push({
      labelBn,
      value: diff > 0 ? `+${absText}` : `-${absText}`,
      tone: diff > 0 ? 'good' : 'bad',
    });
  };

  pushNumDelta('টাকা', after.money - before.money, '৳');
  pushNumDelta('স্বাস্থ্য', after.stats.health - before.health);
  pushNumDelta('সুখ', after.stats.happiness - before.happiness);
  pushNumDelta('বুদ্ধি', after.stats.smarts - before.smarts);
  pushNumDelta('চেহারা', after.stats.looks - before.looks);
  pushNumDelta('খ্যাতি', after.reputation.fame - before.fame);
  pushNumDelta('কর্ম', after.reputation.karma - before.karma);
  return deltas;
}

export function resolveEventChoice(
  character: Character,
  event: LifeEventDef,
  choiceId: string,
  options?: ResolveEventChoiceOptions,
): ResolveEventChoiceResult {
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new Error(`Unknown choice "${choiceId}" for event "${event.id}"`);
  }

  const beforeSnapshot = snapshotNumericStats(character);
  const prevGpa = character.education.gpa;

  applyStatEffects(character, choice.effects);

  const deltas: EventLogDelta[] = [];
  let nextFamilyTree = options?.familyTree ?? null;

  const { careerAction, educationAction, legalAction, healthAction, familyAction } =
    choice.effects;

  if (careerAction) {
    if (careerAction.type === 'fire') {
      const res = fireFromJob(character, careerAction.reasonBn);
      if (res.fired) deltas.push({ labelBn: 'চাকরি শেষ', value: careerAction.reasonBn, tone: 'bad' });
    } else if (careerAction.type === 'promote') {
      const res = promoteInCareer(character);
      if (res.promoted) deltas.push({ labelBn: 'পদোন্নতি', value: res.title || '+১ ধাপ', tone: 'good' });
    } else if (careerAction.type === 'demote') {
      const res = demoteInCareer(character);
      if (res.demoted) deltas.push({ labelBn: 'পদাবনতি', value: '-১ ধাপ', tone: 'bad' });
    } else if (careerAction.type === 'retire') {
      const res = retireFromCareer(character);
      if (res.retired) deltas.push({ labelBn: 'অবসর', value: 'রিটায়ার্ড', tone: 'neutral' });
    } else if (careerAction.type === 'assign') {
      const res = assignJobDirect(character, careerAction.jobId);
      if (res.assigned) deltas.push({ labelBn: 'নতুন চাকরি', value: res.title, tone: 'good' });
    }
  }

  if (educationAction) {
    if (educationAction.type === 'expel') {
      const res = expelFromSchool(character, educationAction.reasonBn);
      if (res.expelled) deltas.push({ labelBn: 'বহিষ্কৃত', value: educationAction.reasonBn, tone: 'bad' });
    } else if (educationAction.type === 'gpaDelta') {
      adjustGpa(character, educationAction.delta);
      const gpaDiff = Math.round((character.education.gpa - prevGpa) * 10) / 10;
      if (gpaDiff !== 0) {
        deltas.push({
          labelBn: 'GPA',
          value: gpaDiff > 0 ? `+${gpaDiff.toFixed(1)}` : gpaDiff.toFixed(1),
          tone: gpaDiff > 0 ? 'good' : 'bad',
        });
      }
    }
  }

  if (legalAction) {
    if (legalAction.type === 'jail') {
      const res = imprisonCharacter(character, legalAction.years, legalAction.offenseBn);
      deltas.push(
        res.jailed
          ? { labelBn: 'কারাদণ্ড', value: `${res.years} বছর`, tone: 'bad' }
          : { labelBn: 'সতর্কবার্তা', value: legalAction.offenseBn, tone: 'bad' },
      );
    } else if (legalAction.type === 'fine') {
      applyLegalFine(character, legalAction.amount);
    }
  }

  if (healthAction && healthAction.type === 'hospitalize') {
    hospitalizeCharacter(character, healthAction.cost, healthAction.conditionBn);
    deltas.push({ labelBn: 'হাসপাতাল', value: healthAction.conditionBn, tone: 'bad' });
  }

  if (familyAction) {
    if (familyAction.type === 'divorce') {
      const res = forceDivorceFromEvent(character, nextFamilyTree);
      if (res.divorced) deltas.push({ labelBn: 'তালাক', value: res.spouseName ?? 'বিচ্ছেদ', tone: 'bad' });
    } else if (familyAction.type === 'adoptChild') {
      const res = adoptChildFromEvent(character, options?.rng, nextFamilyTree);
      if (res.familyTree) nextFamilyTree = res.familyTree;
      if (res.adopted) deltas.push({ labelBn: 'সন্তান দত্তক', value: res.childName, tone: 'good' });
    } else if (familyAction.type === 'killRelation') {
      const res = killRelationByRole(
        character,
        familyAction.role,
        familyAction.causeBn,
        nextFamilyTree,
      );
      if (res.killed) deltas.push({ labelBn: 'শোক', value: `${res.name} বিয়োগ`, tone: 'bad' });
    }
  }

  deltas.push(...diffNumericStatDeltas(beforeSnapshot, character));

  character.history.push({
    age: character.age,
    text: `${event.text} ${choice.outcomeText}`.trim(),
    tone: choice.tone,
    ...(deltas.length > 0 ? { deltas } : {}),
  });

  recordEventInHistory(character, event.id, character.age);

  return { deltas, familyTree: nextFamilyTree };
}