'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { motion as motionTokens } from '@/lib/theme';
import { STAT_META, type StatKey } from '@/lib/theme/concepts';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

function useAnimatedNumber(target: number) {
  const [display, setDisplay] = useState(target);
  const startValue = useRef(target);
  const frame = useRef(0);

  useEffect(() => {
    const reducedActive = document.documentElement.dataset.reducedMotion === 'true';
    const from = startValue.current;
    if (from === target) return;
    const started = performance.now();
    const duration = reducedActive ? 0 : motionTokens.quick * 1000;
    const step = (now: number) => {
      const p = duration === 0 ? 1 : Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(from + (target - from) * eased);
      setDisplay(next);
      if (p < 1) {
        frame.current = requestAnimationFrame(step);
      } else {
        startValue.current = target;
      }
    };
    frame.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame.current);
      startValue.current = target;
    };
  }, [target]);

  return display;
}

interface StatBarProps {
  label: string;
  value: number;
  statKey: StatKey;
  compact?: boolean;
}

export function StatBar({ label, value, statKey, compact = false }: StatBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const display = useAnimatedNumber(clamped);
  const meta = STAT_META[statKey];

  const prevValue = useRef(value);
  const [pulse, setPulse] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    const delta = value - prevValue.current;
    if (delta === 0) return;
    prevValue.current = value;
    setPulse(delta < 0 ? 'down' : 'up');
    const timer = window.setTimeout(() => setPulse(null), motionTokens.moment * 1000);
    return () => window.clearTimeout(timer);
  }, [value]);

  const shakeX =
    pulse === 'down' ? [0, -3, 3, -2, 2, 0] : pulse === 'up' ? [0, 1.5, -1, 1, 0] : 0;

  if (compact) {
    return (
      <div
        className="rounded-lg border-2 border-brick-border bg-brick-muted px-2 py-1.5 flex flex-col gap-1"
        data-testid={`stat-${statKey}`}
      >
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0">
            <Icon name={meta.icon} size={12} className="size-3 shrink-0" styleColor={meta.fillVar} />
            <span className="truncate text-xs font-extrabold text-text leading-[1.45]">{label}</span>
          </div>
          <span className="shrink-0 text-xs font-black tabular-nums text-text leading-[1.45]">
            {toBanglaDigits(display)}
          </span>
        </div>

        <motion.div
          className="relative h-2.5 w-full overflow-hidden rounded-[5px] border-2 border-brick-border bg-brick-surface"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={meta.readable}
          animate={{ x: shakeX }}
          transition={{ duration: motionTokens.micro, ease: 'easeInOut' }}
        >
          <motion.div
            className="h-full"
            style={{ backgroundColor: meta.fillVar }}
            data-testid={`stat-fill-${statKey}`}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1" data-testid={`stat-${statKey}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Icon name={meta.icon} size={14} className="size-3.5" styleColor={meta.fillVar} />
          <span className="text-xs font-extrabold text-text leading-[1.45]">{label}</span>
        </div>
        <span className="text-xs font-black tabular-nums text-text leading-[1.45]">
          {toBanglaDigits(display)}
          <span className="text-xs font-bold text-text-muted">/১০০</span>
        </span>
      </div>

      <motion.div
        className="relative h-3 w-full overflow-hidden rounded-md border-2 border-brick-border bg-brick-surface"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={meta.readable}
        animate={{ x: shakeX }}
        transition={{ duration: motionTokens.micro, ease: 'easeInOut' }}
      >
        <motion.div
          className="h-full"
          style={{ backgroundColor: meta.fillVar }}
          data-testid={`stat-fill-${statKey}`}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
        />
      </motion.div>
    </div>
  );
}
