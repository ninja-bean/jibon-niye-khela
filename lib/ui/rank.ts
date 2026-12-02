import type { Character } from '@/lib/engine/types';
import { lifeStageForAge } from '@/lib/engine/life';
import { religionCopyFor } from '@/lib/engine/religionCopy';

/**
 * Title/Rank display for the Sticky Header and Profile Sheet.
 * Pure religion-aware mapping onto existing character state — never emits
 * Islamic terms for Hindu, Christian, or Buddhist protagonists.
 */
export function rankForLife(character: Character): string {
  const faith = religionCopyFor(character.religion);
  if (!character.alive) return faith.deceasedTitle;
  if (character.flags.includes('in_jail')) return 'লাল দালানের কয়েদি';
  if (character.reputation.fame >= 80) return faith.highFameRank;
  if (character.career.jobId && (character.career.yearsAtJob >= 3 || character.career.performance >= 70)) {
    return 'পোড়খাওয়া ঘাঘু কারবারি';
  }
  if (character.career.jobId) return 'পরিশ্রমী কর্মবীর';
  if (character.traits.includes('scholar') || character.education.graduated) return 'বিদ্বান পণ্ডিত ও জ্ঞানী';
  const stage = lifeStageForAge(character.age);
  if (stage === 'senior') return 'খান্দানি মুরব্বি';
  if (character.age >= 18) return 'ড্যাশিং স্বাধীন ব্যক্তি';
  if (character.age >= 12) {
    return character.gender === 'female' ? 'চালাক চতুর কিশোরী' : 'চালাক চতুর কিশোর';
  }
  if (character.age >= 6) return 'দুরন্ত শিশু';
  return 'কোলের ছাওয়াল';
}
