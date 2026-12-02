'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Sliders } from 'lucide-react';
import type { ReactNode } from 'react';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { Button } from '@/components/ui/Button';
import { toBanglaDigits } from '@/lib/engine/localize';
import { useModalOverlay } from '@/lib/hooks/useModalOverlay';
import { settingsStore } from '@/lib/store/settingsStore';
import { motion as motionTokens } from '@/lib/theme';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

function SwitchRow({
  label,
  hint,
  checked,
  onChange,
  testId,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  testId: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-2">
      <span>
        <span className="block text-sm font-extrabold text-text leading-[1.45]">{label}</span>
        <span className="block text-xs font-medium text-text-muted leading-[1.45]">{hint}</span>
      </span>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          onChange={(event) => onChange(event.currentTarget.checked)}
          data-testid={testId}
        />
        <span className="h-7 w-12 rounded-lg border-2 border-brick-border bg-brick-muted transition-colors peer-checked:bg-brick-green" />
        <span className="pointer-events-none absolute left-1 h-5 w-5 rounded-[5px] border-2 border-brick-border bg-brick-surface transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

function SliderRow({
  label,
  value,
  onChange,
  testId,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  testId: string;
}) {
  const pct = Math.round(value * 100);
  const clampedThumb = Math.min(93, Math.max(7, pct));
  return (
    <div className="py-2">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold text-text leading-[1.45]">{label}</span>
        <span className="brick-badge bg-brick-yellow px-2 py-0.5 text-xs font-black tabular-nums text-ink">
          {toBanglaDigits(pct)}%
        </span>
      </div>
      <div className="relative flex h-7 items-center rounded-lg focus-within:ring-2 focus-within:ring-brick-blue">
        <div className="h-3.5 w-full overflow-hidden rounded-md border-2 border-brick-border bg-brick-muted">
          <div
            className="h-full bg-brick-green transition-[width] duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 flex h-6 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md border-2 border-brick-border bg-brick-yellow shadow-[2px_2px_0_var(--brick-shadow)] transition-[left] duration-150"
          style={{ left: `${clampedThumb}%` }}
        >
          <span className="h-2.5 w-[2px] bg-ink" />
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={value}
          onChange={(event) => onChange(Number(event.currentTarget.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          data-testid={testId}
          aria-label={label}
        />
      </div>
    </div>
  );
}

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const sfxEnabled = settingsStore((s) => s.sfxEnabled);
  const musicEnabled = settingsStore((s) => s.musicEnabled);
  const sfxVolume = settingsStore((s) => s.sfxVolume);
  const musicVolume = settingsStore((s) => s.musicVolume);
  const reducedMotion = settingsStore((s) => s.reducedMotion);
  const theme = settingsStore((s) => s.theme);
  const setSfxEnabled = settingsStore((s) => s.setSfxEnabled);
  const setMusicEnabled = settingsStore((s) => s.setMusicEnabled);
  const setSfxVolume = settingsStore((s) => s.setSfxVolume);
  const setMusicVolume = settingsStore((s) => s.setMusicVolume);
  const setReducedMotionMode = settingsStore((s) => s.setReducedMotionMode);
  const setThemeMode = settingsStore((s) => s.setThemeMode);

  const { ref: overlayRef, onKeyDown: trapKeyDown } = useModalOverlay(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-surface-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionTokens.micro }}
            onClick={onClose}
            data-testid="settings-backdrop"
          />
          <motion.aside
            ref={overlayRef as React.Ref<HTMLElement>}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-xs overflow-y-auto border-l-[3px] border-brick-border bg-brick-surface p-5 shadow-[-6px_0_0_var(--brick-shadow)] brick-scroll"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
            data-testid="settings-panel"
            role="dialog"
            aria-modal="true"
            aria-label="সেটিংস"
            onKeyDown={trapKeyDown}
            tabIndex={-1}
          >
            <div className="mb-4 flex items-center justify-between border-b-2 border-brick-border pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
                  <Sliders className="size-4" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-black text-text leading-[1.45]">সেটিংস</h2>
              </div>
              <Button variant="secondary" onClick={onClose} data-testid="close-settings">
                বন্ধ করো
              </Button>
            </div>

            <div className="brick-card-muted relative space-y-1 p-3.5 mt-2">
              <BrickStuds count={3} color="muted" />
              <SwitchRow
                label="শব্দ-প্রভাব"
                hint="ক্লিক, পরিসংখ্যান আর ঘটনার আওয়াজ"
                checked={sfxEnabled}
                onChange={setSfxEnabled}
                testId="settings-sfx-toggle"
              />
              <SwitchRow
                label="মিউজিক"
                hint="বয়স বাড়লে যে ২টা মেজাজ-গান বদলায়"
                checked={musicEnabled}
                onChange={setMusicEnabled}
                testId="settings-music-toggle"
              />
              <SliderRow
                label="শব্দ-প্রভাবের ভলিউম"
                value={sfxVolume}
                onChange={setSfxVolume}
                testId="settings-sfx-volume"
              />
              <SliderRow
                label="মিউজিকের ভলিউম"
                value={musicVolume}
                onChange={setMusicVolume}
                testId="settings-music-volume"
              />
            </div>

            <div className="brick-card-muted mt-4 p-3.5">
              <span className="text-sm font-black text-text">চেহারা-রঙ (থিম)</span>
              <Fieldset label="থিম">
                {(
                  [
                    ['system', 'ডিভাইসের সাথে'],
                    ['light', 'আলো'],
                    ['dark', 'অন্ধকার'],
                  ] as const
                ).map(([mode, label]) => {
                  const active = theme === mode;
                  return (
                    <label
                      key={mode}
                      className={`brick-btn relative flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm font-bold ${
                        active
                          ? 'bg-brick-yellow text-ink'
                          : 'bg-brick-surface text-text hover:bg-brick-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name="theme-mode"
                        value={mode}
                        checked={active}
                        onChange={() => setThemeMode(mode)}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        data-testid={`settings-theme-${mode}`}
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none flex size-4 shrink-0 items-center justify-center rounded-[4px] border-2 border-brick-border ${
                          active ? 'bg-brick-green' : 'bg-brick-surface'
                        }`}
                      >
                        {active && <span className="size-1.5 rounded-[2px] bg-ink" />}
                      </span>
                      <span className="pointer-events-none">{label}</span>
                    </label>
                  );
                })}
              </Fieldset>
              <SystemThemeHint mode={theme} />
            </div>

            <div className="brick-card-muted mt-4 p-3.5">
              <span className="text-sm font-black text-text">মোশন কমানো</span>
              <Fieldset label="মোশনের মাত্রা">
                {(
                  [
                    ['system', 'ডিভাইসের সাথে'],
                    ['reduced', 'কম'],
                    ['full', 'পুরা'],
                  ] as const
                ).map(([mode, label]) => {
                  const active = reducedMotion === mode;
                  return (
                    <label
                      key={mode}
                      className={`brick-btn relative flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm font-bold ${
                        active
                          ? 'bg-brick-yellow text-ink'
                          : 'bg-brick-surface text-text hover:bg-brick-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name="reduced-motion-mode"
                        value={mode}
                        checked={active}
                        onChange={() => setReducedMotionMode(mode)}
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        data-testid={`settings-motion-${mode}`}
                      />
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none flex size-4 shrink-0 items-center justify-center rounded-[4px] border-2 border-brick-border ${
                          active ? 'bg-brick-green' : 'bg-brick-surface'
                        }`}
                      >
                        {active && <span className="size-1.5 rounded-[2px] bg-ink" />}
                      </span>
                      <span className="pointer-events-none">{label}</span>
                    </label>
                  );
                })}
              </Fieldset>
              <SystemMotionHint mode={reducedMotion} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Fieldset({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="mt-2 flex flex-col gap-2">
      <legend className="sr-only">{label}</legend>
      {children}
    </fieldset>
  );
}

function SystemMotionHint({ mode }: { mode: string }) {
  if (mode !== 'system') return null;
  return (
    <p className="mt-2 text-xs font-medium text-text-muted leading-[1.45]" data-testid="settings-system-motion-hint">
      ডিভাইসের কম মোশন সেটিংসই অনুসরণ করা হচ্ছে।
    </p>
  );
}

function SystemThemeHint({ mode }: { mode: string }) {
  if (mode !== 'system') return null;
  return (
    <p className="mt-2 text-xs font-medium text-text-muted leading-[1.45]" data-testid="settings-system-theme-hint">
      ডিভাইসের আলো-অন্ধকার সেটিংসই অনুসরণ করা হচ্ছে।
    </p>
  );
}
