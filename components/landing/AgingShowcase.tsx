'use client';

import { useState } from 'react';
import type { AvatarAppearance } from '@/lib/engine/types';
import { LandingAvatarSvg } from './LandingAvatarSvg';

interface StageSample {
  id: string;
  label: string;
  ageRange: string;
  age: number;
  male: AvatarAppearance;
  female: AvatarAppearance;
}

const EVOLUTION_STAGES: readonly StageSample[] = [
  {
    id: 'infant',
    label: 'শিশু',
    ageRange: '০–২ বছর',
    age: 1,
    male: { hair: 'cocoa', outfit: 'sunshine' },
    female: { hair: 'cocoa', outfit: 'lavender' },
  },
  {
    id: 'toddler',
    label: 'ছোট্ট বাবু',
    ageRange: '৩–৫ বছর',
    age: 4,
    male: { hair: 'cocoa', outfit: 'mint', hairStyle: 'curly' },
    female: { hair: 'cocoa', outfit: 'coral', hairStyle: 'bob', extra: 'tip' },
  },
  {
    id: 'child',
    label: 'স্কুল',
    ageRange: '৬–১২ বছর',
    age: 9,
    male: { hair: 'midnight', outfit: 'cobalt', outfitStyle: 'school' },
    female: { hair: 'midnight', outfit: 'cobalt', outfitStyle: 'school', hairStyle: 'braid' },
  },
  {
    id: 'teen',
    label: 'কিশোর',
    ageRange: '১৩–১৭ বছর',
    age: 15,
    male: { hair: 'midnight', outfit: 'crimson', hairStyle: 'spiky', extra: 'cap' },
    female: { hair: 'chestnut', outfit: 'lavender', hairStyle: 'long' },
  },
  {
    id: 'young-adult',
    label: 'তরুণ',
    ageRange: '১৮–২৫ বছর',
    age: 21,
    male: { hair: 'midnight', outfit: 'mint', hairStyle: 'parted' },
    female: { hair: 'burgundy', outfit: 'crimson', hairStyle: 'long', extra: 'tip' },
  },
  {
    id: 'adult',
    label: 'প্রাপ্তবয়স্ক',
    ageRange: '২৬–৪৫ বছর',
    age: 34,
    male: { hair: 'midnight', outfit: 'cobalt', outfitStyle: 'office', extra: 'beard' },
    female: { hair: 'cocoa', outfit: 'cobalt', outfitStyle: 'office', hairStyle: 'bun', extra: 'glasses' },
  },
  {
    id: 'middle-aged',
    label: 'মধ্যবয়স',
    ageRange: '৪৬–৬৪ বছর',
    age: 54,
    male: { hair: 'cocoa', outfit: 'sunshine', outfitStyle: 'deshi', extra: 'glasses' },
    female: { hair: 'midnight', outfit: 'coral', outfitStyle: 'deshi', hairStyle: 'bun', extra: 'tip' },
  },
  {
    id: 'senior',
    label: 'প্রবীণ',
    ageRange: '৬৫+ বছর',
    age: 72,
    male: { hair: 'silver', outfit: 'mint', outfitStyle: 'deshi', extra: 'glasses' },
    female: { hair: 'silver', outfit: 'lavender', outfitStyle: 'deshi', hairStyle: 'bun', extra: 'glasses' },
  },
];

export function AgingShowcase() {
  const [gender, setGender] = useState<'male' | 'female'>('male');

  return (
    <section
      aria-labelledby="evolution-heading"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      data-testid="aging-showcase"
    >
      <div className="landing-card p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="evolution-heading"
              className="text-2xl sm:text-3xl font-black text-[#0F172A] leading-[1.3]"
            >
              জন্ম থেকে বার্ধক্য — সাথে বদলাবে তোর চেহারাও
            </h2>
            <p className="mt-1 text-sm font-medium text-[#475569] leading-[1.5]">
              শিশু অবস্থায় চুষনি, স্কুলে ইউনিফর্ম, কর্মজীবনে অফিস ব্লেজার আর প্রবীণ বয়সে লাঠি ও চশমা।
            </p>
          </div>

          <div
            role="group"
            aria-label="অবতার লিঙ্গ বাছাই"
            className="inline-flex shrink-0 items-center gap-2 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setGender('male')}
              aria-pressed={gender === 'male'}
              data-testid="evolution-toggle-male"
              className={`landing-btn px-4 py-2 text-xs sm:text-sm font-extrabold cursor-pointer ${
                gender === 'male' ? 'landing-btn-red text-white' : 'landing-btn-white text-[#0F172A]'
              }`}
            >
              ছেলে
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              aria-pressed={gender === 'female'}
              data-testid="evolution-toggle-female"
              className={`landing-btn px-4 py-2 text-xs sm:text-sm font-extrabold cursor-pointer ${
                gender === 'female' ? 'landing-btn-red text-white' : 'landing-btn-white text-[#0F172A]'
              }`}
            >
              মেয়ে
            </button>
          </div>
        </div>

        <div className="mt-6 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-4 lg:grid-cols-8 md:overflow-visible md:pb-0">
          {EVOLUTION_STAGES.map((stage) => (
            <div
              key={stage.id}
              data-testid={`evolution-stage-${stage.id}`}
              className="w-32 shrink-0 snap-start rounded-2xl border-[1.5px] border-[#CBD5E1] bg-[#F8F9FA] p-3 text-center md:w-auto"
            >
              <div className="mx-auto flex h-24 w-20 items-center justify-center">
                <LandingAvatarSvg
                  age={stage.age}
                  gender={gender}
                  appearance={stage[gender]}
                  className="h-full w-full"
                  ariaLabel={`${stage.label} (${stage.ageRange}) — ${gender === 'male' ? 'ছেলে' : 'মেয়ে'}`}
                />
              </div>
              <p className="mt-2 text-xs font-black text-[#0F172A] leading-[1.45]">
                {stage.label}
              </p>
              <span className="mt-0.5 inline-block rounded-full border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] font-bold text-[#475569]">
                {stage.ageRange}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
