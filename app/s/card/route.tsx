import { join } from 'node:path';
import { createCanvas, GlobalFonts, loadImage, type SKRSContext2D } from '@napi-rs/canvas';
import { renderAvatarSvgString } from '@/lib/avatar/svgBuilder';
import { toBanglaDigits } from '@/lib/engine/localize';
import { SITE_NAME } from '@/lib/seo/site';
import {
  ARCHETYPE_SPECS,
  decodeLifeSharePayload,
  type LifeSharePayload,
} from '@/lib/summary/viralHooks';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WIDTH = 1200;
const HEIGHT = 630;

const CARD_X = 30;
const CARD_Y = 24;
const CARD_W = 1140;
const CARD_H = 582;
const CARD_R = 16;
const HEADER_H = 64;
const FOOTER_H = 50;
const FOOTER_GAP = 20;
const PAD = 28;

const INK = '#141414';
const CARD_BORDER = '#94A3B8';
const CARD_SURFACE = '#F7F6F2';
const MUTED_SURFACE = '#EFECE2';
const TEXT = '#1F2937';
const TEXT_MUTED = '#404040';
const YELLOW = '#FACC15';
const GREEN = '#16A34A';
const RED_TEXT = '#B91C1C';
const BG = '#ECEAE4';

const FONT_FAMILY = 'Noto Sans Bengali';
const FONT_PATH = join(process.cwd(), 'assets/fonts/NotoSansBengali-Bold.ttf');

let fontReady = false;
function ensureFont() {
  if (fontReady) return;
  const registered = GlobalFonts.registerFromPath(FONT_PATH, FONT_FAMILY);
  if (!registered) {
    throw new Error(`Bengali font missing at ${FONT_PATH}`);
  }
  fontReady = true;
}

const STAT_META = [
  { key: 'hl', label: 'স্বাস্থ্য', color: '#E53935' },
  { key: 'hp', label: 'সুখ', color: YELLOW },
  { key: 'sm', label: 'বুদ্ধি', color: '#2563EB' },
  { key: 'lk', label: 'চেহারা', color: '#9333EA' },
] as const;

function font(ctx: SKRSContext2D, size: number, weight = 700) {
  ctx.font = `${weight} ${size}px "${FONT_FAMILY}"`;
}

function roundRect(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function fillRound(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRound(
  ctx: SKRSContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  stroke: string,
  lineWidth: number,
) {
  roundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function clampText(ctx: SKRSContext2D, value: string, maxWidth: number): string {
  const text = value.trim();
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1).trimEnd();
  }
  return `${trimmed}…`;
}

function wrapLines(
  ctx: SKRSContext2D,
  value: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = value.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);

  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  const lastIndex = kept.length - 1;
  kept[lastIndex] = clampText(ctx, `${kept[lastIndex]} ${lines.slice(maxLines).join(' ')}`, maxWidth);
  return kept;
}

function formatBdt(amount: number): string {
  const formatted = toBanglaDigits(Math.abs(Math.round(amount)).toLocaleString('en-IN'));
  return amount < 0 ? `-৳${formatted}` : `৳${formatted}`;
}

async function drawCard(ctx: SKRSContext2D, payload: LifeSharePayload) {
  const spec = ARCHETYPE_SPECS[payload.t] ?? ARCHETYPE_SPECS.shadharon_nayok;

  // Page background
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Card body with a hard offset shadow
  fillRound(ctx, CARD_X + 8, CARD_Y + 8, CARD_W, CARD_H, CARD_R, 'rgba(30,41,59,0.16)');
  fillRound(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, CARD_SURFACE);
  strokeRound(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, CARD_R, CARD_BORDER, 3);

  const cardRight = CARD_X + CARD_W;
  const cardBottom = CARD_Y + CARD_H;

  // Header
  ctx.save();
  roundRect(ctx, CARD_X + 1.5, CARD_Y + 1.5, CARD_W - 3, HEADER_H, CARD_R - 1);
  ctx.clip();
  ctx.fillStyle = spec.headerBgHex;
  ctx.fillRect(CARD_X, CARD_Y, CARD_W, HEADER_H);
  ctx.restore();

  ctx.fillStyle = spec.headerTextHex;
  ctx.textBaseline = 'middle';
  font(ctx, 24);
  const headerLabel = clampText(
    ctx,
    `${SITE_NAME} · ${spec.titlePrefix} · জিন্দেগির খতিয়ান`,
    CARD_W - 52 - 220,
  );
  ctx.fillText(headerLabel, CARD_X + 26, CARD_Y + HEADER_H / 2);

  // Stamp badge (rotated)
  const stamp = spec.stamp;
  font(ctx, 20);
  const badgeTextW = ctx.measureText(stamp).width;
  const badgeW = badgeTextW + 32;
  const badgeH = 40;
  const badgeCx = cardRight - 26 - badgeW / 2;
  const badgeCy = CARD_Y + HEADER_H / 2;
  ctx.save();
  ctx.translate(badgeCx, badgeCy);
  ctx.rotate((-4 * Math.PI) / 180);
  fillRound(ctx, -badgeW / 2 + 3, -badgeH / 2 + 3, badgeW, badgeH, 8, INK);
  fillRound(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, 8, YELLOW);
  strokeRound(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, 8, INK, 3);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(stamp, 0, 1);
  ctx.restore();
  ctx.textAlign = 'left';

  // Header divider
  ctx.fillStyle = CARD_BORDER;
  ctx.fillRect(CARD_X, CARD_Y + HEADER_H - 3, CARD_W, 3);

  // Footer
  const footerX = CARD_X + PAD;
  const footerY = cardBottom - FOOTER_GAP - FOOTER_H;
  const footerW = CARD_W - PAD * 2;
  fillRound(ctx, footerX + 4, footerY + 4, footerW, FOOTER_H, 8, INK);
  fillRound(ctx, footerX, footerY, footerW, FOOTER_H, 8, YELLOW);
  strokeRound(ctx, footerX, footerY, footerW, FOOTER_H, 8, INK, 3);

  ctx.fillStyle = INK;
  ctx.textBaseline = 'middle';
  font(ctx, 20);
  ctx.fillText(
    clampText(ctx, 'তুমি কি এর চেয়ে ভালো বাঁচতে পারবা? — এখনই খেলো!', footerW - 190),
    footerX + 18,
    footerY + FOOTER_H / 2,
  );

  font(ctx, 17);
  const pillLabel = '১০০% ফ্রি';
  const pillW = ctx.measureText(pillLabel).width + 28;
  const pillH = 34;
  const pillX = footerX + footerW - 14 - pillW;
  const pillY = footerY + (FOOTER_H - pillH) / 2;
  fillRound(ctx, pillX, pillY, pillW, pillH, 8, GREEN);
  strokeRound(ctx, pillX, pillY, pillW, pillH, 8, INK, 2);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(pillLabel, pillX + pillW / 2, pillY + pillH / 2);
  ctx.textAlign = 'left';

  // Body
  const bodyTop = CARD_Y + HEADER_H;
  const bodyBottom = footerY - 4;
  const bodyH = bodyBottom - bodyTop;

  // Avatar tile
  const tileW = 196;
  const tileH = 218;
  const tileX = CARD_X + PAD;
  const tileY = bodyTop + (bodyH - tileH) / 2;
  fillRound(ctx, tileX + 5, tileY + 5, tileW, tileH, 10, INK);
  fillRound(ctx, tileX, tileY, tileW, tileH, 10, MUTED_SURFACE);
  strokeRound(ctx, tileX, tileY, tileW, tileH, 10, INK, 3);

  const avatarSvg = (() => {
    try {
      return renderAvatarSvgString({
        age: payload.a,
        gender: payload.g,
        alive: false,
        appearance: payload.ap,
      });
    } catch {
      return null;
    }
  })();
  const avatar = avatarSvg
    ? await loadImage(Buffer.from(avatarSvg, 'utf8')).catch(() => null)
    : null;
  if (avatar) {
    ctx.save();
    roundRect(ctx, tileX + 2, tileY + 2, tileW - 4, tileH - 4, 8);
    ctx.clip();
    ctx.drawImage(avatar, tileX + 10, tileY + 5, tileW - 20, tileH - 10);
    ctx.restore();
  }

  // Right column
  const colX = tileX + tileW + 24;
  const colW = cardRight - PAD - colX;
  let y = bodyTop + 62;

  ctx.fillStyle = TEXT_MUTED;
  ctx.textBaseline = 'top';
  font(ctx, 22);
  ctx.fillText(clampText(ctx, `${payload.n} · ${payload.k}`, colW), colX, y);
  y += 32;

  const ageBn = toBanglaDigits(payload.a);
  const headline = payload.h || `${ageBn} বছরের জিন্দেগির খতিয়ান!`;
  ctx.fillStyle = TEXT;
  font(ctx, 34);
  const headlineLines = wrapLines(ctx, headline, colW, 2);
  for (const line of headlineLines) {
    ctx.fillText(line, colX, y);
    y += 42;
  }

  // Stat bricks
  y += 8;
  const statGap = 8;
  const statW = (colW - statGap * 3) / 4;
  const statH = 64;
  STAT_META.forEach((stat, index) => {
    const x = colX + index * (statW + statGap);
    const value = Math.max(0, Math.min(100, payload.dt[stat.key]));
    fillRound(ctx, x + 2, y + 2, statW, statH, 8, INK);
    fillRound(ctx, x, y, statW, statH, 8, MUTED_SURFACE);
    strokeRound(ctx, x, y, statW, statH, 8, INK, 2);

    ctx.fillStyle = TEXT;
    ctx.textBaseline = 'top';
    font(ctx, 17);
    ctx.fillText(stat.label, x + 10, y + 8);
    ctx.textAlign = 'right';
    ctx.fillText(toBanglaDigits(payload.dt[stat.key]), x + statW - 10, y + 8);
    ctx.textAlign = 'left';

    const barX = x + 10;
    const barY = y + 40;
    const barW = statW - 20;
    const barH = 10;
    fillRound(ctx, barX, barY, barW, barH, 4, CARD_SURFACE);
    strokeRound(ctx, barX, barY, barW, barH, 4, INK, 2);
    const fillW = Math.max(4, (barW * value) / 100);
    ctx.save();
    roundRect(ctx, barX + 1, barY + 1, Math.max(2, fillW - 1), barH - 2, 3);
    ctx.clip();
    ctx.fillStyle = stat.color;
    ctx.fillRect(barX, barY, barW, barH);
    ctx.restore();
  });
  y += statH + 10;

  // KPI bricks
  const ageW = Math.round((colW - 16) * 0.22);
  const worthW = Math.round((colW - 16) * 0.34);
  const causeW = colW - 16 - ageW - worthW;
  const kpiH = 62;
  const kpis = [
    { x: colX, w: ageW, bg: MUTED_SURFACE, label: 'আয়ুষ্কাল', value: `${ageBn} বছর`, valueColor: TEXT },
    { x: colX + ageW + 8, w: worthW, bg: YELLOW, label: 'নীট সম্পদ', value: formatBdt(payload.w), valueColor: TEXT },
    {
      x: colX + ageW + worthW + 16,
      w: causeW,
      bg: CARD_SURFACE,
      label: 'শেষ পরিণতি',
      value: payload.d,
      valueColor: RED_TEXT,
    },
  ];
  for (const kpi of kpis) {
    fillRound(ctx, kpi.x + 2, y + 2, kpi.w, kpiH, 8, INK);
    fillRound(ctx, kpi.x, y, kpi.w, kpiH, 8, kpi.bg);
    strokeRound(ctx, kpi.x, y, kpi.w, kpiH, 8, INK, 2);

    ctx.fillStyle = TEXT_MUTED;
    ctx.textBaseline = 'top';
    font(ctx, 15);
    ctx.fillText(kpi.label, kpi.x + 12, y + 8);

    ctx.fillStyle = kpi.valueColor;
    font(ctx, 20);
    ctx.fillText(clampText(ctx, kpi.value, kpi.w - 24), kpi.x + 12, y + 29);
  }
  y += kpiH + 9;

  const metaLine = [
    payload.cr ? `পেশা: ${payload.cr}` : null,
    payload.ed ? `পড়াশোনা: ${payload.ed}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  if (metaLine) {
    ctx.fillStyle = TEXT_MUTED;
    font(ctx, 16);
    ctx.fillText(clampText(ctx, metaLine, colW), colX, y);
  }
}

function drawFallback(ctx: SKRSContext2D) {
  const spec = ARCHETYPE_SPECS.shadharon_nayok;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  font(ctx, 64);
  const brandW = ctx.measureText(SITE_NAME).width + 68;
  const brandH = 92;
  const brandX = (WIDTH - brandW) / 2;
  const brandY = HEIGHT / 2 - 110;
  fillRound(ctx, brandX + 7, brandY + 7, brandW, brandH, 18, INK);
  fillRound(ctx, brandX, brandY, brandW, brandH, 18, spec.headerBgHex);
  strokeRound(ctx, brandX, brandY, brandW, brandH, 18, INK, 4);
  ctx.fillStyle = INK;
  ctx.fillText(SITE_NAME, WIDTH / 2, brandY + brandH / 2 + 2);

  font(ctx, 30);
  ctx.fillStyle = TEXT_MUTED;
  ctx.fillText('জিন্দেগির খতিয়ান · খাঁটি ঢাকাইয়া লাইফ সিমুলেশন', WIDTH / 2, HEIGHT / 2 + 10);

  font(ctx, 22);
  const cta = 'এখনই নিজের জীবন শুরু করো — ১০০% ফ্রি';
  const ctaW = ctx.measureText(cta).width + 44;
  const ctaH = 54;
  const ctaX = (WIDTH - ctaW) / 2;
  const ctaY = HEIGHT / 2 + 62;
  fillRound(ctx, ctaX + 4, ctaY + 4, ctaW, ctaH, 10, INK);
  fillRound(ctx, ctaX, ctaY, ctaW, ctaH, 10, YELLOW);
  strokeRound(ctx, ctaX, ctaY, ctaW, ctaH, 10, INK, 3);
  ctx.fillStyle = INK;
  ctx.fillText(cta, WIDTH / 2, ctaY + ctaH / 2 + 1);
  ctx.textAlign = 'left';
}

export async function GET(request: Request) {
  ensureFont();
  const payload = decodeLifeSharePayload(new URL(request.url).searchParams.get('d') ?? undefined);
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  if (payload) {
    await drawCard(ctx, payload);
  } else {
    drawFallback(ctx);
  }

  const png = canvas.toBuffer('image/png');
  return new Response(new Uint8Array(png), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, immutable',
    },
  });
}
