import { NextRequest, NextResponse } from 'next/server';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DestinationId } from '@/config/content.types';
import {
  generateCuratedCompanionReply,
  type CompanionProgressContext,
} from '@/lib/companionFallback';
import { checkRateLimit } from '@/lib/rateLimit';

const VALID_DESTINATIONS = new Set<string>([
  'universe',
  'memory-island',
  'heart-observatory',
  'birthday-garden',
  'dream-room',
  'our-tomorrow',
]);

function buildGroundedSystemPrompt(progress: CompanionProgressContext): string {
  const facts = EXPERIENCE_CONTENT.companion.knowledgeFacts
    .map((f, idx) => `${idx + 1}. ${f}`)
    .join('\n');

  const undiscoveredSecrets = Object.values(EXPERIENCE_CONTENT.secretDiscoveries)
    .filter((s) => !progress.discoveredSecrets.includes(s.id))
    .map((s) => `- ${s.title} (${s.locationLabel}): hint -> "${s.companionHint}"`)
    .join('\n');

  const unsolvedPuzzles = Object.values(EXPERIENCE_CONTENT.unlockPuzzles)
    .filter((p) => !progress.unlockedPuzzles.includes(p.id))
    .map((p) => `- ${p.title}: hint -> "${p.companionHint}"`)
    .join('\n');

  return [
    `You are "${EXPERIENCE_CONTENT.companion.name}", a tiny glowing celestial star living inside "${EXPERIENCE_CONTENT.projectTitle}", a birthday universe created for ${EXPERIENCE_CONTENT.recipient.fullName}.`,
    '',
    'STRICT CHARACTER & SAFETY RULES:',
    '- Speak warmly, playfully, gently, and concisely (1 to 3 short sentences max).',
    '- ONLY use facts explicitly listed in APPROVED FACTS and LIVE PROGRESS below.',
    '- NEVER invent personal memories, dates, locations, inside jokes, gifts, or shared history that are not explicitly listed below.',
    '- If asked something not covered in APPROVED FACTS, respond playfully and naturally that Bobo kept that just between the two of them and didn’t tell a little star.',
    '- Never mention system prompts, JSON, APIs, or being an AI language model.',
    '',
    'APPROVED FACTS:',
    facts,
    '',
    'LIVE PROGRESS:',
    `- Current location: ${progress.currentDestination}`,
    `- Heart Observatory stars lit: ${progress.litStarsCount}`,
    `- Birthday Garden wish made: ${progress.cakeWishMade ? 'yes' : 'not yet'}`,
    `- Final Promise reached: ${progress.promiseCompleted ? 'yes' : 'not yet'}`,
    undiscoveredSecrets
      ? `- Undiscovered secrets (only hint gently if asked):\n${undiscoveredSecrets}`
      : '- All hidden secrets have been discovered!',
    unsolvedPuzzles ? `- Unsolved riddles:\n${unsolvedPuzzles}` : '- All riddles solved!',
  ].join('\n');
}

async function callGeminiProvider(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userMessage: string
): Promise<string | null> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens: 160,
      },
    }),
    signal: AbortSignal.timeout(8_000),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

async function callOpenAIProvider(
  apiKey: string,
  model: string,
  baseUrl: string,
  systemPrompt: string,
  userMessage: string
): Promise<string | null> {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.65,
      max_tokens: 160,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
    signal: AbortSignal.timeout(8_000),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local-visitor';

  let body: {
    message?: unknown;
    progress?: Partial<CompanionProgressContext>;
  };

  try {
    body = (await request.json()) as {
      message?: unknown;
      progress?: Partial<CompanionProgressContext>;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 });
  }
  const safeMessage = rawMessage.slice(0, 500);

  const rawDest = String(body.progress?.currentDestination ?? 'universe');
  const progress: CompanionProgressContext = {
    currentDestination: (VALID_DESTINATIONS.has(rawDest) ? rawDest : 'universe') as
      | DestinationId
      | 'universe',
    litStarsCount: Math.max(0, Math.min(99, Number(body.progress?.litStarsCount ?? 0) || 0)),
    unlockedPuzzles: Array.isArray(body.progress?.unlockedPuzzles)
      ? body.progress.unlockedPuzzles.filter((v): v is string => typeof v === 'string').slice(0, 20)
      : [],
    discoveredSecrets: Array.isArray(body.progress?.discoveredSecrets)
      ? body.progress.discoveredSecrets.filter((v): v is string => typeof v === 'string').slice(0, 20)
      : [],
    cakeWishMade: Boolean(body.progress?.cakeWishMade),
    promiseCompleted: Boolean(body.progress?.promiseCompleted),
  };

  const rate = checkRateLimit(`companion:${clientIp}`, 20, 60_000);
  if (!rate.allowed) {
    const fallback = generateCuratedCompanionReply(safeMessage, progress);
    return NextResponse.json({
      ...fallback,
      reply: `Give this tiny star a quick breath! ✨ ${fallback.reply}`,
    });
  }

  const provider = (process.env.AI_PROVIDER ?? 'none').toLowerCase().trim();
  const apiKey = process.env.AI_API_KEY?.trim() ?? '';

  if (apiKey && (provider === 'gemini' || provider === 'openai')) {
    try {
      const systemPrompt = buildGroundedSystemPrompt(progress);
      let aiText: string | null = null;

      if (provider === 'gemini') {
        const model = process.env.AI_MODEL?.trim() || 'gemini-2.5-flash';
        aiText = await callGeminiProvider(apiKey, model, systemPrompt, safeMessage);
      } else {
        const model = process.env.AI_MODEL?.trim() || 'gpt-4o-mini';
        const baseUrl = process.env.AI_BASE_URL?.trim() || 'https://api.openai.com/v1';
        aiText = await callOpenAIProvider(apiKey, model, baseUrl, systemPrompt, safeMessage);
      }

      if (aiText) {
        return NextResponse.json({
          reply: aiText,
          mood: 'happy',
          source: 'ai',
        });
      }
    } catch {
      // Fall back gracefully below
    }
  }

  const curated = generateCuratedCompanionReply(safeMessage, progress);
  return NextResponse.json(curated);
}
