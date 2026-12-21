import * as THREE from 'three';
import type { CameraFocusTarget } from '@/store/useSceneInteractionStore';

export const MEMORY_ISLAND_WORLD_POS: [number, number, number] = [-7.2, 0.85, -1.6];

export const MEMORY_FRAME_SLOTS: Array<{ pos: [number, number, number]; rotY: number }> = [
  { pos: [-2.45, 1.55, 1.25], rotY: 0.82 },
  { pos: [-1.55, 1.78, 2.35], rotY: 0.46 },
  { pos: [-0.25, 1.62, 2.72], rotY: 0.08 },
  { pos: [1.18, 1.72, 2.42], rotY: -0.36 },
  { pos: [2.25, 1.85, 1.48], rotY: -0.78 },
  { pos: [2.58, 1.65, -0.05], rotY: -1.25 },
];

export function computeFrameCameraFocus(slotIndex: number): CameraFocusTarget {
  const slot = MEMORY_FRAME_SLOTS[slotIndex] ?? { pos: [0, 1.7, 2.4], rotY: 0 };
  const worldCenter = new THREE.Vector3(
    MEMORY_ISLAND_WORLD_POS[0] + slot.pos[0],
    MEMORY_ISLAND_WORLD_POS[1] + slot.pos[1],
    MEMORY_ISLAND_WORLD_POS[2] + slot.pos[2]
  );
  const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    slot.rotY
  );
  const camPos = worldCenter.clone().add(forward.multiplyScalar(2.6));
  camPos.y += 0.14;

  return {
    position: [camPos.x, camPos.y, camPos.z],
    lookAt: [worldCenter.x, worldCenter.y, worldCenter.z],
  };
}
