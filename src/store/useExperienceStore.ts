import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  DestinationId,
  UnlockCondition,
} from '@/config/content.types';
import { EXPERIENCE_CONTENT } from '@/config/content';

export type ExperienceStage =
  | 'invitation'
  | 'video-one'
  | 'transition-bridge'
  | 'video-two'
  | 'portal-warp'
  | 'universe';

export type UniverseRenderMode = 'auto' | '3d' | '2d';

export interface DiscoveryToast {
  id: string;
  title: string;
  message: string;
}

export interface ExperienceState {
  // Navigation & Stage Flow
  stage: ExperienceStage;
  activeDestination: DestinationId | null;
  hasCompletedIntro: boolean;
  hasHydrated: boolean;
  renderMode: UniverseRenderMode;

  // Companion UI
  isCompanionOpen: boolean;
  activeCompanionWhisper: string | null;

  // Persisted Discoveries & Progress
  litStars: string[];
  viewedMemories: string[];
  openedLetters: string[];
  unlockedPuzzles: string[];
  discoveredSecrets: string[];
  cakeWishMade: boolean;
  promiseCompleted: boolean;

  // Ephemeral Notifications
  activeToast: DiscoveryToast | null;

  // Actions
  setHasHydrated: (hydrated: boolean) => void;
  setStage: (stage: ExperienceStage) => void;
  enterUniverse: () => void;
  openDestination: (id: DestinationId) => void;
  closeDestination: () => void;
  setRenderMode: (mode: UniverseRenderMode) => void;
  setCompanionOpen: (open: boolean) => void;
  setCompanionWhisper: (whisper: string | null) => void;

  // Discovery Mutations
  lightStar: (starId: string) => void;
  markMemoryViewed: (memoryId: string) => void;
  markLetterOpened: (letterId: string) => void;
  solvePuzzle: (puzzleId: string) => void;
  discoverSecret: (secretId: string) => boolean;
  completeCakeWish: () => void;
  completePromise: () => void;

  // Toasts & Reset
  showToast: (title: string, message: string) => void;
  dismissToast: () => void;
  replayIntroduction: () => void;
  resetProgress: () => void;
}

export function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluatePuzzleAnswer(puzzleId: string, candidate: string): boolean {
  const puzzle = EXPERIENCE_CONTENT.unlockPuzzles[puzzleId];
  if (!puzzle) return false;
  const normalized = normalizeAnswer(candidate);
  if (!normalized) return false;
  return puzzle.acceptedAnswers.some((accepted) => normalizeAnswer(accepted) === normalized);
}

export function isConditionUnlocked(
  condition: UnlockCondition | undefined,
  state: Pick<ExperienceState, 'litStars' | 'unlockedPuzzles' | 'discoveredSecrets'>
): boolean {
  if (!condition) return true;
  switch (condition.type) {
    case 'puzzle':
      return state.unlockedPuzzles.includes(condition.puzzleId);
    case 'stars-lit':
      return state.litStars.length >= condition.requiredCount;
    case 'secret-trigger':
      return state.discoveredSecrets.includes(condition.secretId);
    default:
      return false;
  }
}

export function computeDiscoverySummary(
  state: Pick<
    ExperienceState,
    | 'litStars'
    | 'viewedMemories'
    | 'openedLetters'
    | 'unlockedPuzzles'
    | 'discoveredSecrets'
    | 'cakeWishMade'
    | 'promiseCompleted'
  >
): { completed: number; total: number } {
  const totalSecrets = Object.keys(EXPERIENCE_CONTENT.secretDiscoveries).length;
  const totalPuzzles = Object.keys(EXPERIENCE_CONTENT.unlockPuzzles).length;
  const totalHeartStars = EXPERIENCE_CONTENT.observatoryStars.filter((s) => s.partOfHeart).length;

  const heartStarsDone = EXPERIENCE_CONTENT.observatoryStars.filter(
    (s) => s.partOfHeart && state.litStars.includes(s.id)
  ).length;

  // Milestone-based discovery count for clean progress UI
  const completed =
    Math.min(state.viewedMemories.length, 4) +
    heartStarsDone +
    (state.cakeWishMade ? 1 : 0) +
    Math.min(state.openedLetters.length, 3) +
    state.unlockedPuzzles.length +
    state.discoveredSecrets.length +
    (state.promiseCompleted ? 1 : 0);

  const total = 4 + totalHeartStars + 1 + 3 + totalPuzzles + totalSecrets + 1;
  return { completed, total };
}

const INITIAL_PROGRESS = {
  hasCompletedIntro: false,
  litStars: [] as string[],
  viewedMemories: [] as string[],
  openedLetters: [] as string[],
  unlockedPuzzles: [] as string[],
  discoveredSecrets: [] as string[],
  cakeWishMade: false,
  promiseCompleted: false,
};

export const useExperienceStore = create<ExperienceState>()(
  persist(
    (set, get) => ({
      stage: 'invitation',
      activeDestination: null,
      hasHydrated: false,
      renderMode: 'auto',
      isCompanionOpen: false,
      activeCompanionWhisper: null,
      activeToast: null,
      ...INITIAL_PROGRESS,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      setStage: (stage) => set({ stage }),

      enterUniverse: () =>
        set({
          stage: 'universe',
          hasCompletedIntro: true,
        }),

      openDestination: (id) =>
        set({
          activeDestination: id,
          activeCompanionWhisper: EXPERIENCE_CONTENT.companion.destinationGreetings[id],
        }),

      closeDestination: () =>
        set({
          activeDestination: null,
        }),

      setRenderMode: (mode) => set({ renderMode: mode }),

      setCompanionOpen: (open) =>
        set({
          isCompanionOpen: open,
          ...(open ? { activeCompanionWhisper: null } : {}),
        }),

      setCompanionWhisper: (whisper) => set({ activeCompanionWhisper: whisper }),

      lightStar: (starId) => {
        const current = get().litStars;
        if (current.includes(starId)) return;
        const nextStars = [...current, starId];
        set({ litStars: nextStars });

        if (nextStars.length === 3) {
          get().showToast(
            'Starlight Unlocked',
            '3 stars lit! A locked frame on Memory Island is now open.'
          );
        } else if (nextStars.length === 5) {
          get().showToast(
            'Starlight Unlocked',
            '5 stars lit! The Silver Moon Lullaby in the Dream Room is now unlocked.'
          );
        }
      },

      markMemoryViewed: (memoryId) => {
        const current = get().viewedMemories;
        if (current.includes(memoryId)) return;
        set({ viewedMemories: [...current, memoryId] });
      },

      markLetterOpened: (letterId) => {
        const current = get().openedLetters;
        if (current.includes(letterId)) return;
        set({ openedLetters: [...current, letterId] });
      },

      solvePuzzle: (puzzleId) => {
        const current = get().unlockedPuzzles;
        if (current.includes(puzzleId)) return;
        const puzzle = EXPERIENCE_CONTENT.unlockPuzzles[puzzleId];
        set({ unlockedPuzzles: [...current, puzzleId] });
        if (puzzle) {
          get().showToast('Surprise Unlocked ✨', puzzle.successMessage);
        }
      },

      discoverSecret: (secretId) => {
        const current = get().discoveredSecrets;
        if (current.includes(secretId)) return false;
        const secret = EXPERIENCE_CONTENT.secretDiscoveries[secretId];
        set({ discoveredSecrets: [...current, secretId] });
        if (secret) {
          get().showToast(`Secret Discovered: ${secret.title}`, secret.toastMessage);
        }
        return true;
      },

      completeCakeWish: () => {
        if (get().cakeWishMade) return;
        set({ cakeWishMade: true });
        get().showToast(
          'Birthday Wish Sent to the Stars 🕯️',
          'Your wish is glowing across the Midnight Garden.'
        );
      },

      completePromise: () => {
        if (get().promiseCompleted) return;
        set({ promiseCompleted: true });
      },

      showToast: (title, message) =>
        set({
          activeToast: {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title,
            message,
          },
        }),

      dismissToast: () => set({ activeToast: null }),

      replayIntroduction: () =>
        set({
          activeDestination: null,
          stage: 'invitation',
        }),

      resetProgress: () =>
        set({
          ...INITIAL_PROGRESS,
          stage: 'invitation',
          activeDestination: null,
          activeCompanionWhisper: null,
          activeToast: null,
        }),
    }),
    {
      name: 'a-world-made-for-you-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        hasCompletedIntro: state.hasCompletedIntro,
        litStars: state.litStars,
        viewedMemories: state.viewedMemories,
        openedLetters: state.openedLetters,
        unlockedPuzzles: state.unlockedPuzzles,
        discoveredSecrets: state.discoveredSecrets,
        cakeWishMade: state.cakeWishMade,
        promiseCompleted: state.promiseCompleted,
        renderMode: state.renderMode,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
