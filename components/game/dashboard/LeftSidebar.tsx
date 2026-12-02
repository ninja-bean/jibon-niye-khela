'use client';

import {
  Activity,
  Briefcase,
  Car,
  ChevronRight,
  Coins,
  Download,
  Flame,
  GitBranch,
  GraduationCap,
  Heart,
  Landmark,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  Swords,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { Avatar } from '@/components/avatar/Avatar';
import type { Character } from '@/lib/engine/types';
import { useLayoutTier } from '@/lib/hooks/useLayoutTier';
import { toBanglaDigits } from '@/lib/ui/bnFormat';
import { formatCurrency } from '@/lib/ui/money';
import { rankForLife } from '@/lib/ui/rank';
import type { AssetsSubTab, Tab } from '../ActiveMenu';
import { StatBar } from './StatBar';

interface LeftSidebarProps {
  character: Character | null;
  onOpenProfile: () => void;
  onOpenActions: (tab?: Tab, subTab?: AssetsSubTab) => void;
  onOpenRelations?: () => void;
  onOpenFamilyTree?: () => void;
  onOpenSettings?: () => void;
  onOpenShortcuts?: () => void;
  onExport?: () => void;
  onImportClick?: () => void;
  onReset?: () => void;
}

export function LeftSidebar({
  character,
  onOpenProfile,
  onOpenActions,
  onOpenRelations,
  onOpenFamilyTree,
  onOpenSettings,
  onExport,
  onImportClick,
  onReset,
}: LeftSidebarProps) {
  const showRailLinks = useLayoutTier() === 'tablet';

  if (!character) {
    return (
      <div className="brick-card flex h-full flex-col items-center justify-center p-5 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-muted text-text">
          <User className="size-6" />
        </div>
        <p className="text-sm font-extrabold text-text">কোনো জীবন চলতাছে না</p>
        <p className="mt-1 text-xs font-medium text-text-muted leading-[1.45]">
          মাঝের পর্দায় নতুন জীবন বা কাস্টম যাত্রা শুরু করো!
        </p>
      </div>
    );
  }

  return (
    <aside
      className="brick-card flex h-full min-h-0 flex-col overflow-hidden p-3"
      aria-label="চরিত্র আর নিয়ন্ত্রণ"
    >
      {/* ZONE 1: Pinned Header + Avatar + Compact 2x2 Stat Brick Grid */}
      <div className="shrink-0 space-y-2 border-b-2 border-brick-border pb-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="min-w-0">
            <h1 className="truncate font-display text-sm font-black leading-[1.45] text-text">
              জীবন নিয়ে খেলা
            </h1>
            <p className="truncate text-xs font-bold text-text-muted leading-[1.45]">
              ঢাকা সংস্করণ
            </p>
          </div>
          <span
            className={`inline-flex size-3.5 shrink-0 rounded-[4px] border-2 border-brick-border ${
              character.alive ? 'bg-brick-green' : 'bg-brick-muted'
            }`}
            aria-hidden="true"
          />
        </div>

        {/* Character Summary Brick */}
        <div
          className="brick-card-muted p-2.5"
          data-testid="character-summary"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-brick-border bg-brick-surface p-0.5">
              <Avatar character={character} className="h-full w-full object-contain" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-black text-text leading-[1.45]">
                {character.name} {character.surname}
              </h2>
              <p className="truncate text-xs font-bold text-text-muted leading-[1.45]">
                {rankForLife(character)}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="brick-badge inline-flex items-center bg-brick-surface px-2 py-0.5 text-xs font-extrabold tabular-nums text-text">
                  {toBanglaDigits(character.age)} বছর
                </span>
                <div
                  className={`brick-badge inline-flex items-center gap-1 px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                    character.money < 0
                      ? 'bg-danger text-on-danger'
                      : 'bg-brick-yellow text-ink'
                  }`}
                  data-testid="money"
                >
                  <Coins className="size-3 shrink-0" />
                  <span>{formatCurrency(character.money)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact 2x2 Stat Brick Grid */}
        <div className="grid grid-cols-2 gap-1.5">
          <StatBar label="স্বাস্থ্য" value={character.stats.health} statKey="health" compact />
          <StatBar label="সুখ" value={character.stats.happiness} statKey="happiness" compact />
          <StatBar label="বুদ্ধি" value={character.stats.smarts} statKey="smarts" compact />
          <StatBar label="চেহারা" value={character.stats.looks} statKey="looks" compact />
        </div>
      </div>

      {/* ZONE 2: Scrollable Action & Asset Brick Grid */}
      <nav
        className="flex-1 min-h-0 overflow-y-auto py-2 pr-1.5 brick-scroll space-y-2"
        aria-label="নেভিগেশন"
      >
        <button
          type="button"
          onClick={onOpenProfile}
          data-testid="deck-tab-profile"
          className="brick-btn flex w-full items-center justify-between bg-brick-surface px-2.5 py-2 text-xs font-extrabold text-text hover:bg-brick-muted cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <User className="size-4 text-text" />
            <span>জীবনবৃত্তান্ত (প্রোফাইল)</span>
          </div>
          <ChevronRight className="size-3.5 text-text-muted" />
        </button>

        {character.alive ? (
          <>
            <div className="rounded-lg border-2 border-brick-border bg-brick-muted p-2 space-y-1.5">
              <button
                type="button"
                onClick={() => onOpenActions(character.age >= 18 ? 'career' : 'school')}
                data-testid="open-actions"
                className="flex w-full items-center justify-between gap-2 text-xs font-black text-text hover:text-primary-text cursor-pointer leading-[1.45]"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <Swords className="size-3.5 shrink-0 text-primary-text" />
                  <span className="truncate">কাজকর্ম ও ব্যস্ততা</span>
                </div>
                <ChevronRight className="size-3.5 shrink-0 text-text-muted" />
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenActions('school')}
                  data-testid="left-tab-school"
                  className="brick-btn flex min-w-0 items-center gap-1 bg-brick-surface px-1.5 py-1.5 text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink text-left cursor-pointer"
                >
                  <GraduationCap className="size-3.5 shrink-0 text-tone-text-neutral" />
                  <span className="truncate">পড়াশোনা</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenActions('career')}
                  data-testid="left-tab-career"
                  className="brick-btn flex min-w-0 items-center gap-1 bg-brick-surface px-1.5 py-1.5 text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink text-left cursor-pointer"
                >
                  <Briefcase className="size-3.5 shrink-0 text-tone-text-good" />
                  <span className="truncate">চাকরি ও রুজি</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenActions('romance')}
                  data-testid="left-tab-romance"
                  className="brick-btn flex min-w-0 items-center gap-1 bg-brick-surface px-1.5 py-1.5 text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink text-left cursor-pointer"
                >
                  <Heart className="size-3.5 shrink-0 text-tone-text-funny" />
                  <span className="truncate">প্রেম ও সঙ্গী</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenActions('health')}
                  data-testid="left-tab-health"
                  className="brick-btn flex min-w-0 items-center gap-1 bg-brick-surface px-1.5 py-1.5 text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink text-left cursor-pointer"
                >
                  <Activity className="size-3.5 shrink-0 text-tone-text-good" />
                  <span className="truncate">স্বাস্থ্য ও জিম</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenActions('crime')}
                  data-testid="left-tab-crime"
                  className="brick-btn col-span-2 flex min-w-0 items-center justify-between gap-2 bg-brick-surface px-2 py-1.5 text-xs font-bold text-text hover:bg-danger hover:text-on-danger cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Flame className="size-3.5 shrink-0 text-danger-text" />
                    <span className="truncate">ধাপ্পাবাজি</span>
                  </div>
                  {character.age < 10 && (
                    <span className="shrink-0 text-xs font-extrabold opacity-80">১০+</span>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-lg border-2 border-brick-border bg-brick-muted p-2 space-y-1.5">
              <button
                type="button"
                onClick={() => onOpenActions('assets', 'market')}
                data-testid="deck-tab-assets"
                className="flex w-full items-center justify-between gap-2 text-xs font-black text-text hover:text-wealth-text cursor-pointer leading-[1.45]"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <Coins className="size-3.5 shrink-0 text-wealth-text" />
                  <span className="truncate">সম্পদ ও বাজার</span>
                </div>
                <ChevronRight className="size-3.5 shrink-0 text-text-muted" />
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenActions('assets', 'market')}
                  data-testid="left-tab-assets-buy"
                  className="brick-btn flex min-w-0 items-center gap-1 bg-brick-surface px-1.5 py-1.5 text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink text-left cursor-pointer"
                >
                  <Car className="size-3.5 shrink-0 text-tone-text-good" />
                  <span className="truncate">সম্পদ ও বাজার</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenActions('assets', 'bank')}
                  data-testid="left-tab-assets-bank"
                  className="brick-btn flex min-w-0 items-center gap-1 bg-brick-surface px-1.5 py-1.5 text-xs font-bold text-text hover:bg-brick-yellow hover:text-ink text-left cursor-pointer"
                >
                  <Landmark className="size-3.5 shrink-0 text-tone-text-neutral" />
                  <span className="truncate">ব্যাংক ও লোন</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="brick-card-muted p-3 text-xs font-medium text-text-muted space-y-1 leading-[1.45]">
            <div className="flex items-center gap-1.5 font-extrabold text-primary-text">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>জীবনের অধ্যায় সমাপ্ত</span>
            </div>
            <p>মাঝের জীবননামা থেকে সোশ্যাল কার্ড শেয়ার করো অথবা নতুন প্রজন্ম শুরু করো।</p>
          </div>
        )}

        {showRailLinks && (
          <div className="space-y-1.5 border-t-2 border-brick-border pt-2">
            {onOpenRelations && (
              <button
                type="button"
                onClick={onOpenRelations}
                data-testid="tablet-open-relatives"
                className="brick-btn flex w-full items-center justify-between bg-brick-surface px-2.5 py-2 text-xs font-bold text-text cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-primary-text" />
                  <span>আত্মীয়স্বজন ও সম্পর্ক</span>
                </div>
                <ChevronRight className="size-3.5 text-text-muted" />
              </button>
            )}
            {onOpenFamilyTree && (
              <button
                type="button"
                onClick={onOpenFamilyTree}
                data-testid="tablet-open-family-tree"
                className="brick-btn flex w-full items-center justify-between bg-brick-blue px-2.5 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <GitBranch className="size-4" />
                  <span>ফ্যামিলি ট্রি ও সবাই</span>
                </div>
                <ChevronRight className="size-3.5" />
              </button>
            )}
          </div>
        )}
      </nav>

      {/* ZONE 3: Pinned Bottom 4 Square Utility Icon Bricks */}
      <div
        className="shrink-0 grid grid-cols-4 gap-1.5 border-t-2 border-brick-border pt-2.5"
        data-testid="sidebar-utility-footer"
      >
        <button
          type="button"
          onClick={onExport}
          disabled={!onExport}
          data-testid="export-save"
          title="সেভ নামাইয়া নাও"
          aria-label="সেভ নামাইয়া নাও"
          className="brick-btn flex h-10 w-full items-center justify-center bg-brick-surface text-text hover:bg-brick-yellow hover:text-ink cursor-pointer"
        >
          <Download className="size-4" />
        </button>

        <button
          type="button"
          onClick={onImportClick}
          disabled={!onImportClick}
          title="সেভ ঢুকাইয়া দাও"
          aria-label="সেভ ঢুকাইয়া দাও"
          className="brick-btn flex h-10 w-full items-center justify-center bg-brick-surface text-text hover:bg-brick-yellow hover:text-ink cursor-pointer"
        >
          <Upload className="size-4" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          disabled={!onOpenSettings}
          data-testid="open-settings"
          title="সেটিংস ও অডিও"
          aria-label="সেটিংস ও অডিও"
          className="brick-btn flex h-10 w-full items-center justify-center bg-brick-surface text-text hover:bg-brick-yellow hover:text-ink cursor-pointer"
        >
          <SettingsIcon className="size-4" />
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={!onReset}
          data-testid="reset"
          title="খেলা রিসেট করো"
          aria-label="খেলা রিসেট করো"
          className="brick-btn flex h-10 w-full items-center justify-center bg-brick-surface text-danger-text hover:bg-danger hover:text-on-danger cursor-pointer"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>
    </aside>
  );
}
