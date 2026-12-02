'use client';

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { soundManager } from '@/lib/audio/SoundManager';
import { hapticForSfx } from '@/lib/haptics';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'yellow' | 'blue';
  children: ReactNode;
}

/**
 * Tactile Toy-Block brick button with hard offset shadow press physics,
 * click SFX, and haptics.
 */
export function Button({
  variant = 'primary',
  children,
  className = '',
  onClick,
  ...rest
}: ButtonProps) {
  const base =
    'brick-btn inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-extrabold leading-[1.45] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50';

  const styles =
    variant === 'primary'
      ? 'bg-primary text-on-primary'
      : variant === 'yellow'
        ? 'bg-brick-yellow text-ink'
        : variant === 'blue'
          ? 'bg-brick-blue text-white'
          : variant === 'secondary'
            ? 'bg-brick-surface text-text hover:bg-brick-muted'
            : 'bg-danger text-on-danger';

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!rest.disabled) {
      soundManager.play('button_press');
      hapticForSfx('button_press');
    }
    onClick?.(event);
  };

  return (
    <button
      type="button"
      className={`${base} ${styles} ${className}`}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </button>
  );
}
