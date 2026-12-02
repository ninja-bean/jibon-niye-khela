import type { AssetKind, Character, LifeEventDef, Relation, RelationshipState } from '../types';
import { getCharacterFlags } from '../traits';

const ROLE_TEMPLATE_MAP: Record<string, Relation> = {
  father: 'father',
  mother: 'mother',
  spouse: 'spouse',
  partner: 'partner',
  sibling: 'sibling',
  child: 'child',
};

/**
 * Single source of truth for gender/religion/flag eligibility.
 * Both the static registry and the curated fallback bank use this so an
 * event can never reach a character of the wrong gender or faith.
 */
export function isEventIdentityEligible(
  event: LifeEventDef,
  character: Character,
  flags: ReadonlySet<string> = new Set(getCharacterFlags(character)),
): boolean {
  if (event.gender && event.gender !== 'any' && event.gender !== character.gender) {
    return false;
  }
  if (event.religion && event.religion !== 'any' && event.religion !== character.religion) {
    return false;
  }
  if (event.requiredFlags && !event.requiredFlags.every((flag) => flags.has(flag))) {
    return false;
  }
  if (event.antiFlags && event.antiFlags.some((flag) => flags.has(flag))) {
    return false;
  }
  return true;
}

/** True only when at least one relationship with `role` is currently alive. */
export function hasLiving(character: Character, role: Relation): boolean {
  return character.relationships.some((r) => r.alive && r.relation === role);
}

/** True only when at least one relationship with `role` exists and is deceased. */
export function hasDeceased(character: Character, role: Relation): boolean {
  return character.relationships.some((r) => !r.alive && r.relation === role);
}

/** True when holding an active non-retired career. */
export function isEmployed(character: Character): boolean {
  return Boolean(character.career.jobId && !character.flags.includes('retired'));
}

/** True when actively running a business or entrepreneurial track. */
export function hasBusiness(character: Character): boolean {
  return Boolean(
    isEmployed(character) &&
      (character.flags.includes('job_business') ||
        character.career.jobId?.includes('business') ||
        character.career.jobId?.includes('entrepreneur')),
  );
}

/** True when holding stock, crypto, or an active investment flag. */
export function hasInvestment(character: Character): boolean {
  return (
    hasAssetCategory(character, 'stock') ||
    hasAssetCategory(character, 'crypto') ||
    character.flags.includes('has_investment')
  );
}

/** True when at least one living child's age falls inside [minAge, maxAge] inclusive. */
export function hasChildInAgeRange(
  character: Character,
  minAge: number,
  maxAge: number,
): boolean {
  return character.relationships.some(
    (r) => r.alive && r.relation === 'child' && r.age >= minAge && r.age <= maxAge,
  );
}

/**
 * True when the character has a senior/mature lineage capable of grandchildren:
 * at least one living adult child aged >= 24 (or explicit grandchild flag/relation).
 */
export function hasGrandchild(character: Character): boolean {
  return (
    character.flags.includes('has_grandchild') ||
    character.relationships.some(
      (r) => r.alive && r.relation === 'child' && r.age >= 24,
    )
  );
}

/** True when any active bank loan carries an unpaid balance > 0. */
export function hasActiveLoan(character: Character): boolean {
  return Boolean(character.finance?.loans?.some((l) => l.balance > 0));
}

/** True when owning at least one asset matching `category`. */
export function hasAssetCategory(character: Character, category: AssetKind): boolean {
  return character.assets.some((a) => a.kind === category);
}

/** Derive a character's current relationship states from living relations and flags. */
export function getRelationshipState(character: Character): RelationshipState[] {
  const active = character.relationships.filter((r) => r.alive);
  const hasSpouse = active.some((r) => r.relation === 'spouse');
  const hasPartner = active.some((r) => r.relation === 'partner');
  const hasDating = active.some((r) => r.relation === 'dating');

  const states: RelationshipState[] = [];
  if (hasSpouse) states.push('married');
  else if (hasPartner) states.push('partnered');
  else if (hasDating) states.push('dating');
  else states.push('single');

  if (character.flags.includes('divorced')) states.push('divorced');
  if (character.flags.includes('widowed')) states.push('widowed');
  if (active.some((r) => r.relation === 'child') || character.flags.includes('has_child')) {
    states.push('has_child');
  }
  if (character.flags.includes('has_pet')) states.push('has_pet');
  return states;
}

/** True when all {{role}} and {{university}} tokens referenced in an event have living targets. */
export function hasRequiredTemplateEntities(event: LifeEventDef, character: Character): boolean {
  if (event.tags?.includes('posthumous')) return true;
  if (
    !event.text.includes('{{') &&
    event.choices.every((c) => !c.text.includes('{{') && !c.outcomeText.includes('{{'))
  ) {
    return true;
  }
  const combined = [
    event.text,
    ...event.choices.map((c) => `${c.text} ${c.outcomeText}`),
  ].join(' ');
  const tokenMatches = combined.matchAll(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g);
  for (const m of tokenMatches) {
    const key = m[1];
    const role = ROLE_TEMPLATE_MAP[key];
    if (role && !hasLiving(character, role)) {
      return false;
    }
  }
  if (/\{\{\s*university\s*\}\}/.test(event.text)) {
    const hasUni = Boolean(
      character.education.university?.name ||
        character.education.stage === 'undergraduate' ||
        character.flags.includes('education_university'),
    );
    if (!hasUni) return false;
  }
  return true;
}

/** Bind living NPC names to the reserved {{role}} tokens used by relationship events. */
export function buildEventNames(character: Character): Record<string, string> {
  const living = character.relationships.filter((r) => r.alive);
  const first = (role: Relation) => living.find((r) => r.relation === role)?.name?.trim();
  const schoolAgedChild =
    living
      .filter((r) => r.relation === 'child')
      .sort((a, b) => (a.age ?? 0) - (b.age ?? 0))
      .find((r) => (r.age ?? character.age) >= 6 && (r.age ?? character.age) <= 17) ??
    living.find((r) => r.relation === 'child');

  const names: Record<string, string> = {};
  const assign = (key: string, val?: string) => {
    if (val && val.trim().length > 0) names[key] = val.trim();
  };
  assign('spouse', first('spouse'));
  assign('partner', first('partner'));
  assign('mother', first('mother'));
  assign('father', first('father'));
  assign('sibling', first('sibling'));
  assign('child', schoolAgedChild?.name);
  assign('ex', first('ex'));
  assign('university', character.education.university?.name);
  return names;
}

/** Returns a Set of all event IDs seen across both recentEventIds and recentEventHistory. */
export function getRecentEventIdSet(
  character?: Pick<Character, 'recentEventIds' | 'recentEventHistory'> | null,
): Set<string> {
  const seen = new Set<string>(character?.recentEventIds ?? []);
  for (const rec of character?.recentEventHistory ?? []) {
    seen.add(rec.id);
  }
  return seen;
}

/** Records an event firing into both persisted recentEventIds and recentEventHistory. */
export function recordEventInHistory(character: Character, eventId: string, age: number): void {
  if (!character.recentEventHistory) {
    character.recentEventHistory = [];
  }
  if (!character.recentEventHistory.some((r) => r.id === eventId && r.age === age)) {
    character.recentEventHistory.push({ id: eventId, age });
  }
  if (!character.recentEventIds) {
    character.recentEventIds = [];
  }
  if (!character.recentEventIds.includes(eventId)) {
    character.recentEventIds.push(eventId);
  }
}
