import {
  formatRelationLabel,
  RELATION_BASE_LABELS,
  type RelationLabelContext,
} from '@/lib/engine/localize';
import type { Relation } from '@/lib/engine/types';

/** Dhakaiya Bangla labels for every engine relation id (zero English fallbacks). */
export const RELATION_LABELS: Record<Relation, string> = {
  mother: RELATION_BASE_LABELS.mother,
  father: RELATION_BASE_LABELS.father,
  grandparent: RELATION_BASE_LABELS.grandparent,
  sibling: RELATION_BASE_LABELS.sibling,
  spouse: RELATION_BASE_LABELS.spouse,
  child: RELATION_BASE_LABELS.child,
  partner: RELATION_BASE_LABELS.partner,
  friend: 'কাছের দোস্ত',
  pet: RELATION_BASE_LABELS.pet,
  crush: RELATION_BASE_LABELS.crush,
  dating: RELATION_BASE_LABELS.dating,
  ex: RELATION_BASE_LABELS.ex,
  classmate: RELATION_BASE_LABELS.classmate,
  former_classmate: RELATION_BASE_LABELS.former_classmate,
  coworker: RELATION_BASE_LABELS.coworker,
};

/**
 * Always returns a culturally consistent Dhakaiya label.
 * When `ctx` includes `playerGender`/`partnerGender`/`religion`, resolves
 * `'spouse'` to `'বউ'` vs `'স্বামী'` (never `'বউ / স্বামী'`) and adapts
 * parental terms (`আম্মা`/`আব্বা` vs `মা`/`বাবা`).
 */
export function relLabel(relation: string, ctx?: RelationLabelContext): string {
  if (relation === 'friend') return 'কাছের দোস্ত';
  return formatRelationLabel(relation, ctx);
}
