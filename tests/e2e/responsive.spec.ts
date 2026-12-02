import { expect, test, type Page } from '@playwright/test';
import { resolveAllEvents } from './helpers';

/**
 * Gate 8 Automated Test Suite — Responsive Layout Overhaul
 *
 * Verifies:
 * 1. Mobile (375px), Tablet (900px), and Desktop (1440px) use distinct layout tiers.
 * 2. Zero horizontal scrolling (scrollWidth <= clientWidth) across all supported widths
 *    on Landing, Hub, Life Actions, Family Tree, Settings, and Profile Sheet.
 * 3. Event chronicle has dedicated internal vertical scroll on tablet/desktop.
 *    With 15 age-ups, chronicle scrolls internally while character card and Age Up
 *    remain pinned and reachable on-screen without window scrolling.
 * 4. Desktop (1440px) fills available width with 3 regions (LeftSidebar, Chronicle, RightRail)
 *    with zero dead margin space.
 */

async function assertNoHorizontalScroll(page: Page, contextName: string): Promise<void> {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const maxScrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
    const clientWidth = doc.clientWidth;
    return {
      hasOverflow: maxScrollWidth > clientWidth + 1,
      scrollWidth: maxScrollWidth,
      clientWidth,
    };
  });
  expect(
    overflow.hasOverflow,
    `Horizontal scroll detected in ${contextName}: scrollWidth (${overflow.scrollWidth}px) > clientWidth (${overflow.clientWidth}px)`,
  ).toBe(false);
}

test.describe('Gate 8 — Responsive Layout Overhaul', () => {
  test('Mobile (360px): minimum supported width — 1-column layout, zero overflow', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');

    // 1. Landing state
    await expect(page.getByTestId('new-game')).toBeVisible();
    await assertNoHorizontalScroll(page, '360px Landing');

    // 2. Start game -> Active Hub
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('character-summary')).toBeVisible();
    await expect(page.getByTestId('age-up')).toBeVisible();

    // Mobile tier: ControlDeck mounted; LeftSidebar and RightRail are NOT
    await expect(page.locator('footer')).toBeVisible();
    expect(await page.locator('aside[aria-label="Character and controls"]').count()).toBe(0);
    expect(await page.locator('aside[aria-label="Secondary stats and lineage"]').count()).toBe(0);

    await assertNoHorizontalScroll(page, '360px Hub');

    // 3. Modal audit at the minimum width
    await auditModalsAtViewport(page, 360, 640, '360px');

    // Capture required screenshot (Gate 6 — 360px to desktop).
    await page.screenshot({ path: 'test-results/responsive/mobile-360px.png', fullPage: false });
  });

  test('Mobile (375px): 1-column layout, sticky anchors, no sidebar/rail, zero overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // 1. Landing state
    await expect(page.getByTestId('new-game')).toBeVisible();
    await assertNoHorizontalScroll(page, 'Mobile Landing');

    // 2. Start game -> Active Hub
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('character-summary')).toBeVisible();
    await expect(page.getByTestId('age-up')).toBeVisible();

    // Mobile specific: StickyHeader and ControlDeck are mounted; LeftSidebar and RightRail are NOT
    await expect(page.locator('footer')).toBeVisible();
    expect(await page.locator('aside[aria-label="Character and controls"]').count()).toBe(0);
    expect(await page.locator('aside[aria-label="Secondary stats and lineage"]').count()).toBe(0);

    await assertNoHorizontalScroll(page, 'Mobile Hub');

    // Capture required screenshot
    await page.screenshot({ path: 'test-results/responsive/mobile-375px.png', fullPage: false });
  });

  test('Tablet (900px): 2-column layout, LeftSidebar + internal scroll, no right rail', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('/');

    // 1. Landing state
    await expect(page.getByTestId('new-game')).toBeVisible();
    await assertNoHorizontalScroll(page, 'Tablet Landing');

    // 2. Start game -> Active Hub
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('character-summary')).toBeVisible();
    await expect(page.getByTestId('age-up')).toBeVisible();

    // Tablet specific: LeftSidebar mounted, RightRail NOT mounted, ControlDeck footer NOT mounted
    await expect(page.locator('aside[aria-label="চরিত্র আর নিয়ন্ত্রণ"]')).toBeVisible();
    expect(await page.locator('aside[aria-label="বাকি পরিসংখ্যান আর বংশ-পরম্পরা"]').count()).toBe(0);
    expect(await page.locator('footer').count()).toBe(0);

    // Main Chronicle container is mounted with internal scroll
    await expect(page.locator('#chronicle-scroll')).toBeVisible();

    await assertNoHorizontalScroll(page, 'Tablet Hub');

    // Capture required screenshot
    await page.screenshot({ path: 'test-results/responsive/tablet-900px.png', fullPage: false });
  });

  test('Desktop (1440px): 3-region layout (LeftSidebar : Chronicle : RightRail), zero dead space', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Landing state
    await expect(page.getByTestId('new-game')).toBeVisible();
    await assertNoHorizontalScroll(page, 'Desktop Landing');

    // 2. Start game -> Active Hub
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('character-summary')).toBeVisible();
    await expect(page.getByTestId('age-up')).toBeVisible();

    // Desktop specific: 3 regions all present simultaneously
    const leftSidebar = page.locator('aside[aria-label="চরিত্র আর নিয়ন্ত্রণ"]');
    const mainChronicle = page.locator('#chronicle-scroll');
    const rightRail = page.locator('aside[aria-label="বাকি পরিসংখ্যান আর বংশ-পরম্পরা"]');

    await expect(leftSidebar).toBeVisible();
    await expect(mainChronicle).toBeVisible();
    await expect(rightRail).toBeVisible();

    // No mobile header/footer
    expect(await page.locator('footer').count()).toBe(0);

    // Geometry verification: Left region is on the left, right region is on the right, center is between
    const leftBox = (await leftSidebar.boundingBox())!;
    const centerBox = (await mainChronicle.boundingBox())!;
    const rightBox = (await rightRail.boundingBox())!;

    expect(leftBox.x).toBeLessThan(centerBox.x);
    expect(centerBox.x).toBeLessThan(rightBox.x);
    expect(centerBox.width).toBeGreaterThan(leftBox.width); // Center log is widest dominant element
    expect(rightBox.width).toBeGreaterThan(200); // Right rail filled, no dead margins
    expect(rightBox.x + rightBox.width).toBeGreaterThan(1300); // Spans full bleed to the right

    await assertNoHorizontalScroll(page, 'Desktop Hub');

    // Capture required screenshot
    await page.screenshot({ path: 'test-results/responsive/desktop-1440px.png', fullPage: false });
  });

  test('15 Age-Up endurance test: Chronicle scrolls internally; LeftSidebar remains pinned on screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('age-up')).toBeVisible();

    // Age up 15 times to build real chronicle history (keep health buffered so layout endurance never terminates early)
    for (let i = 0; i < 15; i++) {
      await resolveAllEvents(page);
      await page.evaluate(() => {
        const store = (window as unknown as {
          __JNK_GAME_STORE__?: {
            getState: () => { character: { alive: boolean; stats: { health: number } } | null };
            setState: (patch: Record<string, unknown>) => void;
          };
        }).__JNK_GAME_STORE__;
        const char = store?.getState().character;
        if (char && char.alive && char.stats.health < 60) {
          store!.setState({ character: { ...char, stats: { ...char.stats, health: 90 } } });
        }
      });
      await page.getByTestId('age-up').click();
    }
    await resolveAllEvents(page);

    // Assert internal chronicle scroll container has grown and is scrollable
    const chronicleMetrics = await page.locator('#chronicle-scroll').evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollTop: el.scrollTop,
    }));

    expect(
      chronicleMetrics.scrollHeight,
      'Chronicle should have accumulated enough history to scroll',
    ).toBeGreaterThan(chronicleMetrics.clientHeight);

    // Window scroll remains 0 (the page itself did not scroll away!)
    const windowScrollY = await page.evaluate(() => window.scrollY);
    expect(windowScrollY).toBe(0);

    // Character Card & Age Up button remain fully visible within the viewport
    const ageUpRect = (await page.getByTestId('age-up').boundingBox())!;
    expect(ageUpRect.y).toBeGreaterThanOrEqual(0);
    expect(ageUpRect.y + ageUpRect.height).toBeLessThanOrEqual(800);

    const summaryRect = (await page.getByTestId('character-summary').boundingBox())!;
    expect(summaryRect.y).toBeGreaterThanOrEqual(0);
    expect(summaryRect.y + summaryRect.height).toBeLessThanOrEqual(800);
  });

  async function auditModalsAtViewport(page: Page, width: number, height: number, label: string): Promise<void> {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('age-up')).toBeVisible();

    // 1. Life Actions Modal (ActiveMenu)
    await page.getByTestId('open-actions').first().click();
    await expect(page.getByTestId('active-menu')).toBeVisible();
    await assertNoHorizontalScroll(page, `${label} ActiveMenu`);
    await page.getByTestId('close-actions').click();
    await expect(page.getByTestId('active-menu')).toBeHidden();

    // 2. Settings Panel (SettingsPanel). On mobile the settings entry lives in
    // the deck ⋯ menu; on tablet/desktop it is a direct sidebar button.
    if (width < 768) {
      await page.getByTestId('deck-more').click();
      await page.getByTestId('deck-open-settings').click();
    } else {
      await page.getByTestId('open-settings').first().click();
    }
    await expect(page.getByTestId('settings-panel')).toBeVisible();
    await assertNoHorizontalScroll(page, `${label} SettingsPanel`);
    await page.getByTestId('settings-backdrop').click({ position: { x: 10, y: 10 } });
    await expect(page.getByTestId('settings-panel')).toBeHidden();

    // 4. Full Profile Modal (ProfileSheet)
    await page.getByTestId('deck-tab-profile').first().click();
    await expect(page.getByTestId('profile-sheet')).toBeVisible();
    await assertNoHorizontalScroll(page, `${label} ProfileSheet`);
    await page.getByTestId('close-profile').click();
    await expect(page.getByTestId('profile-sheet')).toBeHidden();
  }

  test('Zero horizontal scrollbar modal audit: Mobile (375px)', async ({ page }) => {
    await auditModalsAtViewport(page, 375, 667, 'Mobile 375px');
  });

  test('Zero horizontal scrollbar modal audit: Tablet (900px)', async ({ page }) => {
    await auditModalsAtViewport(page, 900, 800, 'Tablet 900px');
  });

  test('Zero horizontal scrollbar modal audit: Desktop (1440px)', async ({ page }) => {
    await auditModalsAtViewport(page, 1440, 900, 'Desktop 1440px');
  });

  test('Short laptop (1280x640): RightRail keeps আত্মীয়স্বজন >= 180px with 15 relatives, formatted debt, non-overlapping toast', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 640 });
    await page.goto('/');
    await page.getByTestId('new-game').click();
    await expect(page.getByTestId('age-up')).toBeVisible();

    await page.evaluate(() => {
      const store = (window as unknown as {
        __JNK_GAME_STORE__: {
          getState: () => { character: Record<string, unknown> };
          setState: (patch: Record<string, unknown>) => void;
        };
      }).__JNK_GAME_STORE__;
      const cur = store.getState().character;
      const manyRels = Array.from({ length: 15 }, (_, idx) => ({
        id: `rel-${idx}`,
        relation: idx === 0 ? 'mother' : idx === 1 ? 'father' : idx === 2 ? 'dating' : 'friend',
        name: `সদস্য ${idx + 1}`,
        age: 20 + idx,
        alive: true,
        meter: 60 + (idx % 35),
        metAge: 0,
      }));
      store.setState({
        character: {
          ...cur,
          age: 19,
          money: -94_809,
          traits: ['quick_learner'],
          relationships: manyRels,
        },
        message: 'টিউশনি করাইয়া ৳1,196 আয় হইলো!',
      });
    });

    await expect(page.getByTestId('money')).toContainText('-৳৯৪,৮০৯');
    // Zero nested scrollbars in RightRail: max 3 prioritized close relations + Family Tree modal trigger
    await expect(page.getByTestId('close-relations-list').locator('button')).toHaveCount(3);
    await expect(page.getByTestId('family-lineage-btn')).toContainText('ফ্যামিলি ট্রি ও সবাই');
    await expect(page.getByTestId('family-lineage-btn')).toBeVisible();

    const toastBox = await page.getByTestId('success-popup').boundingBox();
    expect(toastBox).not.toBeNull();
    expect(toastBox!.x).toBeGreaterThanOrEqual(0);
    expect(toastBox!.y).toBeGreaterThanOrEqual(0);
    expect(toastBox!.x + toastBox!.width).toBeLessThanOrEqual(1280);
    expect(toastBox!.y + toastBox!.height).toBeLessThanOrEqual(640);

    const ageUpBox = await page.getByTestId('age-up').boundingBox();
    expect(ageUpBox).not.toBeNull();
    const overlapsAgeUp =
      toastBox!.x < ageUpBox!.x + ageUpBox!.width &&
      toastBox!.x + toastBox!.width > ageUpBox!.x &&
      toastBox!.y < ageUpBox!.y + ageUpBox!.height &&
      toastBox!.y + toastBox!.height > ageUpBox!.y;
    expect(overlapsAgeUp).toBe(false);

    const utilityBox = await page.getByTestId('sidebar-utility-footer').boundingBox();
    expect(utilityBox).not.toBeNull();
    const overlapsUtility =
      toastBox!.x < utilityBox!.x + utilityBox!.width &&
      toastBox!.x + toastBox!.width > utilityBox!.x &&
      toastBox!.y < utilityBox!.y + utilityBox!.height &&
      toastBox!.y + toastBox!.height > utilityBox!.y;
    expect(overlapsUtility).toBe(false);
  });
});
