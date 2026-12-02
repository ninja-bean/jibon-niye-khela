'use client';

import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PlayCtaLink } from '@/components/marketing/PlayCtaLink';

export function StickyMobileCta({ anchorId = 'hero-cta-anchor' }: { anchorId?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(anchorId);
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [anchorId]);

  if (!visible) return null;

  return (
    <div
      data-testid="sticky-mobile-cta"
      className="fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-[#CBD5E1] bg-white/95 px-4 py-3 backdrop-blur md:hidden"
    >
      <PlayCtaLink
        href="/play?start=1"
        testId="sticky-mobile-play-cta"
        className="landing-btn landing-btn-red flex h-12 w-full items-center justify-center gap-2 text-base font-extrabold text-white"
      >
        <Play className="size-4 fill-current" aria-hidden="true" />
        <span>এখনই খেলো — ফ্রি</span>
      </PlayCtaLink>
    </div>
  );
}
