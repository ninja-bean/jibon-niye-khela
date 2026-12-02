import { toBanglaDigits } from '@/lib/engine/localize';

/**
 * Unified money presentation (tabular-nums, Bangla digits `০–৯` with South
 * Asian digit grouping). Engine `money` stays an integer; only rendering changes.
 */
export function formatMoney(value: number): string {
  return toBanglaDigits(Math.round(value).toLocaleString('en-IN'));
}

/**
 * Formats an integer amount with the ৳ symbol, Bangla numerals, and proper sign
 * placement (`-৳৯৪,৮০৯` instead of `৳-94,809`).
 */
export function formatCurrency(value: number): string {
  const rounded = Math.round(value);
  if (rounded < 0) return `-৳${toBanglaDigits(Math.abs(rounded).toLocaleString('en-IN'))}`;
  return `৳${toBanglaDigits(rounded.toLocaleString('en-IN'))}`;
}