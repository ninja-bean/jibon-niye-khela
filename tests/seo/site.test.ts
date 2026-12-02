import { afterEach, describe, expect, test, vi } from 'vitest';
import { getSiteOrigin } from '@/lib/seo/site';

describe('canonical site origin', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test('prefers an explicit NEXT_PUBLIC_SITE_URL and strips paths', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.com/path/');
    expect(getSiteOrigin()).toBe('https://example.com');
  });

  test('falls back to the stable Vercel production domain', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'jibon.example.app');
    expect(getSiteOrigin()).toBe('https://jibon.example.app');
  });

  test('never uses the ephemeral VERCEL_URL host', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '');
    vi.stubEnv('VERCEL_URL', 'jibon-niye-khela-deadbeef.vercel.app');
    expect(getSiteOrigin()).toBe('https://jibon-niye-khela.vercel.app');
    expect(getSiteOrigin()).not.toContain('deadbeef');
  });
});
