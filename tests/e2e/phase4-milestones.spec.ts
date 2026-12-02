import { expect, test } from '@playwright/test';
import { resolveAllEvents, startNewLife } from './helpers';

test.describe('Phase 4 Gate — Proactive Lifecycle Milestone Modals E2E', () => {
  test('milestone popups trigger automatically at Age 15, Age 17, Age 19, and University Graduation', async ({
    page,
  }) => {
    await page.goto('/');
    await startNewLife(page);

    // Prepare character right before Age 15 with strong stats & funds to walk all milestones cleanly
    await page.evaluate(() => {
      const store = (window as unknown as {
        __JNK_GAME_STORE__: {
          getState: () => { character: Record<string, unknown> };
          setState: (patch: Record<string, unknown>) => void;
        };
      }).__JNK_GAME_STORE__;
      const char = store.getState().character;
      store.setState({
        character: {
          ...char,
          age: 14,
          money: 250_000,
          stats: { health: 98, happiness: 90, smarts: 96, looks: 80 },
          education: {
            stage: 'middle',
            enrolled: true,
            gpa: 3.9,
            major: '',
            graduated: false,
            completedStages: ['elementary'],
          },
        },
      });
    });

    // 1. Age 14 -> 15: SSC Department Choice modal pops automatically!
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-modal')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('milestone-ssc-science')).toBeVisible();
    await page.getByTestId('milestone-ssc-science').click();
    await expect(page.getByTestId('milestone-modal')).toBeHidden();
    await resolveAllEvents(page);

    // 2. Age 15 -> 16 -> 17: SSC Result & HSC College Admission modal pops!
    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);

    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-modal')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('milestone-gpa-badge')).toBeVisible();
    await expect(page.getByTestId('milestone-college-c_notredame')).toBeVisible();
    await page.getByTestId('milestone-college-c_notredame').click();
    await expect(page.getByTestId('milestone-modal')).toBeHidden();
    await resolveAllEvents(page);

    // 3. Age 17 -> 18 -> 19: HSC Result & 4-Path Crossroads modal pops!
    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);

    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-modal')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('milestone-path-university')).toBeVisible();
    await expect(page.getByTestId('milestone-path-jobs')).toBeVisible();
    await expect(page.getByTestId('milestone-path-business')).toBeVisible();
    await expect(page.getByTestId('milestone-path-abroad')).toBeVisible();

    // Pick University path -> opens ActiveMenu School tab automatically!
    await page.getByTestId('milestone-path-university').click();
    await expect(page.getByTestId('active-menu')).toBeVisible();
    await page.getByTestId('subject-stem').click();
    await page.getByTestId('apply-university-u_buet').click();
    await page.getByTestId('close-actions').click();

    // 4. Advance 4 years (19 -> 23) to reach University Graduation Convocation modal!
    for (let y = 0; y < 4; y++) {
      await resolveAllEvents(page);
      await page.getByTestId('age-up').click();
    }
    await expect(page.getByTestId('milestone-modal')).toBeVisible({ timeout: 10_000 });
    const gradModalText = await page.getByTestId('milestone-modal').textContent();
    expect(gradModalText).toContain('ইঞ্জিনিয়ার সাহেব!');
    await expect(page.getByTestId('milestone-grad-jobs')).toBeVisible();
    await expect(page.getByTestId('milestone-grad-masters')).toBeVisible();
    await expect(page.getByTestId('milestone-grad-business')).toBeVisible();
    await page.getByTestId('milestone-grad-jobs').click();
    await expect(page.getByTestId('active-menu')).toBeVisible();
  });
});
