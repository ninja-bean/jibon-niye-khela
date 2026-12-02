import type { Metadata } from 'next';
import { GameHub } from '@/components/game/GameHub';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_ORIGIN } from '@/lib/seo/site';

const PLAY_URL = new URL('/play', SITE_ORIGIN).toString();

export const metadata: Metadata = {
  title: 'চলতেসে — জীবন নিয়া খেলা',
  description: 'জীবন নিয়া খেলা খেলো, ঢাকাইয়া চয়েস-চালিত লাইফ সিমুলেশন।',
  alternates: {
    canonical: PLAY_URL,
  },
  openGraph: {
    title: 'জীবন নিয়া খেলা — এখনই তোমার ঢাকাইয়া জীবন শুরু করো',
    description:
      'এক ক্লিকে নতুন জন্ম। ৬০০+ ঘটনা, ৪ ধর্ম, ৮ বয়সের রূপ—১০০% ফ্রি, লগইন ছাড়াই ব্রাউজারে খেলো!',
    url: PLAY_URL,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'bn_BD',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'জীবন নিয়া খেলা — এখনই তোমার ঢাকাইয়া জীবন শুরু করো',
    description:
      'এক ক্লিকে নতুন জন্ম। ৬০০+ ঘটনা, ৪ ধর্ম, ৮ বয়সের রূপ—১০০% ফ্রি, লগইন ছাড়াই ব্রাউজারে খেলো!',
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function PlayPage() {
  return <GameHub />;
}
