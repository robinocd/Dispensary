import { Medicine, ShelfBayId, ZoneId } from '../types';

export const ROOM = {
  width: 8.6,
  depth: 8.4,
  height: 3.6,
  halfW: 4.3,
  halfD: 4.2,
} as const;

export const COUNTER = {
  x: 0,
  z: -0.35,
  width: 3.1,
  depth: 0.86,
  height: 1.04,
} as const;

export const PROPS = {
  posTerminal: [-1.08, COUNTER.height, -0.44] as [number, number, number],
  scannerDock: [-0.74, COUNTER.height, -0.45] as [number, number, number],
  notePad: [-0.58, COUNTER.height, -0.14] as [number, number, number],
  tray: [0.02, COUNTER.height, -0.26] as [number, number, number],
  deskBell: [0.68, COUNTER.height, -0.12] as [number, number, number],
  receiptPrinter: [0.94, COUNTER.height, -0.45] as [number, number, number],
  paperBag: [1.28, COUNTER.height, -0.26] as [number, number, number],
  bagDropTarget: [1.28, COUNTER.height + 0.27, -0.26] as [number, number, number],
  operator: [-0.04, 0, -1.28] as [number, number, number],
} as const;

/**
 * Dynamically centers 1 to 5 dispensed medicine boxes symmetrically on the serving tray.
 */
export function getCenteredTraySlotPosition(
  index: number,
  totalCount: number,
  boxHeight: number
): [number, number, number] {
  const boxSpacing = 0.215;
  const offsetX = (index - (totalCount - 1) / 2) * boxSpacing;
  return [
    PROPS.tray[0] + offsetX,
    PROPS.tray[1] + 0.018 + boxHeight / 2,
    PROPS.tray[2] + 0.01,
  ];
}

export interface BayTransform {
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  depth: number;
}

export const BAY_TRANSFORMS: Record<ShelfBayId, BayTransform> = {
  relief: {
    position: [-ROOM.halfW + 0.08, 1.48, 0.35],
    rotationY: Math.PI / 2,
    width: 2.64,
    height: 1.48,
    depth: 0.32,
  },
  daily: {
    position: [0, 1.56, -ROOM.halfD + 0.08],
    rotationY: 0,
    width: 2.4,
    height: 1.48,
    depth: 0.32,
  },
  firstaid: {
    position: [ROOM.halfW - 0.08, 1.48, 0.35],
    rotationY: -Math.PI / 2,
    width: 2.64,
    height: 1.48,
    depth: 0.32,
  },
};

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/**
 * Exterior Apothecary Entrance Threshold Shot:
 * Positioned just outside the smoked-walnut & bronze entrance portal (z = 4.20)
 * framing the full reception counter, pharmacist, iMac, and backlit DISPENSARY sign
 * cleanly through the doorway before gliding smoothly into Counter View.
 */
export const ENTRANCE_CAMERA: CameraPreset = {
  position: [0, 1.42, 8.10],
  target: [0, 1.44, -0.45],
  fov: 45,
};

/**
 * Architectural Photography Lens Presets (40° telephoto-architectural FOV):
 * Eliminates wide game-like perspective distortion so the walnut counter, limestone floor
 * reflections, and recessed vitrines feel monumental, calm, and editorial.
 */
export const ZONE_CAMERAS: Record<ZoneId, CameraPreset> = {
  counter: {
    position: [0, 1.50, 3.08],
    target: [0, 1.46, -0.45],
    fov: 40,
  },
  relief: {
    position: [-0.74, 1.62, 0.35],
    target: [-4.22, 1.68, 0.35],
    fov: 40,
  },
  daily: {
    position: [0.0, 1.56, -1.52],
    target: [0.0, 1.66, -4.12],
    fov: 48,
  },
  firstaid: {
    position: [0.74, 1.62, 0.35],
    target: [4.22, 1.68, 0.35],
    fov: 40,
  },
};

/**
 * Computes world-space position & rotation for a medicine retail grouping resting on its recessed shelf bay.
 * 3 evenly spaced columns per tier: shelfSlot 0 (left), 1 (center), 2 (right).
 */
export function getShelfMedicineWorldTransform(med: Medicine): {
  position: [number, number, number];
  rotationY: number;
} {
  const bay = BAY_TRANSFORMS[med.bay];
  const localY = (med.shelfRow === 0 ? 0.16 : -0.34) + med.dimensions[1] / 2 + 0.015;
  const colSpacing = bay.width * 0.322;
  const localX = (med.shelfSlot - 1) * colSpacing;
  const localZ = 0.058;

  const cos = Math.cos(bay.rotationY);
  const sin = Math.sin(bay.rotationY);

  const worldX = bay.position[0] + localX * cos + localZ * sin;
  const worldY = bay.position[1] + localY;
  const worldZ = bay.position[2] - localX * sin + localZ * cos;

  return {
    position: [worldX, worldY, worldZ],
    rotationY: bay.rotationY,
  };
}
