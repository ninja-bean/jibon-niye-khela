/**
 * Single source of truth for all Toy-Block Neo-Brutalist design tokens.
 * Components reference Tailwind token classes backed by `app/globals.css` or
 * import these semantic CSS variable wrappers — never raw #hex values.
 */

export const brick = {
  canvasBg: "var(--canvas-bg)",
  surface: "var(--brick-surface)",
  muted: "var(--brick-muted)",
  ink: "var(--ink)",
  border: "var(--brick-border)",
  shadow: "var(--brick-shadow)",
  green: "var(--brick-green)",
  red: "var(--brick-red)",
  yellow: "var(--brick-yellow)",
  blue: "var(--brick-blue)",
  purple: "var(--brick-purple)",
  orange: "var(--brick-orange)",
} as const;

export const colors = {
  background: "var(--color-background)",
  surface: "var(--color-surface)",
  surfaceRaised: "var(--color-surface-raised)",
  surfaceOverlay: "var(--color-surface-overlay)",
  text: "var(--color-text)",
  textMuted: "var(--color-text-muted)",
  border: "var(--color-border)",

  primary: "var(--color-primary)",
  secondary: "var(--color-secondary)",
  accent: "var(--color-accent)",

  success: "var(--color-success)",
  danger: "var(--color-danger)",
  warning: "var(--color-warning)",
  info: "var(--color-info)",

  tone: {
    good: "var(--color-tone-good)",
    bad: "var(--color-tone-bad)",
    neutral: "var(--color-tone-neutral)",
    funny: "var(--color-tone-funny)",
  },

  toneText: {
    good: "var(--color-tone-text-good)",
    bad: "var(--color-tone-text-bad)",
    neutral: "var(--color-tone-text-neutral)",
    funny: "var(--color-tone-text-funny)",
  },

  stat: {
    health: "var(--color-stat-health)",
    happiness: "var(--color-stat-happiness)",
    smarts: "var(--color-stat-smarts)",
    looks: "var(--color-stat-looks)",
  },

  wealth: "var(--color-wealth)",
  wealthText: "var(--color-wealth-text)",

  tree: {
    self: "var(--color-tree-self)",
    mother: "var(--color-tree-mother)",
    father: "var(--color-tree-father)",
    grandparent: "var(--color-tree-grandparent)",
    sibling: "var(--color-tree-sibling)",
    spouse: "var(--color-tree-spouse)",
    child: "var(--color-tree-child)",
    deceased: "var(--color-tree-deceased)",
    textOnFill: "var(--color-tree-text-on-fill)",
    stroke: "var(--color-tree-stroke)",
    selected: "var(--color-tree-selected)",
    edge: "var(--color-tree-edge)",
  },
} as const;

export const spacing = {
  xs: "var(--space-xs)",
  sm: "var(--space-sm)",
  md: "var(--space-md)",
  lg: "var(--space-lg)",
  xl: "var(--space-xl)",
  "2xl": "var(--space-2xl)",
} as const;

export const radius = {
  sm: "var(--radius-sm)",
  md: "var(--radius-md)",
  lg: "var(--radius-lg)",
  full: "var(--radius-full)",
} as const;

export const shadow = {
  sm: "var(--shadow-sm)",
  card: "var(--shadow-card)",
  overlay: "var(--shadow-overlay)",
  lg: "var(--shadow-lg)",
} as const;

export const motion = {
  micro: 0.12,
  quick: 0.22,
  moment: 0.55,
  big: 0.85,
} as const;

export const isReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
