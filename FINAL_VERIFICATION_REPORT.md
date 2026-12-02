# Jibon Niye Khela — Final Verification & Production Sign-Off Report

**Verification Date:** December 2, 2026  
**Workspace Target:** `C:\d\Projects\Jibon Niye Khela`  
**Sign-Off Verdict:** **APPROVED FOR PRODUCTION — FULL STITCH UI OVERHAUL + ALL 25 AUDIT BUGS (`BUG-01`–`BUG-25`) CLOSED & VERIFIED**

---

## 1. Executive Sign-Off Summary

Following the 6-phase rebuild and the full **Stitch Dark Glassmorphism & Studio Emerald UI Integration** across every screen, inner tab, modal, family tree viewer, landing page, and postcard export, every quality gate passed **100% with zero errors, zero warnings, zero failed checks, and zero skipped checks** against the production Next.js `16.3.4` build (`npx next start -p 3000`):

- **TypeScript Static Check (`tsc --noEmit`):** **PASS** (`rc=0`, `2.6s`)
- **ESLint (`npx eslint --max-warnings=0`):** **PASS** (`rc=0`, `8.2s` — **`0` errors, `0` warnings**, including clearing the prior `ProfileSheet.tsx:57` unused variable warning)
- **Unit & Engine Suite (`vitest run`):** **PASS** (`rc=0`, `62/62` files passed, **`592/592` tests passed**, `0` skipped, `18.3s`)
- **Production Build (`next build`):** **PASS** (`rc=0`, `7.2s` — Turbopack `0.5s`, TS `3.0s`, `8/8` routes built)
- **Playwright End-to-End Suite (`npx playwright test --workers=2`):** **PASS** (**`110/110` tests passed**, `0` failed, `0` skipped, `7.0m`)
- **Accessibility & Contrast (`@axe-core/playwright` + Token Contrast):** **PASS** (`0` critical/serious violations across light & dark schemes; button contrast `6.28:1`, text `16.00:1`, muted text `7.31:1`)
- **Full Stitch UI, Short-Viewport Layout & Postcard Export Sign-Off:** **PASS** (Clean `landing_1440.png`, `dark_1280x800.png`, `dark_1280x640_15rels.png` with 5 simultaneously visible relative cards / `-৳94,809` / unblocked stage banner / bottom-left toast, `dark_768x900.png`, `dark_390x844.png`, `dark_event_card.png`, `dark_active_career.png`, `dark_active_health.png`, `dark_family_tree.png`, `dark_life_summary.png` at `scrollTop = 0`, and `summary_postcard.png`)

---

## 2. Actual Final Command Outputs (Executed Against Final Source State)

### Static Checks, Vitest & Build
```text
=== npm.cmd run typecheck ===
> tsc --noEmit
EXIT CODE: 0 (2.6s)

=== npx.cmd eslint --max-warnings=0 ===
EXIT CODE: 0 (8.2s) — 0 errors, 0 warnings

=== npm.cmd run test ===
Test Files  62 passed (62)
     Tests  592 passed (592)
  Duration  17.57s (total 18.3s)
EXIT CODE: 0

=== npm.cmd run build ===
▲ Next.js 16.3.4 (Turbopack)
✓ Compiled successfully in 501ms
✓ Finished TypeScript in 3.0s
✓ Generating static pages using 10 workers (8/8) in 614ms
EXIT CODE: 0 (7.2s)
```

### Full Playwright E2E Suite (`npx playwright test --workers=2`)
```text
Running 110 tests using 2 workers
...
  110 passed (7.0m)
E2E EXIT CODE: 0
```

Verified highlights from [`task-3041.log`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/.system_generated/tasks/task-3041.log):
- `responsive.spec.ts:256`: Short laptop (`1280×640`) verified `relationships-scroll` keeps `>= 180px` visible height with `15` living relatives, displays `-৳94,809`, and anchors floating notification toast cleanly outside modals & stage banners.
- `ui-theme.spec.ts` contrast telemetry: `--color-on-primary on --color-primary` `6.28:1`, `--color-text-muted on --color-background` `7.31:1`, `--color-text on --color-background` `16.00:1` across both light & dark themes.
- `three-lives.spec.ts`: 3 distinct seeds (`শ্রাবণী দাস`, `পার্থ সেন`, `সিদ্দিক আহমেদ`) + zero-motion/muted-audio playthrough passed.
- `axe.spec.ts`, `bangla-fonts.spec.ts`, `phase4-theme.spec.ts`, `keyboard-life.spec.ts`, `pwa.spec.ts`, `rejection-popup.spec.ts`, `accessibility.spec.ts`, `legacy.spec.ts`, `life-summary.spec.ts`, and `phase6-personas.spec.ts` all passed with `0` failures.

---

## 3. Complete Closure Matrix (`BUG-01` – `BUG-25`)

All 25 defects catalogued in [`GAME_AUDIT_REPORT.md`](file:///C:/d/Projects/Jibon%20Niye%20Khela/GAME_AUDIT_REPORT.md) are closed and covered by automated regression checks:

| Bug ID | Closed In | Resolution Summary & Key Files | Verification Coverage |
|---|---|---|---|
| **BUG-01** | Phase 5 + Stitch | Translated chart coordinates cleanly into lower-left inset (`ctx.translate`), eliminating header text collisions on [`renderSummaryImage.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/summary/renderSummaryImage.ts). | [`phase5-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase5-ui.test.tsx), `summary_postcard.png` |
| **BUG-02** | Phase 5 + Stitch | Replaced `Martial Skill`/`Honor` & English copy with 100% Dhakaiya Bangla labels, `letterSpacing = '0px'`, Bento KPI hero, and bottom highlights ([`renderSummaryImage.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/summary/renderSummaryImage.ts), [`LifeSummary.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/LifeSummary.tsx)). | [`phase5-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase5-ui.test.tsx), [`phase5-ui-viral.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase5-ui-viral.spec.ts) |
| **BUG-03** | Phase 1 | Implemented binding `StatEffects` engine hooks (`careerAction`, `educationAction`, `jailYears`, `hospitalized`, etc.) inside [`registry.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/engine/events/registry.ts) & [`types.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/engine/types.ts). | [`phase1-integrity.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/phase1-integrity.test.ts), [`part-b-state-mutation.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/audit/part-b-state-mutation.test.ts) |
| **BUG-04** | Phase 2 | Enforced employment/student/career predicates across career, firing, NBR audit, buyer visit, and retirement events so unemployed/student runs never leak corporate cards. | [`eventHygiene.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/audit/eventHygiene.test.ts), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-05** | Phase 2 | Added `has_child`, `has_house`, `has_debt`, and spouse/child age-range predicates gating PTA, teen driving, Canada abroad, foreclosure, and grandchild events. | [`part-a-eligibility.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/audit/part-a-eligibility.test.ts), [`eventHygiene.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/audit/eventHygiene.test.ts) |
| **BUG-06** | Phase 1 | Unified atomic NPC death logging & funeral flow ([`gameStore.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/store/gameStore.ts), [`funeral.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/content/events/funeral.ts)) + living-parent checks (`father.alive` / `mother.alive`). | [`funeral-events.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/content/funeral-events.test.ts), [`family.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/family.test.ts) |
| **BUG-07** | Phase 2 | Increased event cooldown to 30 years, added `oncePerLife >= 85%` coverage, deduplicated overlapping senior/fallback events, and expanded female/context pools. | [`antiRepetition.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/antiRepetition.test.ts) |
| **BUG-08** | Phase 3 | Expanded `Religion` to 4 faiths (`islam`, `hinduism`, `christianity`, `buddhism`), centralized faith-aware kinship/funeral/marriage/death dictionaries ([`religionCopy.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/engine/religionCopy.ts)), and localized Western leaks. | [`phase3-religion-romance.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/phase3-religion-romance.test.ts), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-09** | Phase 3 | Fixed stale React closure inside [`CustomLifeModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/CustomLifeModal.tsx), auto-syncing names on gender/religion switch with strict bounds/validation. | [`phase3-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase3-ui.test.tsx) |
| **BUG-10** | Phase 2–3 | Eliminated profanity/slurs and gated male-only anatomy/garment events cleanly away from female characters. | [`part-a-eligibility.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/audit/part-a-eligibility.test.ts), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-11** | Phase 1 | Replaced empty-string interpolation with semantic fallback labels in [`template.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/engine/events/template.ts) & [`registry.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/engine/events/registry.ts). | [`event-context.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/event-context.test.ts) |
| **BUG-12** | Phase 5 + Stitch | Fixed [`LeftSidebar.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/dashboard/LeftSidebar.tsx) pinned 4-tile utility footer, shortened `"সম্পদ ও বাজার"`, and added `min-w-0`/`overflow-x-hidden` in [`GameHub.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/GameHub.tsx). | [`phase5-ui-viral.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase5-ui-viral.spec.ts), `dark_768x900.png` (`overflowPx=0`) |
| **BUG-13** | Phase 5 | Added multi-row horizontal chip wrapping (`drawRibbons`) with `+আরও Nটি` badge so ribbons never clip past canvas width `1400`. | [`phase5-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase5-ui.test.tsx), `summary_postcard.png` |
| **BUG-14** | Phase 5 + Stitch | Bound 4 non-colliding Stitch semantic series colors across SVG [`LifeChart.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/LifeChart.tsx), CSS tokens [`globals.css`](file:///C:/d/Projects/Jibon%20Niye%20Khela/app/globals.css), and [`renderSummaryImage.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/summary/renderSummaryImage.ts): `#F43F5E` (স্বাস্থ্য), `#FBBF24` (সুখ), `#38BDF8` (বুদ্ধি), `#C084FC` (চেহারা). | [`phase5-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase5-ui.test.tsx), [`phase5-ui-viral.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase5-ui-viral.spec.ts) |
| **BUG-15** | Phase 1 | Enforced 2.5s request timeout + automatic local fallback circuit breaker in [`contentOrchestrator.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/ai/contentOrchestrator.ts) and UI busy indicator. | [`generating-state.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/generating-state.spec.ts), [`hybrid-engine.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/hybrid-engine.spec.ts) |
| **BUG-16** | Phase 1 | Added `!isJailed()`, `age >= 18` bank loan gates, gym/cinema minimum age checks, and crime age tiering across `education.ts`, `finance.ts`, `crime.ts`, `gameStore.ts`. | [`prison.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/prison.test.ts), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-17** | Phase 4 | Required strict degree completion (`hasCompletedEducation`) before degree-gated careers unlock ([`career.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/engine/events/categories/career.ts)). | [`phase4-career-education.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/phase4-career-education.test.ts) |
| **BUG-18** | Phase 4 | Separated SSC (`high`) & HSC (`hsc`) stages, added 5 Dhaka colleges + 14 universities + Postgraduate `graduate` stage, Arts/Media jobs (`film_director`, etc.), and 100% 3–5 tier promotion ladders across all 44 careers + 6 proactive [`MilestoneModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/MilestoneModal.tsx) prompts. | [`phase4-milestones.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase4-milestones.spec.ts), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-19** | Phase 1 | Split `left-tab-assets-buy` (`market`) vs `left-tab-assets-bank` (`bank`) directly into sub-tabs inside [`ActiveMenu.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/ActiveMenu.tsx) & [`LeftSidebar.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/dashboard/LeftSidebar.tsx). | [`phase1-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase1-ui.test.tsx), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-20** | Phase 3 | Localized all raw English strings (`old age`, `health complications`, traits, offense names, system messages) into natural Dhakaiya Bangla. | [`phase3-religion-romance.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/phase3-religion-romance.test.ts), `summary_postcard.png` |
| **BUG-21** | Phase 3 | Filtered living partners, introduced explicit [`WeddingTierModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/WeddingTierModal.tsx) ceremony selection, and tracked per-partner romance drama cleanly. | [`romance-flow.test.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/engine/romance-flow.test.ts), [`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts) |
| **BUG-22** | Phase 3–5 | Scrubbed typos (`মyধ্যে`, `সোভাব`, `সোদ`), normalized numerals, and enforced `letterSpacing: 0` + `tabular-nums` in [`globals.css`](file:///C:/d/Projects/Jibon%20Niye%20Khela/app/globals.css). | [`bangla-fonts.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/bangla-fonts.spec.ts) |
| **BUG-23** | Phase 5 | Guarded all Reset buttons behind [`reset-confirm-modal`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/GameHub.tsx) and added `"সেভ লোড করো"` on empty state. | [`phase5-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase5-ui.test.tsx), [`phase5-ui-viral.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase5-ui-viral.spec.ts) |
| **BUG-24** | Phase 5 | Replaced blocking full-screen toast backdrops with non-blocking floating top-center toasts (`dismiss-message`, `dismiss-rejection`). | [`rejection-popup.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/rejection-popup.spec.ts), [`phase5-ui.test.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/ui/phase5-ui.test.tsx) |
| **BUG-25** | Phase 1 | Split Vitest `node` / `jsdom` workspace pools (`vitest.config.*`), bringing full unit suite reliably down to ~51.6s with zero worker timeouts. | `vitest run` (`62/62` files, `592/592` tests) |

---

## 4. Phase 6 Stitch Dark Glassmorphism & Persona Sign-Off Evidence

### Stitch UI Integration Summary (`Phase 6` + Full Stitch Overhaul)
Applied across [`globals.css`](file:///C:/d/Projects/Jibon%20Niye%20Khela/app/globals.css), [`LandingPage.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/marketing/LandingPage.tsx), [`LeftSidebar.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/dashboard/LeftSidebar.tsx), [`RightRail.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/dashboard/RightRail.tsx), [`TimelineStream.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/dashboard/TimelineStream.tsx), [`StickyHeader.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/StickyHeader.tsx), [`ControlDeck.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/ControlDeck.tsx), [`GameHub.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/GameHub.tsx), [`EventCard.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/dashboard/EventCard.tsx), [`FamilyTreeModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/FamilyTreeModal.tsx), [`RelationsSheet.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/RelationsSheet.tsx), [`RelationshipModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/RelationshipModal.tsx), [`ProfileSheet.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/ProfileSheet.tsx), [`SettingsPanel.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/SettingsPanel.tsx), [`CustomLifeModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/CustomLifeModal.tsx), [`PauseMenu.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/PauseMenu.tsx), [`ShortcutsModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/ShortcutsModal.tsx), [`WeddingTierModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/WeddingTierModal.tsx), [`HeirOffer.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/HeirOffer.tsx), [`ActiveMenu.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/ActiveMenu.tsx), [`LifeChart.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/LifeChart.tsx), [`LifeSummary.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/LifeSummary.tsx), and [`renderSummaryImage.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/summary/renderSummaryImage.ts):

- **Landing & Theme Tokens:** Unified [`LandingPage.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/marketing/LandingPage.tsx) on Warm Paper `#FAF7F2`, Studio Emerald `#096E4B`, Shonar Marigold accents, and an embedded Stitch Dark Glassmorphism Chronicle Preview frame. Dark mode uses Deep Obsidian Charcoal (`#151310` / `#211F1C` / `#2C2A26`), Living Emerald `#4EDEA3`, and Shonar Marigold `#FFB95F`.
- **Dashboard, Quick Access & Family Tree:** Added Mobile Quick Access Pills inside mobile `<main>` (`স্বাস্থ্য ও জিম`, `ধাপ্পাবাজি`, `ফ্যামিলি ট্রি`), multi-generation Stitch [`FamilyTreeModal.tsx`](file:///C:/d/Projects/Jibon%20Niye%20Khela/components/game/FamilyTreeModal.tsx) (`family-lineage-btn` in `RightRail` and `RelationsSheet`) with click-to-interact relative inspection, and automatic scroll-to-top (`scrollTop = 0`) on character death in `GameHub.tsx`.
- **All 6 Inner Tabs + Centered Event Card:** Upgraded all 6 tabs inside `ActiveMenu.tsx` with tab-tinted header icon tiles, 2-column Bento grids, 4-stat summary tiles (`HealthTab`), crimson Prison Lockdown hero (`CrimeTab`), 3-KPI Finance header (`AssetsTab`), and career ladders (`CareerTab`); upgraded `EventCard.tsx` with centered hero illustration badge and `<kbd>` legend bar.
- **Audit Polish & Bangla Cleanup:** Eliminated `ProfileSheet.tsx:57` unused warning (now `0` warnings across repo), normalized `"কর্মফল"` & gender-neutral `"উত্তরাধিকারের সম্পদ"`, localized `SUBJECTS` major names inside [`renderSummaryImage.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/lib/summary/renderSummaryImage.ts) (`ইঞ্জিনিয়ারিং / বিজ্ঞান` instead of raw `stem`), and removed `uppercase tracking-wider/widest` on Bangla labels so vowel signs & conjuncts render smoothly.

### 4-Persona E2E Flows ([`phase6-personas.spec.ts`](file:///C:/d/Projects/Jibon%20Niye%20Khela/tests/e2e/phase6-personas.spec.ts))
1. **Persona 1 (Male, Muslim — `তানভীর মজুমদার`):** SSC Science → Notre Dame → BUET STEM → Graduate Convocation → Software Engineer → `আকদ ও ওলিমা` Marriage → Toyota Corolla Purchase → Natural Death + `মরহুম / পরলোকগত` End-of-Life + valid `1400×960` PNG export (**PASS**, `47.6s`).
2. **Persona 2 (Female, Hindu — `অমৃতা সেনগুপ্ত`):** SSC Arts → Holy Cross → Dhaka University Arts → Film Director (`film_director`) → Hindu Wedding (`সাতপাক`) → Zero male/Muslim leaks verified + valid `1400×960` PNG export (**PASS**, `38.0s`).
3. **Persona 3 (Male, Christian):** Commerce → IBA → Business Career + 18+ Bank Loan → Church Wedding → Christian End-of-Life (**PASS**, `54.2s`).
4. **Persona 4 (Female, Buddhist):** Jail guardrails block job application → Rehabilitation & fastfood career → Buddhist Funeral (`পরলোকগত`, zero Muslim/Hindu cremation leaks) → Heir Continuation (`সুকন্যা বড়ুয়া`, Age 24) (**PASS**, `23.2s`).

### Visual Inspection Artifacts Verified (`read_file` Inspected)
- [`landing_1440.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/landing_1440.png) — Warm Studio Emerald landing page with Stitch Dark Glassmorphism chronicle preview frame.
- [`dark_1280x800.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_1280x800.png) — 3-region Stitch Dark Glassmorphism dashboard, stage progress bar, chronicle stream cards, `RightRail` social metrics, and `ফ্যামিলি ট্রি দেখো` trigger.
- [`dark_1280x640_15rels.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_1280x640_15rels.png) — Short laptop viewport (`1280×640`) with `15` living relatives rendering 5 simultaneous visible cards cleanly without squishing, `-৳94,809` semantic debt badge, non-truncated stage subtitle, and bottom-left toast.
- [`dark_768x900.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_768x900.png) — Clean 2-column Tablet layout with pinned `LeftSidebar` & utility dock.
- [`dark_390x844.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_390x844.png) — Compact Mobile layout showing Quick Access pills, Chronicle cards, glowing Emerald CTA & 4-tab `ControlDeck`.
- [`dark_event_card.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_event_card.png) — Centered Stitch hero icon tile Dilemma card with `<kbd>` shortcut bar and `54px+` choices.
- [`dark_active_career.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_active_career.png) & [`dark_active_health.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_active_health.png) — ActiveMenu Bento layouts (4-stat summary strip + 4 tinted health/lifestyle cards + remaining budget badge).
- [`dark_family_tree.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_family_tree.png) — Multi-generation visual Family Tree (`FamilyTreeModal`) with grandparent, parent, highlighted player hero + spouse/child layers and interactive chat buttons.
- [`dark_life_summary.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/dark_life_summary.png) — Auto-scrolled top Memorial Hero (`scrollTop = 0`), 2-column `LifeChart` (2×2 non-clipping legend) & ribbons Bento grid, highlights, and social preview.
- [`summary_postcard.png`](file:///C:/Users/HP/.gemini/antigravity/brain/d17f32f1-bf7c-405d-a0e4-03ce52220400/scratch/verify_shots/summary_postcard.png) — Clean `1400×960` PNG postcard with zero English leaks (`স্নাতক · ইঞ্জিনিয়ারিং / বিজ্ঞান`), wrapped ribbons (`৭ / ১১টি অর্জিত`), and distinct stat series.
