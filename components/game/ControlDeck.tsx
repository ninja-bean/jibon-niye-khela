'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Keyboard,
  MoreHorizontal,
  RotateCcw,
  Settings,
  Sliders,
  Sparkles,
  Swords,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { BrickStuds } from '@/components/ui/BrickStuds';
import type { AssetsSubTab, Tab } from './ActiveMenu';

interface ControlDeckProps {
  hasCharacter: boolean;
  canAgeUp: boolean;
  isGeneratingEvent?: boolean;
  onAgeUp: () => void;
  onExport: () => void;
  onImportClick: () => void;
  onOpenSettings: () => void;
  onOpenShortcuts?: () => void;
  onOpenActions: (initialTab?: Tab, initialAssetsSubTab?: AssetsSubTab) => void;
  onOpenProfile: () => void;
  onOpenRelations: () => void;
  onStartFreshLife: () => void;
  onOpenCustomLife: () => void;
  onReset?: () => void;
}

export function ControlDeck({
  hasCharacter,
  canAgeUp,
  isGeneratingEvent,
  onAgeUp,
  onExport,
  onImportClick,
  onOpenSettings,
  onOpenShortcuts,
  onOpenActions,
  onOpenProfile,
  onOpenRelations,
  onStartFreshLife,
  onOpenCustomLife,
  onReset,
}: ControlDeckProps) {
  const [overflowOpen, setOverflowOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!overflowOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      setOverflowOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [overflowOpen]);

  const run = (callback: () => void) => {
    setOverflowOpen(false);
    callback();
  };

  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-brick-border bg-brick-surface">
      <div className="relative mx-auto flex w-full max-w-xl flex-col gap-2 px-3 py-2">
        {hasCharacter && (
          <button
            type="button"
            onClick={onAgeUp}
            disabled={!canAgeUp}
            aria-busy={isGeneratingEvent}
            data-testid="age-up"
            className="brick-btn-lg relative flex min-h-[48px] w-full items-center justify-center gap-2 bg-brick-green px-4 text-sm font-black text-ink cursor-pointer disabled:pointer-events-none disabled:opacity-45"
          >
            <BrickStuds count={4} color="green" align="center" />
            {isGeneratingEvent ? (
              <>
                <span
                  className="size-4 animate-spin rounded-full border-2 border-ink border-t-transparent"
                  aria-hidden="true"
                />
                <span>ভাবছে…</span>
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                <span>বয়স বাড়াও (+১ বছর)</span>
              </>
            )}
          </button>
        )}

        <nav className="relative grid grid-cols-4 gap-1.5" aria-label="নিয়ন্ত্রণ">
          <button
            type="button"
            onClick={onOpenProfile}
            data-testid="deck-tab-profile"
            disabled={!hasCharacter}
            className="brick-btn flex min-h-[46px] flex-col items-center justify-center bg-brick-muted py-1 text-text cursor-pointer disabled:opacity-40"
          >
            <User className="size-4" />
            <span className="mt-0.5 text-xs font-extrabold leading-[1.45]">প্রোফাইল</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenActions('school')}
            data-testid="open-actions"
            disabled={!hasCharacter}
            className="brick-btn flex min-h-[46px] flex-col items-center justify-center bg-brick-muted py-1 text-text cursor-pointer disabled:opacity-40"
          >
            <Swords className="size-4" />
            <span className="mt-0.5 text-xs font-extrabold leading-[1.45]">কাজকর্ম</span>
          </button>

          <button
            type="button"
            onClick={onOpenRelations}
            data-testid="deck-tab-relatives"
            disabled={!hasCharacter}
            className="brick-btn flex min-h-[46px] flex-col items-center justify-center bg-brick-muted py-1 text-text cursor-pointer disabled:opacity-40"
          >
            <Users className="size-4" />
            <span className="mt-0.5 text-xs font-extrabold leading-[1.45]">সম্পর্ক</span>
          </button>

          <button
            type="button"
            onClick={() => setOverflowOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={overflowOpen}
            data-testid="deck-more"
            ref={triggerRef}
            className="brick-btn flex min-h-[46px] flex-col items-center justify-center bg-brick-yellow py-1 text-ink cursor-pointer"
          >
            <MoreHorizontal className="size-4" />
            <span className="mt-0.5 text-xs font-extrabold leading-[1.45]">আরও</span>
          </button>
        </nav>

        {overflowOpen && (
          <div
            role="menu"
            aria-label="আরও বিকল্প"
            data-testid="deck-more-menu"
            ref={menuRef}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setOverflowOpen(false);
                triggerRef.current?.focus();
              }
            }}
            className="brick-modal absolute bottom-[calc(100%+8px)] right-3 z-50 w-52 max-h-[65vh] overflow-y-auto brick-scroll p-1 space-y-1"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => run(onStartFreshLife)}
              data-testid="deck-new-life"
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-text hover:bg-brick-muted"
            >
              <Sparkles className="size-4 text-primary-text" />
              <span>নতুন জীবন</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => run(onOpenCustomLife)}
              data-testid="deck-custom-life"
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-text hover:bg-brick-muted"
            >
              <Sliders className="size-4 text-text-muted" />
              <span>নিজের মতো</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => run(onOpenSettings)}
              data-testid="deck-open-settings"
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-text hover:bg-brick-muted"
            >
              <Settings className="size-4 text-text-muted" />
              <span>সেটিংস ও অডিও</span>
            </button>
            {onOpenShortcuts && (
              <button
                type="button"
                role="menuitem"
                onClick={() => run(onOpenShortcuts)}
                data-testid="deck-open-shortcuts"
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-text hover:bg-brick-muted"
              >
                <Keyboard className="size-4 text-text-muted" />
                <span>শর্টকাট</span>
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => run(onExport)}
              disabled={!hasCharacter}
              data-testid="export-save"
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-extrabold text-text hover:bg-brick-muted disabled:opacity-40"
            >
              <Download className="size-4 text-text-muted" />
              <span>সেভ নামাও</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => run(onImportClick)}
              data-testid="deck-import-save"
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border-t-2 border-brick-border px-3 py-2 text-left text-xs font-extrabold text-text hover:bg-brick-muted"
            >
              <Upload className="size-4 text-text-muted" />
              <span>সেভ লোড করো</span>
            </button>
            {onReset && hasCharacter && (
              <button
                type="button"
                role="menuitem"
                onClick={() => run(onReset)}
                data-testid="deck-reset"
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border-t-2 border-brick-border px-3 py-2 text-left text-xs font-extrabold text-danger-text hover:bg-danger hover:text-on-danger"
              >
                <RotateCcw className="size-4" />
                <span>রিসেট জীবন</span>
              </button>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
