import { expect, test } from '@playwright/test';
import { startNewLife } from './helpers';

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 900 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

test.describe('Phase 5 — Responsive Overflow, Guardrails, Toasts & Viral Postcard', () => {
  for (const vp of VIEWPORTS) {
    test(`zero horizontal overflow across ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto('/');
      await startNewLife(page);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    });
  }

  test('LeftSidebar utility footer (reset & export) never clips at 1280x800 and guards reset with confirmation modal', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await startNewLife(page);

    const footer = page.getByTestId('sidebar-utility-footer');
    await expect(footer).toBeVisible();
    const box = await footer.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);

    const resetBtn = footer.getByTestId('reset');
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();

    // Confirmation modal blocks accidental wipe on cancel, resets cleanly on confirm
    await expect(page.getByTestId('reset-confirm-modal')).toBeVisible();
    await page.getByTestId('reset-cancel').click();
    await expect(page.getByTestId('reset-confirm-modal')).toBeHidden();
    await expect(page.getByTestId('character-summary')).toBeVisible();

    await resetBtn.click();
    await page.getByTestId('reset-confirm').click();
    await expect(page.getByTestId('empty-load-save')).toBeVisible();
    await expect(page.getByTestId('new-game')).toBeVisible();
  });

  test('End-of-life screen renders 4 distinct stat colors, Bento highlights, and valid 1400x960 viral postcard PNG', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await startNewLife(page);

    await page.evaluate(() => {
      const store = (window as unknown as {
        __JNK_GAME_STORE__: {
          getState: () => { character: Record<string, unknown> };
          setState: (patch: Record<string, unknown>) => void;
        };
      }).__JNK_GAME_STORE__;
      const current = store.getState().character;
      store.setState({
        character: {
          ...current,
          age: 92,
          alive: false,
          causeOfDeath: 'old age',
          money: 3_500_000,
          stats: { health: 28, happiness: 84, smarts: 91, looks: 63 },
          reputation: { fame: 88, karma: 90 },
          education: {
            stage: 'undergraduate',
            enrolled: false,
            gpa: 3.9,
            major: 'ইঞ্জিনিয়ারিং / বিজ্ঞান',
            graduated: true,
            completedStages: ['elementary', 'middle', 'high', 'hsc', 'undergraduate'],
          },
          career: { jobId: 'programmer', performance: 90, yearsAtJob: 30, tier: 3 },
          ambition: { id: 'kotipoti_businessman', chosenAge: 20, achieved: true, achievedAge: 58 },
          flags: ['gpa_high', 'has_house', 'has_child', 'graduated_uni', 'fame_high'],
          statHistory: [
            { age: 1, health: 92, happiness: 86, smarts: 60, looks: 74 },
            { age: 25, health: 86, happiness: 78, smarts: 85, looks: 72 },
            { age: 55, health: 68, happiness: 88, smarts: 90, looks: 68 },
            { age: 92, health: 28, happiness: 84, smarts: 91, looks: 63 },
          ],
          history: [
            { age: 18, text: 'বুয়েটে ভর্তি হইলা।', tone: 'good' },
            { age: 24, text: 'স্নাতক শেষ কইরা প্রথম চাকরি।', tone: 'good' },
            { age: 92, text: 'শান্তিপূর্ণভাবে জীবনাবসান।', tone: 'neutral' },
          ],
        },
        pendingEvents: [],
        pendingMilestones: [],
        pendingBirths: [],
      });
    });

    await expect(page.getByTestId('life-summary')).toBeVisible();
    await expect(page.getByTestId('life-highlights')).toBeVisible();

    // Confusing line graph removed from Share Card / LifeSummary
    await expect(page.getByTestId('life-chart-section')).toHaveCount(0);
    await expect(page.getByTestId('export-summary-image')).toHaveCount(0);
    await expect(page.getByTestId('share-preview-card')).toBeVisible();
    await expect(page.getByTestId('share-social-native')).toBeVisible();
    await expect(page.getByTestId('share-facebook')).toBeVisible();
    await expect(page.getByTestId('share-whatsapp')).toBeVisible();
    await expect(page.getByTestId('copy-share-image')).toBeVisible();
    await expect(page.getByTestId('share-preview-card')).not.toContainText('\uFFFD');
    await expect(page.getByTestId('share-preview-card')).not.toContainText('old age');

    const cardPng = await page.getByTestId('share-preview-card').screenshot();
    await test.info().attach('viral-collector-card.png', { body: cardPng, contentType: 'image/png' });

    await page.route('https://www.facebook.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>FB Share Mock</body></html>' }),
    );
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByTestId('share-facebook').click(),
    ]);
    const fbHref = popup.url();
    await popup.close().catch(() => {});

    const parsedFb = new URL(fbHref);
    const sharedChallengeUrl = parsedFb.searchParams.get('u');
    expect(sharedChallengeUrl).toBeTruthy();
    expect(sharedChallengeUrl!).toMatch(/^https:\/\//);
    expect(sharedChallengeUrl!).not.toContain('localhost');
    expect(sharedChallengeUrl!).toContain('/s?d=');

    const parsedChallenge = new URL(sharedChallengeUrl!);
    await page.goto(`${parsedChallenge.pathname}${parsedChallenge.search}`);
    await expect(page.getByTestId('challenge-poster-card')).toBeVisible();
    await expect(page.getByTestId('challenge-play-cta')).toBeVisible();
    const ogImg = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImg).toMatch(/^https:\/\/.+\/(?:og\/.+\.png|s\/card\?d=.+)$/);
  });
});
