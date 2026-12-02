import type { HTMLAttributes } from 'react';

export type BrickStudColor =
  | 'green'
  | 'red'
  | 'yellow'
  | 'blue'
  | 'purple'
  | 'orange'
  | 'surface'
  | 'muted';

const COLOR_MAP: Record<BrickStudColor, string> = {
  green: 'var(--brick-green)',
  red: 'var(--brick-red)',
  yellow: 'var(--brick-yellow)',
  blue: 'var(--brick-blue)',
  purple: 'var(--brick-purple)',
  orange: 'var(--brick-orange)',
  surface: 'var(--brick-surface)',
  muted: 'var(--brick-muted)',
};

interface BrickStudsProps extends HTMLAttributes<HTMLDivElement> {
  count?: 3 | 4 | 6;
  color?: BrickStudColor;
  align?: 'left' | 'center' | 'right';
}

/**
 * Iconic Toy-Block studs sitting flush along the top outer edge of major
 * bricks (Life Stage Banner, Year Dividers, Primary CTA, Modals, Share Card).
 */
export function BrickStuds({
  count = 4,
  color = 'surface',
  align = 'left',
  className = '',
  ...rest
}: BrickStudsProps) {
  const fill = COLOR_MAP[color];
  const alignCls =
    align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : align === 'right'
        ? 'right-4'
        : 'left-4';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -top-[7px] z-10 flex items-end gap-2 ${alignCls} ${className}`}
      {...rest}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          style={{ backgroundColor: fill }}
          className="block h-[7px] w-[14px] rounded-t-[3px] border-2 border-b-0 border-brick-border"
        />
      ))}
    </div>
  );
}
