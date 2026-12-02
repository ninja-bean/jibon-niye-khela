import { AgingShowcase } from '@/components/landing/AgingShowcase';
import { FaqAndFooter } from '@/components/landing/FaqAndFooter';
import { FeaturesBento } from '@/components/landing/FeaturesBento';
import { HeroSection } from '@/components/landing/HeroSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { LandingNav } from '@/components/landing/LandingNav';
import { SharePreviewSection } from '@/components/landing/SharePreviewSection';
import { StickyMobileCta } from '@/components/landing/StickyMobileCta';

export function LandingPage() {
  return (
    <div className="landing-root min-h-screen w-full font-sans overflow-x-clip">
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
