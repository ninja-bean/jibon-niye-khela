import { NextRequest, NextResponse } from 'next/server';
import { callGeminiRaw } from '@/lib/ai/geminiClient';
import { buildDhakaiyaPrompt, type PromptInput } from '@/lib/ai/promptBuilder';
import { validateGeminiEvent } from '@/lib/ai/responseValidator';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, errorType: 'MALFORMED_REQUEST', message: 'Invalid JSON request body' },
        { status: 400 },
      );
    }

    const input = body as PromptInput;
    if (typeof input.age !== 'number' || !input.stage || !input.stats) {
      return NextResponse.json(
        { success: false, errorType: 'MALFORMED_REQUEST', message: 'প্রয়োজনীয় তথ্য পাওয়া যায়নি (বয়স, পর্যায়, পরিসংখ্যান)' },
        { status: 400 },
      );
    }

    if (input.gender !== 'male' && input.gender !== 'female') {
      return NextResponse.json(
        { success: false, errorType: 'MALFORMED_REQUEST', message: 'বৈধ লিঙ্গ নির্বাচন করা হয়নি' },
        { status: 400 },
      );
    }

    const validReligions = new Set(['islam', 'hinduism', 'christianity', 'buddhism']);
    if (!validReligions.has(input.religion)) {
      return NextResponse.json(
        { success: false, errorType: 'MALFORMED_REQUEST', message: 'বৈধ ধর্ম নির্বাচন করা হয়নি' },
        { status: 400 },
      );
    }

    // Build the constrained Dhakaiya prompt
    const prompt = buildDhakaiyaPrompt(input);

    // Call the serverless Gemini client
    const geminiResult = await callGeminiRaw(prompt);

    if (!geminiResult.success || !geminiResult.rawJson) {
      // Missing local API key is an expected offline/local mode; return HTTP 200
      // fallback signal so browsers don't emit noisy console 503 errors on every turn.
      if (geminiResult.errorType === 'KEY_MISSING') {
        return NextResponse.json(
          {
            success: false,
            fallback: true,
            errorType: 'KEY_MISSING',
            message: geminiResult.message,
          },
          { status: 200 },
        );
      }

      const statusMap: Record<string, number> = {
        RPD_EXHAUSTED: 429,
        RPM_THROTTLED: 429,
        TIMEOUT: 504,
        SAFETY_BLOCKED: 422,
        MALFORMED_OUTPUT: 422,
        SERVER_ERROR: 500,
      };
      const status = statusMap[geminiResult.errorType ?? 'SERVER_ERROR'] ?? 500;

      return NextResponse.json(
        {
          success: false,
          errorType: geminiResult.errorType,
          message: geminiResult.message,
          retryAt: geminiResult.retryAt,
          retryAfterMs: geminiResult.retryAfterMs,
        },
        { status },
      );
    }

    // Run secondary safety, schema, bounds, and age validation
    const categoryMap: Record<string, 'childhood' | 'teen' | 'young-adult' | 'adult' | 'senior' | 'universal'> = {
      infant: 'childhood',
      child: 'childhood',
      teen: 'teen',
      'young-adult': 'young-adult',
      adult: 'adult',
      senior: 'senior',
    };

    const targetCategory = categoryMap[input.stage] ?? 'universal';
    const validation = validateGeminiEvent(
      geminiResult.rawJson,
      input.age,
      targetCategory,
      input.gender,
      input.religion,
    );

    if (!validation.valid || !validation.event) {
      return NextResponse.json(
        {
          success: false,
          errorType: 'VALIDATION_FAILED',
          message: validation.reason ?? 'Gemini event failed schema or safety validation',
        },
        { status: 422 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        event: validation.event,
        source: 'gemini',
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        errorType: 'SERVER_ERROR',
        message: err instanceof Error ? err.message : 'Internal server error',
      },
      { status: 500 },
    );
  }
}
