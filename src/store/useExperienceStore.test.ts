import { beforeEach, describe, expect, it } from 'vitest';
import {
  computeDiscoverySummary,
  evaluatePuzzleAnswer,
  isConditionUnlocked,
  normalizeAnswer,
  useExperienceStore,
} from './useExperienceStore';

describe('Experience Store & Unlock Logic', () => {
  beforeEach(() => {
    useExperienceStore.getState().resetProgress();
  });

  it('normalizes answers forgivingly for punctuation and casing', () => {
    expect(normalizeAnswer('  Ayomi   Kemisola!!  ')).toBe('ayomi kemisola');
    expect(evaluatePuzzleAnswer('puzzle-dream-letter', 'Ayomi Kemisola!')).toBe(true);
    expect(evaluatePuzzleAnswer('puzzle-dream-letter', 'ayomi')).toBe(true);
    expect(evaluatePuzzleAnswer('puzzle-dream-letter', 'someone else')).toBe(false);
  });

  it('evaluates puzzle, star-count, and secret unlock conditions accurately', () => {
    const emptyState = { litStars: [], unlockedPuzzles: [], discoveredSecrets: [] };

    expect(
      isConditionUnlocked({ type: 'puzzle', puzzleId: 'puzzle-dream-letter' }, emptyState)
    ).toBe(false);
    expect(
      isConditionUnlocked(
        { type: 'puzzle', puzzleId: 'puzzle-dream-letter' },
        { ...emptyState, unlockedPuzzles: ['puzzle-dream-letter'] }
      )
    ).toBe(true);

    expect(
      isConditionUnlocked(
        { type: 'stars-lit', requiredCount: 3, prompt: 'Light 3' },
        { ...emptyState, litStars: ['star-01', 'star-02'] }
      )
    ).toBe(false);
    expect(
      isConditionUnlocked(
        { type: 'stars-lit', requiredCount: 3, prompt: 'Light 3' },
        { ...emptyState, litStars: ['star-01', 'star-02', 'star-03'] }
      )
    ).toBe(true);

    expect(
      isConditionUnlocked(
        { type: 'secret-trigger', secretId: 'secret-wandering-star' },
        { ...emptyState, discoveredSecrets: ['secret-wandering-star'] }
      )
    ).toBe(true);
  });

  it('triggers milestone toasts at 3 and 5 lit stars and deduplicates discoveries', () => {
    const store = useExperienceStore.getState();

    store.lightStar('star-01');
    store.lightStar('star-01'); // duplicate ignored
    store.lightStar('star-02');
    expect(useExperienceStore.getState().litStars).toHaveLength(2);
    expect(useExperienceStore.getState().activeToast).toBeNull();

    store.lightStar('star-03');
    expect(useExperienceStore.getState().activeToast?.title).toBe('Starlight Unlocked');

    store.lightStar('star-04');
    store.lightStar('star-05');
    expect(useExperienceStore.getState().activeToast?.message).toContain('Silver Moon Lullaby');

    expect(store.discoverSecret('secret-moonflower')).toBe(true);
    expect(store.discoverSecret('secret-moonflower')).toBe(false);
  });

  it('tracks overall discovery progress and resets cleanly', () => {
    const store = useExperienceStore.getState();
    store.markMemoryViewed('memory-01');
    store.lightStar('star-01');
    store.completeCakeWish();
    store.markLetterOpened('letter-birthday');
    store.solvePuzzle('puzzle-dream-letter');
    store.discoverSecret('secret-keepsake-jar');
    store.completePromise();

    const state = useExperienceStore.getState();
    const summary = computeDiscoverySummary(state);
    expect(summary.completed).toBe(7);
    expect(summary.total).toBeGreaterThan(summary.completed);

    store.resetProgress();
    const afterReset = useExperienceStore.getState();
    expect(afterReset.litStars).toHaveLength(0);
    expect(afterReset.discoveredSecrets).toHaveLength(0);
    expect(afterReset.cakeWishMade).toBe(false);
    expect(afterReset.promiseCompleted).toBe(false);
  });
});
