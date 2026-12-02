import { expect, test, type Page } from '@playwright/test';
import path from 'node:path';

async function assertNoHorizontalScroll(page: Page, contextName: string) {
  const hasHorizontalScroll = await page.evaluate(
    () =>
      document.documentElement.scrollWidth > document.documentElement.clientWidth ||
      document.body.scrollWidth > window.innerWidth,
  );
  expect(
    hasHorizontalScroll,
    `Unexpected horizontal scrollbar detected on ${contextName} (scrollWidth > clientWidth)`,
  ).toBe(false);
}

test.describe('Gate 11 — Public Landing / Marketing Page', () => {
  test('renders all 7 conversion sections, interactive mini-demo, avatar toggle, FAQ, and VideoGame schema cleanly', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));

    await page.goto('/');

    // 1. SEO Title, H1, Primary & Secondary CTAs
    await expect(page).toHaveTitle(
      'জীবন নিয়ে খেলা — ঢাকাইয়া বাংলা লাইফ সিমুলেটর (ফ্রি ব্রাউজার গেম)',
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'এক ক্লিকে নতুন জন্ম—',
    );
    await expect(page.getByTestId('new-game')).toBeVisible();
    await expect(page.getByTestId('open-custom-life-btn')).toBeVisible();

    // 2. Hero Interactive Mini-Dilemma resolves choice + resets cleanly
    await expect(page.getByTestId('hero-mini-demo')).toBeVisible();
    await page.getByTestId('mini-demo-choice-1').click();
    const outcome = page.getByTestId('mini-demo-outcome');
    await expect(outcome).toBeVisible();
    await expect(outcome).toContainText('+৳১৫,০০০');
    await expect(outcome).toContainText('+৮ বুদ্ধি');
    await expect(page.getByTestId('mini-demo-play-cta')).toBeVisible();
    await page.getByTestId('mini-demo-reset').click();
    await expect(page.getByTestId('mini-demo-choice-0')).toBeVisible();

    // 3. 8-Stage Chibi Avatar Evolution Strip + Male/Female toggle
    const showcase = page.getByTestId('aging-showcase');
    await expect(showcase).toBeVisible();
    await expect(showcase.locator('[data-testid^="evolution-stage-"]')).toHaveCount(8);
    const toggleMale = page.getByTestId('evolution-toggle-male');
    const toggleFemale = page.getByTestId('evolution-toggle-female');
    await expect(toggleMale).toHaveAttribute('aria-pressed', 'true');
    await toggleFemale.click();
    await expect(toggleFemale).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByTestId('evolution-stage-adult').locator('svg'),
    ).toHaveAttribute('aria-label', /মেয়ে/);

    // 4. How it works, 6 Bento features, 3 Viral share cards, FAQ, bottom CTA
    await expect(page.getByText('মাত্র ৩ ধাপে এক জীবন')).toBeVisible();
    await expect(page.getByTestId('feature-bento-card')).toHaveCount(6);
    await expect(page.getByTestId('share-preview-sample-bash-joddha')).toBeVisible();
    await expect(page.getByTestId('share-preview-sample-dhakar-kotipoti')).toBeVisible();
    await expect(page.getByTestId('share-preview-sample-sukhi-legend')).toBeVisible();
    await expect(page.locator('#faq details')).toHaveCount(4);
    await page.locator('#faq summary').first().click();
    await expect(page.locator('#faq details').first()).toHaveAttribute('open', '');
    await expect(page.getByTestId('bottom-play-cta')).toBeVisible();

    // 5. JSON-LD VideoGame schema present
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLd).toContain('"@type":"VideoGame"');
    expect(jsonLd).toContain('"priceCurrency":"BDT"');

    // 6. Zero brick studs on landing page
    await expect(page.locator('[data-brick-studs]')).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test('Responsive layouts: 375x812, 900x900, 1440x900 with zero horizontal scroll & mobile sticky CTA', async ({
    page,
  }) => {
    const viewports = [
      { name: 'mobile-375x812', width: 375, height: 812 },
      { name: 'tablet-900x900', width: 900, height: 900 },
      { name: 'desktop-1440x900', width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(page.getByTestId('new-game')).toBeVisible();
      await assertNoHorizontalScroll(page, `${vp.name} Landing`);

      const outPath = path.join(process.cwd(), 'test-results', 'landing', `${vp.name}.png`);
      await page.screenshot({ path: outPath, fullPage: true });
    }

    // Sticky mobile CTA appears once hero scrolls past on 375px
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByTestId('sticky-mobile-cta')).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 950));
    await expect(page.getByTestId('sticky-mobile-cta')).toBeVisible();
  });

  test('Primary Play CTA routes directly into New Life flow with zero paywalls or signups', async ({
    page,
  }) => {
    await page.goto('/');

    const playCta = page.getByTestId('new-game');
    await expect(playCta).toBeVisible();
    await playCta.click();

    await page.waitForURL('**/play**');
    expect(page.url()).toContain('/play');

    await expect(page.getByTestId('character-summary')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('age-up')).toBeVisible();

    expect(await page.locator('input[type="password"]').count()).toBe(0);
    expect(await page.getByText(/credit card|pricing|subscribe|sign in/i).count()).toBe(0);
  });
});
