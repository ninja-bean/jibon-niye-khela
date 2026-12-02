import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import { MotionProvider } from "@/components/app/MotionProvider";
import { ThemeProvider } from "@/components/app/ThemeProvider";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { SETTINGS_STORAGE_KEY } from "@/lib/store/settingsStore";
import "./globals.css";

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://jibon-niye-khela.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: "জীবন নিয়া খেলা — ঢাকাইয়া জীবনের লাইফ সিমুলেশন",
    template: "%s · জীবন নিয়া খেলা",
  },
  description:
    "জীবন নিয়া খেলা — ঢাকাইয়া ভাষায় ফ্রি লাইফ সিমুলেশন গেম। জন্ম থেইকা মৃত্যু, ক্যারিয়ার, সম্পর্ক আর মাইঙ্কা চিপার সব রোমাঞ্চকর কাহিনি!",
  applicationName: "Jibon Niye Khela",
  keywords: [
    "life simulation",
    "life sim",
    "jibon niye khela",
    "dhakaiya bangla",
    "browser game",
    "জীবন নিয়া খেলা",
    "ঢাকাইয়া গেম",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    title: "জীবন নিয়া খেলা — খাঁটি ঢাকাইয়া লাইফ সিমুলেশন",
    description:
      "পয়দা হও। বাঁশ খাও। চাকরি, প্রেম, সংসার আর লাল দালান পেরিয়ে দেখো তোমার জিন্দেগি কোথায় যায়! ব্রাউজারে ১০০% ফ্রি।",
    type: "website",
    locale: "bn_BD",
    images: [
      {
        url: "/og/default.png",
        width: 1200,
        height: 630,
        alt: "জীবন নিয়া খেলা — ঢাকাইয়া লাইফ সিম",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "জীবন নিয়া খেলা — খাঁটি ঢাকাইয়া লাইফ সিমুলেশন",
    description:
      "কোনো সাইন-আপ ছাড়া ব্রাউজারে ফ্রি খেলো খাঁটি ঢাকাইয়া লাইফ সিমুলেটর — বন্ধুদের জিন্দেগির খতিয়ান চ্যালেঞ্জ পাঠাও!",
    images: ["/og/default.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F3EA",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="bn"
      className={`${notoBengali.variable} ${notoBengali.className} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-text font-sans toy-baseplate">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var r=localStorage.getItem(${JSON.stringify(SETTINGS_STORAGE_KEY)});var t=r?JSON.parse(r).theme:'system';var forceLight=window.location.pathname==='/';var d=!forceLight&&(t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches));document.documentElement.dataset.theme=d?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`,
          }}
        />
        <ThemeProvider>
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
