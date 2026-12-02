import { Baby, Compass, Share2 } from 'lucide-react';

const STEPS = [
  {
    number: '১. জন্ম ও পরিচয়',
    description:
      'এলোমেলো ভাগ্য নিয়ে জন্মাও অথবা নিজের নাম, ধর্ম (ইসলাম, হিন্দু, খ্রিস্টান, বৌদ্ধ), লিঙ্গ আর স্বভাব বেছে নাও।',
    icon: Baby,
    accentBg: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  },
  {
    number: '২. প্রতি বছর সিদ্ধান্ত নাও',
    description:
      'পড়াশোনা, চাকরি, ব্যবসা, প্রেম, বিয়ে, লোন, জিম নাকি ধাপ্পাবাজি—প্রতিটি ক্লিকেই বদলাবে স্বাস্থ্য, সুখ, বুদ্ধি ও চেহারা।',
    icon: Compass,
    accentBg: 'bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]',
  },
  {
    number: '৩. বংশধর ও চ্যালেঞ্জ কার্ড',
    description:
      'জীবন শেষে পাও মজার জিন্দেগির খতিয়ান কার্ড—বন্ধুদের চ্যালেঞ্জ পাঠাও অথবা সন্তানের ভূমিকায় নতুন প্রজন্ম শুরু করো!',
    icon: Share2,
    accentBg: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border-[1.5px] border-[#CBD5E1] bg-white px-3.5 py-1 text-xs font-extrabold text-[#B91C1C]">
          সহজ নিয়ম • ৫ সেকেন্ডেই বুঝে যাও
        </span>
        <h2
          id="how-heading"
          className="mt-3 text-3xl sm:text-4xl font-black text-[#0F172A] leading-[1.25]"
        >
          মাত্র ৩ ধাপে এক জীবন
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article key={step.number} className="landing-card p-6">
              <div
                className={`mb-4 inline-flex size-11 items-center justify-center rounded-xl border ${step.accentBg}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-black text-[#0F172A] leading-[1.4]">
                {step.number}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#334155] leading-[1.6]">
                {step.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
