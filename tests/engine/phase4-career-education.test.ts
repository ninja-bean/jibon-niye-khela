import { describe, expect, it } from 'vitest';
import { createCharacter } from '@/lib/engine/character';
import { evaluateRibbons } from '@/lib/engine/achievements';
import {
  AMBITIONS,
  evaluateAmbitionProgress,
  selectAmbition,
  tickAmbition,
} from '@/lib/engine/ambitions';
import {
  PRESTIGE_LABELS,
  SCHOOLS,
  SCHOOL_STAGE_BADGES,
  stageForAge,
} from '@/content/education/schools';
import {
  UNIVERSITIES,
  UNIVERSITY_PRESTIGE_LABELS,
} from '@/content/education/universities';
import {
  annualSalary,
  applyForJob,
  CAREER_LADDERS,
  careerLadder,
  getJobBoard,
  isJobEligible,
  JOB_BOARD,
  monthlySalary,
} from '@/lib/engine/events/categories/career';
import {
  eligibleSubjects,
  enrollAtUniversity,
  enterHigherEducation,
  GRADUATE_TUITION,
  setSscGroup,
  tickEducation,
} from '@/lib/engine/events/categories/education';
import {
  attemptStudyWorkAbroad,
  collectAgeMilestones,
  resolveSeniorLegacyChoice,
} from '@/lib/engine/milestones';
import { RNG } from '@/lib/engine/rng';
import { CURRENT_SCHEMA_VERSION, migrateSave } from '@/lib/save/schema';
import { generateFamilyTree } from '@/lib/engine/family';

describe('Phase 4 / BUG-17 — Strict Degree Completion Gate & SSC/HSC Pipeline', () => {
  it('blocks enrolled-but-ungraduated 1st-year undergrads from MBBS/Engineering/Law jobs', () => {
    const { character, rng } = createCharacter(4001);
    character.age = 24; // Meets age floor, still studying!
    character.stats.smarts = 92;
    character.money = 100_000;

    // Enroll in Medical school (flags major_medicine & education_university get set, NOT graduated!)
    const enrollMed = enrollAtUniversity(character, rng, 'u_dmc', 'medicine');
    expect(enrollMed.accepted).toBe(true);
    expect(character.education.enrolled).toBe(true);
    expect(character.education.graduated).toBe(false);
    expect(character.flags).toContain('major_medicine');

    const doctor = JOB_BOARD.find((j) => j.id === 'doctor')!;
    expect(isJobEligible(doctor, character)).toBe(false);
    expect(applyForJob(character, rng, 'doctor').hired).toBe(false);

    // Same for Engineering / STEM 1st-year student
    const stemChar = createCharacter(4002).character;
    stemChar.age = 24;
    stemChar.stats.smarts = 92;
    stemChar.money = 100_000;
    enrollAtUniversity(stemChar, new RNG(4002), 'u_buet', 'stem');
    const programmer = JOB_BOARD.find((j) => j.id === 'programmer')!;
    const civilEng = JOB_BOARD.find((j) => j.id === 'civil_engineer')!;
    expect(isJobEligible(programmer, stemChar)).toBe(false);
    expect(isJobEligible(civilEng, stemChar)).toBe(false);

    // Same for Law student
    const lawChar = createCharacter(4003).character;
    lawChar.age = 24;
    lawChar.stats.smarts = 92;
    lawChar.money = 100_000;
    enrollAtUniversity(lawChar, new RNG(4003), 'u_dhaka', 'law');
    const lawyer = JOB_BOARD.find((j) => j.id === 'lawyer')!;
    expect(isJobEligible(lawyer, lawChar)).toBe(false);

    // Once graduated (`completedStages` includes undergraduate), doctor eligibility unlocks!
    character.age = 28;
    const gradMsg = tickEducation(character, rng);
    expect(gradMsg?.text).toContain('স্নাতক');
    expect(character.education.graduated).toBe(true);
    expect(character.education.completedStages).toContain('undergraduate');
    expect(isJobEligible(doctor, character)).toBe(true);
  });

  it('splits SSC high (15-16) and HSC college (17-18) and erases "নামকরা ব্যাচেলর" everywhere', () => {
    expect(stageForAge(15)).toBe('high');
    expect(stageForAge(16)).toBe('high');
    expect(stageForAge(17)).toBe('hsc');
    expect(stageForAge(18)).toBe('hsc');
    expect(stageForAge(19)).toBeNull();

    const hscNames = SCHOOLS.filter((s) => s.stage === 'hsc').map((s) => s.name);
    expect(hscNames).toContain('নটর ডেম কলেজ');
    expect(hscNames).toContain('ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ');
    expect(hscNames).toContain('ঢাকা কলেজ');
    expect(hscNames).toContain('হলি ক্রস কলেজ');
    expect(hscNames).toContain('রাজউক উত্তরা মডেল কলেজ');

    for (const label of [
      ...Object.values(PRESTIGE_LABELS),
      ...Object.values(UNIVERSITY_PRESTIGE_LABELS),
      ...Object.values(SCHOOL_STAGE_BADGES),
    ]) {
      expect(label).not.toContain('ব্যাচেলর');
    }
    expect(UNIVERSITIES.length).toBeGreaterThanOrEqual(11);
  });

  it('SSC department gates eligible higher-education majors cleanly', () => {
    const { character } = createCharacter(4010);
    character.stats.smarts = 90;

    setSscGroup(character, 'arts');
    const artsMajors = eligibleSubjects(character);
    expect(artsMajors).toContain('arts');
    expect(artsMajors).toContain('law');
    expect(artsMajors).not.toContain('medicine');
    expect(artsMajors).not.toContain('stem');

    setSscGroup(character, 'commerce');
    const commMajors = eligibleSubjects(character);
    expect(commMajors).toContain('business');
    expect(commMajors).toContain('law');
    expect(commMajors).not.toContain('medicine');
    expect(commMajors).not.toContain('stem');

    setSscGroup(character, 'science');
    expect(eligibleSubjects(character)).toHaveLength(5);
  });

  it('allows graduate (Masters / FCPS / LLM) enrollment after undergrad completion and unlocks graduate jobs', () => {
    const { character, rng } = createCharacter(4020);
    character.age = 24;
    character.stats.smarts = 88;
    character.money = 100_000;

    // Cannot start Masters before finishing undergrad
    expect(enterHigherEducation(character, rng, 'graduate', 'medicine').accepted).toBe(false);

    // Finish undergrad in Medicine
    expect(enrollAtUniversity(character, rng, 'u_dmc', 'medicine').accepted).toBe(true);
    character.age = 28;
    tickEducation(character, rng);
    expect(character.education.graduated).toBe(true);

    // Enroll in Masters / FCPS
    const moneyBefore = character.money;
    const gradEnroll = enterHigherEducation(character, rng, 'graduate', 'medicine');
    expect(gradEnroll.accepted).toBe(true);
    expect(character.education.stage).toBe('graduate');
    expect(character.education.enrolled).toBe(true);
    expect(character.money).toBe(moneyBefore - GRADUATE_TUITION);

    // Surgeon requires completed 'graduate' stage — blocked while still studying FCPS
    const surgeon = JOB_BOARD.find((j) => j.id === 'surgeon')!;
    expect(isJobEligible(surgeon, character)).toBe(false);

    // Graduate after 2 years
    character.age = 30;
    const finished = tickEducation(character, rng);
    expect(finished?.text).toContain('এফসিপিএস');
    expect(character.education.completedStages).toContain('graduate');
    expect(isJobEligible(surgeon, character)).toBe(true);
  });

  it('archives prior stage classmates to former_classmate and seeds age-matched peers', () => {
    const { character, rng } = createCharacter(4030);
    character.stats.smarts = 80;
    character.money = 50_000;

    for (const age of [6, 12, 15, 17, 19]) {
      character.age = age;
      tickEducation(character, rng);
    }

    // Old school/college peers should be archived as former_classmate after finishing HSC at age 19
    const formerBeforeUni = character.relationships.filter((r) => r.relation === 'former_classmate');
    expect(formerBeforeUni.length).toBeGreaterThan(0);
    expect(character.relationships.filter((r) => r.relation === 'classmate' && r.alive)).toHaveLength(0);

    // Enrolling in university creates fresh age-matched classmates (no 15-16yo lingering)
    expect(enrollAtUniversity(character, rng, 'u_dhaka', 'arts').accepted).toBe(true);
    const activeUniPeers = character.relationships.filter((r) => r.relation === 'classmate' && r.alive);
    expect(activeUniPeers.length).toBe(3);
    for (const peer of activeUniPeers) {
      expect(Math.abs(peer.age - character.age)).toBeLessThanOrEqual(2);
    }
  });
});

describe('Phase 4 / BUG-18 — 35+ BD Career Tree, major_arts Careers, 100% Ladders & Economy', () => {
  it('offers >= 35 careers with 100% CAREER_LADDERS coverage and >= 4 dedicated major_arts careers', () => {
    expect(JOB_BOARD.length).toBeGreaterThanOrEqual(35);

    const dedicatedArtsJobs = JOB_BOARD.filter((j) => j.requires?.major === 'major_arts');
    expect(dedicatedArtsJobs.length).toBeGreaterThanOrEqual(4);
    expect(dedicatedArtsJobs.map((j) => j.id)).toEqual(
      expect.arrayContaining(['journalist', 'film_director', 'musician', 'graphic_designer']),
    );

    const missingLadders = JOB_BOARD.filter((j) => {
      const l = careerLadder(j.id);
      return !l || l.titles.length < 3 || l.scales.length !== l.titles.length;
    });
    expect(missingLadders.map((j) => j.id)).toEqual([]);
    expect(CAREER_LADDERS.length).toBe(JOB_BOARD.length);
  });

  it('unlocks >= 4 dedicated major_arts careers for an Arts university graduate', () => {
    const { character } = createCharacter(4040);
    character.age = 24;
    character.stats.smarts = 65;
    character.education = {
      stage: 'undergraduate',
      enrolled: false,
      graduated: true,
      gpa: 3.6,
      major: 'arts',
      completedStages: ['elementary', 'middle', 'high', 'hsc', 'undergraduate'],
    };
    character.flags.push('education_university', 'major_arts');

    const boardIds = new Set(getJobBoard(character).map((j) => j.id));
    const artsIds = ['journalist', 'film_director', 'musician', 'graphic_designer', 'pr_strategist'];
    const unlockedCount = artsIds.filter((id) => boardIds.has(id)).length;
    expect(unlockedCount).toBeGreaterThanOrEqual(4);
    expect(boardIds.has('school_teacher')).toBe(true);
  });

  it('rebalances salaries across authentic BDT range (~৳18k/mo entry to ~৳4.5L/mo top executive)', () => {
    const entry = JOB_BOARD.find((j) => j.id === 'warehouse')!;
    const ceo = JOB_BOARD.find((j) => j.id === 'corporate_ceo')!;
    expect(monthlySalary(entry, 50, 0)).toBeGreaterThanOrEqual(15_000);
    expect(monthlySalary(entry, 50, 0)).toBeLessThanOrEqual(30_000);

    const ceoMaxTier = careerLadder('corporate_ceo')!.titles.length - 1;
    const ceoMonthlyPeak = monthlySalary(ceo, 100, ceoMaxTier);
    expect(ceoMonthlyPeak).toBeGreaterThanOrEqual(400_000);
    expect(annualSalary(ceo, 80, ceoMaxTier)).toBeGreaterThan(annualSalary(ceo, 80, 0));
  });
});

describe('Phase 4 — Proactive Milestones, Life Ambitions & Schema v6 Migration', () => {
  it('collects deduped lifecycle milestones at Ages 6, 15, 17, 19, graduation, and 60', () => {
    const { character } = createCharacter(4050);

    const age5 = structuredClone(character);
    age5.age = 5;
    const age6 = structuredClone(character);
    age6.age = 6;
    age6.education.stage = 'elementary';
    expect(collectAgeMilestones(age5, age6).map((m) => m.id)).toEqual(['age_6_primary']);
    // Dedupe on repeat check
    expect(collectAgeMilestones(age5, age6)).toEqual([]);

    const age14 = structuredClone(character);
    age14.age = 14;
    const age15 = structuredClone(character);
    age15.age = 15;
    age15.education.stage = 'high';
    age15.education.enrolled = true;
    expect(collectAgeMilestones(age14, age15).map((m) => m.id)).toEqual(['age_15_ssc_group']);

    const age16 = structuredClone(age15);
    age16.age = 16;
    const age17 = structuredClone(age16);
    age17.age = 17;
    age17.education.stage = 'hsc';
    age17.education.gpa = 3.9;
    const m17 = collectAgeMilestones(age16, age17);
    expect(m17[0].id).toBe('age_17_hsc_college');
    expect(m17[0].gpaDisplay).toContain('5.00');

    const age18 = structuredClone(age17);
    age18.age = 18;
    const age19 = structuredClone(age18);
    age19.age = 19;
    age19.education.enrolled = false;
    expect(collectAgeMilestones(age18, age19).map((m) => m.id)).toEqual(['age_19_crossroads']);

    const preGrad = structuredClone(character);
    preGrad.age = 22;
    preGrad.education = { stage: 'undergraduate', enrolled: true, gpa: 3.7, major: 'medicine', graduated: false };
    const postGrad = structuredClone(preGrad);
    postGrad.age = 23;
    postGrad.education.graduated = true;
    postGrad.education.completedStages = ['undergraduate'];
    const mGrad = collectAgeMilestones(preGrad, postGrad);
    expect(mGrad[0].id).toBe('uni_graduation');
    expect(mGrad[0].title).toContain('ডাক্তার');

    const age59 = structuredClone(character);
    age59.age = 59;
    const age60 = structuredClone(character);
    age60.age = 60;
    expect(collectAgeMilestones(age59, age60).map((m) => m.id)).toEqual(['age_60_retirement']);

    // Senior legacy resolver + abroad helper execute pure mutations cleanly
    const willRes = resolveSeniorLegacyChoice(age60, 'write_will');
    expect(willRes.ok).toBe(true);
    expect(age60.flags).toContain('will_written');
    attemptStudyWorkAbroad(age19, new RNG(4051));
    expect(age19.history.length).toBeGreaterThan(character.history.length);
  });

  it('tracks Life Ambitions ("জীবনের স্বপ্ন"), awards completion and unlocks ambition_fulfilled Ribbon', () => {
    expect(AMBITIONS.length).toBe(6);
    const { character } = createCharacter(4060);
    character.age = 25;
    character.money = 12_000_000;

    expect(selectAmbition(character, 'kotipoti_businessman').ok).toBe(true);
    expect(evaluateAmbitionProgress(character).achieved).toBe(true);
    expect(character.flags).toContain('ambition_fulfilled');

    const char2 = createCharacter(4061).character;
    char2.age = 26;
    char2.money = 500_000;
    selectAmbition(char2, 'kotipoti_businessman');
    expect(evaluateAmbitionProgress(char2).achieved).toBe(false);
    expect(evaluateAmbitionProgress(char2).pct).toBeLessThan(100);

    char2.money = 10_500_000;
    const tick = tickAmbition(char2);
    expect(tick?.tone).toBe('good');
    expect(char2.ambition?.achieved).toBe(true);
    const ribbons = evaluateRibbons(char2);
    expect(ribbons).toContain('ambition_fulfilled');
    expect(ribbons).toContain('kotipoti');
  });

  it('migrates v5 save payloads to schema v6 cleanly with completedStages backfill', () => {
    const { character } = createCharacter(4070);
    character.education = { stage: 'undergraduate', enrolled: false, gpa: 3.8, major: 'stem', graduated: true };
    character.flags.push('education_high', 'education_university');
    const v5Save = {
      schemaVersion: 5,
      savedAt: '2026-12-01T00:00:00.000Z',
      seed: 4070,
      rngState: 123,
      character,
      pendingEvents: [],
      currentEventIndex: 0,
      familyTree: generateFamilyTree(character, 4070),
    };
    const migrated = migrateSave(v5Save);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.character.education.completedStages).toContain('high');
    expect(migrated.character.education.completedStages).toContain('hsc');
    expect(migrated.character.education.completedStages).toContain('undergraduate');
  });
});
