'use client';

import { useId } from 'react';
import { colors } from '@/lib/theme';
import { toBanglaDigits } from '@/lib/engine/localize';
import { gridlines, lifeChartGeometry, METRICS, type ChartDims, type Metric } from '@/lib/summary/chart';

const METRIC_COLOR: Record<Metric, string> = {
  health: '#F43F5E',
  happiness: '#FBBF24',
  smarts: '#38BDF8',
  looks: '#C084FC',
};

const METRIC_LABEL: Record<Metric, string> = {
  health: 'স্বাস্থ্য',
  happiness: 'সুখ',
  smarts: 'বুদ্ধি',
  looks: 'চেহারা',
};

/**
 * Stat-over-lifetime chart (init.md M5 #3): a hand-rolled inline SVG line
 * chart of the four stats against age, computed from the pure geometry in
 * `lib/summary/chart.ts`. UseReducedMotion not needed — the SVG is static.
 */
export function LifeChart({
  statHistory,
  dims,
}: {
  statHistory: Array<{ age: number; health: number; happiness: number; smarts: number; looks: number }>;
  dims?: ChartDims;
}) {
  const gradientId = useId();
  const geometry = lifeChartGeometry(statHistory, dims);
  if (!geometry) return null;

  const { dims: d, minAge, maxAge, innerHeight } = geometry;
  const baselineY = d.padT + innerHeight;
  const lastSample = statHistory[statHistory.length - 1];

  return (
    <figure data-testid="life-chart" className="w-full overflow-hidden rounded-2xl border border-border bg-background/50 p-3">
      <svg
        viewBox={`0 0 ${d.width} ${d.height}`}
        role="img"
        aria-label="তোমার চারটা স্ট্যাট, গোটা জীবনের হিসাবমতো"
        className="h-auto w-full"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors.surfaceRaised} stopOpacity="0.65" />
            <stop offset="100%" stopColor={colors.background} stopOpacity="0.95" />
          </linearGradient>
          {METRICS.map((metric) => (
            <linearGradient key={metric} id={`${gradientId}-${metric}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={METRIC_COLOR[metric]} stopOpacity="0.2" />
              <stop offset="100%" stopColor={METRIC_COLOR[metric]} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        <rect width={d.width} height={d.height} fill={`url(#${gradientId})`} rx={10} />

        {gridlines().map((tick) => {
          const y = d.padT + (1 - tick / 100) * innerHeight;
          return (
            <g key={tick}>
              <line
                x1={d.padL}
                x2={d.width - d.padR}
                y1={y}
                y2={y}
                stroke={colors.border}
                strokeDasharray="2 4"
              />
              <text x={d.padL - 6} y={y + 3} textAnchor="end" fontSize={10} fill={colors.textMuted}>
                {toBanglaDigits(tick)}
              </text>
            </g>
          );
        })}

        {METRICS.map((metric) => {
          const pts = geometry.series[metric].points;
          if (pts.length < 2) return null;
          const first = pts[0];
          const last = pts[pts.length - 1];
          const areaPts = `${first.x},${baselineY} ${geometry.series[metric].attr} ${last.x},${baselineY}`;
          return (
            <polygon
              key={`${metric}-area`}
              points={areaPts}
              fill={`url(#${gradientId}-${metric})`}
            />
          );
        })}

        {METRICS.map((metric) => (
          <polyline
            key={metric}
            data-testid={`life-chart-line-${metric}`}
            points={geometry.series[metric].attr}
            fill="none"
            stroke={METRIC_COLOR[metric]}
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}

        <text x={d.padL} y={d.height - 8} fontSize={10} fill={colors.textMuted}>
          বয়স {toBanglaDigits(minAge)}
        </text>
        <text x={d.width - d.padR} y={d.height - 8} textAnchor="end" fontSize={10} fill={colors.textMuted}>
          বয়স {toBanglaDigits(maxAge)}
        </text>
      </svg>
      <figcaption className="mt-3 grid grid-cols-2 gap-2 text-xs text-text-muted">
        {METRICS.map((metric) => (
          <span
            key={metric}
            className="inline-flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-raised/60 px-2.5 py-1.5"
          >
            <span className="inline-flex items-center gap-1.5 font-medium text-text">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: METRIC_COLOR[metric] }}
              />
              {METRIC_LABEL[metric]}
            </span>
            {lastSample && (
              <span className="font-bold tabular-nums text-text">
                {toBanglaDigits(Math.round(lastSample[metric]))}
              </span>
            )}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}