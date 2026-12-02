import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Flame, Heart, HeartPulse, Play, Shield, Sparkles, TrendingUp } from 'lucide-react';
import { renderAvatarSvgString } from '@/lib/avatar/svgBuilder';
import { toBanglaDigits } from '@/lib/engine/localize';
import { SITE_NAME } from '@/lib/seo/site';
import {
  ARCHETYPE_SPECS,
  decodeLifeSharePayload,
  getPublicShareOrigin,
  type LifeSharePayload,
} from '@/lib/summary/viralHooks';

interface ChallengePageProps {
  searchParams: Promise<{ d?: string }>;
}

function formatBdtBn(amount: number): string {
  const formatted = toBanglaDigits(Math.abs(Math.round(amount)).toLocaleString('en-IN'));
  return amount < 0 ? `-৳${formatted}` : `৳${formatted}`;
}

export async function generateMetadata({ searchParams }: ChallengePageProps): Promise<Metadata> {
  const { d } = await searchParams;
  const payload = decodeLifeSharePayload(d);
  const origin = getPublicShareOrigin();
  const baseUrl = new URL(origin);

  if (!payload) {
    const ogAbs = new URL('/og/default.png', baseUrl).toString();
    return {
      metadataBase: baseUrl,
      title: 'জিন্দেগির খতিয়ান চ্যালেঞ্জ — জীবন নিয়ে খেলা',
      description:
        'খাঁটি ঢাকাইয়া লাইফ সিমুলেটর। তোমার নিজের ঢাকার জীবন শুরু করো আর বন্ধুদের চ্যালেঞ্জ পাঠাও!',
      alternates: {
        canonical: new URL('/s', baseUrl).toString(),
      },
      openGraph: {
        title: 'জীবন নিয়ে খেলা — খাঁটি ঢাকাইয়া লাইফ সিমুলেশন',
        description:
          'পয়দা হও। বাঁশ খাও। দেখো তোমার জিন্দেগি কোথায় যায়! ব্রাউজারে ফ্রি খেলো।',
        url: new URL('/s', baseUrl).toString(),
        siteName: SITE_NAME,
        type: 'website',
        locale: 'bn_BD',
        images: [
          {
            url: ogAbs,
            width: 1200,
            height: 630,
            alt: 'জীবন নিয়ে খেলা — ঢাকাইয়া লাইফ সিম',
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: 'জীবন নিয়ে খেলা — খাঁটি ঢাকাইয়া লাইফ সিমুলেশন',
        description: 'তুমি কি এর চেয়ে ভালো বাঁচতে পারবা? ব্রাউজারে ফ্রি খেলো।',
        images: [ogAbs],
      },
    };
  }

  const spec = ARCHETYPE_SPECS[payload.t];
  const ageBn = toBanglaDigits(payload.a);
  const worthBn = formatBdtBn(payload.w);
  const headline = payload.h || `${ageBn} বছরের জিন্দেগির খতিয়ান!`;
  const title = `${headline} (${payload.n}) — জীবন নিয়ে খেলা`;
  const description = `${payload.n} · আয়ু ${ageBn} বছর · নীট সম্পদ ${worthBn} · শেষ পরিণতি: ${payload.d}। তুমি কি এর চেয়ে ভালো বাঁচতে পারবা?`;
  const ogAbs = new URL(spec.ogImagePath, baseUrl).toString();

  const shareUrl = d ? new URL(`/s?d=${d}`, baseUrl).toString() : new URL('/s', baseUrl).toString();

  return {
    metadataBase: baseUrl,
    title,
    description,
    alternates: {
      canonical: shareUrl,
    },
    openGraph: {
      title: `${headline} — ${payload.s}`,
      description,
      url: shareUrl,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'bn_BD',
      images: [
        {
          url: ogAbs,
          width: 1200,
          height: 630,
          alt: `${payload.s} — ${payload.n}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${headline} — ${payload.s}`,
      description,
      images: [ogAbs],
    },
  };
}

function ChallengeCard({ payload }: { payload: LifeSharePayload }) {
  const spec = ARCHETYPE_SPECS[payload.t];
  const ageBn = toBanglaDigits(payload.a);
  const worthBn = formatBdtBn(payload.w);
  const avatarSvg = renderAvatarSvgString({
    age: payload.a,
    gender: payload.g,
    alive: false,
    appearance: payload.ap,
  });

  const stats = [
    { key: 'health', label: 'স্বাস্থ্য', val: payload.dt.hl, bar: 'bg-brick-red' },
    { key: 'happiness', label: 'সুখ', val: payload.dt.hp, bar: 'bg-brick-yellow' },
    { key: 'smarts', label: 'বুদ্ধি', val: payload.dt.sm, bar: 'bg-brick-blue' },
    { key: 'looks', label: 'চেহারা', val: payload.dt.lk, bar: 'bg-brick-purple' },
  ];

  return (
    <article
      className="brick-modal relative w-full max-w-2xl bg-brick-surface text-text"
      data-testid="challenge-poster-card"
    >
      <div
        className={`flex items-center justify-between gap-3 border-b-[3px] border-brick-border px-5 py-3.5 ${spec.brickBgClass} ${spec.brickTextClass}`}
      >
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black">
          <Flame className="size-4 shrink-0" aria-hidden="true" />
          <span>{spec.titlePrefix} · জিন্দেগির খতিয়ান</span>
        </span>
        <div className="shrink-0 -rotate-3 rounded-lg border-2 border-brick-border bg-brick-yellow px-3 py-1 text-xs font-black text-ink shadow-[2px_2px_0_var(--brick-shadow)]">
          {payload.s}
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {/* Avatar + Headline */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-[3px] border-brick-border bg-brick-muted p-1 shadow-[3px_3px_0_var(--brick-shadow)] [&>svg]:h-full [&>svg]:w-full"
            aria-label={payload.n}
            dangerouslySetInnerHTML={{ __html: avatarSvg }}
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-text-muted">
              {payload.n} · <span className="text-primary-text">{payload.k}</span>
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black leading-[1.25] text-text">
              {payload.h || `${ageBn} বছরের জিন্দেগির খতিয়ান!`}
            </h1>
          </div>
        </div>

        {/* Receipt KPI Bricks */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="brick-card-sm bg-brick-muted p-3.5">
            <span className="text-xs font-bold text-text-muted">মোট আয়ুষ্কাল</span>
            <p className="mt-1 text-xl font-black tabular-nums text-text">{ageBn} বছর</p>
          </div>
          <div className="brick-card-sm bg-brick-yellow p-3.5 text-ink">
            <span className="text-xs font-extrabold">নীট সম্পদ</span>
            <p className="mt-1 text-xl font-black tabular-nums">{worthBn}</p>
          </div>
          <div className="brick-card-sm bg-brick-muted p-3.5">
            <span className="text-xs font-bold text-text-muted">শেষ পরিণতি</span>
            <p className="mt-1 text-sm font-black leading-[1.45] text-danger-text">{payload.d}</p>
          </div>
        </div>

        {/* 4 Final Stat Bricks */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((st) => (
            <div
              key={st.key}
              className="rounded-lg border-2 border-brick-border bg-brick-muted p-2.5"
            >
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-text">{st.label}</span>
                <span className="font-black tabular-nums text-text">
                  {toBanglaDigits(st.val)}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-[4px] border-2 border-brick-border bg-brick-surface">
                <div
                  className={`h-full ${st.bar}`}
                  style={{ width: `${Math.max(4, Math.min(100, st.val))}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Career / Education / Ribbons */}
        {(payload.cr || payload.ed || payload.rb.length > 0) && (
          <div className="brick-card-sm mt-4 space-y-2.5 bg-brick-muted p-4">
            {(payload.cr || payload.ed) && (
              <div className="flex flex-wrap gap-2 text-xs font-extrabold">
                {payload.cr && (
                  <span className="brick-badge inline-flex items-center gap-1.5 bg-brick-surface px-2.5 py-1 text-text">
                    <TrendingUp className="size-3.5 text-primary-text" aria-hidden="true" />
                    <span>পেশা: {payload.cr}</span>
                  </span>
                )}
                {payload.ed && (
                  <span className="brick-badge inline-flex items-center gap-1.5 bg-brick-surface px-2.5 py-1 text-text">
                    <Shield className="size-3.5 text-tone-text-neutral" aria-hidden="true" />
                    <span>পড়াশোনা: {payload.ed}</span>
                  </span>
                )}
              </div>
            )}
            {payload.rb.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {payload.rb.map((r) => (
                  <span
                    key={r}
                    className="brick-badge inline-flex items-center gap-1 bg-brick-yellow px-2.5 py-0.5 text-xs font-black text-ink"
                  >
                    <Award className="size-3" aria-hidden="true" />
                    <span>{r}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Viral Challenge CTA Brick */}
        <div className="brick-card-sm mt-6 bg-brick-yellow p-5 text-center text-ink">
          <p className="text-base sm:text-lg font-black">
            তুমি কি {payload.n}-র চেয়ে ভালো ঢাকাইয়া জীবন বাঁচতে পারবা?
          </p>
          <p className="mt-1 text-xs font-bold opacity-85">
            কোনো সাইন-আপ লাগবে না · সরাসরি ব্রাউজারে ফ্রি শুরু করো
          </p>
          <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/play?start=1"
              data-testid="challenge-play-cta"
              className="brick-btn-lg inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-brick-green px-7 py-3.5 text-sm font-black text-ink"
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              <span>এই রেকর্ড ভাঙো — খেলা শুরু করো!</span>
            </Link>
            <Link
              href="/"
              className="brick-btn inline-flex w-full sm:w-auto items-center justify-center gap-1.5 bg-brick-surface px-5 py-3 text-xs font-extrabold text-text"
            >
              <HeartPulse className="size-3.5 text-primary-text" aria-hidden="true" />
              <span>গেম সম্পর্কে জানো</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default async function ShareChallengePage({ searchParams }: ChallengePageProps) {
  const { d } = await searchParams;
  const payload = decodeLifeSharePayload(d);

  return (
    <div className="toy-baseplate flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 text-text">
      <div className="brick-badge mb-6 flex items-center gap-2 bg-brick-surface px-4 py-1.5 text-sm font-black text-text">
        <Heart className="size-4 text-primary-text fill-current" aria-hidden="true" />
        <span>জীবন নিয়ে খেলা · ঢাকাইয়া লাইফ সিম</span>
      </div>

      {payload ? (
        <ChallengeCard payload={payload} />
      ) : (
        <article
          className="brick-modal relative w-full max-w-lg bg-brick-surface p-7 text-center"
          data-testid="challenge-fallback-card"
        >
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-lg border-2 border-brick-border bg-brick-yellow text-ink">
            <Sparkles className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-text">খাঁটি ঢাকাইয়া জীবন চ্যালেঞ্জ!</h1>
          <p className="mt-2 text-sm font-medium leading-[1.6] text-text-muted">
            পয়দা হও। বাঁশ খাও। চাকরি, প্রেম, সংসার আর লাল দালান পেরিয়ে দেখো তোমার জিন্দেগি কোথায় যায়।
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/play?start=1"
              data-testid="challenge-play-cta"
              className="brick-btn-lg inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-brick-green px-7 py-3.5 text-sm font-black text-ink"
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              <span>নতুন জীবন শুরু করো</span>
            </Link>
            <Link
              href="/"
              className="brick-btn inline-flex w-full sm:w-auto items-center justify-center bg-brick-muted px-5 py-3 text-xs font-extrabold text-text"
            >
              মূল পাতায় যাও
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}
