'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Flame,
  GitBranch,
  Heart,
  HeartCrack,
  HeartHandshake,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { type ComponentType, useState } from 'react';
import { createPortal } from 'react-dom';
import { RelationshipModal } from '@/components/game/RelationshipModal';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { isClassicRelationship } from '@/lib/engine/relationships';
import type { Character, Relation, Relationship } from '@/lib/engine/types';
import { useModalOverlay } from '@/lib/hooks/useModalOverlay';
import { motion as motionTokens } from '@/lib/theme';
import { toBanglaDigits } from '@/lib/ui/bnFormat';
import { relLabel } from '@/lib/ui/relations';

const RELATION_ICONS: Partial<Record<Relation, ComponentType<{ className?: string }>>> = {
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

export function RelationsSheet({
  open,
  onClose,
  character,
  onOpenFamilyTree,
}: {
  open: boolean;
  onClose: () => void;
  character: Character;
  onOpenFamilyTree?: () => void;
}) {
  const { ref: overlayRef, onKeyDown: trapKeyDown } = useModalOverlay(open, onClose);
  const [selectedRel, setSelectedRel] = useState<Relationship | null>(null);

  const livingRelationships = Array.from(
    new Map(
      character.relationships
        .filter((r) => r.alive && isClassicRelationship(r.relation))
        .map((r) => [r.id, r]),
    ).values(),
  );

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-surface-overlay p-3 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionTokens.micro }}
            onClick={onClose}
            data-testid="relations-backdrop"
          >
            <motion.section
              ref={overlayRef as React.Ref<HTMLElement>}
              className="brick-modal relative flex max-h-[85vh] w-full max-w-xl flex-col text-text"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              data-testid="relations-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="আত্মীয়স্বজন"
              onKeyDown={trapKeyDown}
              tabIndex={-1}
            >
              <BrickStuds count={4} color="blue" />

              <div className="flex items-center justify-between border-b-2 border-brick-border px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-blue text-white">
                    <Users className="size-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-black text-text">আত্মীয়স্বজন ও কাছের মানুষ</h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  data-testid="close-relations"
                  className="brick-btn flex size-9 items-center justify-center bg-brick-muted text-text cursor-pointer"
                  aria-label="আত্মীয়স্বজনের তালিকা বন্ধ করো"
                >
                  <X className="size-4 stroke-[2.5]" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-5 brick-scroll">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-extrabold text-text-muted">জীবিত লোকজন</p>
                    <span className="brick-badge bg-brick-yellow px-2 py-0.5 text-xs font-black tabular-nums text-ink">
                      {toBanglaDigits(livingRelationships.length)} জন
                    </span>
                  </div>
                  {onOpenFamilyTree && (
                    <button
                      type="button"
                      onClick={onOpenFamilyTree}
                      data-testid="relations-open-family-tree"
                      className="brick-btn inline-flex min-h-[38px] items-center gap-1.5 bg-brick-blue px-3.5 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                      <GitBranch className="size-3.5" aria-hidden="true" />
                      <span>ফ্যামিলি ট্রি</span>
                    </button>
                  )}
                </div>

                {livingRelationships.length === 0 ? (
                  <p className="brick-card-muted py-6 text-center text-sm font-bold text-text-muted">
                    এখন কারো সাথে যোগাযোগই নাই।
                  </p>
                ) : (
                  <div className="space-y-2" data-testid="relations-scroll">
                    {livingRelationships.map((rel, index) => {
                      const RelIcon = RELATION_ICONS[rel.relation] ?? Users;
                      return (
                        <button
                          type="button"
                          key={`${rel.id}-${rel.relation}-${index}`}
                          onClick={() => setSelectedRel(rel)}
                          className="brick-btn flex min-h-[54px] w-full items-center justify-between gap-2.5 bg-brick-surface p-3 text-left hover:bg-brick-muted cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-muted text-text">
                              <RelIcon className="size-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="truncate text-sm font-extrabold text-text">
                                  {rel.name}
                                </p>
                                {rel.romanceStage !== undefined && (
                                  <span className="brick-badge shrink-0 bg-brick-purple px-1.5 py-0.5 text-xs font-extrabold text-white">
                                    {relLabel(rel.relation, {
                                      religion: character.religion,
                                      playerGender: character.gender,
                                    })}
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs font-semibold text-text-muted leading-[1.45]">
                                {rel.occupation ? `${rel.occupation} · ` : ''}
                                {relLabel(rel.relation, {
                                  religion: character.religion,
                                  playerGender: character.gender,
                                })}
                                {rel.age >= 0 ? ` · ${toBanglaDigits(rel.age)} বছর` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex w-14 shrink-0 flex-col items-end gap-1">
                            <div className="h-2 w-full overflow-hidden rounded-[4px] border-2 border-brick-border bg-brick-muted">
                              <div
                                className="h-full bg-brick-green"
                                style={{ width: `${rel.meter}%` }}
                              />
                            </div>
                            <span className="text-xs font-black tabular-nums text-text">
                              {toBanglaDigits(rel.meter)}%
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedRel &&
        typeof document !== 'undefined' &&
        createPortal(
          <RelationshipModal relationship={selectedRel} onClose={() => setSelectedRel(null)} />,
          document.body,
        )}
    </>
  );
}
