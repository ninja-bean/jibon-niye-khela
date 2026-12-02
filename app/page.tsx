import type { Metadata } from 'next';
import { AgingShowcase } from '@/components/landing/AgingShowcase';
import { FaqAndFooter } from '@/components/landing/FaqAndFooter';
import { FeaturesBento } from '@/components/landing/FeaturesBento';
import { HeroSection } from '@/components/landing/HeroSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { LandingNav } from '@/components/landing/LandingNav';
import { SharePreviewSection } from '@/components/landing/SharePreviewSection';
import { StickyMobileCta } from '@/components/landing/StickyMobileCta';
import { LANDING_OG_IMAGE, SITE_NAME, SITE_ORIGIN } from '@/lib/seo/site';

export const metadata: Metadata = {
  title: {
    absolute: 'জীবন নিয়ে খেলা — ঢাকাইয়া বাংলা লাইফ সিমুলেটর (ফ্রি ব্রাউজার গেম)',
  },
  description:
    'জন্ম থেকে বার্ধক্য—স্কুল, ভার্সিটি, চাকরি, প্রেম, ব্যবসা আর ঢাকাইয়া হাস্যরসে ভরা ১০০% ফ্রি বাংলা লাইফ সিমুলেশন গেম। লগইন ছাড়াই এখনই খেলো!',
  keywords: [
    'জীবন নিয়ে খেলা',
    'Jibon Niye Khela',
    'Bangla life simulator game',
    'Dhaka browser game',
    'বাংলা গেম',
    'free life sim',
  ],
  alternates: {
    canonical: SITE_ORIGIN,
  },
  openGraph: {
    title: 'জীবন নিয়ে খেলা — ঢাকাইয়া বাংলা লাইফ সিমুলেটর (ফ্রি ব্রাউজার গেম)',
    description:
      'জন্ম থেকে বার্ধক্য—স্কুল, ভার্সিটি, চাকরি, প্রেম, ব্যবসা আর ঢাকাইয়া হাস্যরসে ভরা ১০০% ফ্রি বাংলা লাইফ সিমুলেশন গেম। লগইন ছাড়াই এখনই খেলো!',
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'bn_BD',
    images: [LANDING_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'জীবন নিয়ে খেলা — ঢাকাইয়া বাংলা লাইফ সিমুলেটর (ফ্রি ব্রাউজার গেম)',
    description:
      'এক ক্লিকে নতুন জন্ম — কোনো সাইন-আপ ছাড়াই ব্রাউজারে ফ্রি খেলো খাঁটি ঢাকাইয়া লাইফ সিমুলেশন গেম!',
    images: [LANDING_OG_IMAGE.url],
  },
};

const GAME_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: 'জীবন নিয়ে খেলা (Jibon Niye Khela)',
  description:
    'জন্ম থেকে বার্ধক্য—স্কুল, ভার্সিটি, চাকরি, প্রেম, ব্যবসা আর ঢাকাইয়া হাস্যরসে ভরা ১০০% ফ্রি বাংলা লাইফ সিমুলেশন গেম।',
  applicationCategory: 'Game',
  operatingSystem: 'Any (Web Browser)',
  inLanguage: 'bn',
  isAccessibleForFree: true,
  image: new URL(LANDING_OG_IMAGE.url, SITE_ORIGIN).toString(),
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'BDT',
  },
};

export default function Home() {
  return (
    <div className="landing-root min-h-screen w-full font-sans overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(GAME_JSON_LD) }}
      />
      <LandingNav />
      <main>
        <HeroSection />
        <AgingShowcase />
        <HowItWorksSection />
        <FeaturesBento />
        <SharePreviewSection />
        <FaqAndFooter />
      </main>
      <StickyMobileCta />
    </div>
  );
}
