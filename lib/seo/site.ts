/**
 * Canonical site URL used by metadata, OG/Twitter cards, and share links.
 *
 * Never derive this from `VERCEL_URL`: on Vercel that is the immutable
 * per-deployment host, which can serve an auth/HTML page for static assets
 * (so `og:image` fetches render no preview). Prefer an explicit public URL,
 * then Vercel's stable production domain, then the known project alias.
 */
const FALLBACK_SITE_ORIGIN = 'https://jibon-niye-khela.vercel.app';

function normalizeOrigin(value: string | undefined | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`);
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getSiteOrigin(): string {
  return (
    normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL) ??
    normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    FALLBACK_SITE_ORIGIN
  );
}

export const SITE_ORIGIN = getSiteOrigin();

export const SITE_NAME = 'জীবন নিয়ে খেলা';

export const DEFAULT_OG_IMAGE = {
  url: '/og/default.png',
  width: 1200,
  height: 630,
  alt: 'জীবন নিয়ে খেলা — ঢাকাইয়া লাইফ সিমুলেশন',
} as const;

export const LANDING_OG_IMAGE = {
  url: '/og/landing.png',
  width: 1200,
  height: 630,
  alt: 'জীবন নিয়ে খেলা — ঢাকাইয়া বাংলা লাইফ সিমুলেটর',
} as const;
