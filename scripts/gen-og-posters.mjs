import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'og');

const POSTERS = [
  {
    file: 'default.png',
    headerBg: '#16A34A',
    headerInk: '#141414',
    stamp: 'লাইভ চ্যালেঞ্জ',
    title: 'জীবন নিয়ে খেলা',
    headline: 'পয়দা হও। বাঁশ খাও। দেখো তোমার জিন্দেগি কোথায় যায়!',
    subline: 'খাঁটি ঢাকাইয়া লাইফ সিমুলেশন · পড়াশোনা, চাকরি, প্রেম ও সংসার',
    age: '৭৪ বছর',
    worth: '৳২৫,৪০,০০০',
    hair: '#3E2516',
    outfit: '#FACC15',
  },
  {
    file: 'kotipoti.png',
    headerBg: '#FACC15',
    headerInk: '#141414',
    stamp: 'ট্যাকার পাহাড়',
    title: 'ঢাকাইয়া নবাব খতিয়ান',
    headline: '৮২ বছরের জিন্দেগিতে ৳৫,২০,০০,০০০ কামাই — চ্যালেঞ্জ নিবা?',
    subline: 'গুলশান-বনানীর কারবারি থেইকা ঢাকাইয়া কোটিপতি লেজেন্ড!',
    age: '৮২ বছর',
    worth: '৳৫,২০,০০,০০০',
    hair: '#D5D8DD',
    outfit: '#16A34A',
  },
  {
    file: 'bajar_survivor.png',
    headerBg: '#E53935',
    headerInk: '#FFFFFF',
    stamp: 'বাঁশ-যোদ্ধা',
    title: 'সংগ্রামী ও লাল দালান খতিয়ান',
    headline: '৩৮ বছর বাঁশ খাইয়া পকেটে মাত্র ৳৪৫ — তুমি কি টিকতে পারবা?',
    subline: 'মাইঙ্কা চিপা, ধার-দেনা আর অপ্রত্যাশিত মোড় পেরোনো জীবন',
    age: '৩৮ বছর',
    worth: '-৳১২,৫০০',
    hair: '#1F1F24',
    outfit: '#F97316',
  },
  {
    file: 'ideal_life.png',
    headerBg: '#16A34A',
    headerInk: '#141414',
    stamp: 'সুখের সংসার',
    title: 'প্রেম ও সোনার সংসার',
    headline: '৭৬ বছরে সুখের সংসার, ৩ সন্তান ও শান্তির বিদায়!',
    subline: 'খাঁটি ভালোবাসা, পরিবারের বন্ধন আর গর্বের জীবননামা',
    age: '৭৬ বছর',
    worth: '৳৪৮,৯০,০০০',
    hair: '#5C3A21',
    outfit: '#2563EB',
  },
  {
    file: 'celebrity.png',
    headerBg: '#9333EA',
    headerInk: '#FFFFFF',
    stamp: 'ভাইরাল তারকা',
    title: 'মহল্লার সেনসেশন খতিয়ান',
    headline: 'নাম-ডাক ৯৪/১০০ আর লাখো ভক্ত রাইখা ওপারে পাড়ি!',
    subline: 'পাড়ার চায়ের দোকান থেইকা গোটা শহরের ভাইরাল স্টার',
    age: '৬৮ বছর',
    worth: '৳১,৮৫,০০,০০০',
    hair: '#881337',
    outfit: '#FACC15',
  },
  {
    file: 'classic_dhaka.png',
    headerBg: '#2563EB',
    headerInk: '#FFFFFF',
    stamp: 'আসল ঢাকাইয়া',
    title: 'জিন্দেগির আসল খতিয়ান',
    headline: 'পুরান ঢাকার গলি থেইকা শুরু হয়া ভরপুর ৭১ বছরের গল্প!',
    subline: 'পয়দা হও, বড় হও, ভুল করো আর জিন্দেগি জমাও',
    age: '৭১ বছর',
    worth: '৳১৪,৬০,০০০',
    hair: '#1F1F24',
    outfit: '#16A34A',
  },
];

function buildChibiMiniSvg(hair, outfit) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 166" width="150" height="178">
    <circle cx="38" cy="128" r="7" fill="#E29E6B" stroke="#141414" stroke-width="3"/>
    <circle cx="102" cy="128" r="7" fill="#E29E6B" stroke="#141414" stroke-width="3"/>
    <rect x="43" y="96" width="54" height="62" rx="12" fill="${outfit}" stroke="#141414" stroke-width="3"/>
    <rect x="56" y="97" width="28" height="10" rx="5" fill="#FFFFFF" stroke="#141414" stroke-width="2.5"/>
    <rect x="64" y="79" width="12" height="18" rx="4" fill="#E29E6B" stroke="#141414" stroke-width="2.8"/>
    <circle cx="42" cy="60" r="5" fill="#E29E6B" stroke="#141414" stroke-width="2.8"/>
    <circle cx="98" cy="60" r="5" fill="#E29E6B" stroke="#141414" stroke-width="2.8"/>
    <circle cx="70" cy="58" r="29" fill="#E29E6B" stroke="#141414" stroke-width="3"/>
    <path d="M 41 51 Q 41 26 70 26 Q 99 26 99 51 Q 84 44 70 49 Q 56 44 41 51 Z" fill="${hair}" stroke="#141414" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="58.5" cy="60" r="4.5" fill="#141414"/>
    <circle cx="81.5" cy="60" r="4.5" fill="#141414"/>
    <circle cx="57" cy="58.2" r="1.6" fill="#FFFFFF"/>
    <circle cx="80" cy="58.2" r="1.6" fill="#FFFFFF"/>
    <ellipse cx="52" cy="67" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.6"/>
    <ellipse cx="88" cy="67" rx="4.5" ry="2.5" fill="#FB7185" opacity="0.6"/>
    <path d="M 63 73 Q 70 81 77 73" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`;
}

function buildHtml(p) {
  const studs = Array.from({ length: 6 })
    .map(
      () =>
        `<span style="display:block;width:20px;height:10px;border:3px solid #141414;border-bottom:0;border-radius:4px 4px 0 0;background:${p.headerBg};"></span>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; letter-spacing: 0 !important; }
  html, body {
    margin: 0; padding: 0; width: 1200px; height: 630px; overflow: hidden;
    font-family: 'Noto Sans Bengali', 'Nirmala UI', 'Vrinda', sans-serif;
    background-color: #F6F3EA;
    background-image: radial-gradient(circle, rgba(20, 20, 20, 0.08) 2px, transparent 2px);
    background-size: 22px 22px;
    color: #141414;
    display: flex; align-items: center; justify-content: center;
  }
</style>
</head>
<body>
  <div style="position:relative;width:1100px;height:540px;background:#FFFFFF;border:4px solid #141414;border-radius:12px;box-shadow:10px 10px 0 #141414;display:flex;flex-direction:column;">
    <div style="position:absolute;top:-12px;left:32px;display:flex;gap:12px;">${studs}</div>

    <div style="background:${p.headerBg};color:${p.headerInk};border-bottom:4px solid #141414;border-radius:8px 8px 0 0;padding:18px 28px;display:flex;align-items:center;justify-content:space-between;">
      <div style="font-size:28px;font-weight:900;">জীবন নিয়ে খেলা · ${p.title}</div>
      <div style="transform:rotate(-4deg);background:#FACC15;color:#141414;border:3px solid #141414;border-radius:8px;padding:6px 18px;font-size:22px;font-weight:900;box-shadow:4px 4px 0 #141414;">
        ${p.stamp}
      </div>
    </div>

    <div style="flex:1;padding:28px;display:flex;gap:28px;align-items:center;">
      <div style="width:176px;height:196px;flex-shrink:0;background:#EFECE2;border:3px solid #141414;border-radius:10px;box-shadow:5px 5px 0 #141414;display:flex;align-items:center;justify-content:center;padding:6px;">
        ${buildChibiMiniSvg(p.hair, p.outfit)}
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:38px;font-weight:900;line-height:1.25;margin-bottom:12px;">${p.headline}</div>
        <div style="font-size:21px;font-weight:700;color:#404040;line-height:1.45;margin-bottom:20px;">${p.subline}</div>
        <div style="display:flex;gap:16px;">
          <div style="flex:1;background:#EFECE2;border:3px solid #141414;border-radius:8px;padding:12px 16px;box-shadow:3px 3px 0 #141414;">
            <div style="font-size:15px;font-weight:800;color:#404040;">আয়ুষ্কাল</div>
            <div style="font-size:24px;font-weight:900;">${p.age}</div>
          </div>
          <div style="flex:1.4;background:#FACC15;border:3px solid #141414;border-radius:8px;padding:12px 16px;box-shadow:3px 3px 0 #141414;">
            <div style="font-size:15px;font-weight:800;">নীট সম্পদ</div>
            <div style="font-size:24px;font-weight:900;">${p.worth}</div>
          </div>
        </div>
      </div>
    </div>

    <div style="margin:0 28px 24px;background:#FACC15;border:3px solid #141414;border-radius:8px;padding:14px 22px;box-shadow:4px 4px 0 #141414;display:flex;align-items:center;justify-content:space-between;">
      <div style="font-size:23px;font-weight:900;">তুমি কি এর চেয়ে ভালো বাঁচতে পারবা? — এখনই খেলো!</div>
      <div style="background:#16A34A;color:#141414;border:2px solid #141414;border-radius:8px;padding:6px 16px;font-size:18px;font-weight:900;">১০০% ফ্রি</div>
    </div>
  </div>
</body>
</html>`;
}

function buildLandingPosterHtml() {
  const miniGirl = buildChibiMiniSvg('#881337', '#DC2626');
  const miniBoy = buildChibiMiniSvg('#1F1F24', '#2563EB');

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@600;700;800;900&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; letter-spacing: 0 !important; }
  html, body {
    margin: 0; padding: 0; width: 1200px; height: 630px; overflow: hidden;
    font-family: 'Noto Sans Bengali', 'Nirmala UI', 'Vrinda', sans-serif;
    background: #F8F9FA;
    color: #0F172A;
    display: flex; align-items: center; justify-content: center;
  }
</style>
</head>
<body>
  <div style="width:1110px;height:550px;background:#FFFFFF;border:2px solid #CBD5E1;border-radius:24px;padding:42px 46px;display:flex;gap:36px;align-items:center;box-shadow:0 12px 32px rgba(15,23,42,0.08);">
    <div style="flex:1.25;display:flex;flex-direction:column;justify-content:center;">
      <div style="display:inline-flex;align-self:flex-start;align-items:center;gap:8px;border:1.5px solid #CBD5E1;border-radius:999px;background:#FEF2F2;padding:7px 18px;font-size:16px;font-weight:800;color:#B91C1C;margin-bottom:18px;">
        ● ঢাকাইয়া লাইফ সিমুলেটর • ব্রাউজারেই খেলো
      </div>
      <div style="font-size:46px;font-weight:900;line-height:1.22;color:#0F172A;">এক ক্লিকে নতুন জন্ম—</div>
      <div style="font-size:44px;font-weight:900;line-height:1.24;color:#DC2626;margin-bottom:16px;">দেখো তোর ঢাকাইয়া জীবন কতদূর যায়!</div>
      <div style="font-size:21px;font-weight:600;line-height:1.55;color:#334155;margin-bottom:26px;">
        ৬০০+ ঘটনা · ৪ ধর্ম · ৮ বয়সের রূপ · ১০০% ফ্রি ও অফলাইন
      </div>
      <div style="display:flex;align-items:center;gap:16px;">
        <div style="background:#DC2626;color:#FFFFFF;border:2.5px solid #0F172A;border-radius:14px;box-shadow:0 5px 0 #0F172A;padding:15px 28px;font-size:23px;font-weight:900;">
          ▶ এখনই খেলা শুরু করো — ফ্রি
        </div>
        <div style="background:#FFFFFF;color:#0F172A;border:1.5px solid #CBD5E1;border-radius:12px;padding:12px 18px;font-size:17px;font-weight:800;">
          লগইন লাগে না
        </div>
      </div>
    </div>
    <div style="flex:0.85;background:#F8F9FA;border:1.5px solid #CBD5E1;border-radius:20px;padding:22px;display:flex;flex-direction:column;gap:14px;">
      <div style="display:inline-flex;align-self:flex-start;border:1.5px solid #FDE68A;border-radius:999px;background:#FEF3C7;color:#92400E;padding:5px 14px;font-size:14px;font-weight:800;">
        🎓 বয়স ১৮ • জীবনের বড় মোড়
      </div>
      <div style="font-size:20px;font-weight:900;line-height:1.45;color:#0F172A;">
        এইচএসসি পাস! বাসার সবাই তাকায় আছে—কোন রাস্তায় যাবি?
      </div>
      <div style="display:flex;justify-content:center;gap:18px;padding:6px 0;">
        <div style="background:#FFFFFF;border:1.5px solid #CBD5E1;border-radius:16px;padding:10px 14px;">${miniBoy}</div>
        <div style="background:#FFFFFF;border:1.5px solid #CBD5E1;border-radius:16px;padding:10px 14px;">${miniGirl}</div>
      </div>
      <div style="background:#FFFFFF;border:2px solid #0F172A;border-radius:12px;box-shadow:0 4px 0 #0F172A;padding:10px 14px;font-size:16px;font-weight:800;color:#0F172A;display:flex;justify-content:space-between;">
        <span>ফ্রিল্যান্সিং আর স্টার্টআপে নামো</span>
        <span style="color:#DC2626;">→</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const poster of POSTERS) {
      await page.setContent(buildHtml(poster), { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        if (document.fonts?.ready) await document.fonts.ready;
      });
      const dest = path.join(OUT_DIR, poster.file);
      await page.screenshot({ path: dest, type: 'png' });
      console.log(`Generated OG poster: ${dest}`);
    }
    await page.setContent(buildLandingPosterHtml(), { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
    });
    const landingDest = path.join(OUT_DIR, 'landing.png');
    await page.screenshot({ path: landingDest, type: 'png' });
    console.log(`Generated Landing OG poster: ${landingDest}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
