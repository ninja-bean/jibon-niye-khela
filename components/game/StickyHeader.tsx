'use client';

import { Coins } from 'lucide-react';
import { Avatar } from '@/components/avatar/Avatar';
import type { Character } from '@/lib/engine/types';
import { STAT_META } from '@/lib/theme/concepts';
import { toBanglaDigits } from '@/lib/ui/bnFormat';
import { formatCurrency } from '@/lib/ui/money';
import { rankForLife } from '@/lib/ui/rank';
import { StatBar } from './dashboard/StatBar';

interface StickyHeaderProps {
  character: Character;
  compact?: boolean;
}

export function StickyHeader({ character }: StickyHeaderProps) {
  return (
    <header
      className="sticky top-0 z-20 rounded-lg border-2 border-brick-border bg-brick-surface"
      data-testid="character-summary"
    >
      <div className="w-full px-3 py-2">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-brick-border bg-brick-muted p-0.5">
              <Avatar character={character} className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-black text-text leading-[1.45]">
                {character.name} {character.surname}
              </h2>
              <p className="truncate text-xs font-bold text-text-muted leading-[1.45]">
                {rankForLife(character)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1 text-right">
            <span className="brick-badge inline-flex items-center bg-brick-muted px-2 py-0.5 text-xs font-extrabold tabular-nums text-text">
              {toBanglaDigits(character.age)} বছর বয়স
            </span>
            <div
              className={`brick-badge inline-flex items-center gap-1 px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                character.money < 0 ? 'bg-danger text-on-danger' : 'bg-brick-yellow text-ink'
              }`}
              data-testid="money"
            >
              <Coins className="size-3 shrink-0" />
              <span>{formatCurrency(character.money)}</span>
            </div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1.5 border-t-2 border-brick-border pt-2">
          <StatBar label={STAT_META.health.label} value={character.stats.health} statKey="health" compact />
          <StatBar label={STAT_META.happiness.label} value={character.stats.happiness} statKey="happiness" compact />
          <StatBar label={STAT_META.smarts.label} value={character.stats.smarts} statKey="smarts" compact />
          <StatBar label={STAT_META.looks.label} value={character.stats.looks} statKey="looks" compact />
        </div>
      </div>
    </header>
  );
}
