'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLayoutTier } from '@/lib/hooks/useLayoutTier';
import { soundManager } from '@/lib/audio/SoundManager';
import { musicArcForAge, type MusicArcId, type SfxEvent } from '@/lib/audio/manifest';
import { lifeStageForAge } from '@/lib/engine/life';
import { eligibleHeirs } from '@/lib/engine/legacy';
import type { Character, LifeEventDef } from '@/lib/engine/types';
import { hapticForSfx } from '@/lib/haptics';
import { toBanglaDigits } from '@/lib/ui/bnFormat';
import { useGameStore } from '@/lib/store/gameStore';
import { settingsStore } from '@/lib/store/settingsStore';
import { motion as motionTokens } from '@/lib/theme';
import { MomentSting } from '@/components/motion/MomentSting';
import { ActiveMenu, type AssetsSubTab, type Tab } from './ActiveMenu';
import { ControlDeck } from './ControlDeck';
import { HeirOffer } from './HeirOffer';
import { LifeSummary } from './LifeSummary';
import { ProfileSheet } from './ProfileSheet';
import { RelationsSheet } from './RelationsSheet';
import { SettingsPanel } from './SettingsPanel';
import { StickyHeader } from './StickyHeader';
import { CustomLifeModal } from './CustomLifeModal';
import { PauseMenu } from './PauseMenu';
import { ShortcutsModal } from './ShortcutsModal';
import { BabyNamingModal } from './BabyNamingModal';
import { MilestoneModal } from './MilestoneModal';
import { FamilyTreeModal } from './FamilyTreeModal';

import { LeftSidebar } from './dashboard/LeftSidebar';
import { RightRail } from './dashboard/RightRail';
import { TimelineStream } from './dashboard/TimelineStream';
import { EventCard } from './dashboard/EventCard';
import { Button } from '@/components/ui/Button';
import { ModalOverlay } from '@/components/ui/ModalOverlay';
import { Sparkles, AlertCircle, Sliders, Settings, ThumbsDown, CircleCheck, X, RotateCcw, Upload, HeartPulse, AlertTriangle, GitBranch } from 'lucide-react';

interface Snapshot {
  id: string;
  alive: boolean;
  age: number;
  stage: string;
  arc: MusicArcId;
  health: number;
  happiness: number;
  smarts: number;
  looks: number;
  money: number;
}

function snapshotOf(character: Character): Snapshot {
  return {
    id: character.id,
    alive: character.alive,
    age: character.age,
    stage: lifeStageForAge(character.age),
    arc: musicArcForAge(character.age),
    health: character.stats.health,
    happiness: character.stats.happiness,
    smarts: character.stats.smarts,
    looks: character.stats.looks,
    money: character.money,
  };
}

const toneCue: Record<LifeEventDef['tone'], SfxEvent> = {
  good: 'good_event',
  bad: 'bad_event',
  neutral: 'neutral_event',
  funny: 'funny_event',
};

const STAGE_HINT: Record<ReturnType<typeof lifeStageForAge>, { label: string; hint: string }> = {
  infant: { label: 'শিশুকাল', hint: 'আম্মা-আব্বার যত্নে বড়ো হও' },
  child: { label: 'ছেলেবেলা', hint: 'স্কুলে ভর্তি হইয়া পড়ালেখায় মন দাও' },
  teen: { label: 'কৈশোর', hint: 'রেজাল্ট ভালো করো, পাক্কা বন্ধু গড়ো' },
  'young-adult': { label: 'তরুণ বয়স', hint: 'পড়াশোনা, চাকরি কিংবা ব্যবসা — যেভাবে পারো আগায়া যাও' },
  adult: { label: 'যৌবন', hint: 'সংসার, কারবার আর খাতির-পাতির পাল্লা সামলাও' },
  'middle-aged': { label: 'মধ্যবয়স', hint: 'সম্পদ গছাও, বাচ্চাদের ভবিষ্যতের ফিকির করো' },
  senior: { label: 'বার্ধক্য', hint: 'শরীর সামলাও — গতরে গতরে গল্প জমাইয়া রাখো' },
};

export function GameHub() {
  const character = useGameStore((s) => s.character);
  const familyTree = useGameStore((s) => s.familyTree);
  const pendingEvents = useGameStore((s) => s.pendingEvents);
  const pendingMilestones = useGameStore((s) => s.pendingMilestones);
  const currentEventIndex = useGameStore((s) => s.currentEventIndex);
  const isHydrated = useGameStore((s) => s.isHydrated);
  const message = useGameStore((s) => s.message);
  const rejection = useGameStore((s) => s.rejection);
  const error = useGameStore((s) => s.error);
  const pendingSting = useGameStore((s) => s.pendingSting);
  const stingToken = useGameStore((s) => s.stingToken);

  const hydrate = useGameStore((s) => s.hydrate);
  const newGame = useGameStore((s) => s.newGame);
  const ageUpAsync = useGameStore((s) => s.ageUpAsync);
  const isGeneratingEvent = useGameStore((s) => s.isGeneratingEvent);
  const resolveCurrentChoice = useGameStore((s) => s.resolveCurrentChoice);
  const exportToJson = useGameStore((s) => s.exportToJson);
  const importFromRaw = useGameStore((s) => s.importFromRaw);
  const resetGame = useGameStore((s) => s.resetGame);
  const clearRejection = useGameStore((s) => s.clearRejection);
  const clearMessage = useGameStore((s) => s.clearMessage);
  const continueAsHeir = useGameStore((s) => s.continueAsHeir);
  const isPaused = useGameStore((s) => s.isPaused);
  const setPaused = useGameStore((s) => s.setPaused);
  const musicEnabled = settingsStore((s) => s.musicEnabled);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [actionsTab, setActionsTab] = useState<Tab>('school');
  const [actionsSubTab, setActionsSubTab] = useState<AssetsSubTab>('market');
  const [profileOpen, setProfileOpen] = useState(false);
  const [relsOpen, setRelsOpen] = useState(false);
  const [familyTreeOpen, setFamilyTreeOpen] = useState(false);
  const [customLifeOpen, setCustomLifeOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const prevSnapshot = useRef<Snapshot | null>(null);
  const deathPlayed = useRef(false);
  const layoutTier = useLayoutTier();
  const router = useRouter();
  const paramsHandled = useRef(false);
  const isMobile = layoutTier === 'mobile';
  const isTablet = layoutTier === 'tablet';
  const isDesktop = layoutTier === 'desktop';

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const popupText = rejection ?? message;
  const clearPopup = rejection ? clearRejection : clearMessage;
  const [toastHovered, setToastHovered] = useState(false);

  useEffect(() => {
    if (!popupText || toastHovered) return;
    const autoDismiss = window.setTimeout(clearPopup, 4500);
    return () => window.clearTimeout(autoDismiss);
  }, [popupText, toastHovered, clearPopup]);

  function playCue(event: SfxEvent) {
    if (!soundManager.soundEnabled) return;
    soundManager.play(event);
    hapticForSfx(event);
  }

  useEffect(() => {
    if (!character) {
      prevSnapshot.current = null;
      deathPlayed.current = false;
      soundManager.stopMusic();
      return;
    }

    const prev = prevSnapshot.current;
    if (!prev || prev.id !== character.id) {
      const initial = snapshotOf(character);
      prevSnapshot.current = initial;
      deathPlayed.current = !character.alive;
      soundManager.startMusic(initial.arc);
      return;
    }

    if (prev.alive && !character.alive) {
      if (!deathPlayed.current) {
        deathPlayed.current = true;
        playCue('death');
      }
      prevSnapshot.current = snapshotOf(character);
      return;
    }
    if (!prev.alive) return;

    const next = snapshotOf(character);
    if (next.stage !== prev.stage) {
      playCue('life_stage_change');
    }
    if (next.arc !== prev.arc) {
      soundManager.startMusic(next.arc);
      // The 18th-birthday arc crossover is the one audible life "jump":
      // a short bundled sting plays cleanly alongside switching to late-life music.
      if (next.arc === 'late') playCue('jump');
    }

    if (next.health < prev.health) playCue('stat_down');
    else if (next.health > prev.health) playCue('stat_up');
    if (next.happiness < prev.happiness) playCue('stat_down');
    else if (next.happiness > prev.happiness) playCue('stat_up');
    if (next.smarts < prev.smarts) playCue('stat_down');
    else if (next.smarts > prev.smarts) playCue('stat_up');
    if (next.looks < prev.looks) playCue('stat_down');
    else if (next.looks > prev.looks) playCue('stat_up');

    if (next.money < prev.money) playCue('money_down');
    else if (next.money > prev.money) playCue('money_up');

    prevSnapshot.current = next;
  }, [character]);

  const prevMusicEnabled = useRef(musicEnabled);
  useEffect(() => {
    const wasEnabled = prevMusicEnabled.current;
    prevMusicEnabled.current = musicEnabled;
    if (!wasEnabled && musicEnabled && character) {
      soundManager.startMusic(musicArcForAge(character.age));
    }
  }, [musicEnabled, character]);

  useEffect(() => {
    return () => {
      prevSnapshot.current = null;
      soundManager.stopMusic();
    };
  }, []);

  const onExport = () => {
    const json = exportToJson();
    if (!json) return;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jibon-niye-khela-save.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const onImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => importFromRaw(String(reader.result ?? ''));
    reader.onerror = () => {
      useGameStore.setState({ error: 'ফাইলডা পড়া গেলো না মিয়া — ফরম্যাট ঠিক আছে তো?' });
    };
    reader.readAsText(file);
  };

  const onChoose = (event: LifeEventDef, choiceId: string) => {
    const applied = resolveCurrentChoice(choiceId, event.id);
    if (!applied) return;
    if (!event.moment) playCue(toneCue[event.tone]);
  };

  const onAgeUp = useCallback(async () => {
    const applied = await ageUpAsync();
    if (applied) {
      soundManager.play('age_up');
      hapticForSfx('age_up');
    }
  }, [ageUpAsync]);

  const openActions = (initialTab: Tab = 'school', initialAssetsSubTab: AssetsSubTab = 'market') => {
    setActionsTab(initialTab);
    setActionsSubTab(initialAssetsSubTab);
    setActionsOpen(true);
  };

  const startFreshLife = useCallback(() => {
    const seed = newGame();
    playCue('birth');
    return seed;
  }, [newGame]);

  const onContinueAsHeir = (heirId: string) => {
    if (continueAsHeir(heirId)) playCue('birth');
  };

  useEffect(() => {
    if (!isHydrated || paramsHandled.current) return;
    if (typeof window === 'undefined') return;
    paramsHandled.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('start') === '1' && !character) {
      startFreshLife();
      window.history.replaceState(null, '', '/play');
    } else if (params.get('custom') === '1') {
      setTimeout(() => setCustomLifeOpen(true), 0);
      window.history.replaceState(null, '', '/play');
    }
  }, [isHydrated, character, startFreshLife]);

  const noCharacter = !character;
  const dead = Boolean(character && !character.alive && pendingEvents.length === 0);
  const currentEvent = pendingEvents.length > 0 ? pendingEvents[currentEventIndex] : null;
  const heirs = dead && character ? eligibleHeirs(character, familyTree) : [];

  useEffect(() => {
    if (!dead) return;
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    const chronicleEl = document.getElementById('chronicle-scroll');
    chronicleEl?.scrollTo({ top: 0, behavior: 'auto' });
    mobileScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [dead]);
  const canAgeUp = Boolean(
    character &&
      character.alive &&
      pendingEvents.length === 0 &&
      pendingMilestones.length === 0 &&
      !isGeneratingEvent,
  );

  // When any overlay is up, the dashboard panels behind it must stay fully
  // neutral + inactive: `inert` disables clicks, keyboard focus and :hover
  // highlights so stale focus/hover rings never bleed through the scrim.
  const anyOverlayOpen = Boolean(
    settingsOpen ||
      actionsOpen ||
      profileOpen ||
      relsOpen ||
      familyTreeOpen ||
      customLifeOpen ||
      shortcutsOpen ||
      resetConfirmOpen ||
      isPaused ||
      pendingMilestones.length > 0 ||
      Boolean(currentEvent),
  );

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // 1. Text input safety: do not fire game shortcuts if typing in any form input
      const target = document.activeElement as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isInput) {
        // If typing in input, let normal keys (1-4, ?, Space) pass through.
        return;
      }

      // 2. Shortcuts modal toggle ('?' or 'Shift+/')
      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      // 3. Escape key handling (strict hierarchy):
      // - Close topmost open modal first
      // - If pause menu is open (isPaused), resume game
      // - If in active game with nothing open, open pause menu
      if (e.key === 'Escape') {
        if (resetConfirmOpen) {
          e.preventDefault();
          setResetConfirmOpen(false);
          return;
        }
        if (shortcutsOpen) {
          e.preventDefault();
          setShortcutsOpen(false);
          return;
        }
        if (settingsOpen) {
          e.preventDefault();
          setSettingsOpen(false);
          return;
        }
        if (customLifeOpen) {
          e.preventDefault();
          setCustomLifeOpen(false);
          return;
        }
        if (actionsOpen) {
          e.preventDefault();
          setActionsOpen(false);
          return;
        }
        if (profileOpen) {
          e.preventDefault();
          setProfileOpen(false);
          return;
        }
        if (relsOpen) {
          e.preventDefault();
          setRelsOpen(false);
          return;
        }
        if (familyTreeOpen) {
          e.preventDefault();
          setFamilyTreeOpen(false);
          return;
        }

        if (isPaused) {
          e.preventDefault();
          setPaused(false);
          return;
        }

        // Guard against standalone/portal modals (MilestoneModal, BabyNamingModal,
        // RelationshipModal) that handle Escape independently via ModalOverlay.
        if (document.querySelector('[aria-modal="true"]')) {
          return;
        }

        if (character && character.alive) {
          e.preventDefault();
          setPaused(true);
          return;
        }
      }

      // 4. Space for primary action (Age Up when on dashboard and not in modal/paused/event)
      if (e.key === ' ' || e.key === 'Spacebar') {
        const isInteractiveFocused =
          target &&
          (target.tagName === 'BUTTON' ||
            target.tagName === 'A' ||
            target.getAttribute('role') === 'button');

        // If focus is not on an interactive element, Space triggers primary action
        if (
          !isInteractiveFocused &&
          canAgeUp &&
          !isPaused &&
          !resetConfirmOpen &&
          !shortcutsOpen &&
          !settingsOpen &&
          !customLifeOpen &&
          !actionsOpen &&
          !profileOpen &&
          !relsOpen &&
          !familyTreeOpen
        ) {
          e.preventDefault();
          onAgeUp();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    resetConfirmOpen,
    shortcutsOpen,
    settingsOpen,
    customLifeOpen,
    actionsOpen,
    profileOpen,
    relsOpen,
    familyTreeOpen,
    isPaused,
    character,
    canAgeUp,
    setPaused,
    onAgeUp,
  ]);

  if (!isHydrated) {
    return (
      <div className="toy-baseplate flex min-h-screen items-center justify-center text-text">
        <div className="brick-card flex items-center gap-3 px-5 py-3.5">
          <div className="size-4 animate-spin rounded-full border-2 border-brick-border border-t-transparent" />
          <p className="text-sm font-extrabold">দুনিয়া গুছানো হইতেছে…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="toy-baseplate relative min-h-screen w-full text-text selection:bg-brick-yellow selection:text-ink font-sans">
      <h1 className="sr-only">জীবন নিয়ে খেলা — এক লাইফ সিমুলেশন</h1>

      <div
        inert={anyOverlayOpen}
        aria-hidden={anyOverlayOpen || undefined}
        data-game-background="true"
      />

      <AnimatePresence>
        {(rejection || message) && (
          <motion.div
            className={`pointer-events-none fixed inset-x-3 bottom-[144px] sm:inset-x-auto sm:right-5 z-[70] flex justify-center sm:justify-end ${
              settingsOpen ||
              actionsOpen ||
              profileOpen ||
              relsOpen ||
              familyTreeOpen ||
              customLifeOpen ||
              shortcutsOpen ||
              resetConfirmOpen ||
              isPaused
                ? 'sm:top-auto sm:bottom-5'
                : 'sm:bottom-auto sm:top-4'
            }`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
          >
            <motion.div
              onMouseEnter={() => setToastHovered(true)}
              onMouseLeave={() => setToastHovered(false)}
              className={`brick-card pointer-events-auto relative flex w-full max-w-[340px] items-start gap-2.5 p-3 text-xs sm:text-sm font-bold leading-[1.45] ${
                rejection
                  ? 'bg-danger text-on-danger'
                  : 'bg-brick-surface text-text border-l-[6px] border-l-brick-green'
              }`}
              role={rejection ? 'alert' : 'status'}
              aria-live={rejection ? 'assertive' : 'polite'}
              data-testid={rejection ? 'rejection-popup' : 'success-popup'}
              initial={{ opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -4 }}
              transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
            >
              {rejection ? (
                <ThumbsDown className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary-text" aria-hidden="true" />
              )}
              <p className="min-w-0 flex-1 font-body leading-[1.5]">{toBanglaDigits(rejection ?? message ?? '')}</p>
              <button
                type="button"
                onClick={rejection ? clearRejection : clearMessage}
                data-testid={rejection ? 'dismiss-rejection' : 'dismiss-message'}
                className="brick-btn flex size-7 shrink-0 items-center justify-center bg-brick-surface text-text cursor-pointer"
                aria-label={rejection ? 'সতর্কবার্তা বন্ধ করো' : 'বার্তা বন্ধ করো'}
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        inert={anyOverlayOpen}
        aria-hidden={anyOverlayOpen || undefined}
        data-game-background="true"
        className={isMobile ? 'flex h-[100dvh] flex-col overflow-hidden' : undefined}
      >
        {isMobile && character && (
          <>
            <StickyHeader character={character} compact />
            {character.alive && (
              <div
                className="flex shrink-0 items-center gap-2 overflow-x-auto border-b-2 border-brick-border bg-brick-muted px-3 py-2 scrollbar-none"
                data-testid="mobile-quick-access"
              >
                <button
                  type="button"
                  onClick={() => openActions('health')}
                  data-testid="mobile-quick-health"
                  className="brick-btn inline-flex min-h-[38px] shrink-0 items-center gap-1.5 bg-brick-surface px-3 py-1.5 text-xs font-extrabold text-text cursor-pointer"
                >
                  <HeartPulse className="size-3.5 text-tone-text-bad" aria-hidden="true" />
                  <span>স্বাস্থ্য ও জিম</span>
                </button>
                <button
                  type="button"
                  onClick={() => openActions('crime')}
                  data-testid="mobile-quick-crime"
                  className="brick-btn inline-flex min-h-[38px] shrink-0 items-center gap-1.5 bg-brick-yellow px-3 py-1.5 text-xs font-extrabold text-ink cursor-pointer"
                >
                  <AlertTriangle className="size-3.5" aria-hidden="true" />
                  <span>ধাপ্পাবাজি</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFamilyTreeOpen(true)}
                  data-testid="mobile-quick-family"
                  className="brick-btn inline-flex min-h-[38px] shrink-0 items-center gap-1.5 bg-brick-blue px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  <GitBranch className="size-3.5" aria-hidden="true" />
                  <span>ফ্যামিলি ট্রি</span>
                </button>
              </div>
            )}
          </>
        )}

      {/* Main Layout:
          - Mobile (< 768px): 1-Column stack
          - Tablet (768px–1279px): Asymmetric 2-Column split (264px Left : fluid Chronicle)
          - Desktop (≥ 1280px): Fluid 3-Region chronicle-first grid (260px Left : fluid Center : 292px Right)
      */}
      <div
        ref={isMobile ? mobileScrollRef : undefined}
        tabIndex={isMobile ? 0 : undefined}
        className={`relative z-10 mx-auto w-full max-w-[1680px] overflow-x-hidden ${isMobile
        ? 'flex-1 min-h-0 overflow-y-auto px-3 pb-3 focus:outline-none'
        : 'h-[100dvh] overflow-hidden px-3 py-3 sm:px-4 sm:py-4 md:px-5 lg:py-4 xl:px-6'
      }`}>
        <div
          className={`grid ${isMobile ? 'min-h-full' : 'h-full'} min-h-0 ${noCharacter
            ? 'grid-cols-1 place-items-center'
            : isMobile
              ? 'grid-cols-1 items-stretch'
              : isTablet
                ? 'grid-cols-[286px_minmax(0,1fr)] items-stretch gap-4'
                : 'grid-cols-[286px_minmax(0,1fr)_286px] xl:grid-cols-[292px_minmax(0,1fr)_296px] items-stretch gap-4 xl:gap-5'
            }`}
        >
          {/* Left Column (Sticky Sidebar) */}
          {!isMobile && !noCharacter && (
            <div className="sticky top-0 h-full min-h-0 min-w-0">
              <LeftSidebar
                character={character}
                onOpenProfile={() => setProfileOpen(true)}
                onOpenActions={openActions}
                onOpenRelations={() => setRelsOpen(true)}
                onOpenFamilyTree={() => setFamilyTreeOpen(true)}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenShortcuts={() => setShortcutsOpen(true)}
                onExport={onExport}
                onImportClick={() => fileInputRef.current?.click()}
                onReset={() => setResetConfirmOpen(true)}
              />
            </div>
          )}

          {/* Center Column */}
          <main
            className={`${isMobile
              ? noCharacter
                ? 'w-full max-w-xl pb-20'
                : 'pb-36'
              : noCharacter
                ? 'w-full max-w-xl max-h-full'
                : ''
              } flex flex-col min-h-0 min-w-0 overflow-x-hidden scrollbar-none`}
          >
            {/* Life-stage Hub Row */}
            {character && character.alive && !isMobile && (() => {
              const stageAnchors = [
                { start: 0, end: 6, nextLabel: 'স্কুল ভর্তি (৬ বছর)' },
                { start: 6, end: 15, nextLabel: 'এসএসসি/কৈশোর (১৫ বছর)' },
                { start: 15, end: 18, nextLabel: 'কলেজ ও প্রাপ্তবয়স (১৮ বছর)' },
                { start: 18, end: 25, nextLabel: 'পেশা ও সংসার (২৫ বছর)' },
                { start: 25, end: 45, nextLabel: 'মধ্যবয়স (৪৫ বছর)' },
                { start: 45, end: 60, nextLabel: 'অবসর কাল (৬০ বছর)' },
                { start: 60, end: 90, nextLabel: 'শতবর্ষী পথচলা' },
              ];
              const stageInfo =
                stageAnchors.find((s) => character.age < s.end) ??
                stageAnchors[stageAnchors.length - 1];
              const pct = Math.min(
                100,
                Math.max(
                  4,
                  Math.round(
                    ((character.age - stageInfo.start) /
                      Math.max(1, stageInfo.end - stageInfo.start)) *
                      100,
                  ),
                ),
              );
              return (
                <div className="brick-card relative z-10 mt-2 mb-3 flex flex-shrink-0 flex-col gap-2 px-4 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-text-muted leading-[1.45]">
                          জীবনের ধাপ
                        </p>
                        <span className="brick-badge inline-flex items-center gap-1 bg-brick-yellow px-2.5 py-0.5 text-xs font-black tabular-nums text-ink">
                          বয়স {toBanglaDigits(character.age)}
                        </span>
                      </div>
                      <span className="block text-base font-black text-text leading-[1.45]">
                        {STAGE_HINT[lifeStageForAge(character.age)].label}
                      </span>
                      <p className="mt-0.5 text-xs font-semibold leading-[1.45] text-text-muted">
                        {STAGE_HINT[lifeStageForAge(character.age)].hint}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-[5px] border-2 border-brick-border bg-brick-muted">
                      <div
                        className="h-full bg-brick-green transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs font-bold text-text-muted leading-[1.45]">
                      পরবর্তী: {stageInfo.nextLabel}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Scrollable Timeline Pane */}
            <div
              id="chronicle-scroll"
              tabIndex={0}
              aria-label="জীবনবৃত্তান্তের ধারাবাহিকতা"
              className={`${isMobile
                ? 'flex flex-col'
                : noCharacter
                  ? 'flex-1 min-h-0 overflow-y-auto brick-scroll focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick-blue'
                  : 'flex-1 min-h-0 overflow-y-auto pt-1 pr-1.5 brick-scroll focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick-blue'
                } flex flex-col min-w-0 overflow-x-hidden`}
            >
            {message && (
              <div
                className="brick-card-sm mb-3 flex items-center gap-2.5 border-l-[6px] border-l-brick-green bg-brick-surface p-3 text-xs font-bold text-text"
                data-testid="message"
              >
                <span className="size-2.5 shrink-0 rounded-[3px] border border-brick-border bg-brick-green" />
                <span className="leading-[1.45]">{toBanglaDigits(message)}</span>
              </div>
            )}
            {error && (
              <div
                className="brick-card-sm mb-3 flex items-center gap-2.5 bg-danger p-3 text-xs font-bold text-on-danger"
                data-testid="error"
              >
                <AlertCircle className="size-4 shrink-0" />
                <span className="leading-[1.45]">{error}</span>
              </div>
            )}

            {/* Empty State / Start Journey Card */}
            {noCharacter && (
              <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
                className="brick-card relative my-auto flex flex-col items-center justify-center p-6 sm:p-9 text-center"
              >
                <div className="mb-4 flex size-14 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
                  <Sparkles className="size-7" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-text leading-[1.45]">
                  নতুন জীবন শুরু করো
                </h2>
                <p className="mt-2 max-w-md text-sm text-text-muted font-medium leading-[1.6]">
                  সিদ্ধান্ত নিয়া, সম্পর্ক গড়ো, ভাগ্য গুছাও — আর দেখো জীবন কোন্ কোন্ অপ্রত্যাশিত মোড়ে ঘুইরা যায়!
                </p>
                <div className="mt-6 grid w-full max-w-md grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={startFreshLife}
                    data-testid="new-game"
                    className="brick-btn-lg inline-flex h-12 w-full items-center justify-center gap-2 bg-brick-green px-5 text-sm font-black text-ink cursor-pointer"
                  >
                    <Sparkles className="size-4" />
                    <span>নতুন জীবন শুরু করো</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomLifeOpen(true)}
                    data-testid="open-custom-life-btn"
                    className="brick-btn inline-flex h-12 w-full items-center justify-center gap-2 bg-brick-yellow px-5 text-sm font-black text-ink cursor-pointer"
                  >
                    <Sliders className="size-4" />
                    <span>নিজের মতো জীবন</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="empty-load-save"
                    className="brick-btn inline-flex h-11 w-full items-center justify-center gap-2 bg-brick-surface px-5 text-xs font-extrabold text-text hover:bg-brick-muted cursor-pointer"
                  >
                    <Upload className="size-4" />
                    <span>সেভ লোড করো</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    data-testid="open-settings"
                    className="brick-btn inline-flex h-11 w-full items-center justify-center gap-2 bg-brick-surface px-5 text-xs font-extrabold text-text hover:bg-brick-muted cursor-pointer"
                  >
                    <Settings className="size-4" />
                    <span>সেটিংস</span>
                  </button>
                </div>
              </motion.section>
            )}

            {/* Timeline Stream */}
            {character && character.alive && (
              <TimelineStream
                history={character.history}
                scrollContainerId={isMobile ? undefined : 'chronicle-scroll'}
              />
            )}

            {/* Life Summary Screen on Death */}
            {dead && character && (
              <div className="flex flex-col gap-5 py-4">
                <LifeSummary character={character} />
                <HeirOffer heirs={heirs} onContinue={onContinueAsHeir} />
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={startFreshLife}
                    data-testid="new-life"
                    className="brick-btn-lg bg-brick-green px-6 py-3 text-sm font-black text-ink cursor-pointer"
                  >
                    আবার নতুন জীবন শুরু করো
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomLifeOpen(true)}
                    data-testid="new-custom-life"
                    className="brick-btn bg-brick-yellow px-6 py-3 text-sm font-black text-ink cursor-pointer"
                  >
                    নিজের মতো জীবন
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="brick-btn bg-danger px-6 py-3 text-xs font-extrabold text-on-danger cursor-pointer"
                  >
                    রিসেট
                  </button>
                </div>
              </div>
            )}

            {/* Sticky Age-Up Dock */}
            {character && character.alive && !isMobile && (
              <div className="sticky bottom-0 z-10 mt-auto flex justify-center bg-canvas-bg/95 px-2 pb-2 pt-3">
                <button
                  type="button"
                  onClick={onAgeUp}
                  disabled={!canAgeUp}
                  aria-busy={isGeneratingEvent}
                  data-testid="age-up"
                  className="brick-btn-lg relative inline-flex h-12 min-w-[230px] items-center justify-center gap-2 bg-brick-green px-6 text-sm font-black text-ink cursor-pointer disabled:pointer-events-none disabled:opacity-45"
                >
                  {isGeneratingEvent ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-ink border-t-transparent" aria-hidden="true" />
                      <span>ভাবছে…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-4" aria-hidden="true" />
                      <span>বয়স বাড়াও (+১ বছর)</span>
                    </>
                  )}
                </button>
              </div>
            )}
            </div>
          </main>

          {/* Right Column (Secondary Stats Rail): Desktop */}
          {isDesktop && !noCharacter && (
            <div className="relative z-40 sticky top-0 h-full min-h-0 min-w-0">
              <RightRail
                character={character}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenShortcuts={() => setShortcutsOpen(true)}
                onExport={onExport}
                onImport={() => fileInputRef.current?.click()}
                onReset={() => setResetConfirmOpen(true)}
                onStartFreshLife={startFreshLife}
                onOpenCustomLife={() => setCustomLifeOpen(true)}
                onOpenFamilyTree={() => setFamilyTreeOpen(true)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Control Deck (< 768px) */}
        {isMobile && (
          <ControlDeck
            hasCharacter={Boolean(character)}
            canAgeUp={canAgeUp}
            isGeneratingEvent={isGeneratingEvent}
            onAgeUp={onAgeUp}
            onExport={onExport}
            onImportClick={() => fileInputRef.current?.click()}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenShortcuts={() => setShortcutsOpen(true)}
            onOpenActions={openActions}
            onOpenProfile={() => setProfileOpen(true)}
            onOpenRelations={() => setRelsOpen(true)}
            onStartFreshLife={startFreshLife}
            onOpenCustomLife={() => setCustomLifeOpen(true)}
            onReset={() => setResetConfirmOpen(true)}
          />
        )}
      </div>

      {/* Interactive Dilemma / Event Card — rendered above the inert background so
          the wrapped dashboard stays fully inactive while a life question is open */}
      {character && character.alive && currentEvent && pendingMilestones.length === 0 && (
        <EventCard
          key={currentEvent.id}
          event={currentEvent}
          onChoose={(choiceId) => onChoose(currentEvent, choiceId)}
        />
      )}

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        data-testid="import-save"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          if (file) onImportFile(file);
          e.currentTarget.value = '';
        }}
      />

      {/* Modals & Overlays */}
      {character && (
        <ProfileSheet
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          character={character}
          onOpenSettings={() => {
            setProfileOpen(false);
            setSettingsOpen(true);
          }}
          onOpenShortcuts={() => {
            setProfileOpen(false);
            setShortcutsOpen(true);
          }}
          onOpenCustomLife={() => {
            setProfileOpen(false);
            setCustomLifeOpen(true);
          }}
        />
      )}

      {character && (
        <RelationsSheet
          open={relsOpen}
          onClose={() => setRelsOpen(false)}
          character={character}
          onOpenFamilyTree={() => {
            setRelsOpen(false);
            setFamilyTreeOpen(true);
          }}
        />
      )}

      {character && (
        <FamilyTreeModal
          open={familyTreeOpen}
          onClose={() => setFamilyTreeOpen(false)}
          character={character}
          familyTree={familyTree}
        />
      )}

      <CustomLifeModal
        open={customLifeOpen}
        onClose={() => setCustomLifeOpen(false)}
        onStarted={() => playCue('birth')}
      />
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ActiveMenu
        key={`${actionsTab}-${actionsSubTab}`}
        open={actionsOpen}
        onClose={() => setActionsOpen(false)}
        initialTab={actionsTab}
        initialAssetsSubTab={actionsSubTab}
      />
      <PauseMenu
        open={isPaused}
        onResume={() => setPaused(false)}
        onOpenSettings={() => {
          setPaused(false);
          setSettingsOpen(true);
        }}
        onOpenShortcuts={() => {
          setPaused(false);
          setShortcutsOpen(true);
        }}
        onExport={onExport}
        onQuitToLanding={() => {
          setPaused(false);
          resetGame();
          router.push('/');
        }}
      />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <ModalOverlay
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        id="reset-confirm"
        dataTestId="reset-confirm-modal"
        title="সত্যিই কি বর্তমান জীবন মুছে ফেলবা?"
        subtitle="একবার রিসেট করলে এই জীবনের সব স্মৃতি, টাকা আর সম্পর্ক হারাইয়া যাইবো।"
        icon={<RotateCcw className="size-5 text-danger-text" />}
        maxWidth="max-w-md"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button
              variant="secondary"
              data-testid="reset-cancel"
              onClick={() => setResetConfirmOpen(false)}
              autoFocus
            >
              বাতিল
            </Button>
            <Button
              variant="danger"
              data-testid="reset-confirm"
              onClick={() => {
                setResetConfirmOpen(false);
                resetGame();
              }}
            >
              হ্যাঁ, রিসেট করো
            </Button>
          </div>
        }
      >
        <p className="font-body text-sm leading-relaxed text-text-muted">
          নতুন কইরা জীবন গড়ার আগে চাইলে{' '}
          <span className="font-semibold text-text">সেভ নামাইয়া</span> ফাইল হিসেবে রাইখা দিতে পারো।
        </p>
      </ModalOverlay>
      <BabyNamingModal />
      <MilestoneModal onOpenActionsTab={(tab) => openActions(tab)} />
      <MomentSting key={stingToken} kind={pendingSting} token={stingToken} />
    </div>
  );
}