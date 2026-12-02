import { ArrowRight } from 'lucide-react';
import { PlayCtaLink } from '@/components/marketing/PlayCtaLink';
import type { AvatarAppearance } from '@/lib/engine/types';
import { LandingAvatarSvg } from './LandingAvatarSvg';

interface PreviewCard {
  id: string;
  stamp: string;
  title: string;
  characterName: string;
  headline: string;
  highlightLabel: string;
  highlightValue: string;
  ageText: string;
  headerClass: string;
  stampClass: string;
  fanClass: string;
  age: number;
  gender: 'male' | 'female';
  tone: 'good' | 'bad' | 'funny';
  appearance: AvatarAppearance;
  stats: Array<{ label: string; value: string; widthPct: number; barColor: string }>;
}

const PREVIEW_CARDS: readonly PreviewCard[] = [
  {
    id: 'bash-joddha',
    stamp: 'বাঁশ-যোদ্ধা',
    title: 'সংগ্রামী ও ধার-দেনা',
    characterName: 'জাহিদ মিয়া',
    headline: 'বন্ধুর কথায় ব্যবসা কইরা -৳৪০,৩৩,২০৫ ঋণ!',
    highlightLabel: 'নীট সম্পদ',
    highlightValue: '-৳৪০,৩৩,২০৫',
    ageText: 'বয়স ৭০',
    headerClass: 'bg-[#DC2626] text-white',
    stampClass: 'bg-[#FACC15] text-[#0F172A]',
    fanClass: 'lg:-rotate-2',
    age: 70,
    gender: 'male',
    tone: 'bad',
    appearance: { hair: 'silver', outfit: 'crimson', outfitStyle: 'deshi', extra: 'beard' },
    stats: [
      { label: 'স্বাস্থ্য', value: '২২', widthPct: 22, barColor: 'bg-[#DC2626]' },
      { label: 'সুখ', value: '১৮', widthPct: 18, barColor: 'bg-[#F59E0B]' },
      { label: 'বুদ্ধি', value: '৪৪', widthPct: 44, barColor: 'bg-[#2563EB]' },
      { label: 'চেহারা', value: '৩৫', widthPct: 35, barColor: 'bg-[#9333EA]' },
    ],
  },
  {
    id: 'dhakar-kotipoti',
    stamp: 'ঢাকার কোটিপতি',
    title: 'নবাব খতিয়ান',
    characterName: 'তাসনিম চৌধুরী',
    headline: 'স্টার্টআপ ও রিয়েল এস্টেটে গড়লো ৳৪,৮৫,০০,০০০!',
    highlightLabel: 'নীট সম্পদ',
    highlightValue: '৳৪,৮৫,০০,০০০',
    ageText: 'বয়স ৮২',
    headerClass: 'bg-[#FACC15] text-[#0F172A]',
    stampClass: 'bg-[#0F172A] text-white',
    fanClass: 'lg:-translate-y-2',
    age: 82,
    gender: 'female',
    tone: 'good',
    appearance: {
      hair: 'silver',
      outfit: 'cobalt',
      outfitStyle: 'office',
      hairStyle: 'bun',
      extra: 'glasses',
    },
    stats: [
      { label: 'স্বাস্থ্য', value: '৭৪', widthPct: 74, barColor: 'bg-[#DC2626]' },
      { label: 'সুখ', value: '৯০', widthPct: 90, barColor: 'bg-[#F59E0B]' },
      { label: 'বুদ্ধি', value: '৯৬', widthPct: 96, barColor: 'bg-[#2563EB]' },
      { label: 'চেহারা', value: '৮১', widthPct: 81, barColor: 'bg-[#9333EA]' },
    ],
  },
  {
    id: 'sukhi-legend',
    stamp: 'সুখী কিংবদন্তি',
    title: 'সোনার সংসার',
    characterName: 'রাফি আহমেদ',
    headline: 'ভরা সংসার, ৩ সন্তান আর ১০০/১০০ সুখ নিয়া বিদায়!',
    highlightLabel: 'সেরা রেকর্ড',
    highlightValue: '১০০/১০০ সুখ',
    ageText: 'বয়স ৮৯',
    headerClass: 'bg-[#047857] text-white',
    stampClass: 'bg-[#FEF3C7] text-[#92400E]',
    fanClass: 'lg:rotate-2',
    age: 89,
    gender: 'male',
    tone: 'good',
    appearance: { hair: 'silver', outfit: 'mint', outfitStyle: 'deshi', extra: 'glasses' },
    stats: [
      { label: 'স্বাস্থ্য', value: '৮২', widthPct: 82, barColor: 'bg-[#DC2626]' },
      { label: 'সুখ', value: '১০০', widthPct: 100, barColor: 'bg-[#F59E0B]' },
      { label: 'বুদ্ধি', value: '৮৫', widthPct: 85, barColor: 'bg-[#2563EB]' },
      { label: 'চেহারা', value: '৭৮', widthPct: 78, barColor: 'bg-[#9333EA]' },
    ],
  },
];

export function SharePreviewSection() {
  return (
    <section
      id="share-cards"
      aria-labelledby="share-preview-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border-[1.5px] border-[#CBD5E1] bg-white px-3.5 py-1 text-xs font-extrabold text-[#B91C1C]">
          ভাইরাল জিন্দেগির খতিয়ান
        </span>
        <h2
          id="share-preview-heading"
          className="mt-3 text-3xl sm:text-4xl font-black text-[#0F172A] leading-[1.25]"
        >
          জীবন শেষে কে হবে &lsquo;ঢাকার কোটিপতি&rsquo; আর কে হবে &lsquo;বাঁশ-যোদ্ধা&rsquo;?
        </h2>
        <p className="mt-3 text-sm sm:text-base font-medium text-[#334155] leading-[1.6]">
          এক ক্লিকেই তোমার জিন্দেগির খতিয়ান কার্ড শেয়ার করো ফেসবুক, হোয়াটসঅ্যাপ বা স্টোরিতে—আর
          বন্ধুদের চ্যালেঞ্জ ছুড়ে দাও!
        </p>
      </div>

      <div className="mt-10 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
        {PREVIEW_CARDS.map((card) => (
          <article
            key={card.id}
            data-testid={`share-preview-sample-${card.id}`}
            className={`landing-card w-[290px] shrink-0 snap-center overflow-hidden shadow-[0_6px_20px_rgba(15,23,42,0.06)] transition-transform md:w-auto ${card.fanClass}`}
          >
            <div
              className={`flex items-center justify-between gap-2 border-b-[1.5px] border-[#CBD5E1] px-4 py-3 ${card.headerClass}`}
            >
              <span className="text-xs font-black">{card.title}</span>
              <span
                className={`rounded-lg border border-[#0F172A] px-2.5 py-0.5 text-xs font-black ${card.stampClass}`}
              >
                {card.stamp}
              </span>
            </div>

            <div className="space-y-4 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#CBD5E1] bg-[#F8F9FA] p-1">
                  <LandingAvatarSvg
                    age={card.age}
                    gender={card.gender}
                    appearance={card.appearance}
                    tone={card.tone}
                    className="h-full w-full"
                    ariaLabel={`${card.characterName} — ${card.stamp}`}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#475569]">{card.characterName}</p>
                  <h3 className="mt-0.5 text-sm sm:text-base font-black text-[#0F172A] leading-[1.35]">
                    {card.headline}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#CBD5E1] bg-[#F8F9FA] p-2.5">
                  <span className="block text-[11px] font-bold text-[#475569]">আয়ুষ্কাল</span>
                  <span className="mt-0.5 block text-sm font-black text-[#0F172A]">
                    {card.ageText}
                  </span>
                </div>
                <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-2.5">
                  <span className="block text-[11px] font-bold text-[#92400E]">
                    {card.highlightLabel}
                  </span>
                  <span className="mt-0.5 block text-sm font-black text-[#0F172A]">
                    {card.highlightValue}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {card.stats.map((st) => (
                  <div
                    key={st.label}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F9FA] px-2.5 py-2"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                      <span>{st.label}</span>
                      <span className="font-black">{st.value}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full ${st.barColor}`}
                        style={{ width: `${st.widthPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-9 text-center">
        <PlayCtaLink
          href="/play?start=1"
          testId="share-preview-cta"
          className="landing-btn landing-btn-red inline-flex h-14 items-center justify-center gap-2 px-7 text-base sm:text-lg font-extrabold text-white"
        >
          <span>দেখো তোমার কার্ডে কী ওঠে</span>
          <ArrowRight className="size-5" aria-hidden="true" />
        </PlayCtaLink>
      </div>
    </section>
  );
}
