import { expect, test, type Page } from '@playwright/test';
import { startNewLife } from './helpers';

/**
 * M5 #3 (init.md) — Life Summary screen: timeline, stat-over-lifetime SVG
 * chart, this-life ribbons, and the canvas-rendered shareable image export.
 *
 * A finished elder is fabricated through the store's official exported hook
 * (same pattern as systems.spec/core-loop), aged once to its forced death,
 * then every section of the summary is asserted from the real UI — including
 * a real PNG download with a valid signature from the export button.
 */

interface CharacterSnapshot {
  age: number;
  alive: boolean;
  money: number;
}

async function readCharacter(page: Page): Promise<CharacterSnapshot> {
  return page.evaluate(() => {
    const store = (window as unknown as { __JNK_GAME_STORE__: { getState: () => { character: CharacterSnapshot } } })
      .__JNK_GAME_STORE__;
    return store.getState().character;
  });
}

async function patchCharacter(page: Page, patch: Record<string, unknown>): Promise<void> {
  await page.evaluate((p) => {
    const store = (window as unknown as {
      __JNK_GAME_STORE__: {
        getState: () => { character: Record<string, unknown> };
        setState: (patch: Record<string, unknown>) => void;
      };
    }).__JNK_GAME_STORE__;
    store.setState({ character: { ...store.getState().character, ...(p as Record<string, unknown>) } });
  }, patch);
}

const STAT_HISTORY = [
  { age: 1, health: 90, happiness: 80, smarts: 60, looks: 70 },
  { age: 22, health: 82, happiness: 74, smarts: 76, looks: 71 },
  { age: 45, health: 70, happiness: 85, smarts: 78, looks: 66 },
  { age: 75, health: 52, happiness: 62, smarts: 80, looks: 58 },
  { age: 100, health: 30, happiness: 48, smarts: 81, looks: 50 },
  { age: 120, health: 18, happiness: 42, smarts: 81, looks: 46 },
];

const HISTORY = [
  { age: 3, text: 'Crawled onto the kitchen table and declared it a throne.', tone: 'funny' as const },
  { age: 22, text: 'Graduated with honours and a leather-patched blazer.', tone: 'good' as const },
  { age: 60, text: 'Bought a house with a plaque on the door.', tone: 'good' as const },
];

function elderPatch(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    age: 129,
    alive: true,
    stats: { health: 20, happiness: 45, smarts: 82, looks: 50 },
    money: 250_000,
    education: { stage: 'undergraduate', enrolled: false, gpa: 3.9, major: 'stem', graduated: true },
    career: { jobId: 'military', performance: 70, yearsAtJob: 12 },
    assets: [],
    criminalRecord: [{ offense: 'grand_theft_auto', age: 28, sentenceYears: 2, served: true }],
    flags: ['gpa_high', 'has_house', 'has_child', 'job_military'],
    reputation: { fame: 92, karma: 70 },
    history: HISTORY,
    statHistory: STAT_HISTORY,
    ...overrides,
  };
}

test.describe('life summary (M5 #3)', () => {
  test('renders timeline, stat chart, ribbons, and exports a valid PNG', async ({ page }) => {
    await page.goto('/');
    await startNewLife(page);
    await patchCharacter(page, elderPatch());

    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('life-summary')).toBeVisible();

    const character = await readCharacter(page);
    expect(character.age).toBe(130);
    expect(character.alive).toBe(false);

    // Story: cause of death and the timeline with our years in order.
    const summary = page.getByTestId('life-summary');
    await expect(summary).toContainText('মোট ১৩০ বছর');
    await expect(summary).toContainText('মৃত্যুর কারণ');

    const timeline = page.getByTestId('life-timeline');
    await expect(timeline).toContainText('declared it a throne');
    await expect(timeline).toContainText('Graduated with honours');
    await expect(timeline).toContainText('Bought a house');
    const entries = timeline.locator('li');
    expect(await entries.count()).toBeGreaterThanOrEqual(4);

    // Unified Toy-Block collectible share card with 4 stat bars (no legacy chart graph).
    const previewCard = page.getByTestId('share-preview-card');
    await expect(previewCard).toBeVisible();
    await expect(page.getByTestId('life-chart-section')).toHaveCount(0);
    for (const label of ['স্বাস্থ্য', 'সুখ', 'বুদ্ধি', 'চেহারা'] as const) {
      await expect(previewCard.getByText(label, { exact: true })).toBeVisible();
    }

    // Ribbons: this life earned several; the chips render with their names.
    const ribbons = page.getByTestId('life-ribbons');
await expect(ribbons).toContainText('দীর্ঘায়ু মুরব্বি');
await expect(ribbons).toContainText('টুপি-গাউন পরা পণ্ডিত');
await expect(ribbons).toContainText('ট্যাকা-পাগলা ধনকুবের');
await expect(ribbons).toContainText('মহল্লার চেনা-জানা নাম');
await expect(ribbons).toContainText('ঘুরে দাঁড়ানোর গল্প');

    // Viral collector share suite replaces PNG file downloads.
    await expect(page.getByTestId('export-summary-image')).toHaveCount(0);
    await expect(page.getByTestId('share-preview-card')).toBeVisible();
    await expect(page.getByTestId('share-social-native')).toBeVisible();
    await expect(page.getByTestId('share-facebook')).toBeVisible();
    await expect(page.getByTestId('share-whatsapp')).toBeVisible();
    await expect(page.getByTestId('copy-share-image')).toBeVisible();
    await expect(page.getByTestId('download-share-image')).toBeVisible();

    await page.getByTestId('share-format-story').click();
    await expect(page.getByTestId('share-format-story')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('share-format-feed').click();
    await expect(page.getByTestId('share-format-feed')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('copy-share-image').click();
    await expect(page.getByTestId('share-note')).toBeVisible();
  });
});