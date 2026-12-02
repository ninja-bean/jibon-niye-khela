import Link from 'next/link';
import { Check, Play, Sliders } from 'lucide-react';
import { PlayCtaLink } from '@/components/marketing/PlayCtaLink';
import { HeroMiniDemo } from './HeroMiniDemo';

const TRUST_ITEMS = [
  '১০০% ফ্রি',
  'লগইন লাগে না',
  'কোনো অ্যাড নাই',
  'মোবাইলে অফলাইন চলে',
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Conversion Column */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-[#B91C1C]">
            <span
              className="size-2 rounded-full bg-[#DC2626]"
              aria-hidden="true"
            />
            <span>ঢাকাইয়া লাইফ সিমুলেটর • ব্রাউজারেই খেলো</span>
          </div>

          <h1
            id="hero-heading"
            className="mt-5 text-3xl sm:text-4xl xl:text-[44px] font-black leading-[1.22] text-[#0F172A]"
          >
            এক ক্লিকে নতুন জন্ম—
            <span className="mt-1.5 block text-[#DC2626]">
              দেখো তোর ঢাকাইয়া জীবন কতদূর যায়!
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-base sm:text-lg font-medium leading-[1.6] text-[#334155]">
            জন্ম থেকে বার্ধক্য—স্কুল, ভার্সিটি, চাকরি, প্রেম, ব্যবসা নাকি বাঁশ? প্রতি বছরের
            সিদ্ধান্তেই বদলে যাবে তোর ভাগ্য।
          </p>

          <div
            id="hero-cta-anchor"
            className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <PlayCtaLink
              href="/play?start=1"
              testId="new-game"
              className="landing-btn landing-btn-red inline-flex h-14 items-center justify-center gap-2.5 px-7 text-lg font-extrabold text-white"
            >
              <Play className="size-5 fill-current" aria-hidden="true" />
              <span>এখনই খেলা শুরু করো — ফ্রি</span>
            </PlayCtaLink>

            <Link
              href="/play?custom=1"
              prefetch={false}
              data-testid="open-custom-life-btn"
              className="landing-btn landing-btn-white inline-flex h-14 items-center justify-center gap-2 px-6 text-base font-bold text-[#0F172A]"
            >
              <Sliders className="size-4 text-[#334155]" aria-hidden="true" />
              <span>নিজের মতো চরিত্র বানাও</span>
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-bold text-[#334155]">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check
                  className="size-4 shrink-0 text-[#047857]"
                  strokeWidth={2.75}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Interactive Mini-Dilemma */}
        <div className="lg:col-span-5">
          <HeroMiniDemo />
        </div>
      </div>
    </section>
  );
}
