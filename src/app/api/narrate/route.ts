import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rateLimit';

/**
 * Optional server-side AI Narration (Text-to-Speech) route.
 * Keeps TTS API keys strictly on the server. When unconfigured, cleanly returns
 * `{ mode: 'browser-fallback' }` with HTTP 200 so the client switches seamlessly
 * to browser SpeechSynthesis without triggering voice cloning or console errors.
 */
export async function POST(request: NextRequest) {
  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local-visitor';
  const rate = checkRateLimit(`narrate:${clientIp}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { mode: 'browser-fallback', reason: 'rate-limited' },
      { status: 200 }
    );
  }

  let body: { text?: unknown };
  try {
    body = (await request.json()) as { text?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text) {
    return NextResponse.json({ error: 'Narration text is required' }, { status: 400 });
  }

  const provider = (process.env.TTS_PROVIDER ?? 'none').toLowerCase();
  const apiKey = process.env.TTS_API_KEY?.trim() ?? '';

  if (provider !== 'openai' || !apiKey) {
    return NextResponse.json({ mode: 'browser-fallback' }, { status: 200 });
  }

  try {
    const safeText = text.slice(0, 2400);
    const model = process.env.TTS_MODEL?.trim() || 'tts-1';
    const voice = process.env.TTS_VOICE?.trim() || 'shimmer';

    const upstream = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        voice,
        input: safeText,
      }),
      signal: AbortSignal.timeout(12_000),
    });

    if (!upstream.ok) {
      return NextResponse.json({ mode: 'browser-fallback' }, { status: 200 });
    }

    const arrayBuffer = await upstream.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch {
    return NextResponse.json({ mode: 'browser-fallback' }, { status: 200 });
  }
}
