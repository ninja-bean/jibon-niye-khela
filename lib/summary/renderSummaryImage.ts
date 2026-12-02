/**
 * Toy-Block Collectible Life Summary Card PNG Renderer (Module 5).
 *
 * Pure HTML5 Canvas generator matching the interactive `ShareCardPanel` UI
 * pixel-for-pixel:
 * - Zero line graphs ("ভাগ্যের গ্রাফ" removed completely)
 * - Toy-Block cream `#F6F3EA` card surface with `#141414` borders, hard 6px offset
 *   shadow, top row of 3D studs, diagonal rotated roast stamp, framed Chibi SVG
 *   portrait, 4 chunky 2x2 / 4-col receipt bricks, 4 ink-bordered stat bars,
 *   and bottom `#FACC15` viral CTA banner
 * - Feed (`1200x630` rendered at 2x backing scale -> `2400x1260`) & Story (`1080x1920`)
 * - 100% Noto Sans Bengali + `letterSpacing = '0px'`
 */

import { renderAvatarSvgString } from '@/lib/avatar/svgBuilder';
import { ambitionById } from '@/lib/engine/ambitions';
import { careerTitle } from '@/lib/engine/events/categories/career';
import { SUBJECTS, type MajorField } from '@/lib/engine/events/categories/education';
import { formatCauseOfDeath, toBanglaDigits } from '@/lib/engine/localize';
import { religionCopyFor } from '@/lib/engine/religionCopy';
import type { Character } from '@/lib/engine/types';
import type { Metric } from '@/lib/summary/chart';
import { buildViralShareHook } from '@/lib/summary/viralHooks';
import { rankForLife } from '@/lib/ui/rank';

export type ShareCardFormat = 'feed' | 'story';

export const FEED_CARD_WIDTH = 1200;
export const FEED_CARD_HEIGHT = 630;
export const STORY_CARD_WIDTH = 1080;
export const STORY_CARD_HEIGHT = 1920;

export const POSTCARD_WIDTH = FEED_CARD_WIDTH;
export const POSTCARD_HEIGHT = FEED_CARD_HEIGHT;

const FONT_STACK = "'Noto Sans Bengali', system-ui, sans-serif";

const TOY_PALETTE = {
  canvas: '#F6F3EA',
  surface: '#FFFFFF',
  muted: '#EFECE2',
  ink: '#141414',
  textMuted: '#404040',
  green: '#16A34A',
  red: '#E53935',
  yellow: '#FACC15',
  blue: '#2563EB',
  purple: '#9333EA',
  orange: '#F97316',
};

export const POSTCARD_METRIC_COLOR: Record<Metric, string> = {
  health: TOY_PALETTE.red,
  happiness: TOY_PALETTE.yellow,
  smarts: TOY_PALETTE.blue,
  looks: TOY_PALETTE.purple,
};

const METRIC_ORDER: Array<{ key: Metric; label: string }> = [
  { key: 'health', label: 'স্বাস্থ্য' },
  { key: 'happiness', label: 'সুখ' },
  { key: 'smarts', label: 'বুদ্ধি' },
  { key: 'looks', label: 'চেহারা' },
];

export interface SummaryPostcardInput {
  character: Character;
  ribbons: string[];
}

export interface PostcardHighlight {
  label: string;
  value: string;
  accent: string;
}

const STAGE_LABEL_BN: Record<string, string> = {
  graduate: 'স্নাতকোত্তর সম্পন্ন',
  undergraduate: 'বিশ্ববিদ্যালয় স্নাতক',
  vocational: 'কারিগরি ডিপ্লোমা',
  hsc: 'এইচএসসি পাস',
  high: 'এসএসসি / হাইস্কুল',
  middle: 'মাধ্যমিক পাঠ',
  elementary: 'প্রাথমিক পাঠ',
  preschool: 'শৈশব পাঠ',
  none: 'প্রাতিষ্ঠানিক পাঠ নেই',
  dropped: 'পড়াশোনা অসমাপ্ত',
};

export function buildPostcardHighlights(character: Character): PostcardHighlight[] {
  const completed = character.education.completedStages ?? [];
  const rawMajor = character.education.major;
  const localizedMajor = rawMajor
    ? (SUBJECTS[rawMajor as MajorField]?.label ?? rawMajor)
    : '';
  let eduLabel = STAGE_LABEL_BN[character.education.stage] ?? 'সাধারণ শিক্ষা';
  if (completed.includes('graduate') || character.flags.includes('graduated_grad')) {
    eduLabel = 'মাস্টার্স / স্নাতকোত্তর';
  } else if (completed.includes('undergraduate') || character.flags.includes('graduated_uni')) {
    eduLabel = localizedMajor ? `${localizedMajor} স্নাতক` : 'বিশ্ববিদ্যালয় স্নাতক';
  } else if (completed.includes('vocational') || character.flags.includes('graduated_vocational')) {
    eduLabel = 'কারিগরি ডিপ্লোমা';
  }

  const job = character.career.jobId
    ? `${careerTitle(character)} (${toBanglaDigits(character.career.yearsAtJob)} বছর)`
    : 'স্বাধীন / বেকার অধ্যায়';

  const spouse = character.relationships.find((r) => r.relation === 'spouse');
  const childrenCount = character.relationships.filter((r) => r.relation === 'child').length;
  let familySummary = 'একলা জীবনযাপন';
  if (spouse && childrenCount > 0) {
    familySummary = `${spouse.name} + ${toBanglaDigits(childrenCount)} সন্তান`;
  } else if (spouse) {
    familySummary = `সঙ্গী: ${spouse.name}`;
  } else if (childrenCount > 0) {
    familySummary = `${toBanglaDigits(childrenCount)} সন্তানের জনক/জননী`;
  }

  const ambitionDef = character.ambition ? ambitionById(character.ambition.id) : null;
  const ambitionValue = ambitionDef
    ? character.ambition?.achieved
      ? `${ambitionDef.title} (অর্জিত)`
      : `${ambitionDef.title} (চেষ্টায়)`
    : `${rankForLife(character)}`;

  const faith = religionCopyFor(character.religion);

  return [
    { label: 'শিক্ষা', value: eduLabel, accent: TOY_PALETTE.blue },
    { label: 'পেশা', value: job, accent: TOY_PALETTE.green },
    { label: 'সংসার', value: familySummary, accent: TOY_PALETTE.purple },
    { label: 'স্বপ্ন ও পরিচয়', value: ambitionValue, accent: TOY_PALETTE.orange },
    { label: 'বিশ্বাস', value: faith.religionLabelBn, accent: TOY_PALETTE.red },
  ];
}

function setLetterSpacingZero(ctx: CanvasRenderingContext2D) {
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
  }
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function drawBrickBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  shadowOffset = 4,
  borderW = 2.5,
  radius = 8,
) {
  if (shadowOffset > 0) {
    roundedRect(ctx, x + shadowOffset, y + shadowOffset, w, h, radius);
    ctx.fillStyle = TOY_PALETTE.ink;
    ctx.fill();
  }
  roundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = borderW;
  ctx.strokeStyle = TOY_PALETTE.ink;
  ctx.stroke();
}

function drawStudsRow(
  ctx: CanvasRenderingContext2D,
  startX: number,
  baseY: number,
  count: number,
  fill: string,
) {
  for (let i = 0; i < count; i++) {
    const sx = startX + i * 24;
    roundedRect(ctx, sx, baseY - 8, 16, 10, 3);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = TOY_PALETTE.ink;
    ctx.stroke();
  }
}

function drawBaseplateDots(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 20, 20, 0.06)';
  for (let y = 16; y < h; y += 22) {
    for (let x = 16; x < w; x += 22) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const words = text.split(/\s+/);
  let line = '';
  let drawn = 0;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      drawn++;
      if (drawn >= maxLines) {
        ctx.fillText(`${line}…`, x, y + (drawn - 1) * lineHeight);
        return drawn * lineHeight;
      }
      ctx.fillText(line, x, y + (drawn - 1) * lineHeight);
      line = words[i];
    } else {
      line = testLine;
    }
  }
  if (line) {
    drawn++;
    ctx.fillText(line, x, y + (drawn - 1) * lineHeight);
  }
  return drawn * lineHeight;
}

function drawFallbackAvatarOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  drawBrickBox(ctx, x, y, size, size, TOY_PALETTE.muted, 0, 2.5, 8);
  const cx = x + size / 2;
  const cy = y + size * 0.42;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = '#E29E6B';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = TOY_PALETTE.ink;
  ctx.stroke();

  roundedRect(ctx, cx - size * 0.24, cy + size * 0.24, size * 0.48, size * 0.26, 8);
  ctx.fillStyle = TOY_PALETTE.green;
  ctx.fill();
  ctx.stroke();
}

function drawAvatarBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  avatarImg: HTMLImageElement | null,
) {
  drawBrickBox(ctx, x, y, size, size, TOY_PALETTE.surface, 3, 2.5, 8);
  if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
    const pad = 4;
    ctx.drawImage(avatarImg, x + pad, y + pad, size - pad * 2, size - pad * 2);
  } else {
    drawFallbackAvatarOnCanvas(ctx, x, y, size);
  }
}

function drawRoastStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  stamp: string,
  badgeHex: string,
) {
  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.translate(cx, cy);
  ctx.rotate((-5 * Math.PI) / 180);
  ctx.font = `900 18px ${FONT_STACK}`;
  const tw = ctx.measureText(stamp).width;
  const bw = Math.max(132, tw + 34);
  const bh = 38;
  drawBrickBox(ctx, -bw / 2, -bh / 2, bw, bh, badgeHex, 3, 2.5, 8);
  ctx.fillStyle = TOY_PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stamp, 0, 1);
  ctx.restore();
}

function drawStatBarsRow(
  ctx: CanvasRenderingContext2D,
  character: Character,
  x: number,
  y: number,
  w: number,
  columns: 2 | 4,
) {
  const gap = 12;
  const cardW = (w - gap * (columns - 1)) / columns;
  const cardH = columns === 4 ? 54 : 74;

  METRIC_ORDER.forEach((m, idx) => {
    const col = idx % columns;
    const row = Math.floor(idx / columns);
    const bx = x + col * (cardW + gap);
    const by = y + row * (cardH + gap);
    const val = Math.max(0, Math.min(100, Math.round(character.stats[m.key])));

    drawBrickBox(ctx, bx, by, cardW, cardH, TOY_PALETTE.muted, 0, 2, 8);
    ctx.save();
    setLetterSpacingZero(ctx);
    ctx.fillStyle = TOY_PALETTE.ink;
    ctx.font = `800 15px ${FONT_STACK}`;
    ctx.fillText(m.label, bx + 12, by + 23);
    ctx.textAlign = 'right';
    ctx.font = `900 16px ${FONT_STACK}`;
    ctx.fillText(toBanglaDigits(val), bx + cardW - 12, by + 23);
    ctx.restore();

    const barX = bx + 12;
    const barY = by + cardH - 22;
    const barW = cardW - 24;
    roundedRect(ctx, barX, barY, barW, 12, 4);
    ctx.fillStyle = TOY_PALETTE.surface;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = TOY_PALETTE.ink;
    ctx.stroke();

    const fillW = Math.max(6, ((barW - 4) * val) / 100);
    roundedRect(ctx, barX + 2, barY + 2, fillW, 8, 2);
    ctx.fillStyle = POSTCARD_METRIC_COLOR[m.key];
    ctx.fill();
  });
}

function drawFeedToyCard(
  ctx: CanvasRenderingContext2D,
  input: SummaryPostcardInput,
  avatarImg: HTMLImageElement | null,
) {
  const { character } = input;
  const w = FEED_CARD_WIDTH;
  const h = FEED_CARD_HEIGHT;
  const hook = buildViralShareHook(character);
  const fullName = `${character.name} ${character.surname}`.trim();
  const topHighlight = buildPostcardHighlights(character)[1]?.value ?? hook.badgeText;

  ctx.fillStyle = TOY_PALETTE.canvas;
  ctx.fillRect(0, 0, w, h);
  drawBaseplateDots(ctx, w, h);

  const mx = 36;
  const my = 32;
  const cw = w - mx * 2;
  const ch = h - my * 2;

  drawBrickBox(ctx, mx, my, cw, ch, TOY_PALETTE.surface, 8, 3, 8);
  drawStudsRow(ctx, mx + 26, my, 6, hook.spec.headerBgHex);

  // Top Header Strip
  roundedRect(ctx, mx, my, cw, 62, 6);
  ctx.fillStyle = hook.spec.headerBgHex;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = TOY_PALETTE.ink;
  ctx.stroke();

  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = hook.spec.headerTextHex;
  ctx.font = `900 24px ${FONT_STACK}`;
  ctx.fillText(`জীবন নিয়ে খেলা · ${hook.spec.titlePrefix}`, mx + 24, my + 40);
  ctx.restore();

  drawRoastStamp(ctx, mx + cw - 115, my + 31, hook.stamp, hook.spec.badgeHex);

  // Avatar + Hook Headline Band
  const bodyY = my + 82;
  drawAvatarBox(ctx, mx + 24, bodyY, 108, avatarImg);

  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = TOY_PALETTE.textMuted;
  ctx.font = `800 18px ${FONT_STACK}`;
  ctx.fillText(`${fullName} · ${hook.badgeText}`, mx + 150, bodyY + 24);

  ctx.fillStyle = TOY_PALETTE.ink;
  ctx.font = `900 32px ${FONT_STACK}`;
  wrapText(ctx, hook.hookHeadline, mx + 150, bodyY + 62, cw - 180, 38, 2);

  ctx.fillStyle = TOY_PALETTE.textMuted;
  ctx.font = `700 17px ${FONT_STACK}`;
  wrapText(ctx, hook.curiositySubline, mx + 150, bodyY + 114, cw - 180, 22, 1);
  ctx.restore();

  // 4 Receipt Bricks (row)
  const kpiY = bodyY + 138;
  const kpiGap = 12;
  const kpiW = (cw - 48 - kpiGap * 3) / 4;
  const kpis = [
    { label: 'মোট আয়ু', val: `${toBanglaDigits(character.age)} বছর`, fill: TOY_PALETTE.muted },
    { label: 'নীট সম্পদ', val: hook.worthText, fill: TOY_PALETTE.yellow },
    { label: 'শেষ পরিণতি', val: formatCauseOfDeath(character.causeOfDeath), fill: TOY_PALETTE.muted },
    { label: 'সেরা অর্জন', val: topHighlight, fill: TOY_PALETTE.muted },
  ];

  kpis.forEach((k, idx) => {
    const kx = mx + 24 + idx * (kpiW + kpiGap);
    drawBrickBox(ctx, kx, kpiY, kpiW, 82, k.fill, 3, 2, 8);
    ctx.save();
    setLetterSpacingZero(ctx);
    ctx.fillStyle = TOY_PALETTE.textMuted;
    ctx.font = `800 14px ${FONT_STACK}`;
    ctx.fillText(k.label, kx + 12, kpiY + 24);
    ctx.fillStyle = TOY_PALETTE.ink;
    ctx.font = `900 20px ${FONT_STACK}`;
    wrapText(ctx, k.val, kx + 12, kpiY + 52, kpiW - 24, 24, 2);
    ctx.restore();
  });

  // 4 Stat Progress Bricks (zero line graph!)
  drawStatBarsRow(ctx, character, mx + 24, kpiY + 100, cw - 48, 4);

  // Bottom Yellow Viral CTA Strip
  const ctaY = my + ch - 72;
  drawBrickBox(ctx, mx + 24, ctaY, cw - 48, 52, TOY_PALETTE.yellow, 3, 2.5, 8);
  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = TOY_PALETTE.ink;
  ctx.font = `900 20px ${FONT_STACK}`;
  ctx.fillText(hook.challengePrompt, mx + 44, ctaY + 33);
  ctx.textAlign = 'right';
  ctx.font = `800 17px ${FONT_STACK}`;
  ctx.fillText('jibon-niye-khela.vercel.app', mx + cw - 44, ctaY + 33);
  ctx.restore();
}

function drawStoryToyCard(
  ctx: CanvasRenderingContext2D,
  input: SummaryPostcardInput,
  avatarImg: HTMLImageElement | null,
) {
  const { character } = input;
  const w = STORY_CARD_WIDTH;
  const h = STORY_CARD_HEIGHT;
  const hook = buildViralShareHook(character);
  const fullName = `${character.name} ${character.surname}`.trim();
  const topHighlight = buildPostcardHighlights(character)[1]?.value ?? hook.badgeText;

  ctx.fillStyle = TOY_PALETTE.canvas;
  ctx.fillRect(0, 0, w, h);
  drawBaseplateDots(ctx, w, h);

  const mx = 48;
  const my = 64;
  const cw = w - mx * 2;
  const ch = h - my * 2;

  drawBrickBox(ctx, mx, my, cw, ch, TOY_PALETTE.surface, 10, 4, 8);
  drawStudsRow(ctx, mx + 36, my, 6, hook.spec.headerBgHex);

  // Header Banner
  roundedRect(ctx, mx, my, cw, 110, 6);
  ctx.fillStyle = hook.spec.headerBgHex;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = TOY_PALETTE.ink;
  ctx.stroke();

  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = hook.spec.headerTextHex;
  ctx.font = `900 34px ${FONT_STACK}`;
  ctx.fillText(`জীবন নিয়ে খেলা · ${hook.spec.titlePrefix}`, mx + 32, my + 68);
  ctx.restore();

  drawRoastStamp(ctx, mx + cw - 135, my + 55, hook.stamp, hook.spec.badgeHex);

  // Large Avatar + Hook Block
  const heroY = my + 146;
  drawAvatarBox(ctx, mx + 32, heroY, 210, avatarImg);

  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = TOY_PALETTE.textMuted;
  ctx.font = `800 26px ${FONT_STACK}`;
  ctx.fillText(`${fullName} · ${hook.badgeText}`, mx + 270, heroY + 42);

  ctx.fillStyle = TOY_PALETTE.ink;
  ctx.font = `900 46px ${FONT_STACK}`;
  wrapText(ctx, hook.hookHeadline, mx + 270, heroY + 102, cw - 310, 56, 3);
  ctx.restore();

  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = TOY_PALETTE.textMuted;
  ctx.font = `700 24px ${FONT_STACK}`;
  wrapText(ctx, hook.curiositySubline, mx + 32, heroY + 258, cw - 64, 34, 2);
  ctx.restore();

  // 2x2 Receipt Bricks
  const kpiY = heroY + 334;
  const kpiGap = 18;
  const kpiW = (cw - 64 - kpiGap) / 2;
  const kpiH = 152;
  const kpis = [
    { label: 'মোট আয়ু', val: `${toBanglaDigits(character.age)} বছর`, fill: TOY_PALETTE.muted },
    { label: 'নীট সম্পদ', val: hook.worthText, fill: TOY_PALETTE.yellow },
    { label: 'শেষ পরিণতি', val: formatCauseOfDeath(character.causeOfDeath), fill: TOY_PALETTE.muted },
    { label: 'সেরা অর্জন', val: topHighlight, fill: TOY_PALETTE.muted },
  ];

  kpis.forEach((k, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const kx = mx + 32 + col * (kpiW + kpiGap);
    const ky = kpiY + row * (kpiH + kpiGap);
    drawBrickBox(ctx, kx, ky, kpiW, kpiH, k.fill, 5, 3, 8);
    ctx.save();
    setLetterSpacingZero(ctx);
    ctx.fillStyle = TOY_PALETTE.textMuted;
    ctx.font = `800 22px ${FONT_STACK}`;
    ctx.fillText(k.label, kx + 20, ky + 42);
    ctx.fillStyle = TOY_PALETTE.ink;
    ctx.font = `900 32px ${FONT_STACK}`;
    wrapText(ctx, k.val, kx + 20, ky + 92, kpiW - 40, 40, 2);
    ctx.restore();
  });

  // 4 Stat Progress Bricks (2x2)
  const statY = kpiY + kpiH * 2 + 56;
  drawStatBarsRow(ctx, character, mx + 32, statY, cw - 64, 2);

  // Story Bottom Yellow CTA
  const ctaY = my + ch - 180;
  drawBrickBox(ctx, mx + 32, ctaY, cw - 64, 140, TOY_PALETTE.yellow, 6, 3, 8);
  ctx.save();
  setLetterSpacingZero(ctx);
  ctx.fillStyle = TOY_PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = `900 36px ${FONT_STACK}`;
  ctx.fillText(hook.challengePrompt, w / 2, ctaY + 62);
  ctx.font = `800 24px ${FONT_STACK}`;
  ctx.fillText('ফ্রি খেলো · jibon-niye-khela.vercel.app', w / 2, ctaY + 108);
  ctx.restore();
}

async function loadAvatarImage(character: Character): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return null;
  try {
    const svgStr = renderAvatarSvgString(character);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
    return await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  } catch {
    return null;
  }
}

/** Synchronous Canvas generator (used directly in fast unit tests & sync exports). */
export function renderSummaryCardCanvas(
  input: SummaryPostcardInput,
  format: ShareCardFormat = 'feed',
): HTMLCanvasElement {
  if (typeof document === 'undefined') {
    throw new Error('renderSummaryCardCanvas requires a browser canvas');
  }
  const logicalW = format === 'story' ? STORY_CARD_WIDTH : FEED_CARD_WIDTH;
  const logicalH = format === 'story' ? STORY_CARD_HEIGHT : FEED_CARD_HEIGHT;
  const scale = format === 'feed' ? 2 : 1;

  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('This browser cannot create a 2d canvas context');
  }
  if (scale !== 1 && typeof ctx.scale === 'function') {
    ctx.scale(scale, scale);
  }
  setLetterSpacingZero(ctx);
  if (format === 'story') {
    drawStoryToyCard(ctx, input, null);
  } else {
    drawFeedToyCard(ctx, input, null);
  }
  return canvas;
}

/** Async high-DPI Canvas generator waiting for Noto Sans Bengali + Chibi SVG load. */
export async function renderSummaryCardCanvasAsync(
  input: SummaryPostcardInput,
  format: ShareCardFormat = 'feed',
): Promise<HTMLCanvasElement> {
  if (typeof document === 'undefined') {
    throw new Error('renderSummaryCardCanvasAsync requires a browser canvas');
  }
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }
  const avatarImg = await loadAvatarImage(input.character);

  const logicalW = format === 'story' ? STORY_CARD_WIDTH : FEED_CARD_WIDTH;
  const logicalH = format === 'story' ? STORY_CARD_HEIGHT : FEED_CARD_HEIGHT;
  const scale = format === 'feed' ? 2 : 1;

  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('This browser cannot create a 2d canvas context');
  }
  if (scale !== 1 && typeof ctx.scale === 'function') {
    ctx.scale(scale, scale);
  }
  setLetterSpacingZero(ctx);
  if (format === 'story') {
    drawStoryToyCard(ctx, input, avatarImg);
  } else {
    drawFeedToyCard(ctx, input, avatarImg);
  }
  return canvas;
}

export function renderSummaryPostcard(input: SummaryPostcardInput): string {
  return renderSummaryCardCanvas(input, 'feed').toDataURL('image/png');
}

export function renderSummaryCardDataUrl(
  input: SummaryPostcardInput,
  format: ShareCardFormat = 'feed',
): string {
  return renderSummaryCardCanvas(input, format).toDataURL('image/png');
}

export async function renderSummaryCardBlob(
  input: SummaryPostcardInput,
  format: ShareCardFormat = 'feed',
): Promise<Blob> {
  const canvas = await renderSummaryCardCanvasAsync(input, format);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Could not encode PNG blob'));
      }
    }, 'image/png');
  });
}

export async function renderSummaryCardFile(
  input: SummaryPostcardInput,
  format: ShareCardFormat = 'feed',
): Promise<File> {
  const blob = await renderSummaryCardBlob(input, format);
  return new File([blob], `jibon-khotiyan-${format}.png`, { type: 'image/png' });
}
