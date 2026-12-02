import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { PlayCtaLink } from '@/components/marketing/PlayCtaLink';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'কীভাবে খেলবা' },
  { href: '#features', label: 'ফিচার' },
  { href: '#share-cards', label: 'শেয়ার কার্ড' },
  { href: '#faq', label: 'জিজ্ঞাসা' },
];

export function LandingNav() {
  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-[#CBD5E1] bg-white/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <Image
            src="/brand/fav-mark.png"
            alt="জীবন নিয়ে খেলা আইকন"
            width={40}
            height={40}
            priority
            className="size-9 shrink-0 rounded-lg object-contain"
          />
          <span className="flex items-center gap-2">
            <span className="text-base font-black text-[#0F172A] leading-[1.45]">
              জীবন নিয়ে খেলা
            </span>
            <span className="hidden sm:inline-flex items-center rounded-full border-[1.5px] border-[#CBD5E1] bg-[#F8F9FA] px-2.5 py-0.5 text-xs font-bold text-[#334155]">
              ঢাকা সংস্করণ
            </span>
          </span>
        </Link>

        <nav
          aria-label="প্রধান মেনু"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-2 py-1 text-sm font-bold text-[#334155] transition-colors hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <PlayCtaLink
          href="/play?start=1"
          testId="header-play-btn"
          className="landing-btn landing-btn-red inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-extrabold text-white"
        >
          <Play className="size-3.5 fill-current" aria-hidden="true" />
          <span>এখনই খেলো</span>
        </PlayCtaLink>
      </div>
    </header>
  );
}
