'use client';

import {
  Check,
  Download,
  Flame,
  Image as ImageIcon,
  MessageCircle,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/avatar/Avatar';
import { BrickStuds } from '@/components/ui/BrickStuds';
import { Button } from '@/components/ui/Button';
import { formatCauseOfDeath, toBanglaDigits } from '@/lib/engine/localize';
import type { Character } from '@/lib/engine/types';
import {
  buildPostcardHighlights,
  renderSummaryCardBlob,
  renderSummaryCardFile,
  type ShareCardFormat,
} from '@/lib/summary/renderSummaryImage';
import {
  buildFacebookShareUrl,
  buildShareChallengeUrl,
  buildViralShareHook,
  buildWhatsAppShareUrl,
  getPublicShareOrigin,
} from '@/lib/summary/viralHooks';
import { STAT_META, type StatKey } from '@/lib/theme/concepts';

const STAT_KEYS: StatKey[] = ['health', 'happiness', 'smarts', 'looks'];

/**
 * Unified Collectible Toy-Block Share Card + Direct Social Share Suite.
 * Same markup/data drives both Feed (16:9) & Story (9:16) previews AND
 * 2x Canvas PNG exports with zero line graphs.
 */
export function ShareCardPanel({
  character,
  earnedIds,
}: {
  character: Character;
  earnedIds: string[];
}) {
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareFormat, setShareFormat] = useState<ShareCardFormat>('feed');

  const hook = buildViralShareHook(character);
  const causeText = formatCauseOfDeath(character.causeOfDeath);
  const highlights = buildPostcardHighlights(character);
  const topHighlight = highlights[1]?.value ?? hook.badgeText;

  useEffect(() => {
    if (!shareNote) return;
    const t = setTimeout(() => setShareNote(null), 5000);
    return () => clearTimeout(t);
  }, [shareNote]);

  const resolveShareContext = () => {
    const publicOrigin = getPublicShareOrigin();
    const shareUrl = buildShareChallengeUrl(publicOrigin, character, earnedIds);
    const caption = hook.captionText(shareUrl);
    return { shareUrl, caption };
  };

  const tryCopyPngToClipboard = async (format: ShareCardFormat): Promise<boolean> => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.clipboard?.write ||
      typeof ClipboardItem === 'undefined'
    ) {
      return false;
    }
    try {
      const blob = await renderSummaryCardBlob({ character, ribbons: earnedIds }, format);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return true;
    } catch {
      return false;
    }
  };

  const triggerDownload = (blob: Blob, format: ShareCardFormat) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jibon-niye-khela-${format}.png`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleNativeSocialShare = async () => {
    setSharing(true);
    try {
      const { shareUrl, caption } = resolveShareContext();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          const cardFile = await renderSummaryCardFile(
            { character, ribbons: earnedIds },
            shareFormat,
          );
          if (
            typeof navigator.canShare === 'function' &&
            navigator.canShare({ files: [cardFile] })
          ) {
            await navigator.share({
              title: `${hook.hookHeadline} — জীবন নিয়ে খেলা`,
              text: caption,
              url: shareUrl,
              files: [cardFile],
            });
            setShareNote('সরাসরি সোশ্যাল মিডিয়ায় কার্ড শেয়ার সম্পন্ন হয়েছে!');
            return;
          }
        } catch {
          // Fall through cleanly
        }

        try {
          await navigator.share({
            title: `${hook.hookHeadline} — জীবন নিয়ে খেলা`,
            text: caption,
            url: shareUrl,
          });
          setShareNote('শেয়ার লিংক ও চ্যালেঞ্জ পাঠানো হয়েছে!');
          return;
        } catch {
          // Fall through to clipboard PNG + download fallback
        }
      }

      const copiedImg = await tryCopyPngToClipboard(shareFormat);
      if (copiedImg) {
        setShareNote('হাই-রেজ খতিয়ান কার্ড কপি হয়েছে — ফেসবুক/মেসেঞ্জারে Ctrl+V দিয়ে পোস্ট করো!');
      } else {
        const blob = await renderSummaryCardBlob({ character, ribbons: earnedIds }, shareFormat);
        triggerDownload(blob, shareFormat);
        setShareNote('কার্ড PNG নামানো হয়েছে — সরাসরি আপলোড করে শেয়ার করো!');
      }
    } finally {
      setSharing(false);
    }
  };

  const handleFacebookShare = async () => {
    const { shareUrl, caption } = resolveShareContext();
    const fbUrl = buildFacebookShareUrl(shareUrl, `${hook.hookHeadline} — ${hook.challengePrompt}`);
    if (typeof window !== 'undefined') {
      window.open(fbUrl, '_blank', 'noopener,noreferrer');
    }
    setSharing(true);
    try {
      const copiedImg = await tryCopyPngToClipboard(shareFormat);
      if (!copiedImg && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(caption).catch(() => {});
      }
      setShareNote(
        copiedImg
          ? 'ফেসবুক খোলা হয়েছে + কার্ড ছবি কপি হয়েছে — পোস্টে Ctrl+V দাও!'
          : 'ফেসবুক শেয়ার খোলা হয়েছে — চ্যালেঞ্জ লিংক শেয়ার করো!',
      );
    } finally {
      setSharing(false);
    }
  };

  const handleWhatsAppShare = () => {
    const { shareUrl, caption } = resolveShareContext();
    const waUrl = buildWhatsAppShareUrl(shareUrl, caption);
    if (typeof window !== 'undefined') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
    setShareNote('হোয়াটসঅ্যাপ খোলা হয়েছে — বন্ধুদের চ্যালেঞ্জ পাঠাও!');
  };

  const handleCopyCardImage = async () => {
    setSharing(true);
    try {
      const copied = await tryCopyPngToClipboard(shareFormat);
      if (copied) {
        setShareNote(
          shareFormat === 'story'
            ? 'স্টোরি কার্ড (৯:১৬) কপি হয়েছে — স্ট্যাটাস বা স্টোরিতে পেস্ট করো!'
            : 'ফিড পোস্টার (১৬:৯) কপি হয়েছে — Ctrl+V দিয়ে সরাসরি পোস্ট করো!',
        );
      } else {
        const { caption } = resolveShareContext();
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(caption).catch(() => {});
        }
        setShareNote('ব্রাউজারে ছবি ক্লিপবোর্ড ব্লক করা — চ্যালেঞ্জ লিংক কপি করা হয়েছে!');
      }
    } finally {
      setSharing(false);
    }
  };

  const handleDownloadCard = async () => {
    setSharing(true);
    try {
      const blob = await renderSummaryCardBlob({ character, ribbons: earnedIds }, shareFormat);
      triggerDownload(blob, shareFormat);
      setShareNote('হাই-রেজ খতিয়ান কার্ড PNG ডাউনলোড হয়েছে!');
    } finally {
      setSharing(false);
    }
  };

  return (
    <section
      className="brick-card-muted space-y-4 p-4 sm:p-5"
      aria-label="ভাইরাল জিন্দেগির খতিয়ান শেয়ার"
    >
      {/* Header + Aspect Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-black text-text">
            <Flame className="size-4 text-tone-text-bad" aria-hidden="true" />
            <span>বন্ধুদের চ্যালেঞ্জ পাঠাও — জিন্দেগির খতিয়ান</span>
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-text-muted leading-[1.45]">
            কোনো ঝামেলা ছাড়াই সরাসরি ফেসবুক, হোয়াটসঅ্যাপ বা স্টোরিতে কার্ড পোস্ট করো!
          </p>
        </div>

        <div
          className="inline-flex rounded-lg border-2 border-brick-border bg-brick-surface p-1 gap-1"
          role="group"
          aria-label="শেয়ার কার্ডের মাপ"
        >
          <button
            type="button"
            onClick={() => setShareFormat('feed')}
            data-testid="share-format-feed"
            aria-pressed={shareFormat === 'feed'}
            className={`rounded-md px-2.5 py-1 text-xs font-extrabold transition-colors cursor-pointer ${
              shareFormat === 'feed'
                ? 'bg-brick-yellow text-ink'
                : 'text-text-muted hover:text-text'
            }`}
          >
            ফিড (১৬:৯)
          </button>
          <button
            type="button"
            onClick={() => setShareFormat('story')}
            data-testid="share-format-story"
            aria-pressed={shareFormat === 'story'}
            className={`rounded-md px-2.5 py-1 text-xs font-extrabold transition-colors cursor-pointer ${
              shareFormat === 'story'
                ? 'bg-brick-yellow text-ink'
                : 'text-text-muted hover:text-text'
            }`}
          >
            স্টোরি (৯:১৬)
          </button>
        </div>
      </div>

      {/* Unified Toy-Block Collectible Share Card */}
      <div
        className={`brick-modal relative mx-auto overflow-visible bg-canvas-bg text-text ${
          shareFormat === 'story' ? 'max-w-sm' : 'w-full'
        }`}
        data-testid="share-preview-card"
      >
        <BrickStuds count={6} color={hook.spec.studColor} />

        {/* Colored Header Strip + Roast Stamp */}
        <div
          className={`flex items-center justify-between gap-2 border-b-[3px] border-brick-border px-4 py-3 ${hook.spec.brickBgClass} ${hook.spec.brickTextClass}`}
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
            <Sparkles className="size-4 shrink-0" aria-hidden="true" />
            <span>জীবন নিয়ে খেলা · {hook.spec.titlePrefix}</span>
          </div>
          <div className="shrink-0 -rotate-3 rounded-lg border-2 border-brick-border bg-brick-yellow px-3 py-0.5 text-xs font-black text-ink shadow-[2px_2px_0_var(--brick-shadow)]">
            {hook.stamp}
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Avatar + Bold Bangla Hook Headline */}
          <div className="flex items-center gap-4">
            <div className="flex size-20 sm:size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-[3px] border-brick-border bg-brick-surface p-1 shadow-[3px_3px_0_var(--brick-shadow)]">
              <Avatar character={character} className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold text-text-muted">
                {character.name} {character.surname} · {hook.badgeText}
              </p>
              <h3 className="mt-1 text-lg sm:text-2xl font-black leading-[1.3] text-text">
                {hook.hookHeadline}
              </h3>
              <p className="mt-1 text-xs sm:text-sm font-semibold leading-[1.45] text-text-muted">
                {hook.curiositySubline}
              </p>
            </div>
          </div>

          {/* 4 Chunky Receipt Bricks */}
          <div
            className={`grid gap-2.5 ${
              shareFormat === 'story' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            <div className="brick-card-sm bg-brick-surface p-2.5">
              <span className="block text-xs font-bold text-text-muted">মোট আয়ু</span>
              <span className="mt-0.5 block text-sm font-black tabular-nums text-text">
                {toBanglaDigits(character.age)} বছর
              </span>
            </div>
            <div className="brick-card-sm bg-brick-yellow p-2.5 text-ink">
              <span className="block text-xs font-bold">নীট সম্পদ</span>
              <span className="mt-0.5 block text-sm font-black tabular-nums">
                {hook.worthText}
              </span>
            </div>
            <div className="brick-card-sm bg-brick-surface p-2.5">
              <span className="block text-xs font-bold text-text-muted">শেষ পরিণতি</span>
              <span className="mt-0.5 block truncate text-xs font-extrabold text-danger-text">
                {causeText}
              </span>
            </div>
            <div className="brick-card-sm bg-brick-surface p-2.5">
              <span className="block text-xs font-bold text-text-muted">সেরা অর্জন</span>
              <span className="mt-0.5 block truncate text-xs font-extrabold text-primary-text">
                {topHighlight}
              </span>
            </div>
          </div>

          {/* 4 Compact Stat Bars (Zero Line Graph!) */}
          <div className={`grid gap-2 ${shareFormat === 'story' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {STAT_KEYS.map((key) => {
              const val = Math.max(0, Math.min(100, Math.round(character.stats[key])));
              const meta = STAT_META[key];
              return (
                <div
                  key={key}
                  className="rounded-lg border-2 border-brick-border bg-brick-muted px-2.5 py-2"
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-text">{meta.label}</span>
                    <span className="font-black tabular-nums text-text">{toBanglaDigits(val)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-[4px] border-2 border-brick-border bg-brick-surface">
                    <div
                      className="h-full"
                      style={{ width: `${Math.max(4, val)}%`, backgroundColor: meta.fillVar }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Yellow Viral CTA Strip */}
          <div className="brick-card-sm flex flex-wrap items-center justify-between gap-2 bg-brick-yellow px-3.5 py-2.5 text-ink">
            <span className="text-xs sm:text-sm font-black">{hook.challengePrompt}</span>
            <span className="text-xs font-extrabold">jibon-niye-khela.vercel.app</span>
          </div>
        </div>
      </div>

      {/* 1-Click Direct Social Share Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          onClick={handleNativeSocialShare}
          disabled={sharing}
          data-testid="share-social-native"
          className="flex-1 min-w-[140px] font-black"
        >
          <Share2 className="size-4 shrink-0" aria-hidden="true" />
          <span>সরাসরি কার্ড শেয়ার</span>
        </Button>
        <Button
          variant="blue"
          onClick={handleFacebookShare}
          disabled={sharing}
          data-testid="share-facebook"
          className="flex-1 min-w-[130px] font-black"
        >
          <Flame className="size-4 shrink-0" aria-hidden="true" />
          <span>ফেসবুক পোস্ট</span>
        </Button>
        <Button
          variant="yellow"
          onClick={handleWhatsAppShare}
          disabled={sharing}
          data-testid="share-whatsapp"
          className="flex-1 min-w-[125px] font-black"
        >
          <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>হোয়াটসঅ্যাপ</span>
        </Button>
        <Button
          variant="secondary"
          onClick={handleCopyCardImage}
          disabled={sharing}
          data-testid="copy-share-image"
          className="flex-1 min-w-[120px] font-extrabold"
          title="পোস্টার কার্ড PNG ক্লিপবোর্ডে কপি করো"
        >
          <ImageIcon className="size-4 shrink-0" aria-hidden="true" />
          <span>কার্ড কপি</span>
        </Button>
        <Button
          variant="secondary"
          onClick={handleDownloadCard}
          disabled={sharing}
          data-testid="download-share-image"
          className="flex-1 min-w-[120px] font-extrabold"
          title="হাই-রেজ PNG ছবি হিসেবে নামাও"
        >
          <Download className="size-4 shrink-0" aria-hidden="true" />
          <span>ছবি নামাও</span>
        </Button>
      </div>

      {shareNote && (
        <div
          className="brick-card-sm flex items-center gap-2 bg-brick-green px-3.5 py-2 text-xs font-black text-ink"
          role="status"
          data-testid="share-note"
        >
          <Check className="size-4 shrink-0" aria-hidden="true" />
          <span>{shareNote}</span>
        </div>
      )}
    </section>
  );
}
