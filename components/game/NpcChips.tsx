'use client';

import { Briefcase, Heart, Smile } from 'lucide-react';
import { toBanglaDigits } from '@/lib/ui/bnFormat';
import { JOB_LABELS } from '@/lib/ui/jobs';

interface NpcChipsProps {
  health?: number;
  happiness?: number;
  jobId?: string;
  lastMetAge?: number;
}

function toneClass(value: number): string {
  if (value >= 70) return 'bg-brick-green text-ink';
  if (value >= 40) return 'bg-brick-yellow text-ink';
  return 'bg-danger text-on-danger';
}

export function NpcChips({ health, happiness, jobId, lastMetAge }: NpcChipsProps) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-1.5">
      {health !== undefined && (
        <span
          className={`brick-badge inline-flex items-center gap-1 px-2 py-0.5 text-xs font-extrabold tabular-nums ${toneClass(health)}`}
        >
          <Heart className="size-3" />
          {toBanglaDigits(health)}
        </span>
      )}
      {happiness !== undefined && (
        <span
          className={`brick-badge inline-flex items-center gap-1 px-2 py-0.5 text-xs font-extrabold tabular-nums ${toneClass(happiness)}`}
        >
          <Smile className="size-3" />
          {toBanglaDigits(happiness)}
        </span>
      )}
      {jobId && JOB_LABELS[jobId] && (
        <span className="brick-badge inline-flex items-center gap-1 bg-brick-blue px-2 py-0.5 text-xs font-extrabold text-white">
          <Briefcase className="size-3" />
          {JOB_LABELS[jobId]}
        </span>
      )}
      {lastMetAge !== undefined && (
        <span className="brick-badge inline-flex items-center gap-1 bg-brick-muted px-2 py-0.5 text-xs font-extrabold tabular-nums text-text">
          মিলন {toBanglaDigits(lastMetAge)}
        </span>
      )}
    </div>
  );
}
