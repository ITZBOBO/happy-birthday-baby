import { useSyncExternalStore } from 'react';
import { getOrCreateAudioContext } from '@/lib/audioUnlock';

export type AudioSourceKind = 'recorded' | 'ai-tts' | 'speech' | 'music-box-file' | 'music-box-celesta';
export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

export type CelestaMelodyKey = 'starlight-waltz' | 'midnight-lullaby' | 'moonbeam-chime';

export interface AudioSnapshot {
  activeId: string | null;
  label: string | null;
  kind: AudioSourceKind | null;
  status: AudioPlaybackStatus;
  errorMessage: string | null;
}

type Listener = () => void;

const CELESTA_MELODIES: Record<CelestaMelodyKey, number[]> = {
  // Gentle celestial arpeggio frequencies (Hz)
  'starlight-waltz': [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99, 880, 739.99, 659.25, 523.25],
  'midnight-lullaby': [440, 523.25, 659.25, 783.99, 659.25, 523.25, 493.88, 587.33, 783.99, 659.25, 523.25, 440],
  'moonbeam-chime': [587.33, 739.99, 880, 1174.66, 880, 739.99, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33],
};

interface LastRequest {
  itemId: string;
  label: string;
  kind: 'recorded' | 'ai' | 'music-box';
  src?: string;
  text?: string;
  melodyKey?: CelestaMelodyKey;
}

class CentralAudioManager {
  private snapshot: AudioSnapshot = {
    activeId: null,
    label: null,
    kind: null,
    status: 'idle',
    errorMessage: null,
  };

  private listeners = new Set<Listener>();
  private htmlAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private celestaTimer: number | null = null;
  private celestaStep = 0;
  private activeMelodyKey: CelestaMelodyKey | null = null;
  private lastRequest: LastRequest | null = null;
  private requestToken = 0;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): AudioSnapshot => this.snapshot;

  private emit(next: Partial<AudioSnapshot>) {
    this.snapshot = { ...this.snapshot, ...next };
    for (const listener of this.listeners) {
      listener();
    }
  }

  private clearActiveEngines() {
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.onended = null;
      this.htmlAudio.onerror = null;
      this.htmlAudio.onplay = null;
      this.htmlAudio.onpause = null;
      this.htmlAudio.removeAttribute('src');
      this.htmlAudio.load();
    }

    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech errors on cleanup
      }
    }

    if (this.celestaTimer !== null) {
      window.clearInterval(this.celestaTimer);
      this.celestaTimer = null;
    }
    this.activeMelodyKey = null;
  }

  stopAll(): void {
    this.requestToken += 1;
    this.clearActiveEngines();
    this.emit({
      activeId: null,
      label: null,
      kind: null,
      status: 'idle',
      errorMessage: null,
    });
  }

  async playRecorded(itemId: string, label: string, src: string): Promise<void> {
    const token = ++this.requestToken;
    this.clearActiveEngines();
    this.lastRequest = { itemId, label, kind: 'recorded', src };

    this.emit({
      activeId: itemId,
      label,
      kind: 'recorded',
      status: 'loading',
      errorMessage: null,
    });

    await this.startHtmlAudio(src, itemId, label, 'recorded', token);
  }

  async playAiNarration(itemId: string, label: string, text: string): Promise<void> {
    const token = ++this.requestToken;
    this.clearActiveEngines();
    this.lastRequest = { itemId, label, kind: 'ai', text };

    this.emit({
      activeId: itemId,
      label,
      kind: 'ai-tts',
      status: 'loading',
      errorMessage: null,
    });

    try {
      const response = await fetch('/api/narrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (token !== this.requestToken) return;

      const contentType = response.headers.get('content-type') ?? '';
      if (response.ok && contentType.includes('audio/')) {
        const blob = await response.blob();
        if (token !== this.requestToken) return;
        const url = URL.createObjectURL(blob);
        this.activeObjectUrl = url;
        await this.startHtmlAudio(url, itemId, label, 'ai-tts', token);
        return;
      }
    } catch {
      // Gracefully fall through to browser speech synthesis
    }

    if (token !== this.requestToken) return;
    this.startSpeechSynthesis(itemId, label, text, token);
  }

  async playMusicBox(
    itemId: string,
    label: string,
    src: string,
    hasRealFile: boolean,
    fallbackMelodyKey: CelestaMelodyKey
  ): Promise<void> {
    const token = ++this.requestToken;
    this.clearActiveEngines();
    this.lastRequest = {
      itemId,
      label,
      kind: 'music-box',
      src: hasRealFile ? src : undefined,
      melodyKey: fallbackMelodyKey,
    };

    if (hasRealFile) {
      this.emit({
        activeId: itemId,
        label,
        kind: 'music-box-file',
        status: 'loading',
        errorMessage: null,
      });
      await this.startHtmlAudio(src, itemId, label, 'music-box-file', token, () => {
        if (token === this.requestToken) {
          this.startCelestaMelody(itemId, label, fallbackMelodyKey, token);
        }
      });
      return;
    }

    this.startCelestaMelody(itemId, label, fallbackMelodyKey, token);
  }

  togglePause(): void {
    const { status, kind } = this.snapshot;
    if (status === 'idle' || status === 'error') return;

    if (kind === 'recorded' || kind === 'ai-tts' || kind === 'music-box-file') {
      if (!this.htmlAudio) return;
      if (status === 'playing') {
        this.htmlAudio.pause();
        this.emit({ status: 'paused' });
      } else if (status === 'paused') {
        this.htmlAudio.play().catch(() => {});
        this.emit({ status: 'playing' });
      } else if (status === 'ended') {
        void this.replay();
      }
      return;
    }

    if (kind === 'speech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (status === 'playing') {
        window.speechSynthesis.pause();
        this.emit({ status: 'paused' });
      } else if (status === 'paused') {
        window.speechSynthesis.resume();
        this.emit({ status: 'playing' });
      } else if (status === 'ended') {
        void this.replay();
      }
      return;
    }

    if (kind === 'music-box-celesta') {
      if (status === 'playing') {
        if (this.celestaTimer !== null) {
          window.clearInterval(this.celestaTimer);
          this.celestaTimer = null;
        }
        this.emit({ status: 'paused' });
      } else if (status === 'paused' && this.activeMelodyKey && this.snapshot.activeId && this.snapshot.label) {
        this.resumeCelesta(
          this.snapshot.activeId,
          this.snapshot.label,
          this.activeMelodyKey,
          this.requestToken
        );
      } else if (status === 'ended') {
        void this.replay();
      }
    }
  }

  async replay(): Promise<void> {
    const req = this.lastRequest;
    if (!req) return;
    if (req.kind === 'recorded' && req.src) {
      await this.playRecorded(req.itemId, req.label, req.src);
    } else if (req.kind === 'ai' && req.text) {
      await this.playAiNarration(req.itemId, req.label, req.text);
    } else if (req.kind === 'music-box' && req.melodyKey) {
      await this.playMusicBox(
        req.itemId,
        req.label,
        req.src ?? '',
        Boolean(req.src),
        req.melodyKey
      );
    }
  }

  private async startHtmlAudio(
    src: string,
    itemId: string,
    label: string,
    kind: AudioSourceKind,
    token: number,
    onFallback?: () => void
  ): Promise<void> {
    if (typeof window === 'undefined') return;

    if (!this.htmlAudio) {
      this.htmlAudio = new Audio();
      this.htmlAudio.preload = 'auto';
    }

    const audio = this.htmlAudio;
    audio.src = src;

    audio.onended = () => {
      if (token !== this.requestToken) return;
      this.emit({ status: 'ended' });
    };

    audio.onerror = () => {
      if (token !== this.requestToken) return;
      if (onFallback) {
        onFallback();
        return;
      }
      this.emit({
        status: 'error',
        errorMessage: 'This recording is not available yet — try AI narration or read along.',
      });
    };

    try {
      await audio.play();
      if (token !== this.requestToken) return;
      this.emit({ activeId: itemId, label, kind, status: 'playing', errorMessage: null });
    } catch {
      if (token !== this.requestToken) return;
      if (onFallback) {
        onFallback();
        return;
      }
      this.emit({
        status: 'error',
        errorMessage: 'Tap Play to start audio playback on your device.',
      });
    }
  }

  private startSpeechSynthesis(itemId: string, label: string, text: string, token: number): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.emit({
        activeId: itemId,
        label,
        kind: 'speech',
        status: 'error',
        errorMessage: 'Voice narration is unavailable in this browser.',
      });
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.94;
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en/i.test(v.lang) && /(natural|samantha|aria|jenny|google us|serena)/i.test(v.name)) ??
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) {
        utterance.voice = preferred;
      }

      utterance.onstart = () => {
        if (token !== this.requestToken) return;
        this.emit({ activeId: itemId, label, kind: 'speech', status: 'playing', errorMessage: null });
      };

      utterance.onend = () => {
        if (token !== this.requestToken) return;
        this.emit({ status: 'ended' });
      };

      utterance.onerror = () => {
        if (token !== this.requestToken) return;
        this.emit({
          status: 'error',
          errorMessage: 'Could not start speech narration on this browser.',
        });
      };

      this.emit({ activeId: itemId, label, kind: 'speech', status: 'playing', errorMessage: null });
      window.speechSynthesis.speak(utterance);
    } catch {
      this.emit({
        activeId: itemId,
        label,
        kind: 'speech',
        status: 'error',
        errorMessage: 'Voice narration could not start right now.',
      });
    }
  }

  private playCelestaNote(freq: number) {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.4);
    overtone.stop(now + 1.4);
  }

  private startCelestaMelody(
    itemId: string,
    label: string,
    melodyKey: CelestaMelodyKey,
    token: number
  ) {
    this.celestaStep = 0;
    this.activeMelodyKey = melodyKey;
    this.resumeCelesta(itemId, label, melodyKey, token);
  }

  private resumeCelesta(
    itemId: string,
    label: string,
    melodyKey: CelestaMelodyKey,
    token: number
  ) {
    const notes = CELESTA_MELODIES[melodyKey];
    this.emit({
      activeId: itemId,
      label,
      kind: 'music-box-celesta',
      status: 'playing',
      errorMessage: null,
    });

    const tick = () => {
      if (token !== this.requestToken) return;
      if (this.celestaStep >= notes.length) {
        if (this.celestaTimer !== null) {
          window.clearInterval(this.celestaTimer);
          this.celestaTimer = null;
        }
        this.emit({ status: 'ended' });
        return;
      }
      this.playCelestaNote(notes[this.celestaStep]);
      this.celestaStep += 1;
    };

    tick();
    this.celestaTimer = window.setInterval(tick, 540);
  }

  /**
   * Plays a brief, whisper-soft celestial chord on explicit user ritual actions
   * (e.g. sealing the Final Promise in the stars). Never autoplays unprompted.
   */
  playPromiseChord(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playCelestaNote(freq);
      }, idx * 140);
    });
  }
}

export const audioManager = new CentralAudioManager();

export function useAudioSnapshot(): AudioSnapshot {
  return useSyncExternalStore(
    audioManager.subscribe,
    audioManager.getSnapshot,
    audioManager.getSnapshot
  );
}
