'use client';

import { ArrowRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { PlayCtaLink } from '@/components/marketing/PlayCtaLink';

interface DemoChoice {
  id: string;
  label: string;
  outcome: string;
  deltas: Array<{ text: string; tone: 'good' | 'money' | 'warn' }>;
}

const DEMO_CHOICES: readonly DemoChoice[] = [
  {
    id: 'coaching',
    label: 'পাবলিক ভার্সিটির ভর্তি কোচিং ধরো',
    outcome: 'নীলক্ষেতের নোট আর রাত জাগা চায়ে চান্স মিললো! আব্বা তো খুশিতে মহল্লায় মিষ্টি বিতরণ করছে।',
    deltas: [
      { text: '+১২ বুদ্ধি', tone: 'good' },
      { text: '+১০ সম্মান', tone: 'money' },
      { text: '-৫ ঘুম', tone: 'warn' },
    ],
  },
  {
    id: 'startup',
    label: 'ফ্রিল্যান্সিং আর স্টার্টআপে নেমে পড়ো',
    outcome: 'রাত ৩টায় প্রথম বিদেশি ক্লায়েন্টের পেমেন্ট ঢুকলো! বাসার সবাই অবাক—এহন তুই এলাকার টেক হিরো।',
    deltas: [
      { text: '+৳১৫,০০০', tone: 'money' },
      { text: '+৮ বুদ্ধি', tone: 'good' },
      { text: '-৫ ঘুম', tone: 'warn' },
    ],
  },
  {
    id: 'business',
    label: 'মামার দোকানে বসে ব্যবসা শিখো',
    outcome: 'চকবাজারের হিসাব-নিকাশ ধরে ফেলেছোস! মামা বলেছে পরের মাস থেকেই লাভের অংশ দিবে।',
    deltas: [
      { text: '+৳২২,০০০', tone: 'money' },
      { text: '+৯ সুখ', tone: 'good' },
      { text: '-৪ স্বাস্থ্য', tone: 'warn' },
    ],
  },
];

const DELTA_STYLES = {
  good: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
  money: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  warn: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
} as const;

export function HeroMiniDemo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = DEMO_CHOICES.find((c) => c.id === selectedId) ?? null;

  return (
    <aside
      aria-label="খেলার মিনি ডেমো"
      className="landing-card w-full p-5 sm:p-6 shadow-[0_6px_24px_rgba(15,23,42,0.06)]"
      data-testid="hero-mini-demo"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#CBD5E1] bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#92400E]">
          <span aria-hidden="true">🎓</span>
          <span>বয়স ১৮ • জীবনের বড় মোড়</span>
        </span>
        <span className="text-xs font-bold text-[#475569]">এক ক্লিকে টেস্ট করো</span>
      </div>

      <p className="text-base sm:text-lg font-extrabold leading-[1.55] text-[#0F172A]">
        এইচএসসি পাস করছোস! বাসার সবাই তাকায় আছে—এহন কোন রাস্তায় যাবি?
      </p>

      {!selected ? (
        <div className="mt-4 flex flex-col gap-2.5">
          {DEMO_CHOICES.map((choice, idx) => (
            <button
              key={choice.id}
              type="button"
              onClick={() => setSelectedId(choice.id)}
              data-testid={`mini-demo-choice-${idx}`}
              className="landing-btn landing-btn-white flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-bold text-[#0F172A] cursor-pointer"
            >
              <span className="leading-[1.45]">{choice.label}</span>
              <ArrowRight className="size-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <div
          key={selected.id}
          data-testid="mini-demo-outcome"
          className="mt-4 rounded-xl border-[1.5px] border-[#CBD5E1] bg-[#F8F9FA] p-4 motion-safe:animate-[landingFadeUp_180ms_ease-out]"
        >
          <p className="text-sm font-bold leading-[1.6] text-[#0F172A]">{selected.outcome}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {selected.deltas.map((d) => (
              <span
                key={d.text}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${DELTA_STYLES[d.tone]}`}
              >
                {d.text}
              </span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <PlayCtaLink
              href="/play?start=1"
              testId="mini-demo-play-cta"
              className="landing-btn landing-btn-red inline-flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold text-white"
            >
              <span>আসল জীবন শুরু কর</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </PlayCtaLink>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              data-testid="mini-demo-reset"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#475569] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>আরেকটা অপশন দেখো</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
