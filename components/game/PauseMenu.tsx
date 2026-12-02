'use client';

import { Download, Keyboard, LogOut, Pause, Play, Sliders } from 'lucide-react';
import { ModalOverlay } from '@/components/ui/ModalOverlay';

interface PauseMenuProps {
  open: boolean;
  onResume: () => void;
  onOpenSettings: () => void;
  onOpenShortcuts: () => void;
  onExport: () => void;
  onQuitToLanding: () => void;
}

const row =
  'brick-btn flex w-full items-center justify-between bg-brick-surface px-4 py-3 text-sm font-extrabold text-text hover:bg-brick-muted cursor-pointer';

export function PauseMenu({
  open,
  onResume,
  onOpenSettings,
  onOpenShortcuts,
  onExport,
  onQuitToLanding,
}: PauseMenuProps) {
  return (
    <ModalOverlay
      open={open}
      onClose={onResume}
      id="pause"
      title="খেলা থামাইয়া রাখা হইছে"
      subtitle="হিসাব-নিকাশ আর বয়স বাড়া, সব কিছুই থেমে আছে।"
      icon={<Pause className="size-5" />}
      maxWidth="max-w-sm"
      scrollable={false}
      dataTestId="pause-menu"
      studColor="yellow"
    >
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          data-testid="pause-resume"
          className="brick-btn-lg flex w-full items-center justify-between bg-brick-green px-4 py-3 text-sm font-black text-ink cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Play className="size-4 fill-current" />
            <span>চালাইয়া যাও</span>
          </div>
          <span className="brick-badge bg-brick-surface px-2 py-0.5 text-xs font-black text-text">
            Esc
          </span>
        </button>

        <button type="button" onClick={onOpenSettings} data-testid="pause-settings" className={row}>
          <div className="flex items-center gap-3">
            <Sliders className="size-4 text-text-muted" />
            <span>সেটিংস</span>
          </div>
        </button>

        <button type="button" onClick={onOpenShortcuts} data-testid="pause-shortcuts" className={row}>
          <div className="flex items-center gap-3">
            <Keyboard className="size-4 text-text-muted" />
            <span>কিবোর্ড শর্টকাট</span>
          </div>
          <span className="brick-badge bg-brick-muted px-2 py-0.5 text-xs font-black text-text">
            ?
          </span>
        </button>

        <button type="button" onClick={onExport} data-testid="pause-export" className={row}>
          <div className="flex items-center gap-3">
            <Download className="size-4 text-text-muted" />
            <span>সেভ নামাইয়া নাও</span>
          </div>
        </button>

        <div className="my-1 border-t-2 border-brick-border" />

        <button
          type="button"
          onClick={onQuitToLanding}
          data-testid="pause-quit"
          className="brick-btn flex w-full items-center justify-between bg-danger px-4 py-3 text-sm font-extrabold text-on-danger cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <LogOut className="size-4" />
            <span>প্রথম পর্দায় ফিরে যাও</span>
          </div>
        </button>
      </div>
    </ModalOverlay>
  );
}
