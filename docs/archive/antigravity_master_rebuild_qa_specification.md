# INSTRUCTION.md — Jibon Niye Khela: Industry-Grade Rebuild & Polish Specification

**Target Agent:** Antigravity (AI Software Engineer)  
**Source of Truth:** `GAME_AUDIT_REPORT.md` (25 verified bugs: `BUG-01`–`BUG-25`), `AGENT.md`, `DESIGN.md`, `TESTING.md`  
**Product Goal:** Transform **Jibon Niye Khela** from a Pre-Alpha prototype (`3.9/10`) into a **bug-free, commercially polished, highly addictive Dhakaiya Bangla life simulator** where players can realistically become whatever they dream of, with zero logic paradoxes, zero misgendering, zero faith mismatches, and viral-ready UI/share cards.

---

## 0. Non-Negotiable Engineering Rules

1. **Respect `AGENT.md` Architecture:**
   - All game rules stay pure TypeScript inside `lib/engine/` (zero React/DOM imports).
   - All randomness MUST flow through `makeRng()` (`lib/engine/rng.ts`) — zero raw `Math.random()`.
   - Maintain $0 Vercel Hobby tier compatibility, offline-first PWA, and zero "BitLife" trademark strings anywhere in code, copy, or metadata.
   - Maintain backward-compatible save migrations in `lib/save/schema.ts` whenever `Character` schema changes (bump `schemaVersion`).
2. **Engine-First, Gate-Gated Execution:**
   - Execute **Phases 1 through 6 strictly in order**.
   - **Do NOT start the next phase** until every item in the current phase's **Gate** passes with real terminal/Playwright output.
   - Every fixed bug (`BUG-01`–`BUG-25`) MUST have a dedicated permanent regression test in `tests/`.
3. **Zero Silent Placeholders:**
   - Never fall back to generic filler outcomes like `"এই সিদ্ধান্তে তোর দিনডা একটু আরাম আর মজায় গেল—হাছা কাহিনি!"`.
   - Zero raw English strings anywhere in player-facing UI, logs, death reasons, trait chips, or exported images.

---

## Phase 1 — Core Engine Integrity, Binding Outcomes & Guardrails
**Fixes:** `BUG-03`, `BUG-06`, `BUG-15`, `BUG-16`, `BUG-25`

### 1.1 Fix Vitest Worker Timeouts First (`BUG-25`)
Before refactoring, make tests fast and deterministic:
- Update `vitest.config.ts` so pure logic tests (`tests/engine/**`, `tests/audit/**`, `lib/**`) run in `environment: 'node'`, reserving `jsdom` strictly for `tests/ui/**` and `components/**` via `environmentMatchGlobs`.
- Confirm `npm run test` runs cleanly with **0 worker timeout errors**.

### 1.2 Upgrade `StatEffects` into Binding State Mutations (`BUG-03`)
In `lib/engine/types.ts` (`StatEffects`) and `lib/engine/events/registry.ts` (`resolveEventChoice`), add structured, real engine side-effects so narrative outcomes **actually mutate the world**:

```ts
export interface StatEffects {
  // Existing numeric & flag mutations...
  health?: number;
  happiness?: number;
  smarts?: number;
  looks?: number;
  money?: number;
  fame?: number;
  karma?: number;
  addTrait?: string;
  removeTrait?: string;
  addFlag?: string;
  removeFlag?: string;
  bond?: { role: RelationshipRole; delta: number };
  addAsset?: string;
  removeAsset?: string;

  // NEW: Binding Life-State Transitions
  careerAction?:
    | { type: 'fire'; reasonBn: string }
    | { type: 'promote' }
    | { type: 'demote' }
    | { type: 'retire' }
    | { type: 'assign'; jobId: string };
  educationAction?:
    | { type: 'expel'; reasonBn: string }
    | { type: 'gpaDelta'; delta: number };
  legalAction?:
    | { type: 'jail'; years: number; offenseBn: string }
    | { type: 'fine'; amount: number };
  healthAction?:
    | { type: 'hospitalize'; cost: number; conditionBn: string };
  familyAction?:
    | { type: 'divorce' }
    | { type: 'adoptChild' }
    | { type: 'killRelation'; role: RelationshipRole; causeBn: string };
}
```

- Wire `resolveEventChoice()` in `lib/engine/events/registry.ts` to execute these transitions via the existing pure engine functions (`fireFromJob`, `promoteInCareer`, `expelFromSchool`, `imprisonCharacter`, etc.).
- Audit every existing event in `content/events/*` and `content/bangla/fallback-events/*` whose outcome text mentions firing, promotion, expulsion, jail, bankruptcy, or death — attach the corresponding binding action (or rewrite the outcome if it's purely comedic).
- **Record visual deltas** on every `LifeEventLogEntry` (`deltas?: Array<{ labelBn: string; value: string; tone: 'good' | 'bad' | 'neutral' }>`) so the UI renders crisp stat/status chips (`স্বাস্থ্য -12`, `চাকরি শেষ`, `৳-5,000`) directly on the chronicle card.

### 1.3 Centralize NPC Death & Eliminate Dead-NPC Paradoxes (`BUG-06`)
- In `lib/engine/family.ts`, unify NPC death + religious funeral logging into **one single atomic entry** per deceased NPC (eliminating the duplicate `52✗ মারা গেছে` + `52· গতাইলা` logs).
- Add pure helper predicates in `lib/engine/events/eligibility.ts`:
  - `hasLiving(c, role)` — true only if at least one `Relationship` with that role has `alive === true`.
  - `hasDeceased(c, role)` — true only if at least one `Relationship` with that role has `alive === false`.
  - `isEmployed(c)` — `Boolean(c.career.jobId && !c.flags.includes('retired'))`.
  - `hasChildInAgeRange(c, min, max)` — checks actual living children's ages (`c.age - child.bornAtPlayerAge` or `child.age`).
  - `hasGrandchild(c)` — checks living grandchildren.
  - `hasActiveLoan(c)` — `(c.finance?.loanBalance ?? 0) > 0`.
  - `hasAssetCategory(c, category)` — checks `c.assets`.
- Fix `lib/engine/events/template.ts` (`renderTemplate`) and `lib/engine/events/registry.ts` (`buildEventNames`) (`BUG-11`):
  - Never allow empty string `""` to bypass fallback labels. Use `(names[key] && names[key].trim().length > 0) ? names[key] : FALLBACK_LABELS[key]`.
  - If an event requires a specific `{{father}}`, `{{mother}}`, `{{spouse}}`, or `{{university}}` token, its eligibility check MUST require that entity to exist and be alive (unless explicitly a posthumous event).

### 1.4 Enforce Strict Action Guardrails (`BUG-16`, `BUG-19`)
Fix all bypassed actions in `lib/store/gameStore.ts`, `lib/engine/finance.ts`, `lib/engine/events/categories/crime.ts`, and `lib/engine/events/categories/education.ts`:
- **Jail Lock:** When `isJailed(character)` is true, block `studyHarder`, `enrollUniversity`, `applyForJob`, `takeLoan`, `doGymWorkout`, `watchMovie`, `buyAsset`, and `date`. Only allow Prison actions (`lib/engine/prison.ts`) and `ageUp`.
- **Age Gates:**
  - `doGymWorkout`: `age >= 14`
  - `watchMovie` / Cinema solo: `age >= 10`
  - `takeLoan` / Bank Credit: `age >= 18`
  - `CRIMES` in `crime.ts`: add `minAge` per crime tier (e.g., Pickpocket/Shoplifting `12+`, Bike Theft/Fraud `16+`, Jewelry Heist / Land Deed Forgery / Syndicate Extortion `18+`).
- **Crime Return Semantics (`crime.ts:97`, `gameStore.ts:1746`):**
  - Never set `in_jail` flag when `sentenceYears <= 0`.
  - Return `{ ok: false, arrested: true, message }` on arrest so toasts style it as an error/danger notification, never a success toast.
- **Asset Purchase Bug Fix (Persona 1 Scooter Bug):** Trace the `"কিনো"` handler in `ActiveMenu.tsx` / `gameStore.ts` where purchasing `হোন্ডা ডায়ো স্কুটার` closed the modal without deducting cash or adding the asset — fix state update and display an explicit confirmation/insufficient-funds toast.
- **Separate Assets & Bank Routes (`BUG-19`):** In `LeftSidebar.tsx`, pass distinct sub-tabs (`onOpenActions('assets', 'market')` vs `onOpenActions('assets', 'bank')`) and render dedicated Market vs. Bank & Loans views.

### 1.5 AI Endpoint Circuit Breaker (`BUG-15`)
In `lib/ai/contentOrchestrator.ts`:
- Enforce a strict **`2500ms` AbortController timeout** on `POST /api/generate-event`.
- Add a **session-level circuit breaker**: if `/api/generate-event` returns `503` (or `500`/`401` unconfigured), trip `aiDisabledForSession = true` and immediately serve from the local engine in `< 5ms` for the rest of the session — eliminating the 5–18s turn lag on Vercel.

### Gate 1 (Must Pass Before Phase 2)
- [ ] `npm run test` exits `0` with **0 worker timeouts** (`BUG-25`).
- [ ] Unit tests prove: firing event clears `career.jobId`; expulsion event clears `education.enrolled`; arrest sets `in_jail` only when `sentenceYears > 0` (`BUG-03`).
- [ ] Unit tests prove: jailed characters cannot study/work/take loans; age-1 baby cannot use Gym/Cinema; age-16 minor cannot take loans; age-10 child cannot commit 18+ crimes (`BUG-16`).
- [ ] Unit tests prove: dead NPC generates exactly **1** log entry and never passes `hasLiving()` or renders blank `""` template strings (`BUG-06`, `BUG-11`).

---

## Phase 2 — Event Pool Overhaul, Strict Preconditions & Anti-Repetition
**Fixes:** `BUG-04`, `BUG-05`, `BUG-07`, `BUG-10`, `BUG-11`

### 2.1 Mandatory Event Precondition Tagging (`BUG-04`, `BUG-05`)
Audit and tag **100% of the 451 `EVENT_REGISTRY` events + 162 `ALL_FALLBACK_EVENTS`**:
1. **Career / Office / Corporate Events:** Must include `predicate: (c) => isEmployed(c)` (plus specific `jobCategory` / `minTenure` for Sergeant promotion, 10-year trophy, foreign buyer dinner, corporate boss, retirement).
2. **Business / Startup / Tax Audit (NBR) Events:** Must require `hasBusiness` or `money >= 50000` or `isEmployed(c)`.
3. **Romance / Spouse / Marriage Events:** Must require `relationshipState: ['married']` or `['dating']` (never fire wife/husband/sex-life events on single players).
4. **Parenting / Child / Grandchild Events:**
   - PTA / School kid events → `hasChildInAgeRange(c, 5, 16)`
   - Teen driving / Canada university events → `hasChildInAgeRange(c, 16, 25)`
   - Grandchildren events → `hasGrandchild(c)`
5. **Parent / Elder Care / Inheritance Events:**
   - Father phone call, Hajj/Pilgrimage, shop work, falling down stairs → `hasLiving(c, 'father')`
   - Inheritance land dispute → `hasDeceased(c, 'father')` AND `oncePerLife: true`
6. **Asset / Loan / Stock Crash Events:**
   - Flat foreclosure / neighbor flat fight → `hasAssetCategory(c, 'property')` / `hasActiveLoan(c)`
   - Stock / Crypto crash → `hasInvestment` or `money >= 25000`
   - Zamindar house renovation → `money >= 100000` AND `oncePerLife: true`

### 2.2 Eliminate Event Repetition (`BUG-07`)
- Set **`oncePerLife: true`** on all unique narrative/set-piece events (at least **85%+** of `EVENT_REGISTRY` and `ALL_FALLBACK_EVENTS`: e.g., guitar, pottery, zamindar house, inheritance split, old radio, scuba diving, park incident, pilgrimage, retirement, 10-year trophy, Canada admission).
- Increase `EVENT_COOLDOWN_YEARS` in `lib/engine/events/registry.ts` from `15` to **`30`** for the few genuinely repeatable mundane slice-of-life events (e.g., Dhaka traffic, monsoon rain, winter pitha, load-shedding).
- Add a **`recentEventIds` Set** persisted in `Character` so `oncePerLife` events can **never** fire twice across a single life (even across save/reload).

### 2.3 Clean Up Gender, Profanity & Western Leaks (`BUG-10`)
- **Zero Slurs / Gross Vulgarity:** Remove all profanity/slurs (`বোকাচোদা`, `বালের বিজনেস`, `জিউইশ ওয়ার`, `হস্তমৈথুন`, `অন্ডকোষ`, `ড্রেনের গু-মুত`, `প্যান্টের চেইন`). Replace with **sharp, hilarious, street-smart Dhakaiya Bangla wit** that feels like a blockbuster Bangladeshi comedy—PG-13/teen-safe so players can stream it on YouTube/Facebook and share screenshots without embarrassment.
- **Remove Western/BitLife Leaks:** Replace US Jury Duty (`ad_jury_duty`), Attic (`অ্যাটিক`), Sourdough bread (`সুরডোভ রুটি`), Murphy Radio (`মারফি রেডিও`), Squirrel statue (`কাঠবিড়ালীর মূর্তি`) with iconic Dhaka/Bangladesh cultural equivalents (e.g., শালিস/ভোটার তালিকা, চিলেকোঠা, ডালগোনা কফি/ভাপা পিঠা, পুরান ফিলিপস রেডিও, পিতলের কলসি).
- **Gender-Aware Copy Engine:**
  - Create `lib/engine/localize.ts` with a gender & religion interpolation dictionary (`{{youth}}` → `পোলা`/`মাইয়া`, `{{title}}` → `ভাই`/`আপু`, `{{attire}}` → `লুঙ্গি`/`শাড়ি`, `{{grandparent}}` → `দাদু`/`দাদী`, `{{elder_spouse}}` → `বুড়ি`/`বুড়া`).
  - Tag gender-specific events strictly (`gender: 'male'` or `gender: 'female'`) and write **at least 40+ authentic female-protagonist events** across childhood, teen, university, career, and family stages so playing as a female character feels 100% tailored and rich.
  - Eliminate all generic fallback outcome strings (`"এই সিদ্ধান্তে তোর দিনডা একটু আরাম আর মজায় গেল—হাছা কাহিনি!"`)—every single choice must have a bespoke, witty outcome line.

### Gate 2 (Must Pass Before Phase 3)
- [ ] **CI Event Hygiene Test (`tests/audit/eventHygiene.test.ts`):**
  - Assert **0** occurrences of banned profanity/slurs/Western tokens (`jury`, `attic`, `বোকাচোদা`, `বালের`, `জিউইশ`, `প্যান্টের চেইন`).
  - Assert **0** `gender: 'any'` events contain male-only tokens (`লুঙ্গি`, `দাদু`, `বুড়ি`, `ভদ্র পোলা`, `ভাইয়া`, `বউ`).
  - Assert **≥ 85%** of events have `oncePerLife: true`.
  - Assert **100%** of career/family/asset/loan-keyword events have an explicit `predicate`, `requiredFlags`, or `relationshipState`.
- [ ] **200-Life Headless Audit:** Simulate 50 Male-Muslim, 50 Female-Hindu, 50 Male-Christian, 50 Female-Buddhist lives (including 50 intentionally unemployed/single lives):
  - **0** unemployed characters receive office/firing/NBR events.
  - **0** single/childless characters receive spouse/child/grandchild events.
  - **0** dead NPCs appear in living-NPC events.
  - **0** `oncePerLife` events fire twice in the same life.

---

## Phase 3 — 4-Religion Localization, Identity Sync & Zero English Leaks
**Fixes:** `BUG-08`, `BUG-09`, `BUG-20`, `BUG-21`, `BUG-22`

### 3.1 Expand to 4 Religions with Authentic Cultural Dictionaries (`BUG-08`)
- Update `Religion` in `lib/engine/types.ts`:
  ```ts
  export type Religion = 'islam' | 'hinduism' | 'christianity' | 'buddhism';
  ```
- Create `lib/engine/religionCopy.ts` as the **single source of truth** for all faith-sensitive terms:

| Concept | Islam (`islam`) | Hinduism (`hinduism`) | Christianity (`christianity`) | Buddhism (`buddhism`) |
|---|---|---|---|---|
| **Father / Mother** | আব্বা / আম্মা | বাবা / মা | বাবা / মা | বাবা / মা |
| **Worship Place** | বায়তুল মোকাররম / পাড়ার মসজিদ | ঢাকেশ্বরী মন্দির / কালীমন্দির | তেজগাঁও গির্জা | ধর্মরাজিক বৌদ্ধ বিহার |
| **Pilgrimage** | হজ ও ওমরাহ | তীর্থযাত্রা (কাশী/গয়া) | জেরুজালেম / ভ্যাটিকান তীর্থ | বুদ্ধগয়া ও লুম্বিনী তীর্থ |
| **Wedding Venue** | কাজী অফিস / কমিউনিটি সেন্টার | বিয়ের মণ্ডপ / সাতপাক | গির্জা (চার্চ ওয়েডিং) | বৌদ্ধ বিহার ও সামাজিক অনুষ্ঠান |
| **Wedding Ritual** | আকদ ও ওলিমা | শুভদৃষ্টি ও মালাবদল | আংটি বদল ও শপথ | মঙ্গলসূত্র ও আশীর্বাদ |
| **Divorce Term** | তালাক / বিচ্ছেদ | বিবাহ বিচ্ছেদ | বিবাহ বিচ্ছেদ | বিবাহ বিচ্ছেদ |
| **Death / Funeral** | আজিমপুর কবরস্থানে জানাজা ও দাফন | পোস্তগোলা শ্মশানে শেষকৃত্য ও দাহ | খ্রিস্টান কবরস্থানে প্রার্থনা ও সমাধি | বৌদ্ধ রীতিতে অন্ত্যেষ্টিক্রিয়া |
| **Deceased Title** | মরহুম / পরলোকগত | স্বর্গীয় / পরলোকগত | পরলোকগত | পরলোকগত |
| **End-of-Life Money Label** | ওপারে যাওয়ার আগে হাতে-গণা টাকা | ওপারে যাওয়ার আগে হাতে-গণা টাকা | ওপারে যাওয়ার আগে হাতে-গণা টাকা | ওপারে যাওয়ার আগে হাতে-গণা টাকা |

- Add authentic Bangladeshi name banks (first + surnames, male + female) for **Christianity** (e.g., গমেজ, রোজারিও, কস্তা, ডি'ক্রুজ, পেরেরা) and **Buddhism** (e.g., বড়ুয়া, চাকমা, মারমা, তঞ্চঙ্গ্যা, সিংহ).
- Refactor `rank.ts`, `LifeSummary.tsx`, `romance.ts`, `family.ts`, and `funeral.ts` to read exclusively from `religionCopy.ts`.

### 3.2 Fix Custom Life Modal Stale Closure & Validation (`BUG-09`)
In `components/game/CustomLifeModal.tsx`:
- Pass the **new** `(nextGender, nextReligion)` arguments directly into `randomizeName(nextGender, nextReligion)` inside `onClick` handlers (never reading stale React state).
- Trigger `randomizeName` automatically when **either** Gender OR Religion changes (unless the user has manually typed a custom name).
- Add all 4 religion pills (`ইসলাম`, `হিন্দুধর্ম`, `খ্রিস্টধর্ম`, `বৌদ্ধধর্ম`).
- Enforce real validation: non-empty trimmed name (`minLength={2}`, `maxLength={32}`), clamped `birthYear` (`1980`–`2026`), and unified Bangla numeral formatting via `toBanglaDigits()`.

### 3.3 100% Bangla Localization & Typo Sweep (`BUG-20`, `BUG-22`)
- Create `lib/ui/bnFormat.ts`:
  - `toBanglaDigits(n)` for consistent Bangla numerals everywhere (or strict consistent format across all counters like `(১/২)`).
  - `CAUSE_OF_DEATH_BN`: map every engine death key (`old_age` → `বার্ধক্যজনিত মৃত্যু`, `health_complications` → `শারীরিক জটিলতা`, `accident` → `দুর্ঘটনা`, `crime` → `অপরাধজনিত সহিংসতা`).
  - `TRAIT_LABEL_BN`: map every trait ID (`creative` → `সৃজনশীল`, `sunbeam` → `হাসিখুশি`, `ambitious` → `উচ্চাকাঙ্ক্ষী`, `stargazer` → `স্বপ্নবাজ`, etc.).
  - `OFFENSE_LABEL_BN`: map every crime ID (`racket` → `চাঁদাবাজি`, etc.).
- Fix all reported typos across the codebase (`মyধ্যে` → `মধ্যে`, `সোভাব` → `স্বভাব`, `সোদ` → `সুদ`, `হেডহুইন্টার` → `হেডহান্টার`, `ক্লিন্ডার` → `ক্লায়েন্ট`, `অক্সিজেন সিল্ক` → `অক্সিজেন সিলিন্ডার`, `বেকার বইসা আছত` → `বেকার বইসা আছোস`, `রমন` → `রমনা`, Notre Dame College → `মতিঝিল`).

### 3.4 Fix Romance & Marriage Mechanics (`BUG-21`)
- Filter `romanticPartners` by `r.alive === true` in `ActiveMenu.tsx` and `romance.ts`.
- Fix spouse badge to display `বউ` (if partner is female) or `স্বামী` (if partner is male) — never `"বউ / স্বামী"`.
- Add a **Wedding Tier Selection Modal** on marriage proposal (Simple Court/Registry `৳5,000`, Traditional Family Ceremony `৳50,000`, Grand Convention Hall `৳2,50,000`) showing exact cost before deducting.
- Prevent accidental polygamy: if already married, dating another person explicitly flags as an **Affair / পরকীয়া** with discovery/divorce risk and Karma penalty.

### Gate 3 (Must Pass Before Phase 4)
- [ ] Custom Life modal tests pass: switching Gender or Religion immediately updates the preview name to match both; empty name and `birthYear: 1500` are rejected (`BUG-09`).
- [ ] Static + runtime audit confirms **0** Islamic-only strings appear in Hindu, Christian, or Buddhist playthroughs (`BUG-08`).
- [ ] Zero raw English strings (`old age`, `health complications`, `School is out`, `sunbeam`, `creative`, `Martial Skill`, `Honor`, `coins`, `racket`) appear in any rendered DOM text (`BUG-20`).

---

## Phase 4 — Addictive Progression, Milestone Modals & Realistic Bangladesh Career Tree
**Fixes:** `BUG-17`, `BUG-18` + Commercial Retention Loop

### 4.1 Proactive Lifecycle Milestone Modals ("The Guided Addiction Loop")
Add a `pendingMilestones: MilestoneModal[]` queue in `lib/store/gameStore.ts`. Whenever `ageUpAsync()` crosses a major life transition, pause normal turn flow and pop an interactive, celebratory decision card:
1. **Age 6 — Primary School Admission:** Choose school tier (Govt Primary vs. Private English/Bangla Medium).
2. **Age 15 — SSC Department Choice (Huge Bangladesh Hook!):** Pick **বিজ্ঞান (Science)**, **ব্যবসায় শিক্ষা (Commerce)**, or **মানবিক (Arts)** — gates future university majors and careers!
3. **Age 17 — SSC Result & HSC College Admission:** Display GPA (e.g., `GPA 5.00 — গোল্ডেন এ+!`) and let the player apply to real Dhaka colleges (Notre Dame College — Motijheel, Viqarunnisa Noon — Baily Road, Dhaka College — New Market, Holy Cross, Rajuk Uttara).
4. **Age 19 — HSC Result & Life Crossroads:** Interactive modal with 4 clear paths:
   - **বিশ্ববিদ্যালয়ে ভর্তি হও** (BUET, DMC, DU, IBA, NSU/BRACU, National Univ — gated by SSC/HSC group & Smarts)
   - **চাকরি খোঁজো** (Opens Job Board directly)
   - **নিজের ব্যবসা শুরু করো** (Opens Business Startup)
   - **বিদেশে যাওয়ার চেষ্টা করো** (Study/Work abroad track)
5. **University Graduation (Age 23–24) — Convocation Modal:**
   - Degree-accurate celebration copy (MBBS → `ডাক্তার সাহেব!`, BUET → `ইঞ্জিনিয়ার সাহেব!`, Law → `ব্যারিস্টার/উকিল সাহেব!`, Business → `কর্পোরেট বস!`, Arts → `শিল্পী ও বুদ্ধিজীবী!`).
   - Actionable buttons: **পছন্দের চাকরিতে আবেদন করো** (filtered to their degree!), **মাস্টার্স / বিসিএস প্রস্তুতি নাও**, or **ব্যবসা শুরু করো**.
6. **Age 60 — Retirement & Legacy Planning:** Choose to Retire with Pension, Continue Consulting, or Write a Will (`উইল তৈরি করো`).

### 4.2 Fix Education Pipeline & Dynamic Classmates (`BUG-17`, `BUG-18`)
- Split `high` (SSC, Ages 15–17) and `hsc` (College, Ages 17–19) cleanly in `lib/engine/events/categories/education.ts`.
- Remove the nonsensical `"নামকরা ব্যাচেলর"` badge from Primary/High schools — use proper stage badges (`প্রাথমিক বিদ্যালয়`, `উচ্চ বিদ্যালয়`, `কলেজ`, `বিশ্ববিদ্যালয়`).
- Enable the **`graduate` (Master's / MBA / FCPS / LLM / PhD)** stage with full UI enrollment after undergrad graduation.
- **Fix `isJobEligible()` (`career.ts:258-268`):** Require `character.education.completedStages.includes(req)` (or `graduated === true` for current stage) so 1st-year university students cannot get hired as Doctors or Senior Engineers before graduating!
- **Sync Classmates/Coworkers:** When transitioning from School → College → University → Career, transition old classmates to `former_classmate` (aging with the player) and generate fresh age-matched University classmates / Office coworkers so 16-year-olds never linger in the University panel.

### 4.3 Aspirational Bangladesh Career, Business & Ambition System (`BUG-18`)
Make players feel they can **become anything they want**:
- **Expand `JOB_BOARD` to 35+ Bangladeshi Careers**, covering **all 5 majors** (including dedicated `major_arts` careers: `সাংবাদিক (Journalist)`, `চলচ্চিত্র পরিচালক (Film Director)`, `সংগীতশিল্পী (Musician)`, `গ্রাফিক ডিজাইনার`, `কনটেন্ট ক্রিয়েটর / ইউটিউবার`, `বিসিএস প্রশাসন ক্যাডার`, `বিসিএস পুলিশ ক্যাডার`, `ফ্রিল্যান্সার`, `ব্যাংকার`, `গাড়্মেন্টস মার্চেন্ডাইজার`).
- **100% Ladder Coverage:** Give **every single job** a 3-to-5 tier `CAREER_LADDERS` progression with title upgrades, salary raises, and promotion notifications.
- **Rebalance BDT Economy:** Scale salaries, tuition, living costs, and assets to authentic BDT (e.g., entry job `৳18,000/mo` → senior/CEO `৳4,50,000/mo`; add realistic annual living cost + housing rent/EMI upkeep so wealth building feels earned and addictive).
- **Life Ambitions ("জীবনের স্বপ্ন"):** Let players optionally pick a dream at Age 15+ (e.g., *কোটিপতি ব্যবসায়ী*, *বিসিএস ক্যাডার*, *বিখ্যাত ডাক্তার*, *সুপারস্টার*, *সুখী পরিবার*, *আন্ডারওয়ার্ল্ড ডন*) tracked in `RightRail` with a progress bar and special end-of-life Ribbon!

### Gate 4 (Must Pass Before Phase 5)
- [ ] Unit tests prove: enrolled-but-ungraduated undergrad cannot apply for MBBS/Engineering/Law degree jobs (`BUG-17`).
- [ ] Unit tests prove: `major_arts` unlocks ≥ 4 dedicated careers; **100%** of `JOB_BOARD` entries have a valid `CAREER_LADDERS` entry; `graduate` (Master's) stage is reachable (`BUG-18`).
- [ ] Playwright E2E verifies milestone popups fire automatically at Age 15 (SSC Group), Age 17 (HSC College), Age 19 (University/Career Crossroads), and Graduation.

---

## Phase 5 — UI/UX Polish, Bangla Typography, Responsive Fix & Viral Share Postcard
**Fixes:** `BUG-01`, `BUG-02`, `BUG-12`, `BUG-13`, `BUG-14`, `BUG-23`, `BUG-24`

### 5.1 Bengali Typography & Visual Hierarchy Upgrade
- Load **`Hind Siliguri`** (weights 400, 500, 600, 700) via `next/font/google` in `app/layout.tsx` (Next.js self-hosts it at build time — $0 cost, zero external runtime call) paired with `Inter` for tabular numerals.
- Increase event card body line-height to `leading-relaxed` (`1.65`) for effortless Bangla legibility.
- Render **color-coded stat/status delta pills** (`স্বাস্থ্য -10`, `সুখ +15`, `৳+25,000`, `পদোন্নতি!`) directly inside every resolved Chronicle card for instant dopamine feedback.

### 5.2 Fix Responsive Overflow & LeftSidebar Clipping (`BUG-12`)
- In `components/game/GameHub.tsx`:
  - Add `min-w-0 overflow-x-hidden` to `<main id="chronicle-scroll">` and all grid children across Tablet (`768px–1279px`) and Desktop (`1280px+`).
  - Guarantee `document.documentElement.scrollWidth <= window.innerWidth` (`0px` horizontal overflow) at `360px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px`.
- In `components/game/dashboard/LeftSidebar.tsx`:
  - Change outer container from `overflow-hidden` to `flex flex-col h-full` with an internally scrollable middle section (`flex-1 min-h-0 overflow-y-auto`) and a pinned bottom utility bar so Save/Load/Reset buttons are **never** clipped at `1280×800` or `1366×768`.
  - Fix label truncation on `"গাড়ি, বাড়ি ও সোনা"` (use concise `"সম্পদ ও বাজার"` and `"ব্যাংক ও লোন"`).

### 5.3 Fix `LifeChart` Duplicate Colors (`BUG-14`)
In `components/game/LifeChart.tsx`:
- Bind the 4 chart lines and legend dots to **4 visually distinct semantic colors** matching the sidebar stat bars:
  - `স্বাস্থ্য (Health)` → `#F472B6` (Rose/Pink)
  - `সুখ (Happiness)` → `#38BDF8` (Sky Cyan)
  - `বুদ্ধি (Smarts)` → `#A78BFA` (Violet Purple)
  - `চেহারা (Looks)` → `#FBBF24` (Amber Gold)

### 5.4 Complete Rebuild of Viral Share Postcard (`BUG-01`, `BUG-02`, `BUG-13`)
Rewrite `lib/summary/renderSummaryImage.ts` (`1400 × 960` PNG canvas) with strict non-overlapping bounding boxes and **100% Bangla copy**:
- **Header Band (`y: 40..170`):**
  - Left: `"জীবননামা"` eyebrow + Character Name (`48px` bold) + `"৭৬ বছর · বার্ধক্যজনিত মৃত্যু"` + Religion/Career subtitle.
  - Right: Big Age Badge (`৭৬ বছর`) + `"মোট সম্পদ: ৳৮৯,৯৪২"` (never `"coins"`).
- **Left Column (`x: 60..680`):**
  - Top Box (`y: 200..440`): 4 Stat Bars using **Bangla labels** (`স্বাস্থ্য`, `সুখ`, `বুদ্ধি`, `চেহারা`) — **delete** `Martial Skill` and `Honor` completely! Space rows cleanly (`rowHeight = 52`) so nothing touches the chart header.
  - Bottom Box (`y: 470..860`): `"বছর ধরে জীবনের গ্রাফ"` header at `y: 495`, and pass `ctx.save(); ctx.translate(chartX, chartY);` inside `drawMiniChart()` so the 4-color stat chart renders **strictly inside** `(60, 520, 620, 320)` — never at `(0, 0)`!
- **Right Column (`x: 720..1340`):**
  - Top Box (`y: 200..480`): `"অর্জিত সম্মাননা (রিবন)"` with **multi-row flex-wrapping** (`if (cursorX + chipW > maxX) { cursorX = startX; cursorY += rowH; }`) so ribbons **never** clip past `x = 1340`.
  - Bottom Box (`y: 510..860`): `"জীবনের সেরা মুহূর্ত"` — auto-populated 4–5 key life highlights (University, Top Career, Marriage/Children, Peak Wealth).
- **Footer (`y: 900`):** `"জীবন নিয়ে খেলা — jibon-niye-khela.vercel.app"` (drives organic viral traffic when shared on Facebook/Messenger!).

### 5.5 UX Friction Fixes (`BUG-23`, `BUG-24`)
- **Reset Confirmation Modal (`BUG-23`):** Clicking `"খেলা রিসেট করো"` MUST open a confirmation dialog (`"সত্যিই কি বর্তমান জীবন মুছে ফেলবা?"`) with `বাতিল` and `হ্যাঁ, রিসেট করো` buttons. On the empty state screen, include both `"নতুন জীবন শুরু করো"` and `"সেভ লোড করো"` buttons.
- **Non-Blocking Toasts (`BUG-24`):** Anchor toasts to `bottom-4 right-4` (desktop) / `top-4 inset-x-4` (mobile) with `pointer-events-none` on the container so they never block modal buttons. Use distinct `aria-label`s for success (`"বার্তা বন্ধ করো"`) vs error (`"সতর্কবার্তা বন্ধ করো"`), avoiding strict-mode collisions with modal `"বন্ধ করো"` buttons.

### Gate 5 (Must Pass Before Phase 6)
- [ ] Playwright layout test asserts `0px` horizontal overflow (`scrollWidth <= innerWidth`) at `360×640`, `390×844`, `768×900`, `1280×800`, and `1440×900`, and asserts `LeftSidebar` bottom buttons are inside the viewport at `1280×800` (`BUG-12`).
- [ ] Playwright visual inspection of exported PNG from `"ছবি বানাইয়া নামাও"` confirms: chart renders inside bottom-left box, zero header overlap, 100% Bangla labels (`স্বাস্থ্য`, `সুখ`, `বুদ্ধি`, `চেহারা`, `৳`), and 4+ ribbons wrap cleanly inside canvas bounds (`BUG-01`, `BUG-02`, `BUG-13`).
- [ ] `LifeChart` renders 4 distinct hex colors matching the stat bars (`BUG-14`).
- [ ] Reset button opens confirmation modal; toasts do not overlap modal actions (`BUG-23`, `BUG-24`).

---

## Phase 6 — Final End-to-End Verification & Production Sign-Off

Run the complete verification suite and paste **actual command outputs** into `FINAL_VERIFICATION_REPORT.md`:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

Additionally, run **4 Automated Full-Life Playwright Verification Personas** against the production build (`npm run start`) mirroring the original audit:
1. **Male, Muslim** (Full Education: SSC Science → Notre Dame → BUET → Software Engineer → Marriage → Assets → Death + Export Postcard)
2. **Female, Hindu** (Unemployed/Artist → Arts Major → Film Director → Hindu Wedding → Death + Export Postcard)
3. **Male, Christian** (Commerce → IBA → Business Startup → Bank Loan at 18+ → Church Wedding → Death)
4. **Female, Buddhist** (Crime/Jail guardrails test → Rehabilitation → Buddhist Funeral → Heir Continuation)

**Final Ship Criteria:**
- [ ] All 25 bugs (`BUG-01`–`BUG-25`) marked **VERIFIED FIXED** with linked regression test file paths.
- [ ] `npx tsc --noEmit`, `npm run lint`, `npm run test`, `npm run build`, and `npm run test:e2e` all exit `0`.
- [ ] Zero HTTP 503 latency stalls during gameplay (circuit breaker verified).
- [ ] Fresh screenshots captured at `390×844`, `768×900`, `1280×800`, and exported `summary_postcard.png` visually confirmed clean.