'use client';

import { useEffect, useRef } from 'react';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { Icon } from '@/components/ui/Icon';
import type { LifeEventLogEntry } from '@/lib/engine/types';
import { motion as _themeMotion } from '@/lib/theme';
import { TONE_META } from '@/lib/theme/concepts';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

void _themeMotion;

export function ChronicleStream({
  history,
  scrollContainerId,
}: {
  history: LifeEventLogEntry[];
  scrollContainerId?: string;
}) {
  const endRef = useRef<HTMLDivElement>(null);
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
        className="brick-card-muted px-4 py-6 text-center text-sm font-bold text-text-muted"
        data-testid="chronicle-stream"
      >
        তোমার জীবনের পাণ্ডুলিপি শুরু হয় প্রথম বছর গড়ানোর সাথেই।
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
    <ol className="space-y-4 py-4" data-testid="chronicle-stream">
      {years.map(([age, entries], idx) => {
        const isCurrent = idx === years.length - 1;
        return (
          <li key={age} aria-label={`বয়স ${toBanglaDigits(age)}`}>
            <div className="flex items-center gap-3 px-4 pt-2">
              <div
                className={`brick-card-sm relative shrink-0 px-3 py-0.5 text-xs font-black ${
                  isCurrent ? 'bg-brick-yellow text-ink' : 'bg-brick-muted text-text'
                }`}
              >
                <BrickStuds count={3} color={isCurrent ? 'yellow' : 'muted'} />
                বয়স {toBanglaDigits(age)}
              </div>
              <span className="h-[2px] flex-1 bg-brick-border opacity-35" aria-hidden="true" />
            </div>
            <ul className="mt-2.5 space-y-2 px-4">
              {entries.map((entry, index) => {
                const tone = TONE_META[entry.tone];
                return (
                  <li
                    key={`${entry.age}-${entry.text.slice(0, 20)}-${index}`}
                    className="brick-card-sm flex items-start gap-3 bg-brick-surface px-3.5 py-2.5"
                    data-tone={entry.tone}
                  >
                    <span
                      className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-muted"
                      style={{ color: tone.fillVar }}
                      aria-hidden="true"
                    >
                      <Icon name={tone.icon} size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-[1.6] text-text">
                        {toBanglaDigits(entry.text)}
                      </p>
                      {entry.deltas && entry.deltas.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                              <span>{toBanglaDigits(delta.value)}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
      <div ref={endRef} aria-hidden="true" />
    </ol>
  );
}
