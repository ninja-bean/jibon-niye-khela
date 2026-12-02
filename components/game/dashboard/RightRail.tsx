'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Award,
  Flame,
  GitBranch,
  Heart,
  HeartCrack,
  HeartHandshake,
  ShieldCheck,
  Sliders,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { RelationshipModal } from '@/components/game/RelationshipModal';
import { AMBITIONS, ambitionById, evaluateAmbitionProgress } from '@/lib/engine/ambitions';
import { isClassicRelationship } from '@/lib/engine/relationships';
import type { Character, Relation, Relationship } from '@/lib/engine/types';
import { useGameStore } from '@/lib/store/gameStore';
import { formatTraitLabel, toBanglaDigits } from '@/lib/ui/bnFormat';
import { relLabel } from '@/lib/ui/relations';

interface RightRailProps {
  character: Character | null;
  onOpenSettings: () => void;
  onOpenShortcuts?: () => void;
  onExport?: () => void;
  onImport?: () => void;
  onReset?: () => void;
  onStartFreshLife?: () => void;
  onOpenCustomLife?: () => void;
  onOpenFamilyTree?: () => void;
}

const RELATION_ICONS: Partial<Record<Relation, React.ComponentType<{ className?: string }>>> = {
  mother: UserCheck,
  father: UserCheck,
  spouse: Heart,
  partner: HeartHandshake,
  dating: Heart,
  crush: Flame,
  ex: HeartCrack,
  child: Users,
  sibling: Users,
  friend: Sparkles,
  grandparent: Users,
};

function priorityTier(rel: Relationship): number {
  switch (rel.relation) {
    case 'spouse':
      return 0;
    case 'partner':
    case 'dating':
      return 1;
    case 'mother':
    case 'father':
      return 2;
    case 'child':
      return 3;
    case 'friend':
      return 4;
    case 'sibling':
      return 5;
    default:
      return 6;
  }
}

export function RightRail({
  character,
  onStartFreshLife,
  onOpenCustomLife,
  onOpenFamilyTree,
}: RightRailProps) {
  const [selectedRel, setSelectedRel] = useState<Relationship | null>(null);
  const pickAmbition = useGameStore((s) => s.pickAmbition);

  if (!character) {
    return (
      <div className="brick-card flex h-full flex-col items-center justify-center p-5 text-center text-text-muted">
        <Users className="mb-2 size-6 text-text" />
        <p className="text-xs font-bold leading-[1.45]">জীবন শুরু করলে এখানে সম্পর্ক আর লক্ষ্য দ্যাখা যাবে।</p>
      </div>
    );
  }

  const livingRelationships = Array.from(
    new Map(
      character.relationships
        .filter((r) => r.alive && isClassicRelationship(r.relation))
        .map((r) => [r.id, r]),
    ).values(),
  ).sort((a, b) => {
    const tierDiff = priorityTier(a) - priorityTier(b);
    return tierDiff !== 0 ? tierDiff : b.meter - a.meter;
  });

  const topThreeRelations = livingRelationships.slice(0, 3);

  return (
    <>
      <aside
        className="brick-card flex h-full min-h-0 flex-col justify-between overflow-hidden p-3"
        aria-label="বাকি পরিসংখ্যান আর বংশ-পরম্পরা"
      >
        <div className="flex flex-col gap-2.5 min-h-0">
          {/* Block 1: সামাজিক অবস্থান */}
          <div className="shrink-0 space-y-1.5 border-b-2 border-brick-border pb-2.5">
            <span className="block text-xs font-extrabold text-text-muted leading-[1.45]">
              সামাজিক অবস্থান
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="brick-card-muted flex items-center gap-2 p-2">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-brick-border bg-brick-yellow text-ink">
                  <Sparkles className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-text-muted leading-[1.45]">নাম-ডাক</p>
                  <p className="text-xs font-black tabular-nums text-text">
                    {toBanglaDigits(character.reputation.fame)}
                    <span className="text-xs font-semibold text-text-muted">/১০০</span>
                  </p>
                </div>
              </div>

              <div className="brick-card-muted flex items-center gap-2 p-2">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-brick-border bg-brick-green text-ink">
                  <ShieldCheck className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-text-muted leading-[1.45]">কর্মফল</p>
                  <p className="text-xs font-black tabular-nums text-text">
                    {toBanglaDigits(character.reputation.karma)}
                    <span className="text-xs font-semibold text-text-muted">/১০০</span>
                  </p>
                </div>
              </div>
            </div>

            {character.criminalRecord.length > 0 && (
              <div className="flex items-center justify-between rounded-lg border-2 border-brick-border bg-danger px-2.5 py-1 text-xs font-extrabold text-on-danger">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="size-3.5" />
                  <span>অপরাধের তালিকা</span>
                </div>
                <span className="tabular-nums">{toBanglaDigits(character.criminalRecord.length)}</span>
              </div>
            )}
          </div>

          {/* Block 2: কাছের মানুষ (Max 3 Living People — Zero Nested Scrollbars) */}
          <div className="shrink-0 space-y-1.5 border-b-2 border-brick-border pb-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-text-muted leading-[1.45]">
                কাছের মানুষ
              </span>
              <span className="brick-badge bg-brick-muted px-2 py-0.5 text-xs font-extrabold text-text tabular-nums">
                {toBanglaDigits(livingRelationships.length)} জন
              </span>
            </div>

            {topThreeRelations.length === 0 ? (
              <p className="rounded-lg border-2 border-dashed border-brick-border bg-brick-muted py-2.5 text-center text-xs font-semibold text-text-muted">
                এখন কাছের কেউ নাই।
              </p>
            ) : (
              <div className="space-y-1.5" data-testid="close-relations-list">
                {topThreeRelations.map((rel, index) => {
                  const RelIcon = RELATION_ICONS[rel.relation] ?? Users;
                  return (
                    <button
                      type="button"
                      key={`${rel.id}-${rel.relation}-${index}`}
                      onClick={() => setSelectedRel(rel)}
                      className="brick-btn flex w-full items-center justify-between gap-2 bg-brick-surface px-2.5 py-1.5 text-left hover:bg-brick-muted cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-md border-2 border-brick-border bg-brick-muted text-text">
                          <RelIcon className="size-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-text leading-[1.45]">
                            {rel.name}
                          </p>
                          <p className="truncate text-xs font-semibold text-text-muted leading-[1.45]">
                            {relLabel(rel.relation, {
                              religion: character.religion,
                              playerGender: character.gender,
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex w-12 shrink-0 flex-col items-end gap-0.5">
                        <div className="h-2 w-full overflow-hidden rounded-[4px] border-2 border-brick-border bg-brick-muted">
                          <div
                            className="h-full bg-brick-green"
                            style={{ width: `${rel.meter}%` }}
                          />
                        </div>
                        <span className="text-xs font-black tabular-nums text-text leading-none">
                          {toBanglaDigits(rel.meter)}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {onOpenFamilyTree && (
              <button
                type="button"
                onClick={onOpenFamilyTree}
                data-testid="family-lineage-btn"
                className="brick-btn flex w-full items-center justify-center gap-2 bg-brick-blue px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <GitBranch className="size-3.5" aria-hidden="true" />
                <span>ফ্যামিলি ট্রি ও সবাই ({toBanglaDigits(livingRelationships.length)} জন)</span>
              </button>
            )}
          </div>

          {/* Block 3: জীবনের স্বপ্ন (Compact 2x2 Grid) */}
          <div className="shrink-0 space-y-1.5" data-testid="ambition-card">
            <span className="block text-xs font-extrabold text-text-muted leading-[1.45]">
              জীবনের স্বপ্ন
            </span>
            {character.age < 15 ? (
              <p className="rounded-lg border-2 border-brick-border bg-brick-muted p-2 text-xs font-semibold text-text-muted leading-[1.45]">
                ১৫ বছর হইলে জীবনের আসল স্বপ্ন ঠিক করতে পারবা।
              </p>
            ) : character.ambition ? (
              (() => {
                const def = ambitionById(character.ambition.id);
                const progress = evaluateAmbitionProgress(character);
                return (
                  <div className="brick-card-muted space-y-1.5 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-black text-text leading-[1.45]">
                        {def?.title}
                      </span>
                      <span
                        className="shrink-0 text-xs font-black tabular-nums text-primary-text"
                        data-testid="ambition-progress"
                      >
                        {toBanglaDigits(progress.pct)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-[5px] border-2 border-brick-border bg-brick-surface">
                      <div
                        className="h-full bg-brick-green"
                        style={{ width: `${progress.pct}%` }}
                      />
                    </div>
                    <p className="text-xs font-semibold text-text-muted leading-[1.45]">
                      {toBanglaDigits(progress.statusLabel)}
                    </p>
                  </div>
                );
              })()
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {AMBITIONS.slice(0, 4).map((amb) => (
                  <button
                    key={amb.id}
                    type="button"
                    onClick={() => pickAmbition(amb.id)}
                    data-testid={`pick-ambition-${amb.id}`}
                    className="brick-btn truncate bg-brick-surface px-2 py-1.5 text-left text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink cursor-pointer"
                  >
                    {amb.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {character.traits.length > 0 && (
            <div className="shrink-0 space-y-1 border-t-2 border-brick-border pt-2">
              <span className="block text-xs font-extrabold text-text-muted leading-[1.45]">
                স্বভাব আর গুণাগুণ
              </span>
              <div className="flex flex-wrap gap-1">
                {character.traits.map((trait) => (
                  <span
                    key={trait}
                    className="brick-badge inline-flex items-center gap-1 bg-brick-muted px-2 py-0.5 text-xs font-bold text-text"
                  >
                    <Award className="size-3 text-primary-text" />
                    <span>{formatTraitLabel(trait)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Block 4: Pinned Bottom 2 Action Bricks */}
        {(onStartFreshLife || onOpenCustomLife) && (
          <div
            className="mt-2 grid shrink-0 grid-cols-2 gap-2 border-t-2 border-brick-border pt-2.5"
            data-testid="right-rail-options"
          >
            {onStartFreshLife && (
              <button
                type="button"
                onClick={onStartFreshLife}
                data-testid="new-life-btn"
                className="brick-btn flex items-center justify-center gap-1.5 bg-brick-green px-2 py-2.5 text-xs font-extrabold text-ink cursor-pointer"
              >
                <Sparkles className="size-3.5" />
                <span>নতুন জীবন</span>
              </button>
            )}
            {onOpenCustomLife && (
              <button
                type="button"
                onClick={onOpenCustomLife}
                data-testid="custom-life-btn"
                className="brick-btn flex items-center justify-center gap-1.5 bg-brick-yellow px-2 py-2.5 text-xs font-extrabold text-ink cursor-pointer"
              >
                <Sliders className="size-3.5" />
                <span>নিজের মতো</span>
              </button>
            )}
          </div>
        )}
      </aside>

      {selectedRel &&
        typeof document !== 'undefined' &&
        createPortal(
          <RelationshipModal relationship={selectedRel} onClose={() => setSelectedRel(null)} />,
          document.body,
        )}
    </>
  );
}
