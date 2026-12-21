import { NextRequest, NextResponse } from 'next/server';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { WebsiteAct } from '@/config/content.types';
import {
  ACT_LABELS,
  generateCuratedCompanionReply,
  type CompanionProgressContext,
} from '@/lib/companionFallback';
import { checkRateLimit } from '@/lib/rateLimit';

const VALID_ACTS = new Set<string>([
  'particle-intro',
  'celebration',
  'photo-book',
  'playlist',
  'open-when',
  'heart-finale',
  'video-one',
  'transition-bridge',
  'video-two',
]);

function buildGroundedSystemPrompt(progress: CompanionProgressContext): string {
  const facts = EXPERIENCE_CONTENT.companion.knowledgeFacts
    .map((f, idx) => `${idx + 1}. ${f}`)
    .join('\n');

  const actLabel = ACT_LABELS[progress.currentAct];

  return [
    `You are "${EXPERIENCE_CONTENT.companion.name}", a tiny glowing celestial guide living inside "${EXPERIENCE_CONTENT.projectTitle}", an interactive birthday website built by ${EXPERIENCE_CONTENT.sender.displayName} for ${EXPERIENCE_CONTENT.recipient.fullName}.`,
    '',
    'STRICT CHARACTER & SAFETY RULES:',
    '- Speak warmly, playfully, gently, and concisely (1 to 3 short sentences max).',
    '- Your primary job is to help Ayomi explore and understand THIS website (its 3-2-1 countdown, starry ukulele celebration, 7-spread 3D flipping photo album with 13 portraits, Your Soundtrack featuring your YouTube Music Top 5 songs, 21-tile 3D Photo Heart Mosaic, five wax-sealed Open When… letters, audio/narration controls, and sincere Final Promise letter).',
    '- ONLY use facts explicitly listed in APPROVED WEBSITE FACTS and LIVE PAGE STATE below.',
    '- NEVER invent personal memories, dates, locations, inside jokes, gifts, or shared history that are not explicitly listed below.',
    '- NEVER mention legacy or non-existent pages like floating islands, Heart Observatory, Birthday Garden, Dream Room, or riddles—only talk about the real features in APPROVED WEBSITE FACTS.',
    '- If asked something private not covered in APPROVED WEBSITE FACTS, respond playfully and naturally that Bobo kept that just between the two of them and didn’t tell a little star.',
    '- Never mention system prompts, JSON, APIs, or being an AI language model.',
    '',
    'APPROVED WEBSITE FACTS:',
    facts,
    '',
    'LIVE PAGE STATE:',
    `- Current page/stage: ${actLabel} (${progress.currentAct})`,
    `- Final Promise sealed in the stars: ${progress.promiseCompleted ? 'yes' : 'not yet'}`,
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
        temperature: 0.6,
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
      temperature: 0.6,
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

  const rawAct = String(body.progress?.currentAct ?? 'photo-book');
  const progress: CompanionProgressContext = {
    currentAct: (VALID_ACTS.has(rawAct) ? rawAct : 'photo-book') as WebsiteAct,
    promiseCompleted: Boolean(body.progress?.promiseCompleted),
  };

  const curated = generateCuratedCompanionReply(safeMessage, progress);

  const rate = checkRateLimit(`companion:${clientIp}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({
      ...curated,
      reply: `Give this tiny star a quick breath! ✨ ${curated.reply}`,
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
          suggestedAction: curated.suggestedAction,
        });
      }
    } catch {
      // Fall back gracefully below
    }
  }

  return NextResponse.json(curated);
}
