'use client';

import { useMemo } from 'react';
import {
  AVATAR_VIEW_H,
  AVATAR_VIEW_W,
  renderAvatarInnerMarkup,
  resolveAvatarSpec,
} from '@/lib/avatar/svgBuilder';
import { lifeStageForAge } from '@/lib/engine/life';
import type { Character } from '@/lib/engine/types';
import { useGameStore } from '@/lib/store/gameStore';
import { ExpressionOverlay } from './ExpressionOverlay';
import { expressionForTone } from '@/lib/engine/moments';

/**
 * 8-Stage Bold-Outlined Chibi SVG Avatar component.
 * Renders identical geometry to `renderAvatarSvgString()` for PNG share cards,
 * keeping 0 raw hex literals in the component layer (`tests/ui/concepts.test.ts`).
 */
export function Avatar({
  character,
  className = 'h-44 w-36',
  neutralPreview = false,
}: {
  character: Character;
  className?: string;
  neutralPreview?: boolean;
}) {
  const storeTone = useGameStore((s) => s.lastOutcomeTone);
  const lastOutcomeTone = neutralPreview ? null : storeTone;

  const engineStage = lifeStageForAge(character.age);
  const spec = useMemo(
    () => resolveAvatarSpec(character, lastOutcomeTone),
    [character, lastOutcomeTone],
  );
  const innerSvg = useMemo(() => renderAvatarInnerMarkup(spec), [spec]);
  const expression = useMemo(
    () => (lastOutcomeTone ? expressionForTone(lastOutcomeTone) : null),
    [lastOutcomeTone],
  );

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center ${className}`}
      data-testid="avatar"
      data-stage={engineStage}
      data-chibi-stage={spec.stage}
      data-gender={character.gender}
      data-dead={!character.alive ? 'true' : 'false'}
      role="img"
      aria-label={`${character.name} ${character.surname}, ${spec.stageLabel}`}
    >
      <svg
        viewBox={`0 0 ${AVATAR_VIEW_W} ${AVATAR_VIEW_H}`}
        className="h-full w-full object-contain"
        aria-hidden
        style={!character.alive ? { opacity: 0.74, filter: 'grayscale(0.88)' } : undefined}
        dangerouslySetInnerHTML={{ __html: innerSvg }}
      />

      <ExpressionOverlay expression={expression} key={lastOutcomeTone ?? 'none'} />
    </div>
  );
}
