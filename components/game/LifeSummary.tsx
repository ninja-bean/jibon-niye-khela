'use client';

import { motion } from 'framer-motion';
import { Award, ChevronDown, ChevronUp, Skull } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/avatar/Avatar';
import { ShareCardPanel } from '@/components/game/ShareCardPanel';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { evaluateRibbons, RIBBONS } from '@/lib/engine/achievements';
import { careerTitle } from '@/lib/engine/events/categories/career';
import { netWorth } from '@/lib/engine/finance';
import { formatCauseOfDeath, toBanglaDigits } from '@/lib/engine/localize';
import { religionCopyFor } from '@/lib/engine/religionCopy';
import type { Character, Tone } from '@/lib/engine/types';
import { achievementsStore } from '@/lib/store/achievementsStore';
import { buildPostcardHighlights } from '@/lib/summary/renderSummaryImage';
import { buildViralShareHook } from '@/lib/summary/viralHooks';
import { motion as motionTokens } from '@/lib/theme';
import { TONE_META } from '@/lib/theme/concepts';
import { formatCurrency } from '@/lib/ui/money';
import { rankForLife } from '@/lib/ui/rank';

void TONE_META;

const TONE_GLYPH: Record<Tone, string> = {
  neutral: '·',
  good: '✦',
  funny: '☺',
  bad: '✗',
};

const TIMELINE_TONE_CLASSES: Record<Tone, { tile: string; border: string }> = {
  good: { tile: 'bg-brick-green text-ink', border: 'border-l-brick-green' },
  bad: { tile: 'bg-danger text-on-danger', border: 'border-l-brick-red' },
  funny: { tile: 'bg-brick-purple text-white', border: 'border-l-brick-purple' },
  neutral: { tile: 'bg-brick-blue text-white', border: 'border-l-brick-blue' },
};

export function LifeSummary({ character }: { character: Character }) {
  const [timelineExpanded, setTimelineExpanded] = useState(false);

  const unlockedRibbons = achievementsStore((s) => s.unlocked);
  const rank = rankForLife(character);
  const earnedIds = evaluateRibbons(character);
  const worth = netWorth(character);
  const causeText = formatCauseOfDeath(character.causeOfDeath);
  const faith = religionCopyFor(character.religion);
  const highlights = buildPostcardHighlights(character);
  const hook = buildViralShareHook(character);

  return (
    <motion.section
      className="brick-card relative space-y-5 p-4 sm:p-6"
      data-testid="life-summary"
      aria-label="জীবন সমাপ্তি ও সামাজিক শেয়ার"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
    >
      <BrickStuds count={4} color="red" />

      {/* Death Hero Banner */}
      <header className="brick-card-muted flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative flex size-20 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-surface p-1 sm:size-24">
            <Avatar character={character} className="h-full w-full object-contain" />
            <span
              className="brick-badge absolute -bottom-2 -right-2 flex size-7 items-center justify-center bg-danger text-on-danger"
              aria-hidden="true"
            >
              <Skull className="size-3.5" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="brick-badge bg-danger px-2.5 py-0.5 text-xs font-extrabold text-on-danger">
                জীবনের যবনিকা
              </span>
              <span className="brick-badge bg-brick-yellow px-2.5 py-0.5 text-xs font-black text-ink">
                {hook.stamp}
              </span>
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-black text-text">
              {character.name} {character.surname}
            </h1>
            <p className="mt-0.5 text-sm font-semibold text-text-muted tabular-nums">
              মোট {toBanglaDigits(character.age)} বছর · মৃত্যুর কারণ: {causeText}
            </p>
            <p className="mt-1 text-xs font-extrabold text-primary-text">
              {rank} · {faith.religionLabelBn}
            </p>
          </div>
        </div>

        <div className="brick-card-sm bg-brick-yellow px-4 py-3 text-left text-ink sm:text-right">
          <span className="block text-xs font-extrabold">ওপারে যাওয়ার আগে হাতে-গণা টাকা</span>
          <span className="block text-2xl font-black tabular-nums">{formatCurrency(worth)}</span>
          <span className="block text-xs font-bold">
            {character.career.jobId ? `পেশা: ${careerTitle(character)}` : 'সাধারণ জীবন'}
          </span>
        </div>
      </header>

      {/* Unified Collectible Share Card + Direct Social Sharing */}
      <ShareCardPanel character={character} earnedIds={earnedIds} />

      {/* Bento Highlights & Earned Ribbons */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section
          aria-label="জীবনের মূল অর্জন"
          className="brick-card-muted p-4"
        >
          <h2 className="mb-3 text-sm font-black text-text">জীবনের সেরা মুহূর্ত</h2>
          <div className="grid grid-cols-1 gap-2" data-testid="life-highlights">
            {highlights.map((h) => (
              <div
                key={h.label}
                className="brick-card-sm flex items-center justify-between gap-3 bg-brick-surface px-3 py-2 text-xs"
              >
                <span className="font-bold text-text-muted">{h.label}</span>
                <span className="text-right font-extrabold text-text">{h.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-label="জীবনের অর্জিত সম্মাননা"
          data-testid="life-ribbons"
          className="brick-card-muted p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-sm font-black text-text">
              <Award className="size-4 text-wealth-text" aria-hidden="true" />
              <span>অর্জিত রিবন</span>
            </h2>
            <span className="brick-badge bg-brick-yellow px-2.5 py-0.5 text-xs font-black tabular-nums text-ink">
              {toBanglaDigits(earnedIds.length)} / {toBanglaDigits(RIBBONS.length)}
            </span>
          </div>
          {earnedIds.length === 0 ? (
            <p className="text-xs font-medium text-text-muted">
              এই জীবনে কোনো রিবন জেতা হয় নাই — পরের জীবনে নতুন পথ ধরো!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {earnedIds.map((id) => {
                const def = RIBBONS.find((r) => r.id === id);
                const unlocked = Boolean(unlockedRibbons[id]);
                return (
                  <span
                    key={id}
                    data-testid={`ribbon-${id}`}
                    className={`brick-badge inline-flex items-center gap-1 px-2.5 py-1 text-xs font-extrabold ${
                      unlocked
                        ? 'bg-brick-yellow text-ink'
                        : 'bg-brick-green text-ink'
                    }`}
                  >
                    <span aria-hidden="true">★</span>
                    <span>{def?.name ?? id}</span>
                  </span>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Chronicle History */}
      <section aria-label="জীবনের ধারাবাহিক ঘটনাবলী" className="brick-card-muted p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-black text-text">
            জীবনের খাতা ({toBanglaDigits(character.history.length)}টি ঘটনা)
          </h2>
          {character.history.length > 0 && (
            <button
              type="button"
              onClick={() => setTimelineExpanded((v) => !v)}
              className="brick-btn inline-flex items-center gap-1 bg-brick-surface px-2.5 py-1 text-xs font-extrabold text-text cursor-pointer"
            >
              {timelineExpanded ? (
                <>
                  <span>ছোট করো</span>
                  <ChevronUp className="size-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>বড় ভিউ</span>
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>

        <ul
          className={`space-y-2 overflow-y-auto pr-1.5 brick-scroll ${
            timelineExpanded ? 'max-h-[34rem]' : 'max-h-72'
          }`}
          data-testid="life-timeline"
        >
          {character.history.map((entry, idx) => {
            const toneStyle = TIMELINE_TONE_CLASSES[entry.tone];
            return (
              <li
                key={`${entry.age}-${idx}`}
                className={`brick-card-sm flex items-start gap-2.5 border-l-[6px] bg-brick-surface p-2.5 text-xs ${toneStyle.border}`}
              >
                <span
                  className={`brick-badge flex size-5 shrink-0 items-center justify-center text-xs font-black ${toneStyle.tile}`}
                  aria-hidden="true"
                >
                  {TONE_GLYPH[entry.tone]}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="mr-1.5 font-black tabular-nums text-primary-text">
                    বয়স {toBanglaDigits(entry.age)}:
                  </span>
                  <span className="font-medium leading-[1.6] text-text">
                    {toBanglaDigits(entry.text)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </motion.section>
  );
}
