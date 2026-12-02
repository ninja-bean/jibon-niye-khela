'use client';

import { useEffect, useRef } from 'react';
import { AlertCircle, HelpCircle, Smile, Sparkles } from 'lucide-react';
import { BrickStuds } from '@/components/ui/BrickStuds';
import type { LifeEventLogEntry, Tone } from '@/lib/engine/types';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

interface TimelineStreamProps {
  history: LifeEventLogEntry[];
  scrollContainerId?: string;
}

const TONE_STYLES: Record<
  Tone,
  {
    border: string;
    icon: React.ComponentType<{ className?: string }>;
    iconTile: string;
  }
> = {
  good: {
    border: 'border-l-brick-green',
    icon: Sparkles,
    iconTile: 'bg-brick-green text-ink',
  },
  bad: {
    border: 'border-l-brick-red',
    icon: AlertCircle,
    iconTile: 'bg-danger text-on-danger',
  },
  funny: {
    border: 'border-l-brick-purple',
    icon: Smile,
    iconTile: 'bg-brick-purple text-white',
  },
  neutral: {
    border: 'border-l-brick-blue',
    icon: HelpCircle,
    iconTile: 'bg-brick-blue text-white',
  },
};

export function TimelineStream({ history, scrollContainerId }: TimelineStreamProps) {
  const endRef = useRef<HTMLLIElement>(null);
  const initialScroll = useRef(true);

  useEffect(() => {
    if (initialScroll.current) {
      initialScroll.current = false;
      return;
    }
    const end = endRef.current;
    if (!end) return;
    const reduced = document.documentElement.dataset.reducedMotion === 'true';

    if (scrollContainerId) {
      const container = document.getElementById(scrollContainerId);
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: reduced ? 'auto' : 'smooth',
        });
        return;
      }
    }
    end.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'end' });
  }, [history.length, scrollContainerId]);

  if (history.length === 0) {
    return (
      <div
        className="brick-card-muted flex flex-col items-center justify-center py-16 text-center text-text-muted"
        data-testid="chronicle-stream"
      >
        <p className="text-sm font-extrabold text-text">তোমার জীবনের খতিয়ান শুরু হয় প্রথম বছর থেকে।</p>
        <p className="mt-1 text-xs font-semibold text-text-muted">যাত্রা শুরু করতে বয়স বাড়াও।</p>
      </div>
    );
  }

  const byAge = new Map<number, LifeEventLogEntry[]>();
  for (const entry of history) {
    const list = byAge.get(entry.age) ?? [];
    list.push(entry);
    byAge.set(entry.age, list);
  }
  const years = [...byAge.entries()].sort((a, b) => a[0] - b[0]);

  return (
    <ol className="flex flex-col gap-5 py-2" data-testid="chronicle-stream">
      {years.map(([age, entries], yearIdx) => {
        const isCurrentYear = yearIdx === years.length - 1;
        return (
          <li key={age} aria-label={`বয়স ${toBanglaDigits(age)}`} className="flex flex-col gap-2.5">
            {/* Year Divider Brick */}
            <div className="sticky top-0 z-10 flex items-center gap-3 pt-2 pb-1 bg-canvas-bg">
              <div
                className={`brick-card-sm relative inline-flex items-center gap-2 px-3 py-1 ${
                  isCurrentYear ? 'bg-brick-yellow text-ink' : 'bg-brick-muted text-text'
                }`}
              >
                <BrickStuds count={3} color={isCurrentYear ? 'yellow' : 'muted'} />
                <span className="text-xs font-black tabular-nums leading-[1.45]">
                  বয়স {toBanglaDigits(age)}
                </span>
              </div>
              <div className="h-[2px] flex-1 bg-brick-border opacity-35" />
            </div>

            <ul className="ml-3 flex flex-col gap-2.5 border-l-2 border-brick-border pl-3 sm:pl-3.5">
              {entries.map((entry, index) => {
                const style = TONE_STYLES[entry.tone] ?? TONE_STYLES.neutral;
                const IconComp = style.icon;
                return (
                  <li
                    key={`${entry.age}-${index}`}
                    data-tone={entry.tone}
                    className={`brick-card-sm relative border-l-[6px] ${style.border} ${
                      isCurrentYear
                        ? 'bg-brick-surface p-3.5 sm:p-4'
                        : 'bg-brick-surface px-3 py-2.5 opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      <div
                        className={`mt-0.5 flex shrink-0 items-center justify-center rounded-lg border-2 border-brick-border ${style.iconTile} ${
                          isCurrentYear ? 'size-8' : 'size-7'
                        }`}
                      >
                        <IconComp className={isCurrentYear ? 'size-4' : 'size-3.5'} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-body text-sm font-medium leading-[1.6] text-text">
                          {toBanglaDigits(entry.text)}
                        </p>
                        {entry.deltas && entry.deltas.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5" data-testid="timeline-deltas">
                            {entry.deltas.map((delta, di) => (
                              <span
                                key={`${delta.labelBn}-${di}`}
                                className={`brick-badge inline-flex items-center gap-1 px-2 py-0.5 text-xs font-extrabold ${
                                  delta.tone === 'good'
                                    ? 'bg-brick-green text-ink'
                                    : delta.tone === 'bad'
                                      ? 'bg-danger text-on-danger'
                                      : 'bg-brick-muted text-text'
                                }`}
                              >
                                <span>{delta.labelBn}</span>
                                <span className="tabular-nums">{toBanglaDigits(delta.value)}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
      <li ref={endRef} aria-hidden="true" className="list-none" />
    </ol>
  );
}
