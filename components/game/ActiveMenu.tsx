'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import {
  annualSalary,
  careerLadder,
  careerTitle,
  getJobBoard,
  isJobEligible,
  JOB_BOARD,
  monthlySalary,
} from '@/lib/engine/events/categories/career';
import type { JobDef } from '@/lib/engine/events/categories/career';
import { CRIMES } from '@/lib/engine/events/categories/crime';
import { getFinance, LOAN_KIND_LABELS, netWorth, QUICK_BANK_AMOUNT } from '@/lib/engine/finance';
import { ASSET_CATALOG, ASSET_KIND_LABELS } from '@/lib/engine/events/catalog';
import { peerRelationships, type PeerRelation } from '@/lib/engine/relationships';
import { toBanglaDigits } from '@/lib/engine/localize';
import { formatCurrency } from '@/lib/ui/money';
import { relLabel } from '@/lib/ui/relations';
import { jobLabel } from '@/lib/ui/jobs';
import {
  eligibleSubjects,
  formatBdGpa,
  GRADUATE_DEGREE_TITLES,
  GRADUATE_TUITION,
  SSC_GROUPS,
  SUBJECTS,
  type MajorField,
} from '@/lib/engine/events/categories/education';
import {
  PRESTIGE_LABELS,
  SCHOOL_STAGE_BADGES,
  schoolsForStage,
  stageForAge,
} from '@/content/education/schools';
import type { SchoolDef } from '@/content/education/schools';
import { UNIVERSITIES, UNIVERSITY_PRESTIGE_LABELS } from '@/content/education/universities';
import { useGameStore } from '@/lib/store/gameStore';
import { motion as motionTokens } from '@/lib/theme';
import { useModalOverlay } from '@/lib/hooks/useModalOverlay';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Car,
  CircleCheck,
  Coins,
  Dumbbell,
  Film,
  Flame,
  Gem,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Lock,
  Package,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  TrendingUp,
  TriangleAlert,
  UserPlus,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { religionCopyFor } from '@/lib/engine/religionCopy';
import { WeddingTierModal } from '@/components/game/WeddingTierModal';
import type { AssetKind, Character, LoanKind, SscGroup, WeddingStyle } from '@/lib/engine/types';
import type { DatingCandidate } from '@/lib/engine/romance';

type Tab = 'school' | 'career' | 'romance' | 'assets' | 'crime' | 'health';
type AssetsSubTab = 'market' | 'bank';

const TABS: { id: Tab; label: string }[] = [
  { id: 'school', label: 'পড়াশোনা' },
  { id: 'career', label: 'চাকরি ও রুজি' },
  { id: 'romance', label: 'প্রেম ও সংসার' },
  { id: 'assets', label: 'ধন-সম্পদ' },
  { id: 'crime', label: 'ধাপ্পাবাজি' },
  { id: 'health', label: 'স্বাস্থ্য ও মন' },
];

export type { AssetsSubTab, Tab };

const BUYABLE_KINDS: AssetKind[] = ['car', 'home', 'jewelry', 'collectible', 'stock', 'crypto'];

const TAB_HEADER_ACCENTS: Record<
  Tab,
  { icon: ComponentType<{ className?: string }>; tileClass: string }
> = {
  school: {
    icon: GraduationCap,
    tileClass: 'border-primary/35 bg-primary/15 text-primary-text',
  },
  career: {
    icon: Briefcase,
    tileClass: 'border-wealth/35 bg-wealth/15 text-wealth-text',
  },
  romance: {
    icon: Heart,
    tileClass: 'border-stat-looks/35 bg-stat-looks/15 text-tone-text-funny',
  },
  assets: {
    icon: Coins,
    tileClass: 'border-wealth/35 bg-wealth/15 text-wealth-text',
  },
  crime: {
    icon: AlertTriangle,
    tileClass: 'border-danger-border/45 bg-danger/15 text-danger-text',
  },
  health: {
    icon: HeartPulse,
    tileClass: 'border-stat-health/35 bg-stat-health/15 text-tone-text-bad',
  },
};

const ASSET_KIND_ICONS: Record<AssetKind, ComponentType<{ className?: string }>> = {
  car: Car,
  home: Home,
  jewelry: Gem,
  collectible: Package,
  stock: TrendingUp,
  crypto: Coins,
};

function coins(value: number): string {
  return toBanglaDigits(Math.round(value).toLocaleString('en-IN'));
}

/**
 * Active menu (DESIGN.md §2): age-unlocked deliberate actions that do not
 * advance the year. Each tap goes through the store's `runIdleAction`
 * harness, which keeps every outcome deterministic from the RNG state and
 * shows the result in the hub's message banner.
 */
export function ActiveMenu({
  open,
  onClose,
  initialTab = 'school',
  initialAssetsSubTab = 'market',
}: {
  open: boolean;
  onClose: () => void;
  /** Preselected tab when the sheet is mounted fresh (remount per open). */
  initialTab?: Tab;
  /** Preselected sub-tab inside Assets (market vs bank & loans). */
  initialAssetsSubTab?: AssetsSubTab;
}) {
  const character = useGameStore((s) => s.character);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [lastActionTab, setLastActionTab] = useState<Tab | null>(null);

  const actionMessage = useGameStore((s) => s.message);
  const actionRejection = useGameStore((s) => s.rejection);
  const feedbackText = lastActionTab === tab ? (actionMessage ?? actionRejection) : null;

  const trackTab = <Args extends unknown[]>(
    targetTab: Tab,
    fn: (...args: Args) => boolean,
  ) => {
    return (...args: Args): boolean => {
      setLastActionTab(targetTab);
      return fn(...args);
    };
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = TABS.findIndex((t) => t.id === tab);
    if (idx === -1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  };

  const enrollHigherEducation = useGameStore((s) => s.enrollHigherEducation);
  const chooseSscGroup = useGameStore((s) => s.chooseSscGroup);
  const applyToSchool = useGameStore((s) => s.applyToSchool);
  const applyToUniversity = useGameStore((s) => s.applyToUniversity);
  const studyHarder = useGameStore((s) => s.studyHarder);
  const hireTutor = useGameStore((s) => s.hireTutor);
  const dropOutOfSchool = useGameStore((s) => s.dropOutOfSchool);
  const skipClass = useGameStore((s) => s.skipClass);
  const joinDebateClub = useGameStore((s) => s.joinDebateClub);

  const applyForJob = useGameStore((s) => s.applyForJob);
  const quitJob = useGameStore((s) => s.quitJob);
  const workOvertime = useGameStore((s) => s.workOvertime);
  const suckUpToBoss = useGameStore((s) => s.suckUpToBoss);
  const askForRaise = useGameStore((s) => s.askForRaise);
  const doSideHustle = useGameStore((s) => s.doSideHustle);

  const commitCrime = useGameStore((s) => s.commitCrime);
  const buyAsset = useGameStore((s) => s.buyAsset);
  const sellAsset = useGameStore((s) => s.sellAsset);
  const depositSavings = useGameStore((s) => s.depositSavings);
  const withdrawSavings = useGameStore((s) => s.withdrawSavings);
  const takeLoan = useGameStore((s) => s.takeLoan);
  const repayLoan = useGameStore((s) => s.repayLoan);
  const declareBankruptcy = useGameStore((s) => s.declareBankruptcy);
  const visitDoctor = useGameStore((s) => s.visitDoctor);
  const visitKabiraj = useGameStore((s) => s.visitKabiraj);
  const doGymWorkout = useGameStore((s) => s.doGymWorkout);
  const watchMovie = useGameStore((s) => s.watchMovie);
  const prayOrWorship = useGameStore((s) => s.prayOrWorship);

  const getDatingCandidates = useGameStore((s) => s.getDatingCandidates);
  const askOut = useGameStore((s) => s.askOut);
  const makeOfficial = useGameStore((s) => s.makeOfficial);
  const propose = useGameStore((s) => s.propose);
  const breakupOrDivorce = useGameStore((s) => s.breakupOrDivorce);
  const datePartner = useGameStore((s) => s.datePartner);
  const giveGift = useGameStore((s) => s.giveGift);
  const haveBaby = useGameStore((s) => s.haveBaby);

  const { ref: overlayRef, onKeyDown: trapKeyDown } = useModalOverlay(open, onClose);

  if (!character) return null;

  const board = getJobBoard(character);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-overlay p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motionTokens.micro }}
          onClick={onClose}
          data-testid="active-menu-backdrop"
        >
          <motion.section
            ref={overlayRef as React.Ref<HTMLElement>}
            className="brick-modal relative flex h-full max-h-[88vh] w-full max-w-3xl flex-col text-text"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            data-testid="active-menu"
            role="dialog"
            aria-modal="true"
            aria-label="জীবনের নানা কাজ"
            onKeyDown={trapKeyDown}
            tabIndex={-1}
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-brick-border px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3 min-w-0">
                {(() => {
                  const accent = TAB_HEADER_ACCENTS[tab];
                  const TabIcon = accent.icon;
                  return (
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink`}
                      aria-hidden="true"
                    >
                      <TabIcon className="size-5" />
                    </div>
                  );
                })()}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm sm:text-base font-black text-text leading-[1.45]">
                      হাতেকলমে জীবনের কাজকর্ম
                    </h2>
                    <span className="brick-badge inline-flex items-center bg-brick-yellow px-2.5 py-0.5 text-xs font-black tabular-nums text-ink whitespace-nowrap">
                      বাকি কাজ: {toBanglaDigits(Math.max(0, 3 - (character.activityBudgetUsed ?? 0)))} / ৩
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-medium text-text-muted">
                    পড়াশোনা, চাকরি, সম্পদ, রোমান্স ও যাবতীয় কারবার
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                onClick={onClose}
                data-testid="close-actions"
                className="shrink-0 whitespace-nowrap"
              >
                বন্ধ করো
              </Button>
            </div>

            {/* 6-Brick Segmented Toy-Block Tab Deck */}
            <div
              className="grid shrink-0 grid-cols-3 sm:grid-cols-6 gap-1.5 border-b-2 border-brick-border bg-brick-muted p-2.5"
              role="tablist"
              aria-label="জীবনের কারবার সমূহ"
              onKeyDown={handleTabKeyDown}
            >
              {TABS.map((tabDef) => {
                const TabNavIcon = TAB_HEADER_ACCENTS[tabDef.id].icon;
                const active = tab === tabDef.id;
                return (
                  <button
                    key={tabDef.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`actions-tab-${tabDef.id}`}
                    onClick={() => setTab(tabDef.id)}
                    className={`brick-btn flex min-h-[44px] items-center justify-center gap-1.5 px-2 py-1.5 text-xs font-extrabold cursor-pointer sm:flex-col sm:gap-1 ${
                      active
                        ? 'bg-brick-green text-ink'
                        : 'bg-brick-surface text-text hover:bg-brick-yellow hover:text-ink'
                    }`}
                  >
                    <TabNavIcon className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{tabDef.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 brick-scroll">

              {tab === 'school' && (
                <SchoolTab
                  character={character}
                  onEnroll={trackTab('school', enrollHigherEducation)}
                  onChooseSscGroup={trackTab('school', chooseSscGroup)}
                  onApplyUniversity={trackTab('school', applyToUniversity)}
                  onApplySchool={trackTab('school', applyToSchool)}
                  onStudyHarder={trackTab('school', studyHarder)}
                  onHireTutor={trackTab('school', hireTutor)}
                  onDropOut={trackTab('school', dropOutOfSchool)}
                  onSkipClass={trackTab('school', skipClass)}
                  onJoinDebateClub={trackTab('school', joinDebateClub)}
                  onPeerAction={() => setLastActionTab('school')}
                />
              )}
              {tab === 'career' && (
                <CareerTab
                  character={character}
                  board={board}
                  onApply={trackTab('career', applyForJob)}
                  onQuit={trackTab('career', quitJob)}
                  onWorkOvertime={trackTab('career', workOvertime)}
                  onSuckUpToBoss={trackTab('career', suckUpToBoss)}
                  onAskForRaise={trackTab('career', askForRaise)}
                  onSideHustle={trackTab('career', doSideHustle)}
                  onPeerAction={() => setLastActionTab('career')}
                />
              )}
              {tab === 'romance' && (
                <RomanceTab
                  character={character}
                  onAskOut={trackTab('romance', askOut)}
                  onMakeOfficial={trackTab('romance', makeOfficial)}
                  onPropose={trackTab('romance', propose)}
                  onBreakup={trackTab('romance', breakupOrDivorce)}
                  onGetCandidates={getDatingCandidates}
                  onDate={trackTab('romance', datePartner)}
                  onGift={trackTab('romance', giveGift)}
                  onHaveBaby={trackTab('romance', haveBaby)}
                />
              )}
              {tab === 'assets' && (
                <AssetsTab
                  character={character}
                  initialSubTab={initialAssetsSubTab}
                  onBuy={trackTab('assets', buyAsset)}
                  onSell={trackTab('assets', sellAsset)}
                  onDeposit={trackTab('assets', depositSavings)}
                  onWithdraw={trackTab('assets', withdrawSavings)}
                  onTakeLoan={trackTab('assets', takeLoan)}
                  onRepayLoan={trackTab('assets', repayLoan)}
                  onBankrupt={trackTab('assets', declareBankruptcy)}
                />
              )}
              {tab === 'crime' && (
                <CrimeTab
                  character={character}
                  onCommit={trackTab('crime', commitCrime)}
                  onPrisonAction={() => setLastActionTab('crime')}
                />
              )}
              {tab === 'health' && (
                <HealthTab
                  character={character}
                  onVisitDoctor={trackTab('health', visitDoctor)}
                  onVisitKabiraj={trackTab('health', visitKabiraj)}
                  onDoGymWorkout={trackTab('health', doGymWorkout)}
                  onWatchMovie={trackTab('health', watchMovie)}
                  onPrayOrWorship={trackTab('health', prayOrWorship)}
                />
              )}
            </div>

            <AnimatePresence mode="wait">
              {feedbackText && (
                <motion.div
                  key={feedbackText}
                  role={actionMessage ? 'status' : 'alert'}
                  data-testid="actions-feedback"
                  aria-live="polite"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
                  className={`flex shrink-0 items-start gap-2 border-t px-4 py-2.5 text-xs font-medium sm:px-5 ${
                    actionMessage
                      ? 'border-tone-good/30 bg-tone-good/10 text-tone-text-good'
                      : 'border-danger-border bg-danger/10 text-danger-text'
                  }`}
                >
                  {actionMessage ? (
                    <CircleCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="leading-relaxed">{feedbackText}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const STAGE_LABELS: Record<string, string> = {
  none: 'শুরু হয় নাই',
  preschool: 'খেলাঘর / প্রাক-প্রাথমিক',
  elementary: 'প্রাথমিক বিদ্যালয়',
  middle: 'মাধ্যমিক বিদ্যালয়',
  high: 'উচ্চ বিদ্যালয় (SSC)',
  hsc: 'কলেজ (HSC)',
  undergraduate: 'বিশ্ববিদ্যালয় (অনার্স)',
  graduate: 'স্নাতকোত্তর (মাস্টার্স)',
  vocational: 'পলিটেকনিক / কারিগরি',
  dropped: 'ড্রপআউট',
};

















/**
 * Life-sim-style peer cohort: classmates (study tab) and coworkers (job tab)
 * shown under হাতেকলমে জীবনের ধান্ধা instead of the classic relationship rail.
 * Inline actions reuse the shared interactWithPerson engine sink.
 */
function PeerCohort({
  character,
  kind,
  onAction,
}: {
  character: Character;
  kind: PeerRelation;
  onAction?: () => void;
}) {
  const interactWithPerson = useGameStore((s) => s.interactWithPerson);
  const peers = peerRelationships(character, kind);
  if (peers.length === 0) return null;

  const trigger = (peerId: string, action: 'chat' | 'spend_time' | 'gift' | 'befriend' | 'ask_out_peer') => {
    onAction?.();
    interactWithPerson(peerId, action);
  };

  const label = kind === 'classmate' ? 'সহপাঠীরা' : 'সহকর্মীরা';
  const hint =
    kind === 'classmate'
      ? 'স্কুল-কলেজের দৈনন্দিন সাথী — খাতির গড়লে এরা পরে পাকা বন্ধু হইতে পারে'
      : 'কাজের জায়গার মানুষ — সাথে তাল মিলাইলে জীবন আর রুজি দুইই সহজ';

return (
    <div className="space-y-3 rounded-lg border-2 border-brick-border bg-brick-muted p-4 " data-testid={`peer-cohort-${kind}`}>
      <div>
        <p className="text-xs font-bold tracking-normal text-text">{label}</p>
        <p className="text-[11px] text-text-muted">{hint}</p>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {peers.map((peer) => (
          <div
            key={peer.id}
            className="space-y-2.5 rounded-lg border-2 border-brick-border bg-brick-surface p-3"
            data-testid={`peer-card-${peer.id}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-text">{peer.name}</p>
                <p className="text-[11px] text-text-muted">
                  বয়স {toBanglaDigits(peer.age)}
                  {kind === 'coworker' && peer.jobId
                    ? ` · ${jobLabel(peer.jobId)}`
                    : ''}
                  {peer.relation !== kind
                    ? ` · ${relLabel(peer.relation, {
                        religion: character.religion,
                        playerGender: character.gender,
                      })}`
                    : ''}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="block text-[10px] tracking-normal text-text-muted">খাতির</span>
                <span className="font-mono text-xs font-bold tabular-nums text-primary-text">
                  {toBanglaDigits(peer.meter)}%
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button variant="secondary" onClick={() => trigger(peer.id, 'chat')} data-testid={`peer-${peer.id}-chat`} className="px-3 py-1.5 text-xs">
                আড্ডা মারা
              </Button>
              <Button variant="secondary" onClick={() => trigger(peer.id, 'spend_time')} data-testid={`peer-${peer.id}-hangout`} className="px-3 py-1.5 text-xs">
                লগে ঘুরা
              </Button>
              <Button variant="secondary" onClick={() => trigger(peer.id, 'gift')} data-testid={`peer-${peer.id}-gift`} className="px-3 py-1.5 text-xs">
                তোহফা দে
              </Button>
              <Button variant="secondary" onClick={() => trigger(peer.id, 'befriend')} data-testid={`peer-${peer.id}-befriend`} className="px-3 py-1.5 text-xs">
                বন্ধু বানাও
              </Button>
              {character.age >= 16 && (
                <Button variant="secondary" onClick={() => trigger(peer.id, 'ask_out_peer')} data-testid={`peer-${peer.id}-askout`} className="px-3 py-1.5 text-xs">
                  প্রেমের প্রস্তাব
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SchoolTab({
  character,
  onEnroll,
  onChooseSscGroup,
  onApplySchool,
  onApplyUniversity,
  onStudyHarder,
  onHireTutor,
  onDropOut,
  onSkipClass,
  onJoinDebateClub,
  onPeerAction,
}: {
  character: Character;
  onEnroll: (path: 'undergraduate' | 'vocational' | 'graduate', major?: MajorField) => boolean;
  onChooseSscGroup: (group: SscGroup) => boolean;
  onApplySchool: (schoolId: string) => boolean;
  onApplyUniversity: (universityId: string, major?: MajorField) => boolean;
  onStudyHarder: () => boolean;
  onHireTutor: () => boolean;
  onDropOut: () => boolean;
  onSkipClass: () => boolean;
  onJoinDebateClub: () => boolean;
  onPeerAction: () => void;
}) {
  const education = character.education;
  const schoolDone = character.age >= 19 || (character.age >= 18 && !education.enrolled && education.stage !== 'hsc');
  const stageName = STAGE_LABELS[education.stage] ?? education.stage;
  const currentStage = stageForAge(character.age);
  const availableSchools = currentStage ? schoolsForStage(currentStage) : [];
  const subjects = eligibleSubjects(character);
  const [selectedSubject, setSelectedSubject] = useState<MajorField | null>(null);
  const hasUndergradDone =
    education.completedStages?.includes('undergraduate') ||
    (education.stage === 'undergraduate' && education.graduated);
  const canEnrollGraduate =
    hasUndergradDone &&
    !education.enrolled &&
    !education.completedStages?.includes('graduate') &&
    education.stage !== 'graduate';
  const gradMajor = ((education.major as MajorField) || subjects[0] || 'arts') as MajorField;

  return (
    <div className="space-y-4">
      {/* Hero Current Education Card */}
      <div className="rounded-lg border border-primary/30 bg-brick-muted p-4 ">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/35 bg-primary/15 text-primary-text"
              aria-hidden="true"
            >
              <GraduationCap className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-text-muted">বর্তমান শিক্ষাব্যবস্থা</p>
              <p className="text-sm font-bold text-text">
                {stageName}
                {education.graduated ? ' · পাস সম্পন্ন' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-tone-good/30 bg-tone-good/12 px-2.5 py-1 text-xs whitespace-nowrap">
            <span className="text-text-muted">জিপিএ</span>
            <span className="font-mono font-bold tabular-nums text-tone-text-good">{toBanglaDigits(education.gpa.toFixed(1))}</span>
            {education.gpa >= 1 && (
              <span className="text-[11px] text-text-muted">({toBanglaDigits(formatBdGpa(education.gpa))})</span>
            )}
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-lg bg-border">
          <div
            className="h-full rounded-lg bg-primary transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(8, Math.round((education.gpa / 4) * 100)))}%` }}
          />
        </div>

        {education.sscGroup && (
          <p className="mt-2.5 text-xs font-semibold text-primary-text">
            বিভাগ: {SSC_GROUPS[education.sscGroup].label}
          </p>
        )}
        <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
          {education.enrolled
            ? education.school
              ? `${education.school.name} (${SCHOOL_STAGE_BADGES[education.school.stage]}) — নিয়মিত ক্লাস চলতাছে।`
              : education.university
                ? `${education.university.name}-তে পড়াশোনা চলতাছে।`
                : 'নিয়মিত শিক্ষাপ্রতিষ্ঠানে পড়াশোনা চলতাছে।'
            : education.graduated
              ? 'স্নাতক/ডিপ্লোমা সম্পন্ন করছো — চাইলে মাস্টার্স বা চাকরিতে আগাইতে পারো!'
              : education.stage === 'dropped'
                ? 'পড়াশোনা ছাইড়া দিয়া এহন মুক্ত বিহঙ্গের লাহান ঘুরতাছো!'
                : 'পড়াশোনায় ভর্তি নাই।'}
        </p>
      </div>

      {education.stage === 'high' && !education.sscGroup && (
        <div className="space-y-2.5 rounded-lg border border-primary/35 bg-primary/10 p-4">
          <p className="text-xs font-bold tracking-normal text-primary-text">
            এসএসসি বিভাগ বাছাও
          </p>
          <div className="flex flex-wrap gap-2">
            {(['science', 'commerce', 'arts'] as SscGroup[]).map((group) => (
              <Button
                key={group}
                variant="secondary"
                onClick={() => onChooseSscGroup(group)}
                data-testid={`choose-ssc-${group}`}
                className="text-xs"
              >
                {SSC_GROUPS[group].label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {currentStage && !education.graduated && education.stage !== 'dropped' && (
        <div className="space-y-3 rounded-lg border-2 border-brick-border bg-brick-muted p-4">
          <div>
            <p className="text-xs font-bold tracking-normal text-text">
              {currentStage === 'hsc' ? 'কলেজ বাছাও (এইচএসসি)' : 'স্কুল বাছাও'}
            </p>
            <p className="text-[11px] text-text-muted">
              নামকরা শিক্ষাপ্রতিষ্ঠানে পড়লে বুদ্ধি দ্রুত বাড়ে, তবে মেধা ও ফি-র শর্ত আছে!
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {availableSchools.map((school: SchoolDef) => {
              const blocked =
                education.school?.id === school.id ||
                (school.minSmarts !== undefined && character.stats.smarts < school.minSmarts) ||
                (school.tuition > 0 && character.money < school.tuition);
              return (
                <div
                  key={school.id}
                  className="flex flex-col justify-between gap-2.5 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 transition-colors hover:border-primary/35"
                  data-testid={`school-card-${school.id}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold leading-snug text-text">{school.name}</p>
                      <span
                        className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          school.tuition > 0
                            ? 'border-wealth/30 bg-wealth/10 text-wealth-text'
                            : 'border-tone-good/30 bg-tone-good/10 text-tone-text-good'
                        }`}
                      >
                        {school.tuition > 0 ? `৳${coins(school.tuition)}` : 'ফ্রি'}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-muted">
                      {SCHOOL_STAGE_BADGES[school.stage]} · {school.area} · {PRESTIGE_LABELS[school.prestige]}
                      {school.minSmarts !== undefined ? ` · বুদ্ধি ${toBanglaDigits(school.minSmarts)}+` : ''}
                    </p>
                  </div>
                  <Button
                    variant={blocked ? 'secondary' : 'primary'}
                    disabled={blocked}
                    onClick={() => onApplySchool(school.id)}
                    data-testid={`apply-school-${school.id}`}
                    className="w-full justify-center"
                  >
                    {education.school?.id === school.id ? 'পড়তাছো' : 'ভর্তি হই'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {education.enrolled && (
        <div className="space-y-2.5 rounded-lg border-2 border-brick-border bg-brick-muted p-4">
          <p className="text-xs font-bold tracking-normal text-text">পড়াশোনার বিশেষ কারবার</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onStudyHarder} data-testid="study-harder">
              পড়াশোনায় জান দেওয়া (জিপিএ ও বুদ্ধি +)
            </Button>
            <Button variant="secondary" onClick={onHireTutor} data-testid="hire-tutor">
              প্রাইভেট টিউটর ধরা (৳৫০০)
            </Button>
            {character.age >= 10 && (
              <Button variant="secondary" onClick={onJoinDebateClub} data-testid="join-debate-club">
                বিতর্ক ক্লাবে ভর্তি হওয়া (৳১০০)
              </Button>
            )}
            <Button variant="secondary" onClick={onSkipClass} data-testid="skip-class">
              ক্লাস বাংক মারা
            </Button>
            <Button variant="danger" onClick={onDropOut} data-testid="drop-out">
              ইশকুল থিকা ভাগা (ড্রপআউট)
            </Button>
          </div>
        </div>
      )}

      {canEnrollGraduate && (
        <div className="space-y-2.5 rounded-lg border border-primary/35 bg-primary/10 p-4">
          <div className="flex items-center gap-2 text-xs font-bold tracking-normal text-primary-text">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>মাস্টার্স / পোস্ট-গ্র্যাজুয়েট প্রোগ্রাম</span>
          </div>
          <p className="text-xs text-text-muted">
            স্নাতক শেষ হইছে — এখন {GRADUATE_DEGREE_TITLES[gradMajor] ?? 'মাস্টার্স'} ডিগ্রি নিয়া পররাষ্ট্র ক্যাডার বা সার্জন পদের যোগ্য হও! (টিউশন ফি ৳{coins(GRADUATE_TUITION)})
          </p>
          <Button
            onClick={() => onEnroll('graduate', gradMajor)}
            data-testid="enroll-graduate"
            disabled={character.money < GRADUATE_TUITION}
          >
            {GRADUATE_DEGREE_TITLES[gradMajor] ?? 'মাস্টার্স'} এ ভর্তি হও (৳{coins(GRADUATE_TUITION)})
          </Button>
        </div>
      )}

      {!education.enrolled && !education.graduated && schoolDone && (
        <div className="space-y-3 rounded-lg border-2 border-brick-border bg-brick-muted p-4">
          <div>
            <p className="text-xs font-bold tracking-normal text-text">উচ্চশিক্ষায় ভর্তি</p>
            <p className="mt-0.5 text-[11px] text-text-muted">
              তোমার বুদ্ধি {toBanglaDigits(character.stats.smarts)} — নিচের বিষয়গুলোর মাঝে বাছাও (বুদ্ধি কম থাকলে ওই বিষয় বন্ধ থাকে)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(SUBJECTS) as MajorField[]).map((m) => {
              const eligible = subjects.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  disabled={!eligible}
                  onClick={() => setSelectedSubject(selectedSubject === m ? null : m)}
                  data-testid={`subject-${m}`}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all ${selectedSubject === m
                      ? 'border-primary bg-primary text-on-primary shadow-sm'
                      : eligible
                        ? 'border-border bg-brick-surface text-text hover:border-primary/40 hover:bg-surface-raised'
                        : 'border-border/50 bg-surface text-text-muted/60 line-through'
                    }`}
                >
                  {SUBJECTS[m].label} · {SUBJECTS[m].institute} ({toBanglaDigits(SUBJECTS[m].minSmarts)}+)
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-text-muted">
            ভার্সিটি বাছাও — সরকারি ভার্সিটিগুলো ফ্রি, প্রাইভেটে ফি লাগে; নামকরা হতে হলে বুদ্ধির ঘাটতি মানা মুশকিল!
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {UNIVERSITIES.map((uni) => {
              const missingMajor = Boolean(
                selectedSubject && uni.majors && !uni.majors.includes(selectedSubject),
              );
              const needsSmarts =
                uni.minSmarts !== undefined && character.stats.smarts < uni.minSmarts;
              const needsCash = uni.tuition > 0 && character.money < uni.tuition;
              const blocked = missingMajor || needsSmarts || needsCash;
              const btnLabel = needsSmarts
                ? `বুদ্ধি ${toBanglaDigits(uni.minSmarts!)}+ দরকার`
                : needsCash
                  ? `৳${coins(uni.tuition)} দরকার`
                  : 'ভর্তি হই';
              return (
                <div
                  key={uni.id}
                  className={`flex flex-col justify-between gap-2.5 rounded-lg border p-3.5 transition-colors ${blocked
                      ? 'border-border/60 bg-surface/40 opacity-70'
                      : 'border-border bg-brick-muted hover:border-primary/35'}`}
                  data-testid={`university-card-${uni.id}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold leading-snug text-text">{uni.name}</p>
                      <span
                        className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          uni.tuition > 0
                            ? 'border-wealth/30 bg-wealth/10 text-wealth-text'
                            : 'border-tone-good/30 bg-tone-good/10 text-tone-text-good'
                        }`}
                      >
                        {uni.tuition > 0 ? `৳${coins(uni.tuition)}` : 'ফ্রি'}
                      </span>
                    </div>
                    <p className="text-xs text-text-muted">
                      {uni.area} · {UNIVERSITY_PRESTIGE_LABELS[uni.prestige]}
                      {uni.minSmarts !== undefined ? ` · বুদ্ধি ${toBanglaDigits(uni.minSmarts)}+` : ''}
                      {uni.majors ? ` · ${uni.majors.map((m) => SUBJECTS[m].label.split(' ')[0]).join(', ')}` : ''}
                    </p>
                  </div>
                  {missingMajor ? (
                    <p className="text-[11px] font-medium text-tone-text-bad">এই সাবজেক্ট এখানে নাই</p>
                  ) : (
                    <Button
                      disabled={blocked}
                      onClick={() => onApplyUniversity(uni.id, selectedSubject ?? undefined)}
                      data-testid={`apply-university-${uni.id}`}
                      className="w-full justify-center"
                    >
                      {btnLabel}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => onEnroll('vocational')} data-testid="enroll-vocational">
              কারিগরি ট্রেডে ভর্তি হও (৳২৫০)
            </Button>
          </div>
        </div>
      )}

      <PeerCohort character={character} kind="classmate" onAction={onPeerAction} />
    </div>
  );
}

function CareerTab({
  character,
  board,
  onApply,
  onQuit,
  onWorkOvertime,
  onSuckUpToBoss,
  onAskForRaise,
  onSideHustle,
  onPeerAction,
}: {
  character: Character;
  board: readonly JobDef[];
  onApply: (jobId: string) => boolean;
  onQuit: () => boolean;
  onWorkOvertime: () => boolean;
  onSuckUpToBoss: () => boolean;
  onAskForRaise: () => boolean;
  onSideHustle: (kind: 'tuition' | 'delivery' | 'street_vendor') => boolean;
  onPeerAction: () => void;
}) {
  const career = character.career;
  const activeLadder = career.jobId ? careerLadder(career.jobId) : undefined;
  const currentTier = (career.tier ?? 0) + 1;
  const totalTiers = activeLadder ? activeLadder.titles.length : 1;
  const lockedDegreeJobs = JOB_BOARD.filter(
    (job) => !isJobEligible(job, character) && job.requires?.education === 'undergraduate' && character.age >= job.minAge,
  ).slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Stitch Current Job Hero Banner */}
      <div className="rounded-lg border border-primary/30 bg-brick-muted p-4 ">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-wealth/35 bg-wealth/15 text-wealth-text"
              aria-hidden="true"
            >
              <Briefcase className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-text-muted">বর্তমান কর্মস্থল</p>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-text">
                  {career.jobId ? careerTitle(character) : 'বেকার অবস্থা'}
                </p>
                {career.jobId && activeLadder && (
                  <span className="rounded-lg border border-primary/30 bg-primary/12 px-2 py-0.5 text-[10px] font-bold tabular-nums text-primary-text">
                    ধাপ {toBanglaDigits(currentTier)}/{toBanglaDigits(totalTiers)}
                  </span>
                )}
              </div>
            </div>
          </div>
          {career.jobId && (
            <div className="text-right">
              <span className="block text-[10px] text-text-muted">পারফরম্যান্স</span>
              <span className="font-mono text-sm font-bold tabular-nums text-tone-text-good">{toBanglaDigits(career.performance)}%</span>
            </div>
          )}
        </div>

        {career.jobId ? (
          <>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-lg bg-border">
              <div
                className="h-full rounded-lg bg-primary transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(4, career.performance))}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-text-muted">
              চাকুরির বয়স <span className="font-mono font-semibold tabular-nums text-text">{toBanglaDigits(career.yearsAtJob)}</span> বছর
            </p>
          </>
        ) : (
          <p className="mt-2 text-xs text-text-muted">
            বেকার বইসা আছোস — নিচের রুজির তালিকা থেইকা কোনো কাম বেছে নেও।
          </p>
        )}
      </div>

      {career.jobId && (
        <div className="space-y-2.5 rounded-lg border-2 border-brick-border bg-brick-muted p-4">
          <p className="text-xs font-bold tracking-normal text-text">চাকরির বিশেষ কাজকর্ম</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button variant="secondary" onClick={onWorkOvertime} data-testid="work-overtime" className="justify-center">
              ওভারটাইম খাটা (পারফরম্যান্স +১৫)
            </Button>
            <Button variant="secondary" onClick={onSuckUpToBoss} data-testid="suck-up-boss" className="justify-center">
              বসকে তেল মারা (খাতির জমানো)
            </Button>
            <Button variant="secondary" onClick={onAskForRaise} data-testid="ask-for-raise" className="justify-center">
              বেতন বাড়ানোর আবেদন
            </Button>
            <Button variant="danger" onClick={onQuit} data-testid="quit-job" className="justify-center">
              চাকরি ছাড়মু (ইস্তফা)
            </Button>
          </div>
        </div>
      )}

      {character.age >= 13 && (
        <div className="space-y-2.5 rounded-lg border-2 border-brick-border bg-brick-muted p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold tracking-normal text-text">
              সাইড হাসল ও পার্টটাইম রুজি-রোজগার
            </p>
            <span className="text-[11px] font-medium text-text-muted">বয়স ১৩+</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onSideHustle('tuition')}
              data-testid="side-hustle-tuition"
              className="flex flex-col justify-between gap-2 rounded-lg border-2 border-brick-border bg-brick-surface p-3 text-left transition-colors hover:border-primary/40 hover:bg-surface-raised active:scale-[0.99]"
            >
              <div>
                <p className="text-xs font-bold text-text">ছাত্র পড়ানো / টিউশনি</p>
                <p className="mt-0.5 text-[11px] text-text-muted">নিরাপদ আয় ও মেধার চর্চা</p>
              </div>
              <span className="inline-flex w-fit rounded-lg border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary-text">
                মেধা ৪০+
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSideHustle('delivery')}
              data-testid="side-hustle-delivery"
              className="flex flex-col justify-between gap-2 rounded-lg border-2 border-brick-border bg-brick-surface p-3 text-left transition-colors hover:border-primary/40 hover:bg-surface-raised active:scale-[0.99]"
            >
              <div>
                <p className="text-xs font-bold text-text">ফুড ও পার্সেল ডেলিভারি</p>
                <p className="mt-0.5 text-[11px] text-text-muted">সাইকেল নিয়া শহরের ধান্ধা</p>
              </div>
              <span className="inline-flex w-fit rounded-lg border border-wealth/30 bg-wealth/10 px-2 py-0.5 text-[10px] font-semibold text-wealth-text">
                নগদ রোজগার
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSideHustle('street_vendor')}
              data-testid="side-hustle-vendor"
              className="flex flex-col justify-between gap-2 rounded-lg border-2 border-brick-border bg-brick-surface p-3 text-left transition-colors hover:border-primary/40 hover:bg-surface-raised active:scale-[0.99]"
            >
              <div>
                <p className="text-xs font-bold text-text">চকবাজারে ভ্যানে খাবার</p>
                <p className="mt-0.5 text-[11px] text-text-muted">মোড়ের মাথায় ঝালমুড়ি-নাস্তা</p>
              </div>
              <span className="inline-flex w-fit rounded-lg border border-tone-good/30 bg-tone-good/10 px-2 py-0.5 text-[10px] font-semibold text-tone-text-good">
                তৎক্ষণাৎ পুঁজি
              </span>
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <p className="text-xs font-bold tracking-normal text-text">খালি পদের তালিকা</p>
        {board.length === 0 ? (
          <p className="text-sm text-text-muted">তোর যোগ্যতার কোনো কাম এহন খালি নাই।</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {board.map((job) => {
              const ladder = careerLadder(job.id);
              return (
                <li
                  key={job.id}
                  className="flex flex-col justify-between gap-2.5 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 transition-colors hover:border-primary/40"
                  data-testid={`job-row-${job.id}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-text">{job.title}</p>
                      {ladder && (
                        <span className="shrink-0 rounded-lg border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-primary-text">
                          {toBanglaDigits(ladder.titles.length)} ধাপ
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs font-semibold tabular-nums text-wealth-text">
                      মাসে ≈৳{coins(monthlySalary(job))} · বছরে ≈৳{coins(annualSalary(job, 55, 0))}
                    </p>
                    <p className="text-[11px] text-text-muted">বয়স {toBanglaDigits(job.minAge)}+</p>
                  </div>
                  <Button variant="secondary" onClick={() => onApply(job.id)} data-testid={`job-${job.id}`} className="w-full justify-center">
                    আবেদন করো
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {lockedDegreeJobs.length > 0 && (
        <div className="space-y-1.5 rounded-lg border-2 border-brick-border/70 bg-surface/55 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-normal text-text-muted">
            <Lock className="size-3.5" aria-hidden="true" />
            <span>ডিগ্রি শেষ হলে খুলবে এমন পেশা</span>
          </p>
          <p className="text-xs text-text-muted">
            {lockedDegreeJobs.map((j) => j.title).join(' · ')} — স্নাতক সম্পন্ন করলে ও সংশ্লিষ্ট মেজর থাকলে আবেদন করা যাবে।
          </p>
        </div>
      )}

      <PeerCohort character={character} kind="coworker" onAction={onPeerAction} />
    </div>
  );
}

function AssetsTab({
  character,
  initialSubTab = 'market',
  onBuy,
  onSell,
  onDeposit,
  onWithdraw,
  onTakeLoan,
  onRepayLoan,
  onBankrupt,
}: {
  character: Character;
  initialSubTab?: AssetsSubTab;
  onBuy: (kind: AssetKind, options?: { name?: string; price?: number }) => boolean;
  onSell: (assetId: string) => boolean;
  onDeposit: (amount: number) => boolean;
  onWithdraw: (amount: number) => boolean;
  onTakeLoan: (amount: number, kind: LoanKind) => boolean;
  onRepayLoan: (loanId: string) => boolean;
  onBankrupt: () => boolean;
}) {
  const finance = getFinance(character);
  const worth = netWorth(character);
  const insolvent = worth < 0;
  const [subTab, setSubTab] = useState<AssetsSubTab>(initialSubTab);
  const [listingKind, setListingKind] = useState<AssetKind | null>(null);
  const list = listingKind ? ASSET_CATALOG[listingKind] : null;
  return (
    <div className="space-y-4">
      {/* Stitch 3-KPI Wealth Summary Strip */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div
          className={`rounded-lg border p-3.5 ${
            character.money < 0
              ? 'border-danger-border/45 bg-danger/10'
              : 'border-wealth/30 bg-brick-muted'
          }`}
        >
          <span className="block text-[11px] font-medium text-text-muted">হাতে-পকেটে নগদ</span>
          <span
            className={`mt-1 block font-mono text-base font-bold tabular-nums ${
              character.money < 0 ? 'text-danger-text' : 'text-wealth-text'
            }`}
          >
            {formatCurrency(character.money)}
          </span>
        </div>
        <div className="rounded-lg border border-primary/30 bg-brick-muted p-3.5">
          <span className="block text-[11px] font-medium text-text-muted">ব্যাংক সঞ্চয়</span>
          <span className="mt-1 block font-mono text-base font-bold tabular-nums text-primary-text">
            {formatCurrency(finance.savings)}
          </span>
        </div>
        <div
          className={`rounded-lg border p-3.5 ${
            insolvent ? 'border-danger-border/45 bg-danger/10' : 'border-border bg-brick-muted'
          }`}
        >
          <span className="block text-[11px] font-medium text-text-muted">সর্বমোট সম্পত্তি</span>
          <span
            className={`mt-1 block font-mono text-base font-bold tabular-nums ${
              insolvent ? 'text-danger-text' : 'text-text'
            }`}
          >
            {formatCurrency(worth)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-lg border-2 border-brick-border bg-surface/80 p-1">
        <button
          type="button"
          onClick={() => setSubTab('market')}
          data-testid="assets-subtab-market"
          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-all ${
            subTab === 'market'
              ? 'border-primary/40 bg-surface-raised text-primary-text shadow-sm'
              : 'border-transparent text-text-muted hover:text-text hover:bg-brick-muted'
          }`}
        >
          বাজার ও কেনাকাটা
        </button>
        <button
          type="button"
          onClick={() => setSubTab('bank')}
          data-testid="assets-subtab-bank"
          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-all ${
            subTab === 'bank'
              ? 'border-primary/40 bg-surface-raised text-primary-text shadow-sm'
              : 'border-transparent text-text-muted hover:text-text hover:bg-brick-muted'
          }`}
        >
          ব্যাংক ও লোন
        </button>
      </div>

      {subTab === 'bank' && (
        <div className="space-y-3">
          <div className="rounded-lg border border-primary/30 bg-brick-muted p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Landmark className="size-4 text-primary-text" aria-hidden="true" />
                <p className="text-xs font-bold tracking-normal text-text">ব্যাংক সঞ্চয় ও ডিপিএস</p>
              </div>
              <span className="rounded-lg border border-tone-good/30 bg-tone-good/10 px-2 py-0.5 text-[10px] font-bold text-tone-text-good">
                বার্ষিক সুদ ৪%
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => onDeposit(QUICK_BANK_AMOUNT)} data-testid="bank-deposit">
                সঞ্চয়ে জমাও ৳{coins(QUICK_BANK_AMOUNT)}
              </Button>
              <Button variant="secondary" onClick={() => onWithdraw(QUICK_BANK_AMOUNT)} data-testid="bank-withdraw">
                সঞ্চয় থেকে তোলো ৳{coins(QUICK_BANK_AMOUNT)}
              </Button>
            </div>
          </div>

          <div className="rounded-lg border-2 border-brick-border bg-brick-muted p-4 space-y-2.5">
            <p className="text-xs font-bold tracking-normal text-text">ঋণ ও কিস্তি (বয়স ১৮+)</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => onTakeLoan(100_000, 'personal')} data-testid="take-loan">
                ব্যক্তিগত ঋণ নাও ৳১,০০,০০০ (সুদ)
              </Button>
            </div>
            {finance.loans.length > 0 && (
              <ul className="mt-2 space-y-2">
                {finance.loans.map((loan) => (
                  <li
                    key={loan.id}
                    className="flex items-center justify-between gap-3 rounded-lg border-2 border-brick-border bg-surface/60 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-text">{LOAN_KIND_LABELS[loan.kind]}</p>
                      <p className="text-xs text-text-muted">
                        বাকি <span className="font-mono font-semibold tabular-nums text-wealth-text">৳{coins(loan.balance)}</span> · {toBanglaDigits(loan.takenAge)} বছর বয়সে নেওয়া
                      </p>
                    </div>
                    <Button variant="secondary" onClick={() => onRepayLoan(loan.id)} data-testid={`repay-${loan.id}`}>
                      শোধ করো
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-danger-border bg-danger/10 p-4">
            <p className="text-xs leading-relaxed text-danger-text">
              {insolvent
                ? 'তোমার মোট ট্যাকা ঋণের তুলনায় নেতিবাচক — দেউলিয়া ঘোষণা দিলে সম্পত্তি বাজেয়াপ্ত হয়ে ধার মাফ হয়।'
                : 'সচ্ছল অবস্থায় আদালত দেউলিয়া ঘোষণা মানাবে না — ঋণে ডুবলে ফিরে আইসো।'}
            </p>
            <Button variant="danger" onClick={onBankrupt} data-testid="declare-bankruptcy" className="mt-3 w-full justify-center">
              দেউলিয়া ঘোষণা
            </Button>
          </div>
        </div>
      )}

      {subTab === 'market' && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <p className="text-xs font-bold tracking-normal text-text">বাজার ও কেনাকাটা</p>
            {!list ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {BUYABLE_KINDS.map((kind) => {
                  const KindIcon = ASSET_KIND_ICONS[kind];
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setListingKind(kind)}
                      data-testid={`kind-${kind}`}
                      className="flex items-center gap-2.5 rounded-lg border-2 border-brick-border bg-brick-muted px-3.5 py-3 text-left text-xs font-bold text-text hover:bg-surface-raised hover:border-primary/40 transition-all"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-wealth/30 bg-wealth/10 text-wealth-text">
                        <KindIcon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="truncate">{ASSET_KIND_LABELS[kind]}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-text">{ASSET_KIND_LABELS[listingKind!]}</p>
                  <button
                    type="button"
                    onClick={() => setListingKind(null)}
                    data-testid="catalog-back"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary-text hover:underline"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden="true" />
                    <span>বাজারে ফেরো</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {list.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border-2 border-brick-border bg-surface-raised/55 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-text">{item.name}</p>
                        <p className="text-xs font-mono text-wealth-text">
                          ৳{coins(item.price)}
                          {character.money < item.price && (
                            <span className="font-sans text-danger-text"> · পকেটে ট্যাকা কম!</span>
                          )}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          if (onBuy(item.kind, { name: item.name, price: item.price })) {
                            setListingKind(null);
                          }
                        }}
                        data-testid={`buy-${item.id}`}
                      >
                        কিনো
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold tracking-normal text-text">নিজের সম্পদ</p>
            {character.assets.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-brick-muted py-4 text-center text-xs text-text-muted">
                হাতে এখনো কিছু নাই — বাজারে ট্যাকা নিয়া নামো!
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {character.assets.map((asset) => (
                  <li
                    key={asset.id}
                    className="flex items-center justify-between gap-3 rounded-lg border-2 border-brick-border bg-brick-muted px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-text">{asset.name}</p>
                      <p className="text-xs text-text-muted">
                        {ASSET_KIND_LABELS[asset.kind] ?? asset.kind} · <span className="font-mono tabular-nums text-wealth-text">৳{coins(asset.value)}</span> · {toBanglaDigits(asset.acquiredAge)} বছরে কেনা
                      </p>
                    </div>
                    <Button variant="secondary" onClick={() => onSell(asset.id)} data-testid={`sell-${asset.id}`}>
                      বেচে দাও
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CrimeTab({
  character,
  onCommit,
  onPrisonAction,
}: {
  character: Character;
  onCommit: (crimeId: string) => boolean;
  onPrisonAction: () => void;
}) {
  const inJail = character.flags.includes('in_jail');
  const crimeLockedByAge = character.age < 10;
  const bailOut = useGameStore((s) => s.bailOut);
  const prisonGym = useGameStore((s) => s.prisonGym);
  const prisonLibrary = useGameStore((s) => s.prisonLibrary);
  const prisonFight = useGameStore((s) => s.prisonFight);
  const prisonGoodBehavior = useGameStore((s) => s.prisonGoodBehavior);
  const prisonEscape = useGameStore((s) => s.prisonEscape);
  const prisonActions = inJail
    ? [
      { id: 'prison-gym', label: 'জিমে কসরত (স্বাস্থ্য ও হিম্মত বাড়ে)', action: prisonGym },
      { id: 'prison-library', label: 'জেল পুস্তকালয়ে পড়াশোনা (বুদ্ধি বাড়ে)', action: prisonLibrary },
      { id: 'prison-fight', label: 'কয়েদির লগে ঝাঁঝা ঝাঁঝা (হিম্মত ±)', action: prisonFight },
      { id: 'prison-good-behavior', label: 'সদাচরণ — প্যারোল/সাজা হ্রাস', action: prisonGoodBehavior },
      { id: 'prison-escape', label: 'রাতের অন্ধকারে পালানোর ফন্দি (বিটার ঝুঁকি!)', action: prisonEscape },
      { id: 'prison-bail', label: 'জামিন / আপস — টাকা দিয়া খালাস', action: bailOut },
    ]
    : [];

  return (
    <div className="space-y-4">
      {crimeLockedByAge && (
        <div className="rounded-lg border border-tone-neutral/30 bg-tone-neutral/10 p-3.5 text-sm text-tone-text-neutral" role="status" data-testid="crime-age-lock">
          অপরাধের কারবারে নামার আগে অন্তত ১০ বছর বয়স হইতে হবে।
        </div>
      )}
      {inJail && (
        <div className="space-y-3 rounded-lg border border-danger-border bg-danger/10 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-danger-text">
            <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
            <span>লাল দালান (কারাগার)</span>
          </div>
          <p className="text-xs leading-relaxed text-danger-text">
            তুই এহন লাল দালানে (জেলে) বন্দি আছোস — সাজা খাটা শেষে খালাস পাবি। সেল ছাড়া বাইরে নতুন কোনো ধান্ধা করন যাইবো না।
          </p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {prisonActions.map((item) => (
              <li key={item.id}>
                <Button
                  variant={item.id === 'prison-escape' ? 'danger' : 'secondary'}
                  onClick={() => {
                    onPrisonAction();
                    item.action();
                  }}
                  data-testid={item.id}
                  className="w-full justify-start text-left"
                >
                  {item.label}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {CRIMES.map((crime) => {
          const lockedByAge = character.age < crime.minAge;
          const riskPct = Math.round(crime.risk * 100);
          const highRisk = riskPct >= 50;
          return (
            <li
              key={crime.id}
              className="flex flex-col justify-between gap-3 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 transition-colors hover:border-danger-border/50"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-text">{crime.label}</p>
                  <span
                    className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      highRisk
                        ? 'border-danger-border bg-danger/12 text-danger-text'
                        : 'border-wealth/30 bg-wealth/10 text-wealth-text'
                    }`}
                  >
                    রিস্ক {toBanglaDigits(riskPct)}%
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  লাভ ≈<span className="font-mono font-semibold tabular-nums text-wealth-text">৳{coins((crime.reward[0] + crime.reward[1]) / 2)}</span> · বয়স {toBanglaDigits(crime.minAge)}+
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={() => onCommit(crime.id)}
                disabled={inJail || lockedByAge}
                data-testid={`crime-${crime.id}`}
                className="w-full justify-center"
              >
                ঝুঁকি নেও
              </Button>
            </li>
          );
        })}
      </ul>
      {character.criminalRecord.length > 0 && (
        <div className="rounded-lg border border-danger-border/40 bg-danger/5 p-3.5 space-y-2">
          <p className="text-xs font-bold tracking-normal text-danger-text">পুলিশের খাতার রেকর্ড</p>
          <ul className="space-y-1 text-xs text-text-muted">
            {character.criminalRecord.map((entry, index) => {
              const crimeDef = CRIMES.find((c) => c.id === entry.offense);
              const offenseTitle = crimeDef ? crimeDef.label : entry.offense;
              return (
                <li key={`${entry.offense}-${entry.age}-${index}`}>
                  {toBanglaDigits(entry.age)} বছর বয়সে · {offenseTitle} · {entry.served ? 'জেল খাটা শেষ' : `আরো ${toBanglaDigits(entry.sentenceYears)} বছর বাকি`}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function HealthTab({
  character,
  onVisitDoctor,
  onVisitKabiraj,
  onDoGymWorkout,
  onWatchMovie,
  onPrayOrWorship,
}: {
  character: Character;
  onVisitDoctor: () => boolean;
  onVisitKabiraj: () => boolean;
  onDoGymWorkout: () => boolean;
  onWatchMovie: () => boolean;
  onPrayOrWorship: () => boolean;
}) {
  const faithCopy = religionCopyFor(character.religion);
  const vitals = [
    { label: 'স্বাস্থ্য', val: character.stats.health, bar: 'bg-stat-health', text: 'text-tone-text-bad' },
    { label: 'সুখ', val: character.stats.happiness, bar: 'bg-stat-happiness', text: 'text-wealth-text' },
    { label: 'চেহারা', val: character.stats.looks, bar: 'bg-stat-looks', text: 'text-tone-text-funny' },
    { label: 'কর্মফল', val: character.reputation.karma, bar: 'bg-primary', text: 'text-primary-text' },
  ];

  return (
    <div className="space-y-4">
      {/* Stitch 4-Stat Summary Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {vitals.map((v) => (
          <div key={v.label} className="rounded-lg border-2 border-brick-border bg-brick-muted p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-text-muted">{v.label}</span>
              <span className={`font-mono font-bold tabular-nums ${v.text}`}>{toBanglaDigits(v.val)}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-lg bg-border">
              <div
                className={`h-full rounded-lg transition-all duration-300 ${v.bar}`}
                style={{ width: `${Math.max(0, Math.min(100, v.val))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Stitch Tinted Lifestyle Action Bento Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* 1. Healing & Treatment */}
        <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-stat-health/30 bg-stat-health/5 p-4">
          <div className="flex items-center gap-2">
            <Stethoscope className="size-4 text-tone-text-bad" aria-hidden="true" />
            <p className="text-xs font-bold tracking-normal text-text">চিকিৎসা ও নিরাময়</p>
          </div>
          <div className="flex flex-col gap-2">
            <Button variant="secondary" onClick={onVisitDoctor} data-testid="visit-doctor" className="w-full justify-between gap-2 text-left">
              <span className="truncate">ডাক্তারখানা (স্বাস্থ্য +১৫, সুখ +৫)</span>
              <span className="shrink-0 font-mono text-xs font-bold text-wealth-text whitespace-nowrap">−৳৫০</span>
            </Button>
            <Button variant="secondary" onClick={onVisitKabiraj} data-testid="visit-kabiraj" className="w-full justify-between gap-2 text-left">
              <span className="truncate">চকবাজারের কবিরাজ (ভেষজ দাওয়াই)</span>
              <span className="shrink-0 font-mono text-xs font-bold text-wealth-text whitespace-nowrap">−৳১০০</span>
            </Button>
          </div>
        </div>

        {/* 2. Fitness */}
        <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-tone-good/30 bg-tone-good/5 p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Dumbbell className="size-4 text-tone-text-good" aria-hidden="true" />
              <p className="text-xs font-bold tracking-normal text-text">শরীরচর্চা ও ফিটনেস</p>
            </div>
            <p className="text-[11px] text-text-muted">দৈহিক শক্তি, স্বাস্থ্য ও চেহারা ঝকঝকে রাখো</p>
          </div>
          <Button variant="secondary" onClick={onDoGymWorkout} data-testid="gym-workout" className="w-full justify-between gap-2 text-left">
            <span className="truncate">আখড়া ও বডিবিল্ডিং জিম</span>
            <span className="shrink-0 font-mono text-xs font-bold text-wealth-text whitespace-nowrap">−৳১৫০</span>
          </Button>
        </div>

        {/* 3. Entertainment */}
        <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-tone-neutral/30 bg-tone-neutral/5 p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Film className="size-4 text-tone-text-neutral" aria-hidden="true" />
              <p className="text-xs font-bold tracking-normal text-text">বিনোদন ও ফুর্তি</p>
            </div>
            <p className="text-[11px] text-text-muted">একঘেয়েমি কাটাতে বন্ধু বা একা রিল্যাক্স করো</p>
          </div>
          <Button variant="secondary" onClick={onWatchMovie} data-testid="watch-movie" className="w-full justify-between gap-2 text-left">
            <span className="truncate">মধুমিতা সিনেমা হলে ছবি (সুখ +১৬)</span>
            <span className="shrink-0 font-mono text-xs font-bold text-wealth-text whitespace-nowrap">−৳২৫০</span>
          </Button>
        </div>

        {/* 4. Spiritual & Faith */}
        <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-wealth/30 bg-wealth/5 p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-wealth-text" aria-hidden="true" />
              <p className="text-xs font-bold tracking-normal text-text">
                {faithCopy.worshipSectionTitle}
              </p>
            </div>
            <p className="text-[11px] text-text-muted">মানসিক প্রশান্তি ও কর্মফল উজ্জ্বল রাখার চর্চা</p>
          </div>
          <Button variant="secondary" onClick={onPrayOrWorship} data-testid="pray-worship" className="w-full justify-between gap-2 text-left">
            <span className="truncate">{faithCopy.worshipButtonLabel}</span>
            <span className="shrink-0 rounded-lg border border-tone-good/30 bg-tone-good/10 px-2 py-0.5 text-[10px] font-bold text-tone-text-good whitespace-nowrap">
              ফ্রি
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function RomanceTab({
  character,
  onAskOut,
  onMakeOfficial,
  onPropose,
  onBreakup,
  onGetCandidates,
  onDate,
  onGift,
  onHaveBaby,
}: {
  character: Character;
  onAskOut: (candidate: DatingCandidate) => boolean;
  onMakeOfficial: (relationshipId: string) => boolean;
  onPropose: (relationshipId: string, style?: WeddingStyle) => boolean;
  onBreakup: (relationshipId: string) => boolean;
  onGetCandidates: () => DatingCandidate[];
  onDate: (relationshipId: string) => boolean;
  onGift: (relationshipId: string) => boolean;
  onHaveBaby: (relationshipId: string) => boolean;
}) {
  const [candidates, setCandidates] = useState<DatingCandidate[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [proposalTarget, setProposalTarget] = useState<{ id: string; name: string } | null>(null);

  if (character.age < 16) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center rounded-lg border-2 border-brick-border bg-brick-muted">
        <Flame className="size-8 text-tone-bad mb-3 opacity-60" />
        <h3 className="text-sm font-bold text-text">কৈশোরের দিনকাল</h3>
        <p className="text-xs text-text-muted max-w-xs mt-1.5 leading-relaxed">
          ১৬ বছর বয়স না হইলে সিরিয়াস প্রেম-পিরিতির ধান্ধা বন্ধ! এহন বন্ধুদের লগে আড্ডা মারো আর মন দিয়া পড়াশোনা করো।
        </p>
      </div>
    );
  }

  const faithCopy = religionCopyFor(character.religion);
  const relCtx = { religion: character.religion, playerGender: character.gender };
  const romanticPartners = character.relationships.filter(
    (r) => r.alive && ['crush', 'dating', 'partner', 'spouse'].includes(r.relation),
  );
  const livingSpouse = romanticPartners.find((r) => r.relation === 'spouse');

  const handleSearch = () => {
    setCandidates(onGetCandidates());
    setHasSearched(true);
  };

  return (
    <div className="space-y-6">
      {/* 1. Active Relationships */}
      <div>
        <h3 className="text-xs font-bold tracking-normal text-text mb-2.5">
          বর্তমান প্রেম ও সম্পর্ক
        </h3>
        {romanticPartners.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-brick-muted py-4 text-center text-xs text-text-muted">
            তোর জীবনে এহন কোনো ক্রাশ বা ভালোবাসার মানুষ নাই!
          </p>
        ) : (
          <div className="space-y-2.5">
            {romanticPartners.map((partner) => (
              <div
                key={partner.id}
                className="rounded-lg border border-stat-looks/30 bg-brick-muted p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-text">{partner.name}</span>
                      <span className="rounded-lg px-2 py-0.5 text-[10px] font-bold tracking-normal bg-tone-good/10 text-tone-text-good border border-tone-good/25">
                        {relLabel(partner.relation, relCtx)}
                      </span>
                      {(partner.isAffair || (livingSpouse && partner.id !== livingSpouse.id && partner.relation !== 'crush')) && (
                        <span
                          data-testid={`affair-badge-${partner.id}`}
                          className="rounded-lg px-2 py-0.5 text-[10px] font-bold bg-danger/10 text-danger-text border border-danger-border"
                        >
                          পরকীয়া
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">
                      বয়স {toBanglaDigits(partner.age)} {partner.occupation ? `· ${partner.occupation}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] tracking-normal text-text-muted block font-medium">খাতির</span>
                    <span className="text-xs font-bold tabular-nums text-primary-text font-mono">{toBanglaDigits(partner.meter)}%</span>
                  </div>
                </div>

                {/* Relational bond meter */}
                <div>
                  <div className="flex justify-between text-[10px] text-text-muted mb-1">
                    <span>প্রেমের গভীরতা</span>
                    <span className="font-mono tabular-nums">{toBanglaDigits(partner.meter)}/১০০</span>
                  </div>
                  <div className="h-1.5 w-full rounded-lg bg-border overflow-hidden">
                    <div
                      className="h-full rounded-lg bg-primary transition-all"
                      style={{ width: `${partner.meter}%` }}
                    />
                  </div>
                </div>

                {/* Actions based on relationship state */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border">
                  {partner.relation === 'crush' && (
                    <Button
                      variant="secondary"
                      onClick={() =>
                        onAskOut({
                          id: partner.id,
                          name: partner.name,
                          gender: character.gender === 'male' ? 'female' : 'male',
                          age: partner.age,
                          archetype: partner.occupation || 'মহল্লার মানুষ',
                          isCelebrity: false,
                          looks: 50,
                          smarts: 50,
                        })
                      }
                      data-testid={`ask-out-${partner.id}`}
                    >
                      ডেট মারার প্রস্তাব দেও
                    </Button>
                  )}
                  {partner.relation === 'dating' && !livingSpouse && (
                    <Button
                      variant="secondary"
                      onClick={() => onMakeOfficial(partner.id)}
                      data-testid={`make-official-${partner.id}`}
                    >
                      মনের মানুষ বানাও (অফিশিয়াল)
                    </Button>
                  )}
                  {partner.relation === 'partner' && !livingSpouse && (
                    <Button
                      variant="primary"
                      onClick={() => setProposalTarget({ id: partner.id, name: partner.name })}
                      data-testid={`propose-${partner.id}`}
                    >
                      বিয়ের প্রস্তাব দেও
                    </Button>
                  )}
                  {['dating', 'partner', 'spouse'].includes(partner.relation) && (
                    <Button
                      variant="secondary"
                      onClick={() => onDate(partner.id)}
                      data-testid={`date-${partner.id}`}
                    >
                      ডেট মারা (৳২০০)
                    </Button>
                  )}
                  {['dating', 'partner', 'spouse'].includes(partner.relation) && (
                    <Button
                      variant="secondary"
                      onClick={() => onGift(partner.id)}
                      data-testid={`gift-${partner.id}`}
                    >
                      তোহফা দেওয়া (৳৪০০)
                    </Button>
                  )}
                  {['partner', 'spouse'].includes(partner.relation) && character.age >= 18 && (
                    <Button
                      variant="secondary"
                      onClick={() => onHaveBaby(partner.id)}
                      data-testid={`baby-${partner.id}`}
                      className="bg-tone-good/10 text-tone-text-good border-tone-good/25 hover:bg-tone-good/20"
                    >
                      বাচ্চা নেওয়ার চেষ্টা
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => onBreakup(partner.id)}
                    data-testid={`breakup-${partner.id}`}
                    className="rounded-lg border border-danger-border bg-danger/10 hover:bg-danger/20 px-3 py-1.5 text-xs font-semibold text-danger-text transition-all duration-150 ml-auto active:scale-[0.98]"
                  >
                    {partner.relation === 'spouse' ? faithCopy.divorceTerm : 'ব্রেকআপ করো'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Meet Someone / Dating Candidates */}
      <div className="space-y-3 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold tracking-normal text-text">
              নতুন কারো লগে পরিচয়
            </h3>
            <p className="text-xs text-text-muted">শহরের ও মহল্লার পাত্র-পাত্রীর খোঁজখবর</p>
          </div>
          <button
            type="button"
            onClick={handleSearch}
            data-testid="search-dating-pool-btn"
            className="inline-flex items-center gap-1.5 rounded-lg border border-tone-good/30 bg-tone-good/10 hover:bg-tone-good/20 px-3 py-1.5 text-xs font-bold text-tone-text-good transition-all duration-150 active:scale-[0.98]"
          >
            <UserPlus className="size-3.5" />
            <span>সন্ধান করো</span>
          </button>
        </div>

        {livingSpouse && (
          <div
            data-testid="married-affair-warning"
            className="rounded-lg border border-danger-border/60 bg-danger/10 px-3 py-2 text-xs text-danger-text"
          >
            সতর্কতা: ঘরে {livingSpouse.name} থাকতেও নতুন কারো সাথে আগাইলে তা সরাসরি পরকীয়া হিসেবে গণ্য হবে (কর্ম ক্ষতি ও বিচ্ছেদের ঝুঁকি)!
          </div>
        )}

        {hasSearched && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {candidates.map((candidate, idx) => (
              <div
                key={`${candidate.name}-${idx}`}
                className="flex flex-col justify-between gap-2.5 rounded-lg border-2 border-brick-border bg-brick-muted p-3.5 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-text">{candidate.name}</span>
                    <span className="rounded-lg border-2 border-brick-border bg-surface px-2 py-0.5 text-[10px] font-semibold tabular-nums text-text-muted">
                      বয়স {toBanglaDigits(candidate.age)}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-1">
                    {candidate.archetype} · রূপ: {toBanglaDigits(candidate.looks)} · বুদ্ধি: {toBanglaDigits(candidate.smarts)}
                  </p>
                </div>
                <Button
                  variant={livingSpouse ? 'danger' : 'secondary'}
                  onClick={() => onAskOut(candidate)}
                  data-testid={`candidate-askout-${idx}`}
                  className="w-full justify-center"
                >
                  {livingSpouse ? 'পরকীয়ার প্রস্তাব' : 'প্রস্তাব দেও'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {proposalTarget && (
        <WeddingTierModal
          open={proposalTarget !== null}
          partnerName={proposalTarget.name}
          religion={character.religion}
          balance={character.money}
          onSelect={(style) => {
            const targetId = proposalTarget.id;
            setProposalTarget(null);
            onPropose(targetId, style);
          }}
          onClose={() => setProposalTarget(null)}
        />
      )}
    </div>
  );
}