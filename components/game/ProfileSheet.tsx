'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Coins, Keyboard, Palette, Settings, Sliders, X } from 'lucide-react';
import { Avatar } from '@/components/avatar/Avatar';
import { WardrobePicker } from '@/components/avatar/WardrobePicker';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { AMBITIONS } from '@/lib/engine/ambitions';
import { careerTitle } from '@/lib/engine/events/categories/career';
import type { Asset, Character } from '@/lib/engine/types';
import { useModalOverlay } from '@/lib/hooks/useModalOverlay';
import { useGameStore } from '@/lib/store/gameStore';
import { motion as motionTokens } from '@/lib/theme';
import { STAT_META, type StatKey } from '@/lib/theme/concepts';
import { formatTraitLabel, toBanglaDigits } from '@/lib/ui/bnFormat';
import { formatCurrency } from '@/lib/ui/money';
import { rankForLife } from '@/lib/ui/rank';
import { StatBar } from './dashboard/StatBar';

export function ProfileSheet({
  open,
  onClose,
  character,
  onOpenSettings,
  onOpenShortcuts,
  onOpenCustomLife,
}: {
  open: boolean;
  onClose: () => void;
  character: Character;
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
  onOpenCustomLife: () => void;
}) {
  const { ref: overlayRef, onKeyDown: trapKeyDown } = useModalOverlay(open, onClose);
  const setAvatarAppearance = useGameStore((s) => s.setAvatarAppearance);
  const statKeys: StatKey[] = ['health', 'happiness', 'smarts', 'looks'];

  const appearance = character.appearance ?? { hair: 'cocoa', outfit: 'sunshine' };
  const panelCard = 'brick-card-sm bg-brick-muted p-4';
  const panelLabel = 'text-xs font-extrabold text-text-muted leading-[1.45]';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-overlay p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motionTokens.micro }}
          onClick={onClose}
          data-testid="profile-backdrop"
        >
          <motion.section
            ref={overlayRef as React.Ref<HTMLElement>}
            className="brick-modal relative flex h-full max-h-[86vh] w-full max-w-xl flex-col text-text"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            data-testid="profile-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="জীবনবৃত্তান্ত"
            onKeyDown={trapKeyDown}
            tabIndex={-1}
          >
            <BrickStuds count={4} color="blue" />

            <div className="flex items-center justify-between border-b-2 border-brick-border px-5 py-3.5">
              <h2 className="text-base font-extrabold text-text leading-[1.45]">সম্পূর্ণ জীবনবৃত্তান্ত</h2>
              <button
                type="button"
                onClick={onClose}
                data-testid="close-profile"
                className="brick-btn flex size-9 items-center justify-center bg-brick-muted text-text cursor-pointer"
                aria-label="বৃত্তান্ত-পর্দা বন্ধ করো"
              >
                <X className="size-4 stroke-[2.5]" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5 brick-scroll">
              {/* Identity Brick */}
              <div className="brick-card-sm flex items-center gap-4 bg-brick-muted p-4">
                <div className="flex size-24 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-surface p-1">
                  <Avatar character={character} className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-lg font-black text-text leading-[1.45]">
                    {character.name} {character.surname}
                  </h3>
                  <p className="text-xs font-bold text-text-muted leading-[1.45]">
                    {rankForLife(character)}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-text-muted leading-[1.45]">
                    {character.gender === 'male' ? 'ছেলে' : 'মেয়ে'} · জন্ম{' '}
                    {toBanglaDigits(character.birthYear)}
                  </p>
                  <div
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-lg border-2 border-brick-border px-2.5 py-0.5 text-xs font-extrabold ${
                      character.money < 0
                        ? 'bg-danger text-on-danger'
                        : 'bg-brick-yellow text-ink'
                    }`}
                  >
                    <Coins className="size-3.5" />
                    <span>{formatCurrency(character.money)}</span>
                  </div>
                </div>
              </div>

              {/* Quick Controls Brick */}
              <div className="brick-card-sm bg-brick-surface p-4" data-testid="profile-options">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-text leading-[1.45]">জীবনবৃত্তান্তের অপশন</span>
                  <span className="text-xs font-semibold text-text-muted">দ্রুত নিয়ন্ত্রণ</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    data-testid="profile-settings"
                    className="brick-btn flex flex-col items-center gap-1 bg-brick-muted py-2 text-xs font-extrabold text-text cursor-pointer"
                  >
                    <Settings className="size-4" />
                    <span>সেটিংস</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenShortcuts}
                    data-testid="profile-shortcuts"
                    className="brick-btn flex flex-col items-center gap-1 bg-brick-muted py-2 text-xs font-extrabold text-text cursor-pointer"
                  >
                    <Keyboard className="size-4" />
                    <span>শর্টকাট</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCustomLife}
                    data-testid="profile-custom-life"
                    className="brick-btn flex flex-col items-center gap-1 bg-brick-yellow py-2 text-xs font-extrabold text-ink cursor-pointer"
                  >
                    <Sliders className="size-4" />
                    <span>নিজের মতো</span>
                  </button>
                </div>
              </div>

              {/* Primary Stats */}
              <div className={panelCard}>
                <span className={panelLabel}>প্রধান আটপৌরে স্ট্যাট</span>
                <div className="mt-2.5 space-y-2.5">
                  {statKeys.map((key) => (
                    <StatBar
                      key={key}
                      label={STAT_META[key].label}
                      value={character.stats[key]}
                      statKey={key}
                    />
                  ))}
                </div>
              </div>

              {/* Live Wardrobe Customization */}
              <div
                className="brick-card-sm space-y-3 bg-brick-surface p-4"
                data-testid="avatar-customization"
              >
                <div className="flex items-center gap-2 border-b-2 border-brick-border pb-2">
                  <Palette className="size-4 text-primary-text" />
                  <span className="text-sm font-black text-text">চেহারার সাজ ও পোশাক</span>
                </div>
                <WardrobePicker
                  testIdPrefix="profile"
                  appearance={appearance}
                  onChangeHair={(hair) => setAvatarAppearance({ hair })}
                  onChangeOutfit={(outfit) => setAvatarAppearance({ outfit })}
                  onChangeHairStyle={(hairStyle) => setAvatarAppearance({ hairStyle })}
                  onChangeOutfitStyle={(outfitStyle) => setAvatarAppearance({ outfitStyle })}
                  onChangeExtra={(extra) => setAvatarAppearance({ extra })}
                />
              </div>

              {/* Detailed Metrics */}
              <div className={panelCard}>
                <span className={panelLabel}>মান-গুণ আর সম্মান</span>
                <dl className="mt-2.5 space-y-2 text-xs leading-[1.45]">
                  <div className="flex justify-between gap-3 border-b-2 border-brick-border pb-1.5">
                    <dt className="font-bold text-text-muted">স্বভাব</dt>
                    <dd className="text-right font-bold text-text">
                      {character.traits.length
                        ? character.traits.map(formatTraitLabel).join(', ')
                        : 'এখনো কিছু স্বভাব খুঁজা পাওয়া যায় নাই'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b-2 border-brick-border pb-1.5">
                    <dt className="font-bold text-text-muted">জীবনের স্বপ্ন</dt>
                    <dd className="text-right font-bold text-text">
                      {character.ambition
                        ? AMBITIONS.find((a) => a.id === character.ambition?.id)?.title ??
                          'নির্ধারিত স্বপ্ন'
                        : 'এখনো ঠিক করা হয় নাই'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b-2 border-brick-border pb-1.5">
                    <dt className="font-bold text-text-muted">নাম-ডাক</dt>
                    <dd className="text-right font-extrabold text-tone-text-good">
                      {toBanglaDigits(character.reputation.fame)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b-2 border-brick-border pb-1.5">
                    <dt className="font-bold text-text-muted">কর্মফল</dt>
                    <dd className="text-right font-extrabold text-tone-text-neutral">
                      {toBanglaDigits(character.reputation.karma)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-text-muted">জীবিকার পথ</dt>
                    <dd className="text-right font-bold text-text">
                      {character.career.jobId
                        ? `${careerTitle(character)} · ${toBanglaDigits(character.career.yearsAtJob)} বছর চাকরি`
                        : character.education.graduated
                          ? 'লেখাপড়া শিখে বেরহওয়া'
                          : 'বেকার মানুষ'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Holdings */}
              <div className={panelCard} data-testid="profile-holdings">
                <div className="flex items-center justify-between">
                  <span className={panelLabel}>মাল-সম্পদ ও জমিজমা</span>
                  <span className="text-xs font-extrabold text-text-muted">
                    {toBanglaDigits(character.assets.length)} টা জিনিস
                  </span>
                </div>
                {character.assets.length === 0 ? (
                  <p className="mt-2 text-xs font-medium text-text-muted">
                    এখনো কোনো সম্পদ হাতে ওঠে নাই।
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs text-text">
                    {character.assets.map((asset: Asset) => (
                      <li
                        key={asset.id}
                        className="flex justify-between rounded-lg border-2 border-brick-border bg-brick-surface p-2 font-bold"
                      >
                        <span className="text-text">{asset.name || asset.kind}</span>
                        <span className="font-extrabold text-wealth-text">
                          {formatCurrency(asset.value)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
