import Image from 'next/image';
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
      className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-8"
    >
      <div className="grid grid-cols-1 items-center gap-y-6 lg:grid-cols-12 lg:gap-x-10">
        {/* Left Conversion Column */}
        <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <Image
            src="/brand/logo.webp"
            alt="জীবন নিয়ে খেলা — ঢাকা সংস্করণ লোগো"
            width={720}
            height={648}
            priority
            sizes="(max-width: 640px) 165px, 190px"
            className="mb-3 block h-auto w-[165px] select-none drop-shadow-[0_10px_20px_rgba(15,23,42,0.10)] sm:w-[190px]"
          />

          <h1
            id="hero-heading"
            className="text-3xl sm:text-4xl xl:text-[44px] font-black leading-[1.22] text-[#0F172A]"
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
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:flex lg:h-full lg:items-center lg:self-stretch">
          <HeroMiniDemo />
        </div>
      </div>
    </section>
  );
}
