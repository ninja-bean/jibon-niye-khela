'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Dice5, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Avatar } from '@/components/avatar/Avatar';
import { WardrobePicker } from '@/components/avatar/WardrobePicker';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { Button } from '@/components/ui/Button';
import { religionNamePools } from '@/content/names';
import { createCharacter } from '@/lib/engine/character';
import { ALL_RELIGIONS, RELIGION_COPY } from '@/lib/engine/religionCopy';
import { RNG } from '@/lib/engine/rng';
import type {
  AvatarExtraId,
  AvatarHair,
  AvatarHairStyleId,
  AvatarOutfit,
  AvatarOutfitStyleId,
  Gender,
  Religion,
  WealthTier,
} from '@/lib/engine/types';
import { useModalOverlay } from '@/lib/hooks/useModalOverlay';
import { useGameStore } from '@/lib/store/gameStore';
import { motion as motionTokens } from '@/lib/theme';
import { toBanglaDigits } from '@/lib/ui/bnFormat';

const SELECTABLE_TRAITS: { id: string; label: string; desc: string }[] = [
  { id: 'athletic', label: 'ব্যায়ামবীর ও তেজি', desc: 'শারীরিক শক্তি, দম ও খেলাধুলায় সেরা' },
  { id: 'bookworm', label: 'পড়ুয়া পোকা', desc: 'বইয়ের পোকা, ক্লাসে ফার্স্ট হওয়ার স্বভাব' },
  { id: 'creative', label: 'শিল্পী ও কারিগর', desc: 'গান, নকশা আর আঁকাআঁকিতে হাত পাকা' },
  { id: 'charismatic', label: 'কথার জাদুকর', desc: 'মুখের মিষ্টি কথায় মহল্লা মাত, প্রেমেও ওস্তাদ' },
  { id: 'resilient', label: 'লড়াকু হিম্মত', desc: 'মাইঙ্কা চিপায় পড়লেও ঘুরে দাঁড়ানোর খাঁটি জোর' },
  { id: 'ambitious', label: 'উচ্চাকাঙ্ক্ষী', desc: 'বড় কারবারি বা মহল্লার মাথা হওয়ার স্বপ্ন' },
];

const WEALTH_TIERS: { id: WealthTier; title: string; subtitle: string; bonus: string }[] = [
  { id: 'poor', title: 'গরিবের সংসার', subtitle: 'কষ্টের দিনকাল, হাড়ে হাড়ে খাঁটি সংগ্রাম', bonus: 'বেশি কর্ম ও হিম্মত' },
  { id: 'middle', title: 'মধ্যবিত্ত পরিবার', subtitle: 'নুন আনতে পান্তা ফুরায় না, মোটামুটি স্বস্তি', bonus: 'ভারসাম্যপূর্ণ সূচনা' },
  { id: 'wealthy', title: 'বনেদি নবাব পরিবার', subtitle: 'খানদানি রূপার চামচ, অঢেল ট্যাকা-পয়সা', bonus: 'ভরা সিন্দুক' },
];

const field =
  'brick-input w-full px-3.5 py-2.5 text-sm font-bold text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brick-blue';

const unselected = 'brick-btn bg-brick-surface text-text hover:bg-brick-muted';
const selected = 'brick-btn bg-brick-yellow text-ink font-extrabold';

export function CustomLifeModal({
  open,
  onClose,
  onStarted,
}: {
  open: boolean;
  onClose: () => void;
  onStarted?: () => void;
}) {
  const newCustomGame = useGameStore((s) => s.newCustomGame);
  const { ref: overlayRef, onKeyDown: trapKeyDown } = useModalOverlay(open, onClose);

  const [gender, setGender] = useState<Gender>('female');
  const [religion, setReligion] = useState<Religion>('islam');
  const [name, setName] = useState('আনিকা');
  const [surname, setSurname] = useState('চৌধুরী');
  const [hasEditedName, setHasEditedName] = useState(false);
  const [birthYearInput, setBirthYearInput] = useState('2000');
  const [wealthTier, setWealthTier] = useState<WealthTier>('middle');
  const [selectedTraits, setSelectedTraits] = useState<string[]>(['creative']);
  const [hair, setHair] = useState<AvatarHair>('cocoa');
  const [outfit, setOutfit] = useState<AvatarOutfit>('sunshine');
  const [hairStyle, setHairStyle] = useState<AvatarHairStyleId | undefined>(undefined);
  const [outfitStyle, setOutfitStyle] = useState<AvatarOutfitStyleId | undefined>(undefined);
  const [extra, setExtra] = useState<AvatarExtraId | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [rollSeed, setRollSeed] = useState(1);

  const previewAppearance = useMemo(
    () => ({
      hair,
      outfit,
      ...(hairStyle !== undefined ? { hairStyle } : {}),
      ...(outfitStyle !== undefined ? { outfitStyle } : {}),
      ...(extra !== undefined ? { extra } : {}),
    }),
    [hair, outfit, hairStyle, outfitStyle, extra],
  );

  const previewCharacter = useMemo(() => {
    const base = createCharacter(101).character;
    return {
      ...base,
      age: 18,
      alive: true,
      gender,
      religion,
      name: name.trim() || 'চরিত্র',
      surname: surname.trim() || '',
      appearance: previewAppearance,
    };
  }, [gender, religion, name, surname, previewAppearance]);

  const randomizeName = (nextGender: Gender = gender, nextReligion: Religion = religion) => {
    const pools = religionNamePools(nextReligion);
    const pool = nextGender === 'male' ? pools.male : pools.female;
    const rng = new RNG(rollSeed * 7919 + 17);
    setRollSeed((prev) => prev + 1);
    const pickedName = rng.pick(pool);
    const pickedSurname = rng.pick(pools.surnames);
    setName(pickedName);
    setSurname(pickedSurname);
    setFormError(null);
  };

  const toggleTrait = (traitId: string) => {
    if (selectedTraits.includes(traitId)) {
      setSelectedTraits(selectedTraits.filter((t) => t !== traitId));
    } else if (selectedTraits.length < 2) {
      setSelectedTraits([...selectedTraits, traitId]);
    } else {
      setSelectedTraits([selectedTraits[0], traitId]);
    }
  };

  const handleStart = () => {
    const trimmedName = name.trim();
    const trimmedSurname = surname.trim();
    if (trimmedName.length < 2 || trimmedName.length > 32) {
      setFormError('চরিত্রের প্রথম নাম ২ থেকে ৩২ অক্ষরের মধ্যে হইতে হইবো।');
      return;
    }
    if (trimmedSurname.length < 2 || trimmedSurname.length > 32) {
      setFormError('চরিত্রের পদবি কমপক্ষে ২ থেকে ৩২ অক্ষরের মধ্যে হইতে হইবো।');
      return;
    }

    const parsedYear = Number(birthYearInput.trim());
    if (!Number.isInteger(parsedYear) || parsedYear < 1980 || parsedYear > 2026) {
      setFormError('জন্ম সাল ১৯৮০ থেকে ২০২৬-এর মধ্যে হইতে হইবো।');
      return;
    }

    setFormError(null);
    newCustomGame({
      name: trimmedName,
      surname: trimmedSurname,
      gender,
      religion,
      birthYear: parsedYear,
      wealthTier,
      startingTraits: selectedTraits,
      appearance: previewAppearance,
    });
    onStarted?.();
    onClose();
  };

  const GENDER_LABELS: Record<Gender, string> = {
    female: 'মেয়ে',
    male: 'ছেলে',
  };

  const RELIGION_LABELS: Record<Religion, string> = {
    islam: RELIGION_COPY.islam.religionLabelBn,
    hinduism: RELIGION_COPY.hinduism.religionLabelBn,
    christianity: RELIGION_COPY.christianity.religionLabelBn,
    buddhism: RELIGION_COPY.buddhism.religionLabelBn,
  };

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
          data-testid="custom-life-backdrop"
        >
          <motion.section
            ref={overlayRef as React.Ref<HTMLElement>}
            className="brick-modal relative flex h-full max-h-[90vh] w-full max-w-xl flex-col text-text"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: motionTokens.quick, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            data-testid="custom-life-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-life-title"
            onKeyDown={trapKeyDown}
            tabIndex={-1}
          >
            <BrickStuds count={4} color="yellow" />

            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-brick-border px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
                  <Sparkles className="size-4" />
                </div>
                <div>
                  <h2 id="custom-life-title" className="text-base font-black text-text leading-[1.45]">
                    কাস্টম জীবন বানাও
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-tone-text-good">
                    <ShieldCheck className="size-3.5" />
                    <span>১০০% ফ্রি · কোনো খরচ নাই</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="বন্ধ করো"
                className="brick-btn flex size-9 items-center justify-center bg-brick-muted text-text cursor-pointer"
              >
                <X className="size-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 brick-scroll">
              {/* Gender */}
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-text-muted leading-[1.45]">
                  পরিচয় ও লিঙ্গ
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['female', 'male'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGender(g);
                        if (!hasEditedName) randomizeName(g, religion);
                      }}
                      data-testid={`custom-gender-${g}`}
                      className={`px-3 py-2 text-xs font-extrabold cursor-pointer ${
                        gender === g ? selected : unselected
                      }`}
                    >
                      {GENDER_LABELS[g]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Religion */}
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-text-muted leading-[1.45]">
                  ধর্ম
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ALL_RELIGIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setReligion(r);
                        if (!hasEditedName) randomizeName(gender, r);
                      }}
                      data-testid={`custom-religion-${r}`}
                      className={`px-3 py-2 text-xs font-extrabold cursor-pointer ${
                        religion === r ? selected : unselected
                      }`}
                    >
                      {RELIGION_LABELS[r]}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs font-medium text-text-muted leading-[1.45]">
                  নাম, ধর্মীয় রীতি আর গল্পের ভাষা ধর্ম অনুযায়ী সাজানো হবে
                </p>
              </div>

              {/* Name & Surname */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-extrabold text-text-muted leading-[1.45]">
                    চরিত্রের নাম
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setHasEditedName(false);
                      randomizeName(gender, religion);
                    }}
                    data-testid="randomize-custom-name"
                    className="brick-btn inline-flex items-center gap-1.5 bg-brick-muted px-2.5 py-1 text-xs font-extrabold text-text cursor-pointer"
                  >
                    <Dice5 className="size-3.5" />
                    <span>এলোমেলো নাম</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    aria-label="প্রথম নাম"
                    placeholder="নাম"
                    maxLength={32}
                    value={name}
                    onChange={(e) => {
                      setHasEditedName(true);
                      setName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    data-testid="custom-name-input"
                    className={field}
                  />
                  <input
                    type="text"
                    aria-label="পদবি / বংশ"
                    placeholder="পদবি"
                    maxLength={32}
                    value={surname}
                    onChange={(e) => {
                      setHasEditedName(true);
                      setSurname(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    data-testid="custom-surname-input"
                    className={field}
                  />
                </div>
              </div>

              {/* Birth Year */}
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-text-muted leading-[1.45]">
                  জন্ম সাল
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1980}
                    max={2026}
                    aria-label="জন্ম সাল"
                    value={birthYearInput}
                    onChange={(e) => {
                      setBirthYearInput(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    onBlur={() => {
                      const n = Number(birthYearInput.trim());
                      if (Number.isInteger(n)) {
                        const clamped = Math.max(1980, Math.min(2026, n));
                        if (clamped === n) setBirthYearInput(String(clamped));
                      }
                    }}
                    data-testid="custom-birthyear-input"
                    className={`${field} w-32`}
                  />
                  <span className="text-xs font-medium text-text-muted leading-[1.45]">
                    সময়ের সাথে সাথে টেকনোলজি ও পরিবেশ বদলাবে (১৯৮০–২০২৬)
                  </span>
                </div>
              </div>

              {/* Wealth Tier */}
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-text-muted leading-[1.45]">
                  পারিবারিক আর্থিক অবস্থা
                </label>
                <div className="space-y-2">
                  {WEALTH_TIERS.map((tier) => {
                    const isSelected = wealthTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setWealthTier(tier.id)}
                        className={`flex w-full items-center justify-between p-3 text-left cursor-pointer ${
                          isSelected ? selected : unselected
                        }`}
                      >
                        <div>
                          <div className="text-sm font-extrabold">{tier.title}</div>
                          <div className="mt-0.5 text-xs opacity-80">{tier.subtitle}</div>
                        </div>
                        <span className="brick-badge bg-brick-surface px-2.5 py-1 text-xs font-extrabold text-text">
                          {tier.bonus}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Avatar Wardrobe Customization */}
              <div className="brick-card-sm space-y-3 bg-brick-muted p-4">
                <div className="flex items-center justify-between gap-4 border-b-2 border-brick-border pb-3">
                  <div>
                    <p className="text-sm font-black text-text">চেহারার সাজ ও পোশাক</p>
                    <p className="mt-0.5 text-xs font-medium text-text-muted leading-[1.45]">
                      চুল, জামা আর সাজ পছন্দ করো — ডানে লাইভ প্রিভিউ দেখো।
                    </p>
                  </div>
                  <div
                    className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-brick-border bg-brick-surface p-1"
                    data-testid="custom-avatar-preview"
                  >
                    <Avatar character={previewCharacter} neutralPreview className="h-full w-full" />
                  </div>
                </div>
                <WardrobePicker
                  testIdPrefix="custom"
                  appearance={previewAppearance}
                  onChangeHair={setHair}
                  onChangeOutfit={setOutfit}
                  onChangeHairStyle={setHairStyle}
                  onChangeOutfitStyle={setOutfitStyle}
                  onChangeExtra={setExtra}
                />
              </div>

              {/* Starting Traits */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-extrabold text-text-muted leading-[1.45]">
                    শুরুর স্বভাব ও গুণ ({toBanglaDigits(selectedTraits.length)}/২)
                  </label>
                  <span className="text-xs font-semibold text-text-muted">যেকোনো ২টি গুণ বেছে নাও</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SELECTABLE_TRAITS.map((trait) => {
                    const isPicked = selectedTraits.includes(trait.id);
                    return (
                      <button
                        key={trait.id}
                        type="button"
                        onClick={() => toggleTrait(trait.id)}
                        className={`flex flex-col items-start p-3 text-left cursor-pointer ${
                          isPicked ? selected : unselected
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-xs font-extrabold">{trait.label}</span>
                          {isPicked && <Check className="size-3.5 stroke-[3]" />}
                        </div>
                        <span className="mt-1 text-xs leading-[1.45] opacity-80">{trait.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t-2 border-brick-border bg-brick-surface px-5 py-3.5">
              {formError && (
                <p
                  role="alert"
                  data-testid="custom-life-error"
                  className="mb-3 rounded-lg border-2 border-brick-border bg-danger px-3 py-2 text-xs font-bold text-on-danger"
                >
                  {formError}
                </p>
              )}
              <div className="flex items-center justify-end gap-3">
                <Button variant="secondary" onClick={onClose}>
                  বাতিল
                </Button>
                <Button variant="primary" onClick={handleStart} data-testid="start-custom-life-btn">
                  <Sparkles className="size-3.5" />
                  নতুন জীবন শুরু করো
                </Button>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
