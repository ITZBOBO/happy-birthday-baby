import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { audioManager } from './audioManager';

describe('CentralAudioManager — Exclusive Single-Channel Playback', () => {
  const speakMock = vi.fn();
  const cancelMock = vi.fn();

  beforeEach(() => {
    audioManager.stopAll();
    speakMock.mockReset();
    cancelMock.mockReset();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ mode: 'browser-fallback' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })));

    vi.stubGlobal('SpeechSynthesisUtterance', class {
      text: string;
      rate = 1;
      pitch = 1;
      voice: SpeechSynthesisVoice | null = null;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    });

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        pause: vi.fn(),
        resume: vi.fn(),
        getVoices: () => [],
      },
    });
  });

  afterEach(() => {
    audioManager.stopAll();
    vi.unstubAllGlobals();
  });

  it('cancels the previous audio source whenever a new narration begins', async () => {
    await audioManager.playAiNarration('item-a', 'Memory A', 'First memory message');
    expect(audioManager.getSnapshot().activeId).toBe('item-a');
    expect(audioManager.getSnapshot().status).toBe('playing');
    expect(speakMock).toHaveBeenCalledTimes(1);

    await audioManager.playAiNarration('item-b', 'Memory B', 'Second memory message');
    expect(cancelMock).toHaveBeenCalled();
    expect(audioManager.getSnapshot().activeId).toBe('item-b');
    expect(audioManager.getSnapshot().label).toBe('Memory B');

    audioManager.stopAll();
    expect(audioManager.getSnapshot().activeId).toBeNull();
    expect(audioManager.getSnapshot().status).toBe('idle');
  });
});
