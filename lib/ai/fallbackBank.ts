/**
 * Local Curated Fallback Bank for the Dhakaiya Bangla Edition
 *
 * Provides a resilient, hand-authored library of authentic Dhakaiya life events
 * ensuring the game is 100% playable standalone without internet or during Gemini API outages.
 */

import type { Character, LifeEventDef, RelationshipState, Religion, Tone } from '@/lib/engine/types';
import {
  buildEventNames,
  getRelationshipState,
  hasRequiredTemplateEntities,
  isEventIdentityEligible,
} from '@/lib/engine/events/eligibility';
import { renderTemplate } from '@/lib/engine/events/template';
import { RNG } from '@/lib/engine/rng';
import { INFANT_FALLBACK_EVENTS } from '@/content/bangla/fallback-events/infant';
import { CHILD_FALLBACK_EVENTS } from '@/content/bangla/fallback-events/child';
import { TEEN_FALLBACK_EVENTS } from '@/content/bangla/fallback-events/teen';
import { YOUNG_ADULT_FALLBACK_EVENTS } from '@/content/bangla/fallback-events/youngAdult';
import { ADULT_FALLBACK_EVENTS } from '@/content/bangla/fallback-events/adult';
import { SENIOR_FALLBACK_EVENTS } from '@/content/bangla/fallback-events/senior';

export const ALL_FALLBACK_EVENTS: readonly LifeEventDef[] = [
  ...INFANT_FALLBACK_EVENTS,
  ...CHILD_FALLBACK_EVENTS,
  ...TEEN_FALLBACK_EVENTS,
  ...YOUNG_ADULT_FALLBACK_EVENTS,
  ...ADULT_FALLBACK_EVENTS,
  ...SENIOR_FALLBACK_EVENTS,
];

export interface FallbackFilter {
  age: number;
  recentEventIds?: string[];
  preferredTone?: Tone;
  seed?: number;
  /** Hard religion isolation: when set, events tagged for the opposite faith are never selectable. */
  religion?: Religion;
  /** Full character context: when set, requiredFlags/antiFlags are evaluated against the
   *  character's traits + flags so fallback events stay state-appropriate (spouse-only,
   *  job-gated, crime-gated, etc.) exactly like the engine registry. */
  character?: Character;
}

/**
 * Context isolation for the fallback bank. Identity gating is shared with the
 * static registry: `gender`, `religion`, `requiredFlags` and `antiFlags` are all
 * enforced. When only a religion is supplied (legacy callers/tests), the
 * religion field and religion flags still isolate the event pool. Callers that
 * pass neither context keep every event eligible, preserving legacy behaviour.
 */
export function isFallbackEventContextEligible(
  event: LifeEventDef,
  context: Pick<FallbackFilter, 'religion' | 'character'>,
): boolean {
  const religion = context.religion ?? context.character?.religion;
  const requirements = event.requiredFlags ?? [];

  if (religion) {
    if (event.religion && event.religion !== 'any' && event.religion !== religion) return false;
    if (requirements.includes('religion_hindu') && religion !== 'hinduism') return false;
    if (requirements.includes('religion_muslim') && religion !== 'islam') return false;
    if (requirements.includes('religion_christian') && religion !== 'christianity') return false;
    if (requirements.includes('religion_buddhist') && religion !== 'buddhism') return false;
  }

  if (context.character && !isEventIdentityEligible(event, context.character)) {
    return false;
  }

  return true;
}

function isRuntimeStateEligible(event: LifeEventDef, character: Character): boolean {
  if (event.relationshipState || event.antiRelationshipState) {
    const relStates = new Set<RelationshipState>(getRelationshipState(character));
    if (event.relationshipState && !event.relationshipState.every((s) => relStates.has(s))) {
      return false;
    }
    if (event.antiRelationshipState && event.antiRelationshipState.some((s) => relStates.has(s))) {
      return false;
    }
  }
  if (event.predicate && !event.predicate(character)) {
    return false;
  }
  if (!hasRequiredTemplateEntities(event, character)) {
    return false;
  }
  return true;
}

function contextAllowed(event: LifeEventDef, filter: FallbackFilter): boolean {
  const identityOk = isFallbackEventContextEligible(
    event,
    filter.religion || filter.character
      ? { religion: filter.religion, character: filter.character }
      : { religion: undefined, character: undefined },
  );
  if (!identityOk) return false;
  if (filter.character && !isRuntimeStateEligible(event, filter.character)) return false;
  return true;
}

/**
 * Deterministically selects an appropriate fallback event for the given age,
 * excluding recently seen event IDs to prevent immediate repeats and strictly
 * honoring `oncePerLife` across the protagonist's entire lifespan.
 */
export function getFallbackEvent(filter: FallbackFilter): LifeEventDef {
  const { age, recentEventIds = [], preferredTone, seed = 42, ...context } = filter;
  const charHistoryIds = (context.character?.recentEventHistory ?? []).map((r) => r.id);
  const charPersistedIds = context.character?.recentEventIds ?? [];
  const mergedRecentIds = [...recentEventIds, ...charPersistedIds, ...charHistoryIds];
  const recentSet = new Set(mergedRecentIds);

  const ageEligible = (e: LifeEventDef) =>
    e.minAge <= age && e.maxAge >= age && contextAllowed(e, { ...context, age });
  const notBlockedOnce = (e: LifeEventDef) => !(e.oncePerLife && recentSet.has(e.id));

  // 1. Direct age match strictly excluding all seen events
  let candidates = ALL_FALLBACK_EVENTS.filter(
    (e) => ageEligible(e) && !recentSet.has(e.id),
  );

  // 2. If stage candidate pool was exhausted, exclude the last 30 seen events while preserving oncePerLife
  if (candidates.length === 0) {
    const last30 = new Set(mergedRecentIds.slice(-30));
    candidates = ALL_FALLBACK_EVENTS.filter(
      (e) => ageEligible(e) && notBlockedOnce(e) && !last30.has(e.id),
    );
  }

  // 3. Fallback: exclude at least the last 3 seen events (never repeat immediately, never repeat oncePerLife)
  if (candidates.length === 0) {
    const last3 = new Set(mergedRecentIds.slice(-3));
    candidates = ALL_FALLBACK_EVENTS.filter(
      (e) => ageEligible(e) && notBlockedOnce(e) && !last3.has(e.id),
    );
  }

  // 4. Fallback: any eligible non-oncePerLife-violating candidate for current age
  if (candidates.length === 0) {
    candidates = ALL_FALLBACK_EVENTS.filter((e) => ageEligible(e) && notBlockedOnce(e));
  }

  // 5. If still empty, find nearest life stage without breaking contextAllowed or oncePerLife
  if (candidates.length === 0) {
    candidates = ALL_FALLBACK_EVENTS.filter(
      (e) =>
        contextAllowed(e, { ...context, age }) &&
        notBlockedOnce(e) &&
        Math.abs(e.minAge - age) <= 5,
    );
  }

  // 6. Absolute fallback honoring context & oncePerLife
  if (candidates.length === 0) {
    candidates = ALL_FALLBACK_EVENTS.filter(
      (e) => notBlockedOnce(e) && contextAllowed(e, { ...context, age }),
    );
  }

  // 7. Emergency pool if an extreme test pre-exhausts every ID manually
  if (candidates.length === 0) {
    candidates = ALL_FALLBACK_EVENTS.filter((e) => contextAllowed(e, { ...context, age }));
  }

  // 8. Prefer target tone if available
  if (preferredTone) {
    const toneMatches = candidates.filter((e) => e.tone === preferredTone);
    if (toneMatches.length > 0) candidates = toneMatches;
  }

  // High-avalanche 32-bit hash mixer: guarantees uniform pseudo-random index
  // without periodic modulo collisions or harmonic resonance across consecutive years
  let h = ((seed ^ 0xdeadbeef) + (age * 0x45d9f3b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = (h ^ (h >>> 16)) >>> 0;
  const idx = h % candidates.length;
  const selected = candidates[idx] ?? candidates[0];

  const renderRng = new RNG((h >>> 0) || 1);
  const names = context.character ? buildEventNames(context.character) : undefined;

  // Parity with the AI response path (lib/ai/responseValidator.ts): the
  // game's balance gate clamps stat/karma deltas to ±25, so fallback content
  // that authors bolder numbers is normalized before it reaches applyEffects.
  const clampDelta = (value: number): number => Math.max(-25, Math.min(25, value));

  return {
    ...selected,
    text: renderTemplate(selected.text, renderRng, names, context.character),
    source: 'fallback',
    choices: selected.choices.map((choice) => ({
      ...choice,
      text: renderTemplate(choice.text, renderRng, names, context.character),
      outcomeText: renderTemplate(choice.outcomeText, renderRng, names, context.character),
      effects: choice.effects
        ? {
            ...choice.effects,
            health: choice.effects.health !== undefined ? clampDelta(choice.effects.health) : choice.effects.health,
            happiness:
              choice.effects.happiness !== undefined ? clampDelta(choice.effects.happiness) : choice.effects.happiness,
            smarts: choice.effects.smarts !== undefined ? clampDelta(choice.effects.smarts) : choice.effects.smarts,
            looks: choice.effects.looks !== undefined ? clampDelta(choice.effects.looks) : choice.effects.looks,
            karma: choice.effects.karma !== undefined ? clampDelta(choice.effects.karma) : choice.effects.karma,
          }
        : choice.effects,
    })),
  };
}
