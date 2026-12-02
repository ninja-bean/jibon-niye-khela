import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Heart,
  Play,
  Scroll,
  Sliders,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { LazyVideo } from './LazyVideo';
import { PlayCtaLink } from './PlayCtaLink';

export function LandingPage() {
  const tags = [
    'ঢাকাইয়া সিম',
    'চয়েস-চালিত বাঁশ',
    '১০০% ফ্রি ফালতুগিরি',
    'অফলাইন প্যারা',
    'ব্রাউজার-বেসড গ্যাঞ্জাম',
  ];

  const features = [
    {
      title: 'প্রতিটা জীবন এক একটা মাইঙ্কা চিপা',
      description:
        'বয়স, স্ট্যাট, সঙ্গীর রাগ, আগের করা সব বাঁশ আর ভাগ্যের উপর ভিত্তি করে নতুন নতুন ঢাকাইয়া গ্যাঞ্জাম সামলাও। নিজের পছন্দমতো কাস্টম লাইফ বানাইয়াও নামতে পারো।',
      icon: Sparkles,
      bg: 'bg-brick-yellow',
    },
    {
      title: 'লাইভ স্ট্যাট, চান্দি গরম করা ফিডব্যাক',
      description:
        'স্বাস্থ্য, সুখ, বুদ্ধি, চেহারা, পকেটের ট্যাকা আর সম্পর্কের হালচাল দেখেই বুঝবা জিন্দেগি কী জিনিস—সাথে জোস অ্যানিমেশন আর সাউন্ড ইফেক্ট।',
      icon: Zap,
      bg: 'bg-brick-green',
    },
    {
      title: '১০০% ফ্রি, কোনো ভেজাল নাই, নো সাইন-আপ',
      description:
        'কোনো রেজিস্ট্রেশন বা পে-ওয়াল ছাড়াই ডাইরেক্ট ব্রাউজারে খেলো। ইন্টারনেট ফুরায়া গেলে অফলাইন ইভেন্ট দিয়া খেলা চালাইতে পারবা।',
      icon: CheckCircle2,
      bg: 'bg-brick-blue text-white',
    },
  ];

  const pillars = [
    {
      title: 'পড়াশোনা, কামকাজ ও পকেটের বাতাস',
      desc: 'ভার্সিটিতে চিপায় পইড়ো না, জবের ইন্টারভিউতে ফাপড় দিও, মাস শেষে স্যালারি পাইয়া কাচ্চি খামোখা উড়াইয়া দাও।',
      icon: Scroll,
      tile: 'bg-brick-blue text-white',
    },
    {
      title: 'পিরিত, সঙ্গী ও ফ্যামিলির গ্যাঞ্জাম',
      desc: 'প্রিয়জনের লগে লেকে ডেটিং করো, বিয়া বইসা কাবিনের প্যারা খাও, বিয়ের বাড়ির ঝাড়ি সামলাও আর ফ্যামিলির অশান্তি উপভোগ করো।',
      icon: Heart,
      tile: 'bg-brick-purple text-white',
    },
    {
      title: 'বংশরক্ষা ও জেনারেশনাল বাঁশ',
      desc: 'ফ্যামিলি ট্রি বানাও, নাতি-নাতনিদের ভিউ দ্যাখো, আর লাইফ শেষ হইলে তোমার উত্তরাধিকারী নিয়া পরের প্যারা শুরু করো।',
      icon: Users,
      tile: 'bg-brick-green text-ink',
    },
    {
      title: 'খাঁটি ঢাকাইয়া ঘটনা ও দমফাটা হাসি',
      desc: 'শৈশব থিকা বুড়া বয়স পর্যন্ত পদে পদে বাঁশ খাও। গল্পের নতুন বাঁকে নিত্যনতুন কিসসা দেখো, আর সোশ্যাল মিডিয়ায় কার্ড শেয়ার করো।',
      icon: Sparkles,
      tile: 'bg-brick-yellow text-ink',
    },
  ];

  return (
    <div className="toy-baseplate relative min-h-screen w-full text-text font-sans overflow-x-clip">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b-2 border-brick-border bg-brick-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick-blue"
          >
            <div className="flex size-10 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
              <Heart className="size-5 fill-current" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black text-text">জীবন নিয়ে খেলা</span>
              <span className="text-xs font-bold text-text-muted">ঢাকাইয়া লাইফ সিম</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="brick-badge hidden sm:inline-flex items-center gap-1.5 bg-brick-muted px-3 py-1 text-xs font-extrabold text-text">
              <span className="size-2 rounded-[2px] border border-brick-border bg-brick-green" />
              ১০০% ফ্রি ব্রাউজারে
            </span>
            <PlayCtaLink
              href="/play?start=1"
              testId="header-play-btn"
              className="brick-btn inline-flex items-center gap-2 bg-brick-green px-4 py-2 text-xs font-black text-ink"
            >
              <Play className="size-3.5 fill-current" />
              <span>এখনই খেলো</span>
            </PlayCtaLink>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section
          aria-labelledby="hero-heading"
          className="relative mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8"
        >
          <div className="flex flex-col items-center text-center">
            <div className="brick-badge mb-5 inline-flex items-center gap-2 bg-brick-yellow px-4 py-1.5 text-xs font-black text-ink">
              <Flame className="size-4" />
              <span>চান্দি গরম করা ঢাকাইয়া লাইফ সিমুলেশন</span>
            </div>

            <h1
              id="hero-heading"
              className="max-w-4xl text-4xl font-black text-text sm:text-6xl lg:text-7xl leading-[1.2]"
            >
              পয়দা হও। বাঁশ খাও। আবার মরো।{' '}
              <span className="inline-block rounded-lg border-[3px] border-brick-border bg-brick-green px-3 py-0.5 text-ink shadow-[4px_4px_0_var(--brick-shadow)]">
                জীবন নিয়ে খেলা
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base sm:text-lg font-medium text-text-muted leading-[1.6]">
              একদম খাঁটি পুরান ঢাকার ফ্লেভারে ভরা লাইফ সিম। পড়াশোনা, ট্যাকা-পয়সার অভাব, প্রেমের গ্যাঞ্জাম আর জিন্দেগির সব প্যারার মুখোমুখি হইতে নামিয়া পড়ো!
            </p>

            <div className="mt-8 flex w-full max-w-md flex-col items-center justify-center gap-4 sm:flex-row">
              <PlayCtaLink
                href="/play?start=1"
                testId="new-game"
                className="brick-btn-lg relative flex w-full sm:w-auto items-center justify-center gap-3 bg-brick-green px-8 py-4 text-sm font-black text-ink"
              >
                <BrickStuds count={4} color="green" align="center" />
                <Play className="size-4 fill-current" />
                <span>শোন, এখনই খেলো</span>
                <ArrowRight className="size-4" />
              </PlayCtaLink>

              <Link
                href="/play?custom=1"
                data-testid="open-custom-life-btn"
                className="brick-btn flex w-full sm:w-auto items-center justify-center gap-2 bg-brick-yellow px-6 py-4 text-sm font-black text-ink"
              >
                <Sliders className="size-4" />
                <span>কাস্টম বাঁশ (লাইফ)</span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-text-muted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary-text" /> সাইন-আপ করার ঝামেলা নাই
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary-text" /> একদম ফ্রি
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary-text" /> কোনো ফালতু অ্যাড নাই
              </span>
            </div>

            {/* Toy-Block Mock Preview Frame */}
            <div className="brick-modal relative mt-14 w-full max-w-5xl bg-brick-surface p-3 sm:p-5 text-left">
              <BrickStuds count={6} color="yellow" />
              <div className="mb-3 flex items-center justify-between border-b-2 border-brick-border pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="size-3.5 rounded-[4px] border-2 border-brick-border bg-brick-red" />
                  <div className="size-3.5 rounded-[4px] border-2 border-brick-border bg-brick-yellow" />
                  <div className="size-3.5 rounded-[4px] border-2 border-brick-border bg-brick-green" />
                </div>
                <div className="brick-badge bg-brick-muted px-3 py-0.5 text-xs font-bold text-text">
                  jibon-niye-khela / play
                </div>
                <div className="w-10" />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-stretch">
                <div className="hidden md:flex md:col-span-3 flex-col justify-between rounded-lg border-2 border-brick-border bg-brick-muted p-4">
                  <div>
                    <div className="flex items-center gap-2.5 border-b-2 border-brick-border pb-3">
                      <div className="flex size-10 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
                        <Award className="size-5" />
                      </div>
                      <div>
                        <div className="text-sm font-black text-text">মকবুল হোসেন</div>
                        <div className="text-xs font-bold text-text-muted">বয়স ২৪ · ফাপড়বাজ</div>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2 text-xs font-extrabold">
                      <div className="flex justify-between">
                        <span>মগজের ঘিলু</span>
                        <span>১০%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-[4px] border-2 border-brick-border bg-brick-surface">
                        <div className="h-full w-[10%] bg-brick-blue" />
                      </div>
                      <div className="flex justify-between">
                        <span>আলগা ভাব</span>
                        <span>৯০%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-[4px] border-2 border-brick-border bg-brick-surface">
                        <div className="h-full w-[90%] bg-brick-yellow" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg border-2 border-brick-border bg-brick-green px-3 py-2 text-center text-xs font-black text-ink">
                    বয়স বাড়াও (+১ বছর)
                  </div>
                </div>

                <div className="col-span-1 md:col-span-6 rounded-lg border-2 border-brick-border bg-canvas-bg p-5 text-center flex flex-col justify-center">
                  <div className="brick-badge mx-auto mb-3 inline-flex items-center gap-1.5 bg-brick-yellow px-3 py-1 text-xs font-black text-ink">
                    <Sparkles className="size-3.5" />
                    <span>আজকের মাইঙ্কা চিপা</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-text leading-[1.5]">
                    পকেটে নাই একখান ট্যাকা, এদিকে ওয়াইফি কইতাছে কাচ্চি খাওয়াইতে! তুমি এখন কী করবা?
                  </h2>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-extrabold">
                    <div className="brick-card-sm bg-brick-surface p-3 text-text">
                      [১] দোস্তর থিকা ধার করা (-ট্যাকা, +প্রেম)
                    </div>
                    <div className="brick-card-sm bg-brick-green p-3 text-ink">
                      [২] ইমোশনাল কবিতা লেখা (+ফাপড়, +সুখ)
                    </div>
                  </div>
                </div>

                <div className="hidden md:flex md:col-span-3 flex-col justify-between rounded-lg border-2 border-brick-border bg-brick-muted p-4 text-xs font-bold text-text">
                  <div className="space-y-2">
                    <div className="text-xs font-black text-text-muted">সংসার ও গ্যাঞ্জাম</div>
                    <div className="brick-card-sm bg-brick-surface p-2">পেশা: ফেলুদা</div>
                    <div className="brick-card-sm bg-brick-surface p-2">অবস্থা: ফকির</div>
                    <div className="brick-card-sm bg-brick-yellow p-2 text-ink font-black">ট্যাকা: ৳৪৫</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CORE FEATURES & VIDEO SHOWCASE */}
        <section
          aria-labelledby="features-heading"
          className="relative mx-auto max-w-7xl border-t-2 border-brick-border px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-3xl text-center">
            <h2
              id="features-heading"
              className="brick-badge inline-flex items-center bg-brick-yellow px-3.5 py-1 text-xs font-black text-ink"
            >
              কেন এই গেম খেলবা?
            </h2>
            <p className="mt-3 text-3xl font-black text-text sm:text-4xl leading-[1.3]">
              খেইল্লা দেহো, চান্দি গরম না হইলে কইয়ো!
            </p>
            <p className="mt-3 text-sm sm:text-base font-medium text-text-muted">
              কোনো বোরিং স্ট্যাটিক গল্প না—তোমার করা প্রতিটা ভুলের ফল পাইবা হাতে-নাতে।
            </p>
          </div>

          <div className="brick-modal relative mt-10 bg-brick-surface p-4 sm:p-6">
            <div className="flex flex-col items-center gap-8 lg:flex-row">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-brick-border bg-ink lg:w-7/12">
                <LazyVideo
                  src="/media/gameplay-demo.webm"
                  type="video/webm"
                  poster="/media/gameplay-poster.png"
                  ariaLabel="রিয়েল গেমপ্লে ফুটেজ দেখাচ্ছে ইভেন্ট রেজোলিউশন আর স্ট্যাট রিএক্টিভিটি"
                  testId="gameplay-video"
                />
                <div className="brick-badge absolute top-3 left-3 bg-brick-yellow px-2.5 py-1 text-xs font-black text-ink">
                  ● রিয়েল ঢাকাইয়া গ্যাঞ্জাম ফুটেজ
                </div>
              </div>

              <div className="flex w-full flex-col gap-4 lg:w-5/12">
                {features.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div key={feat.title} className="brick-card-sm bg-brick-muted p-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-brick-border ${feat.bg}`}
                        >
                          <Icon className="size-4" />
                        </div>
                        <h3 className="text-base font-black text-text leading-[1.45]">
                          {feat.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs sm:text-sm font-medium text-text-muted leading-[1.6]">
                        {feat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
            {tags.map((tag) => (
              <span
                key={tag}
                data-testid={`tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                className="brick-badge bg-brick-surface px-4 py-1.5 text-xs font-extrabold text-text"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        {/* PILLARS */}
        <section
          aria-labelledby="pillars-heading"
          className="relative mx-auto max-w-7xl border-t-2 border-brick-border px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2
              id="pillars-heading"
              className="brick-badge inline-flex items-center bg-brick-blue px-3.5 py-1 text-xs font-black text-white"
            >
              সিস্টেম ও মেকানিক্স
            </h2>
            <p className="mt-3 text-2xl sm:text-3xl font-black text-text">
              যেভাবে জিন্দেগি তেজপাতা বানাবা
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="brick-card p-5">
                  <div
                    className={`mb-4 flex size-11 items-center justify-center rounded-lg border-2 border-brick-border ${pillar.tile}`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mb-2 text-base font-black text-text leading-[1.45]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-text-muted leading-[1.6]">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 text-center">
          <div className="brick-modal relative bg-brick-yellow p-8 sm:p-12 text-ink">
            <BrickStuds count={6} color="green" align="center" />
            <h2 className="text-3xl sm:text-4xl font-black leading-[1.3]">
              নিজের চান্দি গরম করার জন্য প্রস্তুত তো?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base font-bold opacity-90">
              কোনো সাইন-আপ নাই, কোনো ট্যাকা লাগে না। খালি ক্লিক করো আর ব্রাউজারে ইনস্ট্যান্ট বাঁশ খাওয়া শুরু করো।
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <PlayCtaLink
                href="/play?start=1"
                testId="bottom-play-cta"
                className="brick-btn-lg inline-flex items-center gap-2 bg-brick-green px-8 py-4 text-sm font-black text-ink"
              >
                <Play className="size-4 fill-current" />
                <span>ফ্রি জীবন শুরু কর</span>
              </PlayCtaLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-brick-border bg-brick-surface py-8 text-xs font-bold text-text-muted">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Heart className="size-4 text-primary-text" />
            <span className="font-black text-text">জীবন নিয়ে খেলা</span>
            <span>— খাঁটি ঢাকাইয়া ব্রাউজার লাইফ সিমুলেশন।</span>
          </div>
          <div>
            <span>
              ডেস্কটপ: <kbd className="brick-badge bg-brick-yellow px-1.5 py-0.5 text-ink">?</kbd> চাপলে শর্টকাট
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
