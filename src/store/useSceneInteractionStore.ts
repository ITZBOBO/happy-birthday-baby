import { create } from 'zustand';
import { EXPERIENCE_CONTENT } from '@/config/content';

export interface CameraFocusTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export interface SceneInteractionState {
  // Memory Island 3D selection & cinematic frame camera focus
  selectedMemoryId: string | null;
  selectedFrameCamera: CameraFocusTarget | null;
  setSelectedMemoryId: (id: string | null, cameraTarget?: CameraFocusTarget | null) => void;

  // Heart Observatory 3D selection
  selectedStarId: string | null;
  setSelectedStarId: (id: string | null) => void;

  // Birthday Garden 3D cake & moonflower state
  litCandles: boolean[];
  gardenBurstKey: number;
  moonflowerTaps: number;
  extinguishCandle: (index: number) => boolean; // returns true if this blew out the last candle
  blowOutAllCandles: () => boolean;
  relightAllCandles: () => void;
  tapMoonflower: () => number;

  // Dream Room 3D interactive objects
  activeLetterId: string | null;
  pendingPuzzleLetterId: string | null;
  jarTaps: number;
  setActiveLetterId: (id: string | null) => void;
  setPendingPuzzleLetterId: (id: string | null) => void;
  tapKeepsakeJar: () => number;

  // Our Tomorrow 3D pathway & heart convergence
  tomorrowStep: number;
  promiseSealedPulse: number;
  setTomorrowStep: (step: number) => void;
  advanceTomorrowStep: () => void;
  triggerPromiseSealPulse: () => void;

  resetDestinationSelections: () => void;
}

const DEFAULT_CANDLES = () =>
  Array.from({ length: EXPERIENCE_CONTENT.birthdayGarden.candleCount }, () => true);

export const useSceneInteractionStore = create<SceneInteractionState>((set, get) => ({
  selectedMemoryId: null,
  selectedFrameCamera: null,
  setSelectedMemoryId: (id, cameraTarget = null) =>
    set({
      selectedMemoryId: id,
      selectedFrameCamera: id ? cameraTarget : null,
    }),

  selectedStarId: null,
  setSelectedStarId: (id) => set({ selectedStarId: id }),

  litCandles: DEFAULT_CANDLES(),
  gardenBurstKey: 0,
  moonflowerTaps: 0,

  extinguishCandle: (index) => {
    const current = get().litCandles;
    if (!current[index]) return false;
    const next = current.map((lit, idx) => (idx === index ? false : lit));
    const allOut = next.every((lit) => !lit);
    set({
      litCandles: next,
      ...(allOut ? { gardenBurstKey: get().gardenBurstKey + 1 } : {}),
    });
    return allOut;
  },

  blowOutAllCandles: () => {
    const current = get().litCandles;
    if (current.every((lit) => !lit)) return false;
    set({
      litCandles: current.map(() => false),
      gardenBurstKey: get().gardenBurstKey + 1,
    });
    return true;
  },

  relightAllCandles: () => set({ litCandles: DEFAULT_CANDLES() }),

  tapMoonflower: () => {
    const next = get().moonflowerTaps + 1;
    set({ moonflowerTaps: next });
    return next;
  },

  activeLetterId: null,
  pendingPuzzleLetterId: null,
  jarTaps: 0,
  setActiveLetterId: (id) => set({ activeLetterId: id }),
  setPendingPuzzleLetterId: (id) => set({ pendingPuzzleLetterId: id }),
  tapKeepsakeJar: () => {
    const next = get().jarTaps + 1;
    set({ jarTaps: next });
    return next;
  },

  tomorrowStep: 0,
  promiseSealedPulse: 0,
  setTomorrowStep: (step) => set({ tomorrowStep: step }),
  advanceTomorrowStep: () => set((s) => ({ tomorrowStep: s.tomorrowStep + 1 })),
  triggerPromiseSealPulse: () => set((s) => ({ promiseSealedPulse: s.promiseSealedPulse + 1 })),

  resetDestinationSelections: () =>
    set({
      selectedMemoryId: null,
      selectedFrameCamera: null,
      selectedStarId: null,
      activeLetterId: null,
      pendingPuzzleLetterId: null,
    }),
}));
