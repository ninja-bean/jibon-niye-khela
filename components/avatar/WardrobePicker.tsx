'use client';

import {
  EXTRA_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  OUTFIT_COLOR_OPTIONS,
  OUTFIT_STYLE_OPTIONS,
} from '@/lib/avatar/palette';
import type {
  AvatarAppearance,
  AvatarExtraId,
  AvatarHair,
  AvatarHairStyleId,
  AvatarOutfit,
  AvatarOutfitStyleId,
} from '@/lib/engine/types';

interface WardrobePickerProps {
  testIdPrefix: 'profile' | 'custom';
  appearance: AvatarAppearance;
  onChangeHair: (hair: AvatarHair) => void;
  onChangeOutfit: (outfit: AvatarOutfit) => void;
  onChangeHairStyle: (hairStyle: AvatarHairStyleId) => void;
  onChangeOutfitStyle: (outfitStyle: AvatarOutfitStyleId) => void;
  onChangeExtra: (extra: AvatarExtraId) => void;
}

export function WardrobePicker({
  testIdPrefix,
  appearance,
  onChangeHair,
  onChangeOutfit,
  onChangeHairStyle,
  onChangeOutfitStyle,
  onChangeExtra,
}: WardrobePickerProps) {
  return (
    <div className="space-y-3.5">
      {/* Hair Colors (6 Toy-Block Swatches) */}
      <div>
        <p className="mb-1.5 text-xs font-extrabold text-text-muted leading-[1.45]">চুলের রং</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {HAIR_COLOR_OPTIONS.map((choice) => {
            const active = appearance.hair === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => onChangeHair(choice.id)}
                aria-pressed={active}
                data-testid={`${testIdPrefix}-hair-${choice.id}`}
                className={`brick-btn flex flex-col items-center gap-1 p-1.5 text-xs font-bold leading-[1.45] cursor-pointer ${
                  active
                    ? 'bg-brick-yellow text-ink'
                    : 'bg-brick-surface text-text-muted hover:bg-brick-muted'
                }`}
              >
                <span
                  className="size-6 rounded-md border-2 border-brick-border"
                  style={{ backgroundColor: choice.hex }}
                />
                <span>{choice.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outfit Colors (6 Toy-Block Swatches) */}
      <div>
        <p className="mb-1.5 text-xs font-extrabold text-text-muted leading-[1.45]">জামার রং</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {OUTFIT_COLOR_OPTIONS.map((choice) => {
            const active = appearance.outfit === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => onChangeOutfit(choice.id)}
                aria-pressed={active}
                data-testid={`${testIdPrefix}-outfit-${choice.id}`}
                className={`brick-btn flex flex-col items-center gap-1 p-1.5 text-xs font-bold leading-[1.45] cursor-pointer ${
                  active
                    ? 'bg-brick-yellow text-ink'
                    : 'bg-brick-surface text-text-muted hover:bg-brick-muted'
                }`}
              >
                <span
                  className="size-6 rounded-md border-2 border-brick-border"
                  style={{ backgroundColor: choice.base }}
                />
                <span>{choice.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hair Styles (Male & Female) */}
      <div>
        <p className="mb-1.5 text-xs font-extrabold text-text-muted leading-[1.45]">চুলের স্টাইল</p>
        <div className="grid grid-cols-5 gap-1.5">
          {HAIR_STYLE_OPTIONS.map((opt) => {
            const active = appearance.hairStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeHairStyle(opt.id)}
                aria-pressed={active}
                data-testid={`${testIdPrefix}-hairstyle-${opt.id}`}
                className={`brick-btn px-1.5 py-1.5 text-xs font-bold leading-[1.45] cursor-pointer text-center ${
                  active
                    ? 'bg-brick-green text-ink'
                    : 'bg-brick-surface text-text hover:bg-brick-muted'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Outfit Styles */}
      <div>
        <p className="mb-1.5 text-xs font-extrabold text-text-muted leading-[1.45]">পোশাকের ধরন</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {OUTFIT_STYLE_OPTIONS.map((opt) => {
            const active = appearance.outfitStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeOutfitStyle(opt.id)}
                aria-pressed={active}
                data-testid={`${testIdPrefix}-outfitstyle-${opt.id}`}
                className={`brick-btn px-2 py-1.5 text-xs font-bold leading-[1.45] cursor-pointer ${
                  active
                    ? 'bg-brick-blue text-white'
                    : 'bg-brick-surface text-text hover:bg-brick-muted'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Extras */}
      <div>
        <p className="mb-1.5 text-xs font-extrabold text-text-muted leading-[1.45]">বাড়তি সাজ</p>
        <div className="grid grid-cols-5 gap-1.5">
          {EXTRA_OPTIONS.map((opt) => {
            const active = appearance.extra === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeExtra(opt.id)}
                aria-pressed={active}
                data-testid={`${testIdPrefix}-extra-${opt.id}`}
                className={`brick-btn px-1.5 py-1.5 text-xs font-bold leading-[1.45] cursor-pointer ${
                  active
                    ? 'bg-brick-purple text-white'
                    : 'bg-brick-surface text-text hover:bg-brick-muted'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
