import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, Play } from 'lucide-react';
import { PlayCtaLink } from '@/components/marketing/PlayCtaLink';

const FAQS = [
  {
    q: 'খেলতে কি টাকা বা অ্যাকাউন্ট লাগে?',
    a: 'না, ১০০% ফ্রি, কোনো লগইন বা অ্যাড নাই। ব্রাউজার খুলেই সঙ্গে সঙ্গে খেলা শুরু করতে পারবা।',
  },
  {
    q: 'মোবাইলে কি ইন্টারনেট ছাড়া খেলা যাবে?',
    a: 'হ্যাঁ, একবার লোড হলেই PWA হিসেবে অফলাইনে চলবে—ইন্টারনেট ছাড়াই পুরো জীবন খেলতে পারবা।',
  },
  {
    q: 'আমার সেভ করা জীবন কি হারিয়ে যাবে?',
    a: 'না, ব্রাউজারে অটো-সেভ হয়, সাথে JSON সেভ এক্সপোর্ট ও ইমপোর্ট সুবিধা আছে।',
  },
  {
    q: 'সব গল্প কি কাল্পনিক?',
    a: 'হ্যাঁ, এটি সম্পূর্ণ কাল্পনিক ও বিনোদনমূলক লাইফ সিমুলেশন গেম। কোনো বাস্তব ব্যক্তি বা প্রতিষ্ঠানের সঙ্গে এর সম্পর্ক নাই।',
  },
];

export function FaqAndFooter() {
  return (
    <>
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
      >
        <div className="text-center">
          <h2
            id="faq-heading"
            className="text-2xl sm:text-3xl font-black text-[#0F172A] leading-[1.3]"
          >
            সাধারণ জিজ্ঞাসা
          </h2>
          <p className="mt-2 text-sm font-medium text-[#475569]">
            শুরু করার আগে যা যা জানতে চাও
          </p>
        </div>

        <div className="mt-7 space-y-3">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="landing-card group overflow-hidden p-4 sm:p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-black text-[#0F172A] leading-[1.45] [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <ChevronDown
                  className="size-5 shrink-0 text-[#475569] transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-sm font-medium leading-[1.6] text-[#334155]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Final Conversion Banner */}
      <section
        aria-labelledby="final-cta-heading"
        className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="rounded-2xl border-2 border-[#0F172A] bg-gradient-to-br from-[#FEF9C3]/85 via-white to-[#FCE7F3]/85 p-7 text-center shadow-[0_4px_0_#0F172A] sm:p-11">
          <h2
            id="final-cta-heading"
            className="mx-auto max-w-2xl text-2xl sm:text-4xl font-black text-[#0F172A] leading-[1.3]"
          >
            একটা নতুন জীবন অপেক্ষা করছে—শুরু করতে লাগবে মাত্র ১ সেকেন্ড!
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base font-bold text-[#334155] leading-[1.55]">
            কোনো সাইন-আপ নাই, কোনো খরচ নাই। এখনই ঢাকাইয়া জীবনের প্রথম সিদ্ধান্ত নাও।
          </p>
          <div className="mt-7 flex justify-center">
            <PlayCtaLink
              href="/play?start=1"
              testId="bottom-play-cta"
              className="landing-btn landing-btn-red inline-flex h-14 items-center justify-center gap-2.5 px-8 text-lg font-extrabold text-white"
            >
              <Play className="size-5 fill-current" aria-hidden="true" />
              <span>এখনই খেলো — ফ্রি</span>
            </PlayCtaLink>
          </div>
        </div>
      </section>

      <footer className="mt-6 border-t-[1.5px] border-[#CBD5E1] bg-white/90 pt-8 pb-24 md:pb-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Image
                src="/brand/fav-mark.png"
                alt="জীবন নিয়ে খেলা আইকন"
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-lg object-contain"
              />
              <span className="text-sm font-black text-[#0F172A]">জীবন নিয়ে খেলা</span>
              <span className="text-xs font-bold text-[#475569]">• তৈরি হয়েছে ঢাকায়</span>
            </div>
            <p className="max-w-xl text-xs font-medium leading-[1.5] text-[#475569]">
              কাল্পনিক ও ব্যঙ্গাত্মক লাইফ সিমুলেশন — সব চরিত্র ও ঘটনা প্রক্রিয়াগতভাবে তৈরি ও কেবল
              বিনোদনের জন্য।
            </p>
          </div>

          <div className="flex items-center gap-5 text-xs font-extrabold text-[#334155]">
            <Link
              href="/play?start=1"
              prefetch={false}
              className="hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
            >
              খেলা শুরু করো
            </Link>
            <a
              href="https://github.com/ninja-bean/jibon-niye-khela"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded"
            >
              সোর্স কোড
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
