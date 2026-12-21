import { describe, expect, it } from 'vitest';
import { EXPERIENCE_CONTENT } from '@/config/content';
import {
  generateCuratedCompanionReply,
  type CompanionProgressContext,
} from './companionFallback';

const BASE_PROGRESS: CompanionProgressContext = {
  currentDestination: 'universe',
  litStarsCount: 0,
  unlockedPuzzles: [],
  discoveredSecrets: [],
  cakeWishMade: false,
  promiseCompleted: false,
};

describe('Bobo’s Little Messenger — Grounded Curated Companion', () => {
  it('offers the Dream Room riddle hint when asked for a hint in Dream Room', () => {
    const res = generateCuratedCompanionReply('Give me a hint please', {
      ...BASE_PROGRESS,
      currentDestination: 'dream-room',
    });
    expect(res.source).toBe('curated');
    expect(res.reply).toBe(EXPERIENCE_CONTENT.unlockPuzzles['puzzle-dream-letter'].companionHint);
  });

  it('guides toward local undiscovered secrets once star milestones are met', () => {
    const res = generateCuratedCompanionReply('Are there any secrets here?', {
      ...BASE_PROGRESS,
      currentDestination: 'birthday-garden',
      litStarsCount: 5,
    });
    expect(res.reply).toBe(EXPERIENCE_CONTENT.secretDiscoveries['secret-moonflower'].companionHint);
  });

  it('never fabricates unprovided personal memories when asked unknown questions', () => {
    const res = generateCuratedCompanionReply(
      'What restaurant did we visit on our imaginary Paris trip?',
      BASE_PROGRESS
    );
    expect(EXPERIENCE_CONTENT.companion.unknownFactReplies).toContain(res.reply);
  });
});
