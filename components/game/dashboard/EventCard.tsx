'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { BrickStuds, type BrickStudColor } from '@/components/ui/BrickStuds';
import { Icon } from '@/components/ui/Icon';
import type { LifeEventDef } from '@/lib/engine/types';
import { useEffectiveReducedMotion } from '@/lib/hooks/useEffectiveReducedMotion';
import { motion as motionTokens } from '@/lib/theme';
import { TONE_META } from '@/lib/theme/concepts';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

interface EventCardProps {
  event: LifeEventDef;
  onChoose: (choiceId: string) => void;
}

const TONE_BRICK: Record<
  LifeEventDef['tone'],
  { badge: string; stud: BrickStudColor; heroTile: string }
> = {
  good: {
    badge: 'bg-brick-green text-ink',
    stud: 'green',
    heroTile: 'bg-brick-green text-ink',
  },
  bad: {
    badge: 'bg-danger text-on-danger',
    stud: 'red',
    heroTile: 'bg-danger text-on-danger',
  },
  funny: {
    badge: 'bg-brick-purple text-white',
    stud: 'purple',
    heroTile: 'bg-brick-purple text-white',
  },
  neutral: {
    badge: 'bg-brick-blue text-white',
    stud: 'blue',
    heroTile: 'bg-brick-blue text-white',
  },
};

export function EventCard({ event, onChoose }: EventCardProps) {
  const overlayRef = useRef<HTMLElement>(null);
  const chosenRef = useRef(false);
  const reducedMotion = useEffectiveReducedMotion();
  const toneMeta = TONE_META[event.tone];
  const toneClasses = TONE_BRICK[event.tone];

  useEffect(() => {
    chosenRef.current = false;
  }, [event.id]);

  const submitChoice = (choiceId: string) => {
    if (chosenRef.current) return;
    chosenRef.current = true;
    onChoose(choiceId);
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = document.activeElement as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (['1', '2', '3', '4'].includes(e.key)) {
        const choiceIndex = parseInt(e.key, 10) - 1;
        if (choiceIndex >= 0 && choiceIndex < event.choices.length) {
          e.preventDefault();
          submitChoice(event.choices[choiceIndex].id);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id, event.choices]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const panel = overlayRef.current;
      if (panel) {
        const firstChoice = panel.querySelector<HTMLElement>('button[data-testid^="choice-"]');
        firstChoice?.focus();
      }
    }, 50);
    return () => clearTimeout(timer);
  }, [event.id]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (['1', '2', '3', '4'].includes(e.key)) {
      const choiceIndex = parseInt(e.key, 10) - 1;
      if (choiceIndex >= 0 && choiceIndex < event.choices.length) {
        e.preventDefault();
        submitChoice(event.choices[choiceIndex].id);
        return;
      }
    }

    if (e.key !== 'Tab') return;
    const panel = overlayRef.current;
    if (!panel) return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((n) => n.getAttribute('aria-hidden') !== 'true');
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = document.activeElement as HTMLElement | null;
    if (e.shiftKey) {
      if (activeEl === first || !panel.contains(activeEl)) {
        e.preventDefault();
        last.focus();
      }
    } else if (activeEl === last || !panel.contains(activeEl)) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : motionTokens.micro, ease: 'easeOut' }}
    >
      <div
        className="absolute inset-0 bg-surface-overlay pointer-events-none"
        data-testid="event-backdrop"
        aria-hidden="true"
      />
      <motion.section
        ref={overlayRef as React.Ref<HTMLElement>}
        role="group"
        aria-roledescription="life event"
        aria-label={`জীবনের ঘটনা — ${toneMeta.label}`}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : motionTokens.quick, ease: 'easeOut' }}
        className="brick-modal relative w-full max-w-lg text-text p-5 sm:p-7 pointer-events-auto flex flex-col gap-4"
        data-testid="event-card"
        data-tone={event.tone}
      >
        <BrickStuds count={4} color={toneClasses.stud} />

        <div className="flex items-center justify-between gap-3">
          <div
            className={`brick-badge inline-flex items-center gap-1.5 px-3 py-1 text-xs font-extrabold ${toneClasses.badge}`}
          >
            <Icon name={toneMeta.icon} size={14} />
            <span>{toneMeta.label}</span>
          </div>
          <span className="brick-badge bg-brick-muted px-2.5 py-0.5 text-xs font-bold text-text">
            সিদ্ধান্ত নিতে হবে
          </span>
        </div>

        <div className="flex flex-col items-center gap-3 pt-1 text-center">
          <div className="relative">
            <div
              className={`brick-card-sm flex size-16 items-center justify-center ${toneClasses.heroTile}`}
              aria-hidden="true"
            >
              <Icon name={toneMeta.icon} size={30} />
            </div>
            <span
              className="brick-badge absolute -right-2 -top-2 flex size-6 items-center justify-center bg-brick-yellow text-ink"
              aria-hidden="true"
            >
              <Sparkles className="size-3.5" />
            </span>
          </div>
          <p className="font-body max-w-md text-base sm:text-lg font-extrabold leading-[1.6] text-text">
            {toBanglaDigits(event.text)}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          {event.choices.map((choice, index) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => submitChoice(choice.id)}
              data-testid={`choice-${index}`}
              className="brick-btn group flex min-h-[54px] w-full items-center justify-between gap-3 bg-brick-surface px-3.5 py-3 text-left text-sm font-bold text-text hover:bg-brick-yellow hover:text-ink cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="brick-badge flex size-7 shrink-0 items-center justify-center bg-brick-yellow text-xs font-black tabular-nums text-ink group-hover:bg-brick-surface"
                  aria-hidden="true"
                >
                  {toBanglaDigits(index + 1)}
                </span>
                <span className="leading-[1.45]">{choice.text}</span>
              </div>
              <ArrowRight
                className="size-4 shrink-0 text-text transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 border-t-2 border-brick-border pt-3 text-xs font-bold text-text-muted">
          <span>কিবোর্ডে চাপো:</span>
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            {event.choices.map((_, idx) => (
              <kbd
                key={idx}
                className="brick-badge inline-flex min-w-[24px] items-center justify-center bg-brick-muted px-1.5 py-0.5 text-xs font-black text-text"
              >
                {toBanglaDigits(idx + 1)}
              </kbd>
            ))}
          </span>
        </div>
      </motion.section>
    </motion.div>
  );
}
