import { describe, expect, it } from 'vitest';
import { EXPERIENCE_CONTENT } from '@/config/content';
import {
  generateCuratedCompanionReply,
  type CompanionProgressContext,
} from './companionFallback';

const BASE_PROGRESS: CompanionProgressContext = {
  currentAct: 'photo-book',
  promiseCompleted: false,
};

describe('Bobo’s Little Messenger — Website-Aware Grounded Companion', () => {
  it('explains the full 4-act birthday website accurately without legacy island references', () => {
    const res = generateCuratedCompanionReply("What's on this website?", BASE_PROGRESS);
    expect(res.source).toBe('curated');
    expect(res.reply).toMatch(/3-2-1 countdown/i);
    expect(res.reply).toMatch(/photo album/i);
    expect(res.reply).toMatch(/3D Photo Heart/i);
    expect(res.reply).not.toMatch(/Memory Island|Heart Observatory|Dream Room/i);
  });

  it('gives stage-specific guidance for the current active page', () => {
    const albumRes = generateCuratedCompanionReply('What can I do on this page?', {
      currentAct: 'photo-book',
      promiseCompleted: false,
    });
    expect(albumRes.reply).toContain('7 spreads');
    expect(albumRes.suggestedAction?.targetAct).toBe('playlist');

    const playlistRes = generateCuratedCompanionReply('What can I do on this page?', {
      currentAct: 'playlist',
      promiseCompleted: false,
    });
    expect(playlistRes.reply).toMatch(/REVIVAL/i);
    expect(playlistRes.suggestedAction?.targetAct).toBe('heart-finale');

    const finaleRes = generateCuratedCompanionReply('What can I do on this page?', {
      currentAct: 'heart-finale',
      promiseCompleted: false,
    });
    expect(finaleRes.reply).toMatch(/3D Photo Heart Finale/i);
    expect(finaleRes.reply).toMatch(/Final Promise/i);
  });

  it('knows all 5 of Ayomi’s Top Songs in her Midnight Playlist', () => {
    const res = generateCuratedCompanionReply('Tell me about her playlist and top songs', BASE_PROGRESS);
    expect(res.reply).toMatch(/REVIVAL/i);
    expect(res.reply).toMatch(/Prayer No Dey Kill/i);
    expect(res.reply).toMatch(/Reckless Lover/i);
    expect(res.reply).toMatch(/Rahama/i);
    expect(res.reply).toMatch(/Judah/i);
    expect(res.suggestedAction?.targetAct).toBe('playlist');
  });

  it('guides Ayomi to the five wax-sealed Open When envelopes', () => {
    const res = generateCuratedCompanionReply('What are the Open When envelopes?', BASE_PROGRESS);
    expect(res.reply).toMatch(/five wax-sealed/i);
    expect(res.suggestedAction?.targetAct).toBe('open-when');
  });

  it('explains the 3-2-1 countdown, photo heart, playlist, and promise with helpful navigation shortcuts', () => {
    const countdown = generateCuratedCompanionReply('How do I replay the 3-2-1 countdown?', BASE_PROGRESS);
    expect(countdown.reply).toMatch(/3, 2, 1/i);
    expect(countdown.suggestedAction?.targetAct).toBe('particle-intro');

    const playlistAndPromise = generateCuratedCompanionReply(
      'Tell me about the playlist & promise',
      BASE_PROGRESS
    );
    expect(playlistAndPromise.reply).toMatch(/REVIVAL/i);
    expect(playlistAndPromise.reply).toMatch(/Read my promise/i);
    expect(playlistAndPromise.suggestedAction?.targetAct).toBe('heart-finale');

    const audio = generateCuratedCompanionReply('How do I turn on sound or narration?', BASE_PROGRESS);
    expect(audio.reply).toMatch(/top-right/i);
    expect(audio.reply).toMatch(/AI Voice/i);
  });

  it('never fabricates unprovided personal memories when asked unknown questions', () => {
    const res = generateCuratedCompanionReply(
      'What restaurant did we visit on our imaginary Paris trip?',
      BASE_PROGRESS
    );
    expect(EXPERIENCE_CONTENT.companion.unknownFactReplies).toContain(res.reply);
  });
});
