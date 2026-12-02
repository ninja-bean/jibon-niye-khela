import { expect, test } from '@playwright/test';

test.describe('Gate 11 — Initial JS Bundle Isolation', () => {
  test('landing page does not eagerly load game engine, gameStore, Howler, or Lottie in initial JS payload', async ({
    page,
  }) => {
    const initialScripts: string[] = [];
    const scriptResponses: Array<{ url: string; body: string }> = [];

    page.on('response', async (res) => {
      const url = res.url();
      if (url.includes('.js') && res.request().resourceType() === 'script') {
        initialScripts.push(url);
        try {
          const body = await res.text();
          scriptResponses.push({ url, body });
        } catch {
          // Ignore aborted responses
        }
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(initialScripts.length).toBeGreaterThan(0);

    const combinedScriptBodies = scriptResponses.map((s) => s.body).join('\n');

    // Howler check
    const hasHowler =
      combinedScriptBodies.includes('HowlerGlobal') || combinedScriptBodies.includes('howler.core');
    expect(hasHowler, 'Howler should not be bundled into the root landing page initial JS').toBe(false);

    // Lottie check
    const hasLottie =
      combinedScriptBodies.includes('AnimationItem') || combinedScriptBodies.includes('lottie_canvas');
    expect(hasLottie, 'Lottie should not be bundled into the root landing page initial JS').toBe(false);

    // Game engine event registry check
    const hasEventRegistry =
      combinedScriptBodies.includes('allEventsDef') ||
      combinedScriptBodies.includes('EVENT_REGISTRY_365') ||
      combinedScriptBodies.includes('ঢাকা কলেজিয়েট স্কুল');
    expect(
      hasEventRegistry,
      'Full event registry should not be bundled into the root landing page initial JS',
    ).toBe(false);

    // Zustand gameStore check
    const hasGameStore = combinedScriptBodies.includes('__JNK_GAME_STORE__');
    expect(
      hasGameStore,
      'Zustand gameStore should not be bundled into the root landing page initial JS',
    ).toBe(false);

    // Clicking Play loads /play and hydrates the game store cleanly
    await page.getByTestId('new-game').click();
    await page.waitForURL('**/play**');
    await expect(page.getByTestId('character-summary')).toBeVisible({ timeout: 15_000 });
    await page.waitForFunction(
      () => typeof (window as unknown as { __JNK_GAME_STORE__?: unknown }).__JNK_GAME_STORE__ !== 'undefined',
    );
  });
});
