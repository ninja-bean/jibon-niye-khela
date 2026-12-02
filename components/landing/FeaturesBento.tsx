import {
  Briefcase,
  HeartHandshake,
  Landmark,
  MessageSquareQuote,
  Shirt,
  WifiOff,
} from 'lucide-react';

const BENTO_CARDS = [
  {
    title: 'খাঁটি ঢাকাইয়া আড্ডা ও ৬০০+ ঘটনা',
    description:
      'পলাশীর ফুচকা, নওয়াবপুরের ব্যবসা, মিরপুরের জ্যাম, বুয়েট/ঢাবি ভর্তিযুদ্ধ—প্রতিটা সংলাপ খাঁটি বাংলায়।',
    icon: MessageSquareQuote,
    spanClass: 'lg:col-span-7',
    iconClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
    badge: 'ঢাকাইয়া কৌতুক ও সংলাপ',
  },
  {
    title: 'পড়াশোনা ও ৩৫+ ক্যারিয়ার',
    description:
      'এসএসসি-এইচএসসি থেকে ডাক্তার, ইঞ্জিনিয়ার, বিসিএস ক্যাডার, সফটওয়্যার ডেভেলপার কিংবা নিজের টেক স্টার্টআপ।',
    icon: Briefcase,
    spanClass: 'lg:col-span-5',
    iconClass: 'bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]',
    badge: 'ক্যাম্পাস থেইকা কর্পোরেট',
  },
  {
    title: 'সংসার, প্রেম ও ফ্যামিলি ট্রি',
    description:
      'ডেটিং, বিয়ে, সন্তান, ধর্ম অনুযায়ী আসল রীতি-নীতি আর প্রজন্ম থেকে প্রজন্মের বংশলতিকা।',
    icon: HeartHandshake,
    spanClass: 'lg:col-span-5',
    iconClass: 'bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]',
    badge: '৪ ধর্মের পারিবারিক জীবন',
  },
  {
    title: 'টাকা, সম্পদ ও ব্যাংক',
    description:
      'স্কুটার, গাড়ি, ধানমন্ডি/উত্তরার ফ্ল্যাট, সোনা, ডিপিএস আর ব্যাংক লোনের আসল হিসাব-নিকাশ।',
    icon: Landmark,
    spanClass: 'lg:col-span-7',
    iconClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    badge: 'আয়-ব্যয় ও বিনিয়োগ',
  },
  {
    title: 'রিয়েল-টাইম চেহারার সাজ',
    description:
      'চুলের কাট, রঙ, দেশি পাঞ্জাবি-শাড়ি, অফিস ব্লেজার আর চশমায় সাজাও নিজের চরিত্র।',
    icon: Shirt,
    spanClass: 'lg:col-span-6',
    iconClass: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
    badge: 'লাইভ ওয়ার্ডরোব',
  },
  {
    title: 'অফলাইন PWA ও কিবোর্ড সাপোর্ট',
    description:
      'ইন্টারনেট না থাকলেও খেলো মোবাইলে বা পিসিতে—একদম ফ্রি, ডেটা থাকবে শুধুই তোমার ডিভাইসে।',
    icon: WifiOff,
    spanClass: 'lg:col-span-6',
    iconClass: 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]',
    badge: '১০০% অফলাইন রেডি',
  },
];

export function FeaturesBento() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border-[1.5px] border-[#CBD5E1] bg-white px-3.5 py-1 text-xs font-extrabold text-[#1E40AF]">
          আসল ঢাকা শহরের অভিজ্ঞতা
        </span>
        <h2
          id="features-heading"
          className="mt-3 text-3xl sm:text-4xl font-black text-[#0F172A] leading-[1.25]"
        >
          কেন সবাই এই জীবন সিমুলেটরে আটকে যাচ্ছে
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {BENTO_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              data-testid="feature-bento-card"
              className={`landing-card flex flex-col justify-between p-6 ${card.spanClass}`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`inline-flex size-11 items-center justify-center rounded-xl border ${card.iconClass}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full border border-[#CBD5E1] bg-[#F8F9FA] px-3 py-1 text-xs font-bold text-[#334155]">
                    {card.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-black text-[#0F172A] leading-[1.45]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#334155] leading-[1.6]">
                  {card.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
