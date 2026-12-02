import { expect, test, type Page } from '@playwright/test';
import { resolveAllEvents, startNewLife } from './helpers';

interface StoreChar {
  id: string;
  name: string;
  surname: string;
  gender: 'male' | 'female';
  religion: 'islam' | 'hinduism' | 'christianity' | 'buddhism';
  age: number;
  alive: boolean;
  money: number;
  causeOfDeath?: string;
  stats: { health: number; happiness: number; smarts: number; looks: number };
  education: {
    stage: string;
    enrolled: boolean;
    gpa: number;
    major: string;
    graduated: boolean;
    completedStages?: string[];
  };
  career: { jobId: string | null; performance: number; yearsAtJob: number; tier?: number };
  finance: { savings: number; loans: Array<{ id: string; balance: number }>; bankruptcies: number };
  assets: Array<{ id: string; kind: string; name: string }>;
  relationships: Array<{ id: string; relation: string; name: string; alive: boolean; meter: number }>;
  flags: string[];
  history: Array<{ age: number; text: string; tone: string }>;
}

async function readStoreChar(page: Page): Promise<StoreChar> {
  return page.evaluate(() => {
    const store = (window as unknown as { __JNK_GAME_STORE__: { getState: () => { character: StoreChar } } })
      .__JNK_GAME_STORE__;
    return store.getState().character;
  });
}

async function patchStoreChar(page: Page, patch: Record<string, unknown>): Promise<void> {
  await page.evaluate((p) => {
    const store = (window as unknown as {
      __JNK_GAME_STORE__: {
        getState: () => { character: Record<string, unknown> };
        setState: (next: Record<string, unknown>) => void;
      };
    }).__JNK_GAME_STORE__;
    store.setState({
      character: { ...store.getState().character, ...(p as Record<string, unknown>) },
    });
  }, patch);
}

async function startCustomPersona(
  page: Page,
  opts: {
    gender: 'male' | 'female';
    religion: 'islam' | 'hinduism' | 'christianity' | 'buddhism';
    name: string;
    surname: string;
  },
): Promise<void> {
  await page.goto('/play?custom=1');
  await expect(page.getByTestId('custom-life-modal')).toBeVisible({ timeout: 15_000 });
  await page.getByTestId(`custom-gender-${opts.gender}`).click();
  await page.getByTestId(`custom-religion-${opts.religion}`).click();
  await page.getByTestId('custom-name-input').fill(opts.name);
  await page.getByTestId('custom-surname-input').fill(opts.surname);
  await page.getByTestId('start-custom-life-btn').click();
  await expect(page.getByTestId('custom-life-modal')).toBeHidden();
  await expect(page.getByTestId('character-summary')).toContainText(`${opts.name} ${opts.surname}`);
}

async function drainPendingEventsOnly(page: Page): Promise<void> {
  await page.evaluate(() => {
    const store = (window as unknown as {
      __JNK_GAME_STORE__?: {
        getState: () => {
          pendingEvents?: Array<{ choices?: Array<{ id?: string }> }>;
          currentEventIndex?: number;
          resolveCurrentChoice?: (choiceId: string) => unknown;
        };
      };
    }).__JNK_GAME_STORE__;
    for (let i = 0; i < 20; i += 1) {
      const s = store?.getState();
      if (!s?.pendingEvents || s.pendingEvents.length === 0) break;
      const ev = s.pendingEvents[s.currentEventIndex ?? 0] ?? s.pendingEvents[0];
      const choiceId = ev?.choices?.[0]?.id;
      if (!choiceId) break;
      s.resolveCurrentChoice?.(choiceId);
    }
  });
}

async function applyJobWithRetry(page: Page, jobId: string): Promise<void> {
  for (let attempt = 0; attempt < 15; attempt += 1) {
    await drainPendingEventsOnly(page);
    await patchStoreChar(page, { activityBudgetUsed: 0 });
    const before = await readStoreChar(page);
    if (before.career.jobId && before.career.jobId !== jobId) {
      const quitBtn = page.getByTestId('quit-job');
      if (await quitBtn.isVisible().catch(() => false)) {
        await quitBtn.click();
        await patchStoreChar(page, { activityBudgetUsed: 0 });
      }
    }
    await page.getByTestId(`job-${jobId}`).click();
    const current = await readStoreChar(page);
    if (current.career.jobId === jobId) return;
  }
  const finalChar = await readStoreChar(page);
  expect(finalChar.career.jobId).toBe(jobId);
}

async function completeRomanceMarriageViaUi(
  page: Page,
  expectedRitualSnippet: string,
  forbiddenSnippet: string,
): Promise<void> {
  await page.getByTestId('open-actions').first().click();
  await expect(page.getByTestId('active-menu')).toBeVisible();
  await page.getByTestId('actions-tab-romance').click();

  let partnerId: string | null = null;
  for (let attempt = 0; attempt < 8 && !partnerId; attempt += 1) {
    await patchStoreChar(page, { activityBudgetUsed: 0 });
    await page.getByTestId('search-dating-pool-btn').click();
    await expect(page.getByTestId('candidate-askout-0')).toBeVisible();
    await page.getByTestId('candidate-askout-0').click();

    partnerId = await page.evaluate(() => {
      const store = (window as unknown as {
        __JNK_GAME_STORE__: {
          getState: () => { character: StoreChar };
          setState: (next: Record<string, unknown>) => void;
        };
      }).__JNK_GAME_STORE__;
      const char = store.getState().character;
      const rel = char.relationships.find((r) => r.relation === 'dating' && r.alive);
      if (!rel) return null;
      const nextRels = char.relationships.map((r) => (r.id === rel.id ? { ...r, meter: 95 } : r));
      store.setState({ character: { ...char, activityBudgetUsed: 0, relationships: nextRels } });
      return rel.id;
    });
  }
  expect(partnerId).not.toBeNull();

  await page.getByTestId(`make-official-${partnerId}`).click();
  await patchStoreChar(page, { activityBudgetUsed: 0 });
  await page.getByTestId(`propose-${partnerId}`).click();

  const tierOptions = page.getByTestId('wedding-tier-options');
  await expect(tierOptions).toBeVisible({ timeout: 10_000 });
  const tierText = (await tierOptions.textContent()) ?? '';
  expect(tierText).toContain(expectedRitualSnippet);
  expect(tierText).not.toContain(forbiddenSnippet);

  await page.getByTestId('wedding-tier-family_ceremony').click();
  await expect(tierOptions).toBeHidden();
  await page.getByTestId('close-actions').click();
}

async function triggerNaturalOldAgeDeath(page: Page, targetAge = 92): Promise<void> {
  await patchStoreChar(page, {
    age: targetAge - 1,
    alive: true,
    stats: { health: 2, happiness: 70, smarts: 85, looks: 50 },
  });
  for (let i = 0; i < 6; i += 1) {
    if (await page.getByTestId('life-summary').isVisible().catch(() => false)) break;
    await resolveAllEvents(page);
    if (await page.getByTestId('life-summary').isVisible().catch(() => false)) break;
    const ageUpBtn = page.getByTestId('age-up');
    if (await ageUpBtn.isVisible().catch(() => false)) {
      await patchStoreChar(page, { age: targetAge + i, stats: { health: 1, happiness: 70, smarts: 85, looks: 50 } });
      await ageUpBtn.click();
    }
  }
  await resolveAllEvents(page);
  await expect(page.getByTestId('life-summary')).toBeVisible({ timeout: 15_000 });
}

test.describe('Phase 6 — 4 Full-Life Personas & Viewport Sign-Off', () => {
  test('Persona 1 (Male, Muslim): SSC Science -> Notre Dame -> BUET -> Software Engineer -> Marriage -> Assets -> Postcard PNG', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await startCustomPersona(page, {
      gender: 'male',
      religion: 'islam',
      name: 'তানভীর',
      surname: 'মজুমদার',
    });

    await patchStoreChar(page, {
      age: 14,
      money: 1_500_000,
      stats: { health: 98, happiness: 90, smarts: 95, looks: 80 },
      education: { stage: 'middle', enrolled: true, gpa: 3.9, major: '', graduated: false, completedStages: ['elementary'] },
    });

    // Age 15 -> SSC Science
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-ssc-science')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-ssc-science').click();
    await resolveAllEvents(page);

    // Advance to Age 17 -> Notre Dame College
    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-college-c_notredame')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-college-c_notredame').click();
    await resolveAllEvents(page);

    // Advance to Age 19 -> BUET STEM
    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-path-university')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-path-university').click();
    await expect(page.getByTestId('active-menu')).toBeVisible();
    await page.getByTestId('subject-stem').click();
    await page.getByTestId('apply-university-u_buet').click();
    await page.getByTestId('close-actions').click();

    // Advance 4 years -> Graduation Convocation -> Jobs tab -> Software Engineer
    for (let y = 0; y < 4; y += 1) {
      await resolveAllEvents(page);
      await patchStoreChar(page, {
        stats: { health: 96, happiness: 90, smarts: 95, looks: 80 },
      });
      await page.getByTestId('age-up').click();
    }
    await expect(page.getByTestId('milestone-grad-jobs')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-grad-jobs').click();
    await expect(page.getByTestId('job-programmer')).toBeVisible();
    await applyJobWithRetry(page, 'programmer');
    await page.getByTestId('close-actions').click();

    const employed = await readStoreChar(page);
    expect(employed.career.jobId).toBe('programmer');

    // Muslim marriage via WeddingTierModal
    await completeRomanceMarriageViaUi(page, 'আকদ ও ওলিমা', 'সাতপাক');

    // Asset purchase via Market sub-tab
    await patchStoreChar(page, { activityBudgetUsed: 0 });
    await page.getByTestId('open-actions').first().click();
    await page.getByTestId('actions-tab-assets').click();
    await page.getByTestId('assets-subtab-market').click();
    await page.getByTestId('kind-car').click();
    await page.getByTestId('buy-car_toyota_corolla').click();
    await page.getByTestId('close-actions').click();

    const withCar = await readStoreChar(page);
    expect(withCar.assets.some((a) => a.kind === 'car')).toBe(true);
    expect(withCar.relationships.some((r) => r.relation === 'spouse' && r.alive)).toBe(true);

    // End of Life + Muslim Cultural Isolation + PNG Export
    await triggerNaturalOldAgeDeath(page, 90);
    const summaryText = (await page.getByTestId('life-summary').textContent()) ?? '';
    expect(summaryText).toContain('মরহুম / পরলোকগত');
    expect(summaryText).not.toContain('শ্মশান');
    expect(summaryText).not.toContain('খ্রিস্টান');

    await expect(page.getByTestId('export-summary-image')).toHaveCount(0);
    await expect(page.getByTestId('share-preview-card')).toBeVisible();
    await expect(page.getByTestId('share-facebook')).toBeVisible();
    const cardPng = await page.getByTestId('share-preview-card').screenshot();
    await test.info().attach('persona1-share-card.png', { body: cardPng, contentType: 'image/png' });
  });

  test('Persona 2 (Female, Hindu): Student/Arts -> Film Director -> Hindu Wedding -> Zero Male/Muslim Leaks -> Postcard PNG', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await startCustomPersona(page, {
      gender: 'female',
      religion: 'hinduism',
      name: 'অমৃতা',
      surname: 'সেনগুপ্ত',
    });

    await patchStoreChar(page, {
      age: 14,
      money: 1_500_000,
      stats: { health: 96, happiness: 88, smarts: 88, looks: 85 },
      education: { stage: 'middle', enrolled: true, gpa: 3.8, major: '', graduated: false, completedStages: ['elementary'] },
    });

    // SSC Arts -> Holy Cross -> University Arts -> Graduate -> Film Director (BUG-18 Arts track!)
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-ssc-arts')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-ssc-arts').click();
    await resolveAllEvents(page);

    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-college-c_holycross')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-college-c_holycross').click();
    await resolveAllEvents(page);

    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-path-university')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-path-university').click();
    await page.getByTestId('subject-arts').click();
    await page.getByTestId('apply-university-u_dhaka').click();
    await page.getByTestId('close-actions').click();

    for (let y = 0; y < 4; y += 1) {
      await resolveAllEvents(page);
      await patchStoreChar(page, {
        stats: { health: 95, happiness: 88, smarts: 88, looks: 85 },
      });
      await page.getByTestId('age-up').click();
    }
    await expect(page.getByTestId('milestone-grad-jobs')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-grad-jobs').click();
    await expect(page.getByTestId('job-film_director')).toBeVisible();
    await applyJobWithRetry(page, 'film_director');
    await page.getByTestId('close-actions').click();

    const afterJob = await readStoreChar(page);
    expect(afterJob.career.jobId).toBe('film_director');

    // Hindu wedding (no Muslim rituals!)
    await completeRomanceMarriageViaUi(page, 'শুভদৃষ্টি ও মালাবদল', 'কাজী অফিস');

    // Verify all history entries respect gender/religion boundaries
    await triggerNaturalOldAgeDeath(page, 88);
    const finished = await readStoreChar(page);
    const fullHistory = finished.history.map((h) => h.text).join('\n');
    expect(fullHistory).not.toMatch(/ভদ্র পোলা|আজিমপুর কবরস্থান|নামাজে জানাজা|কাজী অফিস/);

    const summaryText = (await page.getByTestId('life-summary').textContent()) ?? '';
    expect(summaryText).toContain('স্বর্গীয় / পরলোকগত');
    expect(summaryText).not.toContain('মরহুম');

    await expect(page.getByTestId('export-summary-image')).toHaveCount(0);
    await expect(page.getByTestId('share-preview-card')).toBeVisible();
    await expect(page.getByTestId('share-social-native')).toBeVisible();
    const cardPng = await page.getByTestId('share-preview-card').screenshot();
    await test.info().attach('persona2-share-card.png', { body: cardPng, contentType: 'image/png' });
  });

  test('Persona 3 (Male, Christian): Commerce -> IBA -> Business Career + Bank Loan (18+) -> Church Wedding -> Death', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await startCustomPersona(page, {
      gender: 'male',
      religion: 'christianity',
      name: 'এলভিন',
      surname: 'ডি কস্টা',
    });

    await patchStoreChar(page, {
      age: 14,
      money: 1_500_000,
      stats: { health: 96, happiness: 85, smarts: 90, looks: 78 },
      education: { stage: 'middle', enrolled: true, gpa: 3.8, major: '', graduated: false, completedStages: ['elementary'] },
    });

    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-ssc-commerce')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-ssc-commerce').click();
    await resolveAllEvents(page);

    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-college-c_notredame')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-college-c_notredame').click();
    await resolveAllEvents(page);

    await page.getByTestId('age-up').click();
    await resolveAllEvents(page);
    await page.getByTestId('age-up').click();
    await expect(page.getByTestId('milestone-path-university')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-path-university').click();
    await page.getByTestId('subject-business').click();
    await page.getByTestId('apply-university-u_iba').click();
    await page.getByTestId('close-actions').click();

    for (let y = 0; y < 4; y += 1) {
      await resolveAllEvents(page);
      await patchStoreChar(page, {
        stats: { health: 95, happiness: 88, smarts: 90, looks: 78 },
      });
      await page.getByTestId('age-up').click();
    }
    await expect(page.getByTestId('milestone-grad-jobs')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('milestone-grad-jobs').click();
    await expect(page.getByTestId('job-side_business')).toBeVisible();
    await applyJobWithRetry(page, 'side_business');
    await page.getByTestId('close-actions').click();

    // Bank Loan at 18+
    await patchStoreChar(page, { activityBudgetUsed: 0 });
    await page.getByTestId('open-actions').first().click();
    await page.getByTestId('actions-tab-assets').click();
    await page.getByTestId('assets-subtab-bank').click();
    await page.getByTestId('take-loan').click();
    await page.getByTestId('close-actions').click();

    const afterLoan = await readStoreChar(page);
    expect(afterLoan.career.jobId).toBe('side_business');
    expect(afterLoan.finance.loans.length).toBeGreaterThanOrEqual(1);

    // Church wedding
    await completeRomanceMarriageViaUi(page, 'গির্জা', 'সাতপাক');

    await triggerNaturalOldAgeDeath(page, 89);
    const summaryText = (await page.getByTestId('life-summary').textContent()) ?? '';
    expect(summaryText).toContain('পরলোকগত');
    expect(summaryText).not.toContain('আজিমপুর');
    expect(summaryText).not.toContain('শ্মশান');
  });

  test('Persona 4 (Female, Buddhist): Crime/Jail Guardrails -> Rehabilitation -> Buddhist End-of-Life -> Heir Continuation', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await startCustomPersona(page, {
      gender: 'female',
      religion: 'buddhism',
      name: 'নিপা',
      surname: 'বড়ুয়া',
    });

    // Put character at age 22 with adult education & test jailed action guardrails
    await patchStoreChar(page, {
      age: 22,
      money: 150_000,
      stats: { health: 90, happiness: 75, smarts: 70, looks: 75 },
      education: {
        stage: 'hsc',
        enrolled: false,
        gpa: 3.4,
        major: '',
        graduated: false,
        completedStages: ['elementary', 'middle', 'high', 'hsc'],
      },
      flags: ['in_jail', 'religion_buddhist'],
    });

    // While jailed, career application is blocked with guardrail popup
    await page.getByTestId('open-actions').first().click();
    await page.getByTestId('actions-tab-career').click();
    await page.getByTestId('job-fastfood').click();
    await expect(page.getByTestId('rejection-popup')).toBeVisible();
    expect(await page.getByTestId('rejection-popup').textContent()).toContain('জেলে');
    await page.getByTestId('dismiss-rejection').click();
    await page.getByTestId('close-actions').click();

    // Rehabilitate: clear in_jail flag, record served offense, land legitimate career
    await patchStoreChar(page, {
      flags: ['religion_buddhist', 'excon'],
      criminalRecord: [{ offense: 'shoplift', age: 21, sentenceYears: 1, served: true }],
    });
    await page.getByTestId('open-actions').first().click();
    await page.getByTestId('actions-tab-career').click();
    await applyJobWithRetry(page, 'fastfood');
    await page.getByTestId('close-actions').click();

    const rehabChar = await readStoreChar(page);
    expect(rehabChar.career.jobId).toBe('fastfood');

    // Add an adult child into both character relationships and familyTree so HeirOffer surfaces cleanly on death
    await page.evaluate(() => {
      const store = (window as unknown as {
        __JNK_GAME_STORE__: {
          getState: () => {
            character: Record<string, unknown> & { surname: string; relationships: unknown[]; flags: string[] };
            familyTree: {
              selfId: string;
              members: Array<Record<string, unknown>>;
              edges: Array<Record<string, unknown>>;
            };
          };
          setState: (patch: Record<string, unknown>) => void;
        };
      }).__JNK_GAME_STORE__;
      const st = store.getState();
      const heirId = 'child_buddhist_heir_1';
      const nextChar = {
        ...st.character,
        age: 64,
        money: 240_000,
        flags: [...st.character.flags, 'has_child'],
        relationships: [
          ...st.character.relationships,
          { id: heirId, relation: 'child', name: 'সুকন্যা বড়ুয়া', age: 24, alive: true, meter: 90, metAge: 40 },
        ],
      };
      const nextTree = {
        ...st.familyTree,
        members: [
          ...st.familyTree.members,
          {
            id: heirId,
            name: 'সুকন্যা বড়ুয়া',
            gender: 'female',
            role: 'child',
            age: 24,
            alive: true,
            bond: 90,
            metAge: 40,
            lastSpentAge: 63,
          },
        ],
        edges: [...st.familyTree.edges, { from: st.familyTree.selfId, to: heirId, label: 'সন্তান' }],
      };
      store.setState({ character: nextChar, familyTree: nextTree });
    });

    await triggerNaturalOldAgeDeath(page, 85);
    const deadText = (await page.getByTestId('life-summary').textContent()) ?? '';
    expect(deadText).toContain('পরলোকগত');
    expect(deadText).not.toContain('আজিমপুর');
    expect(deadText).not.toContain('শ্মশান');

    // Verify HeirOffer lets player continue as child
    const heirOffer = page.getByTestId('heir-offer');
    await expect(heirOffer).toBeVisible();
    await page.getByTestId('continue-as-heir-child_buddhist_heir_1').click();
    await expect(page.getByTestId('character-summary')).toContainText('সুকন্যা বড়ুয়া');
    const heirChar = await readStoreChar(page);
    expect(heirChar.alive).toBe(true);
    expect(heirChar.age).toBe(24);
  });

  test('Responsive visual screenshots (390x844, 768x900, 1280x800) confirm 0px overflow', async ({
    page,
  }) => {
    const viewports = [
      { name: 'viewport-390x844.png', width: 390, height: 844 },
      { name: 'viewport-768x900.png', width: 768, height: 900 },
      { name: 'viewport-1280x800.png', width: 1280, height: 800 },
    ];

    await page.goto('/');
    await startNewLife(page);

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
      const png = await page.screenshot();
      await test.info().attach(vp.name, { body: png, contentType: 'image/png' });
    }
  });
});
