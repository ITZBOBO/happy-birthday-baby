/**
 * Unlocks WebAudio on the first explicit user gesture ("Open your surprise ❤️")
 * so subsequent narration, music box melodies, and gentle chimes work smoothly
 * on mobile Safari, iOS Chrome, and desktop browsers without autoplay errors.
 */

let sharedAudioContext: AudioContext | null = null;

export function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioContext) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioContext = new AudioCtx();
  }
  return sharedAudioContext;
}

export async function unlockBrowserAudio(): Promise<void> {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    // Play a 1-sample silent buffer to satisfy strict iOS Safari audio unlock
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Gracefully ignore if browser restricts WebAudio
  }
}
