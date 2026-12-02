/**
 * Finance engine (DESIGN.md §5.5, F — Phase 3.5).
 *
 * Savings pay simple yearly interest; loans accrue simple interest on their
 * outstanding balance and flip the `has_debt` content flag; bankruptcy is
 * available only to the insolvent — assets are liquidated at a firesale, the
 * remainder is written off, and new borrowing is blocked for a stretch; and a
 * will liquidates the estate to cash (money + savings + assets − debts,
 * floored at zero: debt is never inherited). All state changes are pure and
 * deterministic; nothing here consumes RNG except minting loan ids.
 */

import type { RNG } from '@/lib/engine/rng';
import { toBanglaDigits } from '@/lib/engine/localize';
import { MONEY_MAX, MONEY_MIN, clamp } from '@/lib/engine/stats';
import { isJailed } from '@/lib/engine/prison';
import type { Character, FinanceState, LoanKind, Tone } from '@/lib/engine/types';

function formatBdtDigits(amount: number): string {
  return toBanglaDigits(Math.round(amount).toLocaleString('en-IN'));
}

export const SAVINGS_RATE = 0.04;
export const BANKRUPTCY_FIRESALE = 0.6;
export const BANKRUPTCY_BLOCK_YEARS = 7;
/** Fixed quick-amount the UI offers for the savings deposit/withdraw buttons. */
export const QUICK_BANK_AMOUNT = 5_000;

export const LOAN_KIND_LABELS: Record<LoanKind, string> = {
  personal: 'ব্যক্তিগত ঋণ',
  student: 'শিক্ষা ঋণ',
  home: 'বাসা/জমি ঋণ',
  business: 'ব্যবসার ঋণ',
};

const LOAN_RATES: Record<LoanKind, number> = {
  personal: 0.08,
  student: 0.06,
  home: 0.07,
  business: 0.1,
};

export interface FinanceOutcome {
  text: string;
  tone: Tone;
}

export interface FinanceActionResult extends FinanceOutcome {
  ok: boolean;
}

export function defaultFinance(): FinanceState {
  return { savings: 0, savingsRate: SAVINGS_RATE, loans: [], bankruptcies: 0 };
}

/** Access the finance block, defaulting it in place for characters from older saves. */
export function getFinance(character: Character): FinanceState {
  if (!character.finance) character.finance = defaultFinance();
  return character.finance;
}

/** Liquid net worth: cash + savings + asset values − outstanding loans. */
export function netWorth(character: Character): number {
  const fin = character.finance ?? defaultFinance();
  const assetValue = character.assets.reduce((sum, a) => sum + a.value, 0);
  const debt = fin.loans.reduce((sum, l) => sum + l.balance, 0);
  return Math.floor(character.money + fin.savings + assetValue - debt);
}

function loanId(rng: RNG): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 8; i++) {
    id += chars[rng.rangeInt(0, chars.length - 1)];
  }
  return id;
}

function setFlag(character: Character, flag: string): void {
  if (!character.flags.includes(flag)) character.flags.push(flag);
}

function removeFlag(character: Character, flag: string): void {
  character.flags = character.flags.filter((f) => f !== flag);
}

/** `has_debt` mirrors the finance position: outstanding loans or a negative balance. */
function syncDebtFlag(character: Character): void {
  const fin = character.finance ?? defaultFinance();
  const owes = fin.loans.length > 0 || character.money < 0;
  if (owes) setFlag(character, 'has_debt');
  else removeFlag(character, 'has_debt');
}

export function depositSavings(character: Character, amount: number): FinanceActionResult {
  const cash = Math.floor(amount);
  if (!character.alive) return { ok: false, text: 'মারা যাওয়ার পরে ব্যাংকের লেনদেন ও দুনিয়ার হিসাব দুটোই বন্ধ — খালি ছয় হাত মাটির তহবিল!', tone: 'neutral' };
  if (cash <= 0 || character.money < cash) {
    return { ok: false, text: `জমানোর মতো ${formatBdtDigits(cash)} ট্যাকা পকেটে নাই!`, tone: 'neutral' };
  }
  const fin = getFinance(character);
  character.money -= cash;
  fin.savings = clamp(fin.savings + cash, 0, MONEY_MAX);
  return { ok: true, text: `ব্যাংকে ${formatBdtDigits(cash)} ট্যাকা জমা রাখলা — সঞ্চয়ে সুদের ফুল ফুটতে লাগলো।`, tone: 'good' };
}

export function withdrawSavings(character: Character, amount: number): FinanceActionResult {
  const cash = Math.floor(amount);
  if (!character.alive) return { ok: false, text: 'মরণের পরে ব্যাংক থাইকা ট্যাকা তোলবার উপায় নাই — জমার খাতা কবরের মাটিতে মিশাইয়া গেছে!', tone: 'neutral' };
  if (cash <= 0) return { ok: false, text: 'তোলার অংকটা তো ঠিক নাই!', tone: 'neutral' };
  const fin = getFinance(character);
  if (fin.savings < cash) {
    return {
      ok: false,
      text: `ব্যাংকের খাতায় জমা আছে ${formatBdtDigits(fin.savings)} ট্যাকা — ${formatBdtDigits(cash)} তোলতে গেলে হিসাব মুখ থুবড়া খাইবো! আগে জমানো বাড়াও!`,
      tone: 'neutral',
    };
  }
  fin.savings = Math.max(0, fin.savings - cash);
  character.money = clamp(character.money + cash, MONEY_MIN, MONEY_MAX);
  return { ok: true, text: `ব্যাংক থেকে ${formatBdtDigits(cash)} ট্যাকা তুললা — পকেটে ট্যাকা উলটাইয়া আইলো!`, tone: 'good' };
}

export function takeLoan(
  character: Character,
  rng: RNG,
  amount: number,
  kind: LoanKind = 'personal',
): FinanceActionResult {
  const sum = Math.floor(amount);
  if (!character.alive) return { ok: false, text: 'মড়ার কাছ থাইকা ধার নিবার পথ নাই মিয়া — কবরের লোকের কাঁধে কর্জ জমে না!', tone: 'neutral' };
  if (isJailed(character)) {
    return { ok: false, text: 'জেলের কয়েদিকে ব্যাংক এক টাকাও ধার দিবো না! আগে মুক্তি পাও!', tone: 'bad' };
  }
  if (character.age < 18) {
    return { ok: false, text: '১৮ বছর বয়স না হইলে ব্যাংক থেকে কোনো ঋণ নেওয়া যাইবো না! আগে সাবালক হও!', tone: 'neutral' };
  }
  if (sum <= 0) return { ok: false, text: 'কত ট্যাকা ধার নিবা? ঠিক কইরা বোলো!', tone: 'neutral' };
  const fin = getFinance(character);
  if (fin.bankruptcyBlockUntilAge !== undefined && character.age < fin.bankruptcyBlockUntilAge) {
    return {
      ok: false,
      text: `দেউলিয়া ঘোষণার কালিমা কপালে লইয়া ঘুরতাছো — ব্যাংকের খাতায় তোমার নাম লাল কালি দিয়া চিহ্নিত! আর ${toBanglaDigits(fin.bankruptcyBlockUntilAge - character.age)} বছর ধার নেওয়ার সুযোগ নাই!`,
      tone: 'bad',
    };
  }
  character.money = clamp(character.money + sum, MONEY_MIN, MONEY_MAX);
  fin.loans.push({
    id: loanId(rng),
    kind,
    principal: sum,
    balance: sum,
    rate: LOAN_RATES[kind],
    takenAge: character.age,
  });
  syncDebtFlag(character);
  return {
    ok: true,
    text: `${LOAN_KIND_LABELS[kind]} হিসেবে ব্যাংক থেকে ${formatBdtDigits(sum)} ট্যাকা ধার লইলা — সুদে চুকাইতে হইবো, খেয়াল রাখো!`,
    tone: 'neutral',
  };
}

export function repayLoan(character: Character, loanIdToPay: string, amount?: number): FinanceActionResult {
  if (!character.alive) return { ok: false, text: 'তুমি তো নাগাড়ে চইলা গেছো — ঋণের খাতা কিয়ামত পর্যন্ত দেনা পইরা থাকবো, শোধের সুযোগ নাই!', tone: 'neutral' };
  const fin = getFinance(character);
  const loan = fin.loans.find((l) => l.id === loanIdToPay);
  if (!loan) return { ok: false, text: 'এই ধার তো তোমার খাতায়ই নাই!', tone: 'neutral' };
  const toward = amount === undefined ? loan.balance : Math.floor(amount);
  if (toward <= 0) return { ok: false, text: 'শোধের অংকটা তো ঠিক নাই!', tone: 'neutral' };
  if (character.money < toward) {
    return {
      ok: false,
      text: `এখনো হাতে ${formatBdtDigits(toward)} ট্যাকা নাই — কিস্তি আপাতত মুলতুবি!`,
      tone: 'neutral' as const,
    };
  }
  character.money -= toward;
  loan.balance = Math.max(0, loan.balance - toward);
  if (loan.balance === 0) {
    fin.loans = fin.loans.filter((l) => l.id !== loanIdToPay);
  }
  syncDebtFlag(character);
  return {
    ok: true,
    text: `ব্যাংকের ধার খাতায় ${formatBdtDigits(toward)} ট্যাকা শোধ করলা — ঋণের বোঝাটা হালকা হইলো!`,
    tone: 'good',
  };
}

/**
 * Bankruptcy discharge (DESIGN.md §5.2): only the truly insolvent qualify.
 * Assets sell at a firesale discount, every resource goes to the creditors,
 * the unrecoverable remainder is written off, and new borrowing is blocked.
 */
export function declareBankruptcy(character: Character): FinanceActionResult {
  if (!character.alive) return { ok: false, text: 'মারের পরে দেউলিয়া ঘোষণার খাতা সই নাই — কবরস্থানের ফর্দে দেনা-পাওনার হিসাব লেখা থাকে না!', tone: 'neutral' };
  if (netWorth(character) >= 0) {
    return {
      ok: false,
      text: 'পকেটে ট্যাকা আর বাসায় আসবাব থাকতে দেউলিয়া ঘোষণা? আদালত হাইসা জিগাইবো — ঘরে ঘি নিয়া ক্যান এমন নোটিশ দিয়া আইসস!',
      tone: 'neutral',
    };
  }

  const fin = getFinance(character);
  let realized = 0;
  for (const asset of character.assets) {
    realized += Math.floor(asset.value * BANKRUPTCY_FIRESALE);
  }
  character.assets = [];
  fin.savings = 0;
  character.money = 0;
  fin.loans = [];

  fin.bankruptcies += 1;
  fin.bankruptcyBlockUntilAge = character.age + BANKRUPTCY_BLOCK_YEARS;
  setFlag(character, 'bankrupt');
  syncDebtFlag(character);
  character.reputation.fame = clamp(character.reputation.fame - 10);
  character.reputation.karma = clamp(character.reputation.karma - 10);

  return {
    ok: true,
    tone: 'bad',
    text: `দেউলিয়া ঘোষণা দিলা! আদালতের রিসিভার সম্পত্তি বাজেয়াপ্ত করে ${formatBdtDigits(realized)} ট্যাকা আদায় করলো; বাকি ধার পুরাই মাফ। আগামী ${toBanglaDigits(BANKRUPTCY_BLOCK_YEARS)} বছর ব্যাংক কোনো নতুন ঋণ দিবে না।`,
  };
}

/**
 * Yearly finance maintenance: savings earn their rate and every outstanding
 * loan accrues its annual interest. Quiet by default (like assets).
 */
export function tickFinance(character: Character): FinanceOutcome | null {
  if (!character.alive) return null;
  const fin = getFinance(character);

  if (fin.savings > 0) {
    const interest = Math.floor(fin.savings * fin.savingsRate);
    fin.savings = clamp(fin.savings + interest, 0, MONEY_MAX);
  }

  for (const loan of fin.loans) {
    const interest = Math.floor(loan.balance * loan.rate);
    loan.balance = clamp(loan.balance + interest, 0, MONEY_MAX);
  }

  return null;
}

/**
 * Computes annual BDT living expenses (rent, utilities, asset upkeep, dependent care).
 * Dependent students aged <=24 living unemployed with living parents stay sheltered.
 */
export function annualLivingCost(character: Character): number {
  if (!character.alive || character.age < 19 || isJailed(character)) return 0;

  const hasLivingParent = character.relationships.some(
    (r) => r.alive && (r.relation === 'mother' || r.relation === 'father'),
  );
  const isDependentStudent =
    character.education.enrolled &&
    !character.career.jobId &&
    character.age <= 24 &&
    !character.flags.includes('has_spouse') &&
    hasLivingParent;
  if (isDependentStudent) return 0;

  const ownsHome = character.flags.includes('has_house') || character.assets.some((a) => a.kind === 'home');
  // Rent (৳96k/yr ≈ ৳8k/mo) vs homeowner utility/maintenance (৳42k/yr)
  let cost = ownsHome ? 42_000 : 96_000;

  // Vehicle & high-value property maintenance (2% capped reasonably)
  for (const asset of character.assets) {
    if (asset.kind === 'car' || asset.kind === 'home') {
      cost += Math.min(60_000, Math.round(asset.value * 0.015));
    }
  }

  // Dependent children (under 22)
  const dependents = character.relationships.filter(
    (r) => r.alive && r.relation === 'child' && r.age < 22,
  ).length;
  cost += dependents * 24_000;

  return cost;
}

/** Deducts yearly adult living costs and updates debt status if cash dips negative. */
export function tickLivingExpenses(character: Character): FinanceOutcome | null {
  const cost = annualLivingCost(character);
  if (cost <= 0) return null;
  character.money = clamp(character.money - cost, MONEY_MIN, MONEY_MAX);
  syncDebtFlag(character);
  return null;
}

/**
 * The will's settlement: liquidate everything into a cash estate —
 * money + savings + asset values − outstanding loans, floored at zero so
 * debts die with the debtor (never inherited). Assets are sold at market
 * value; the survivors get cash only (F locked decision).
 */
export function liquidateEstate(character: Character): number {
  const fin = character.finance ?? defaultFinance();
  const assetValue = character.assets.reduce((sum, a) => sum + a.value, 0);
  const debt = fin.loans.reduce((sum, l) => sum + l.balance, 0);
  return Math.max(0, Math.floor(character.money + fin.savings + assetValue - debt));
}