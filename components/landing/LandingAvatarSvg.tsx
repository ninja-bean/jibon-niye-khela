import {
  AVATAR_VIEW_H,
  AVATAR_VIEW_W,
  renderAvatarInnerMarkup,
  resolveAvatarSpec,
} from '@/lib/avatar/svgBuilder';
import type { AvatarAppearance } from '@/lib/engine/types';

interface LandingAvatarSvgProps {
  age: number;
  gender: 'male' | 'female';
  appearance?: AvatarAppearance;
  tone?: 'good' | 'bad' | 'funny' | 'neutral' | null;
  bgFill?: string;
  className?: string;
  ariaLabel: string;
}

/**
 * Lightweight zero-store SVG renderer for `/` landing cards.
 * Uses only the pure SVG geometry module so Zustand/game engine never enter `/` chunks.
 */
export function LandingAvatarSvg({
  age,
  gender,
  appearance,
  tone = null,
  bgFill,
  className = 'h-24 w-20',
  ariaLabel,
}: LandingAvatarSvgProps) {
  const spec = resolveAvatarSpec({ age, gender, alive: true, appearance }, tone);
  const markup = renderAvatarInnerMarkup(spec, bgFill);

  return (
    <svg
      viewBox={`0 0 ${AVATAR_VIEW_W} ${AVATAR_VIEW_H}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
