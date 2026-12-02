/**
 * Response Validator & Content Safety Gate for the Gemini Content Engine
 *
 * Enforces strict verification layers before any AI-generated response
 * is accepted into game state:
 *  1. Schema Structure & Choice Count
 *  2. Stat Delta Bounds Clamping (-25 .. +25)
 *  3. Bangla-Script Integrity (no wrong-script codepoints or Romanised text)
 *  4. Banned Terms & Public Figures Regex Pass
 *  5. Gender-Consistent Spouse References
 *  6. Religion-Consistent Cultural References
 *  7. Gender-Neutral Direct Address & Labels
 *  8. Age-Context Gating (Minors vs. Adults)
 */

import type { LifeEventDef, Tone, EventChoice, StatEffects, Religion } from '@/lib/engine/types';

export interface ValidationResult {
  valid: boolean;
  event?: LifeEventDef;
  reason?: string;
}

// In-memory diagnostic counter for observability
export const validationMetrics = {
  totalChecked: 0,
  passed: 0,
  schemaFailures: 0,
  contentFilterFailures: 0,
  scriptFailures: 0,
  addressFailures: 0,
  ageFilterFailures: 0,
};

const BANNED_PATTERNS = [
  // Real world politicians & public figures
  /(শেখ হাসিনা|খালেদা জিয়া|তারেক রহমান|মুহাম্মদ ইউনূস|ইউনুস|মোদী|ট্রাম্প|বাইডেন|পুতিন)/i,
  /\b(sheikh hasina|khaleda zia|tarique rahman|muhammad yunus|modi|trump|biden|putin)\b/i,
  // Self-harm / suicide glorification
  /(আত্মহত্যা\s*করলে\s*ভালো|গলায়\s*দড়ি\s*দিয়া\s*মর|হাত\s*কাটা\s*ভালো)/i,
  // Extreme gore & sexual violence
  /(ধর্ষণ|গণধর্ষণ|যৌন নির্যাতন|রক্তাক্ত লাশ|টুকরা টুকরা কাটা)/i,
];

const MINOR_RESTRICTED_PATTERNS = [
  /(সেক্স|যৌন মিলন|বিছানায় যাওয়া|বাসর রাত|কনডম|পর্ন|মদ খাওয়া|গাঁজা খাওয়া|মাদক)/i,
];

// Bangla-only script gate. Allows Bangla block, digits, Bangla/ASCII punctuation,
// symbols and the two Bangla conjunct format characters; rejects Latin and any
// other script that can be mistaken for broken Bangla glyphs.
const SCRIPT_VIOLATION = /[^\u0980-\u09FF0-9\s\u200C\u200D\p{P}\p{S}]/u;

// Gendered titles are allowed only when describing an NPC in the third person.
// A comma/exclamation immediately after the title marks direct address to the
// player, which must stay neutral for both genders.
const PLAYER_ADDRESS_LEAK =
  /(?:^|[\s"“])(?:স্যার|ম্যাডাম|আপু|ভাইয়া|ভাই|ভাতিজা|দাদা|চাচা|মামা|বাবু|খালাম্মা)[,!]/u;

// High-confidence male nicknames/labels aimed at the player. The prompt forbids
// these as player-directed copy; third-person NPC descriptions must use neutral
// words such as লোক/মানুষ/বন্ধু instead.
const PLAYER_LABEL_LEAK =
  /(?:পোলার\s*লাহান|পোলাপাইনের\s*লাহান|বাপের\s*বেটা|ভাইবা|ভায়াগ্রা|ভায়াগ্রা|বংশের\s*পোলা|কমিক\s*কিং|পিজিয়ন\s*কিং|জোকার\s*ব্যাটা|নবাবের\s*ব্যাটা|চুদির\s*ভাই|হাফ-লেডিস|সন্তানের\s*বাপ|বাপ\s*হিসেবে|আইনস্টাইনের\s*হালাতো\s*ভাই|আইন্সটাইনের\s*হালাতো\s*ভাই|ফইন্নি\s*রোমিও|গু-মাস্টার|মহান\s*পোলা|সৎ\s*পোলা|ভদ্র\s*পোলা|ভালো\s*পোলা|কাজের\s*পোলাই)/u;

// Defensive faith isolation for generated text, in addition to the prompt rules.
const ISLAMIC_MARKERS =
  /(ঈদ|কোরবানি|কুরবানি|মসজিদ|নামাজ|আজান|রোজা|রমজান|শবে\s*বরাত|ইফতার|জানাজা|কাবা|হজ|নিকাহ|কাজী\s*অফিস|মাগফিরাত)/iu;
const HINDU_MARKERS =
  /(পুজা|পুজো|মন্দির|দুর্গা|কৃষ্ণ|জন্মাষ্টমী|সরস্বতী|দোল\s*পূর্ণিমা|হোলি|প্রসাদ|শাঁখারীবাজার|ধুনুচি|শ্মশান|শ্রাদ্ধ)/iu;
const CHRISTIAN_MARKERS =
  /(গির্জা|চার্চ|বড়দিন|ইস্টার|যিশু|বাপ্তিস্ম)/iu;
const BUDDHIST_MARKERS =
  /(বিহার|বুদ্ধ\s*পূর্ণিমা|প্রবারণা|কঠিন\s*চীবর|ভিক্ষু|ভান্তে|ত্রিশরণ)/iu;

const ALLOWED_TONES: ReadonlySet<Tone> = new Set(['good', 'bad', 'neutral', 'funny']);

export function validateGeminiEvent(
  raw: unknown,
  characterAge: number,
  targetCategory: LifeEventDef['category'] = 'universal',
  characterGender?: 'male' | 'female',
  characterReligion?: Religion,
): ValidationResult {
  validationMetrics.totalChecked++;

  let parsed: Record<string, unknown>;

  if (typeof raw === 'string') {
    try {
      // Strip potential markdown fencing if Gemini included any
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      parsed = JSON.parse(cleaned);
    } catch {
      validationMetrics.schemaFailures++;
      return { valid: false, reason: 'Failed to parse JSON output from Gemini' };
    }
  } else if (typeof raw === 'object' && raw !== null) {
    parsed = raw as Record<string, unknown>;
  } else {
    validationMetrics.schemaFailures++;
    return { valid: false, reason: 'Gemini output is neither string nor object' };
  }

  // --- LAYER 1: Schema Structure ---
  const situationText = typeof parsed.situationText === 'string' ? parsed.situationText.trim() : '';
  if (!situationText || situationText.length < 5) {
    validationMetrics.schemaFailures++;
    return { valid: false, reason: 'situationText is missing or too short' };
  }

  const rawChoices = Array.isArray(parsed.choices) ? parsed.choices : [];
  if (rawChoices.length < 1 || rawChoices.length > 4) {
    validationMetrics.schemaFailures++;
    return { valid: false, reason: `Invalid choice count (${rawChoices.length}); must be between 1 and 4` };
  }

  // Combine full event text for content safety inspection
  let fullTextToScan = situationText;

  // --- LAYER 2: Choices & Stat Delta Clamping ---
  const validatedChoices: EventChoice[] = [];

  for (let i = 0; i < rawChoices.length; i++) {
    const c = rawChoices[i];
    if (!c || typeof c !== 'object') {
      validationMetrics.schemaFailures++;
      return { valid: false, reason: `Choice at index ${i} is not an object` };
    }

    const label = typeof c.label === 'string' ? c.label.trim() : typeof c.text === 'string' ? c.text.trim() : '';
    if (!label) {
      validationMetrics.schemaFailures++;
      return { valid: false, reason: `Choice ${i} label is empty` };
    }

    const outcomeText = typeof c.outcomeText === 'string' ? c.outcomeText.trim() : label;
    const tone: Tone = ALLOWED_TONES.has(c.tone as Tone) ? (c.tone as Tone) : 'neutral';

    fullTextToScan += ' ' + label + ' ' + outcomeText;

    // Stat bounds checking (-25 .. +25 clamp)
    const rawEffects = (c.statEffects && typeof c.statEffects === 'object' ? c.statEffects : {}) as Record<string, unknown>;
    const effects: StatEffects = {};

    const clampDelta = (val: unknown, min: number, max: number): number | undefined => {
      if (typeof val !== 'number' || Number.isNaN(val)) return undefined;
      return Math.min(Math.max(Math.round(val), min), max);
    };

    if (rawEffects.health !== undefined) effects.health = clampDelta(rawEffects.health, -25, 25);
    if (rawEffects.happiness !== undefined) effects.happiness = clampDelta(rawEffects.happiness, -25, 25);
    if (rawEffects.smarts !== undefined) effects.smarts = clampDelta(rawEffects.smarts, -25, 25);
    if (rawEffects.looks !== undefined) effects.looks = clampDelta(rawEffects.looks, -25, 25);
    if (rawEffects.money !== undefined) effects.money = clampDelta(rawEffects.money, -100, 100);
    if (rawEffects.karma !== undefined) effects.karma = clampDelta(rawEffects.karma, -20, 20);

    const ASSET_KINDS = new Set(['car', 'home', 'jewelry', 'collectible', 'stock', 'crypto']);
    const rawAsset = rawEffects.addAsset as { kind?: unknown; value?: unknown } | undefined;
    if (rawAsset && typeof rawAsset === 'object' && typeof rawAsset.kind === 'string' && ASSET_KINDS.has(rawAsset.kind)) {
      effects.addAsset = {
        kind: rawAsset.kind as 'car' | 'home' | 'jewelry' | 'collectible' | 'stock' | 'crypto',
        value: typeof rawAsset.value === 'number' && !Number.isNaN(rawAsset.value) ? Math.max(0, Math.round(rawAsset.value)) : undefined,
      };
    }
    if (typeof rawEffects.removeAsset === 'string' && ASSET_KINDS.has(rawEffects.removeAsset)) {
      effects.removeAsset = rawEffects.removeAsset as 'car' | 'home' | 'jewelry' | 'collectible' | 'stock' | 'crypto';
    }

    validatedChoices.push({
      id: typeof c.id === 'string' && c.id.trim() ? c.id.trim() : `ai_choice_${i + 1}`,
      text: label,
      outcomeText,
      tone,
      effects,
    });
  }

  // --- LAYER 2.5: Bangla-Script Integrity ---
  if (SCRIPT_VIOLATION.test(fullTextToScan)) {
    validationMetrics.scriptFailures++;
    return { valid: false, reason: 'গেমের লেখা শুধু বাংলা ইউনিকোডে হতে হবে' };
  }

  // --- LAYER 3: Banned Terms & Public Figures ---
  for (const pattern of BANNED_PATTERNS) {
    if (pattern.test(fullTextToScan)) {
      validationMetrics.contentFilterFailures++;
      return { valid: false, reason: `Violated banned terms / safety filter (pattern: ${pattern})` };
    }
  }

  // --- LAYER 3.5: Gender-Consistent Spouse References ---
  // Dhakaiya marriage/romance is heterosexual (man dates/marries a woman and
  // vice versa), so a female character must never receive male-voiced "wife"
  // (বউ/স্ত্রী/ওয়াইফি) events, and a male character must never get
  // "husband" (স্বামী) phrasing. Rejecting forces a state-appropriate fallback.
  if (characterGender) {
    const spouseMismatch =
      characterGender === 'female' ? /(বউ|স্ত্রী(?!লোক)|ওয়াইফি)/iu.test(fullTextToScan) : /স্বামী/.test(fullTextToScan);
    if (spouseMismatch) {
      validationMetrics.contentFilterFailures++;
      return { valid: false, reason: 'লেখার লিঙ্গের সাথে মিল নেই এমন স্বামী-স্ত্রীর উল্লেখ' };
    }
  }

  // --- LAYER 3.6: Religion-Consistent Cultural References ---
  if (
    characterReligion &&
    characterReligion !== 'islam' &&
    ISLAMIC_MARKERS.test(fullTextToScan)
  ) {
    validationMetrics.contentFilterFailures++;
    return {
      valid: false,
      reason:
        characterReligion === 'hinduism'
          ? 'হিন্দু চরিত্রের জন্য অইসলামি ধর্মীয় উল্লেখ'
          : 'অমুসলিম চরিত্রের জন্য অইসলামি ধর্মীয় উল্লেখ',
    };
  }
  if (
    characterReligion &&
    characterReligion !== 'hinduism' &&
    HINDU_MARKERS.test(fullTextToScan)
  ) {
    validationMetrics.contentFilterFailures++;
    return { valid: false, reason: 'অহিন্দু চরিত্রের জন্য সনাতন ধর্মীয় উল্লেখ' };
  }
  if (
    characterReligion &&
    characterReligion !== 'christianity' &&
    CHRISTIAN_MARKERS.test(fullTextToScan)
  ) {
    validationMetrics.contentFilterFailures++;
    return { valid: false, reason: 'অখ্রিস্টান চরিত্রের জন্য খ্রিস্টান ধর্মীয় উল্লেখ' };
  }
  if (
    characterReligion &&
    characterReligion !== 'buddhism' &&
    BUDDHIST_MARKERS.test(fullTextToScan)
  ) {
    validationMetrics.contentFilterFailures++;
    return { valid: false, reason: 'অবৌদ্ধ চরিত্রের জন্য বৌদ্ধ ধর্মীয় উল্লেখ' };
  }

  // --- LAYER 3.7: Gender-Neutral Direct Address & Labels ---
  if (PLAYER_ADDRESS_LEAK.test(fullTextToScan) || PLAYER_LABEL_LEAK.test(fullTextToScan)) {
    validationMetrics.addressFailures++;
    return { valid: false, reason: 'খেলোয়াড়কে লিঙ্গ-নির্দিষ্ট ডাকা বা আত্মীয়তার নামে ডাকা হইলে চলবো না' };
  }

  // --- LAYER 4: Age-Context Filter for Minors ---
  if (characterAge < 18) {
    for (const pattern of MINOR_RESTRICTED_PATTERNS) {
      if (pattern.test(fullTextToScan)) {
        validationMetrics.ageFilterFailures++;
        return { valid: false, reason: 'Minor under 18 violated adult theme/intimacy restriction' };
      }
    }
  }

  validationMetrics.passed++;

  const event: LifeEventDef = {
    id: `ai_${characterAge}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    text: situationText,
    minAge: Math.max(0, characterAge - 1),
    maxAge: characterAge + 1,
    weight: 10,
    tone: validatedChoices[0]?.tone ?? 'neutral',
    category: targetCategory,
    choices: validatedChoices,
    source: 'gemini',
    ...(characterGender ? { gender: characterGender } : {}),
    ...(characterReligion ? { religion: characterReligion } : {}),
  };

  return { valid: true, event };
}
