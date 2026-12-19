import * as THREE from 'three';

export type WasteSampleShapeKey =
  | 'cube'
  | 'cylinder'
  | 'packet'
  | 'sphere'
  | 'working_principle';

export interface SampleExtentsMm {
  halfRadial: number;
  halfTangential: number;
  halfHeight: number;
}

/**
 * Verified local geometry constants measured directly from public/models/bin_x4.stl,
 * Hopper.stl, and _trapdoor.stl (native CAD Z-up millimeters inside cadGroup).
 */
export const BIN_LOCAL_FLOOR_Z_MM = 2.5;
export const BIN_LOCAL_RIM_Z_MM = 255.0;
export const BIN_LOCAL_INNER_WALL_R_MM = 27.27;
export const BIN_LOCAL_TOP_OVERHANG_R_MM = 62.57;
export const BIN_LOCAL_OUTER_WALL_INNER_R_MM = 74.57;
export const BIN_WALL_MARGIN_MM = 1.5;

export const TRAPDOOR_TOP_SURFACE_Z_MM = 321.7;
export const CHUTE_HOLD_X_MM = 0;
export const CHUTE_HOLD_Y_MM = -50.5;
export const HOPPER_ENTRY_Z_MM = 468;

const _tmpVec = new THREE.Vector3();
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _p2 = new THREE.Vector3();
const _p3 = new THREE.Vector3();
const _p4 = new THREE.Vector3();

export function getSampleExtentsMm(shape: WasteSampleShapeKey): SampleExtentsMm {
  switch (shape) {
    case 'cube':
      return { halfRadial: 9.5, halfTangential: 9.5, halfHeight: 9.5 };
    case 'cylinder':
      return { halfRadial: 10.0, halfTangential: 10.0, halfHeight: 10.5 };
    case 'packet':
      return { halfRadial: 11.0, halfTangential: 8.0, halfHeight: 5.0 };
    case 'sphere':
      return { halfRadial: 11.0, halfTangential: 11.0, halfHeight: 11.0 };
    case 'working_principle':
      return { halfRadial: 12.0, halfTangential: 14.0, halfHeight: 12.0 };
  }
}

/**
 * Computes the hold height in CAD mm so the sample rests cleanly above the closed trapdoor.
 */
export function getChuteHoldZMm(shape: WasteSampleShapeKey): number {
  const { halfHeight } = getSampleExtentsMm(shape);
  return TRAPDOOR_TOP_SURFACE_Z_MM + halfHeight + 0.5;
}

/**
 * Computes the unobstructed landing target in `bin_x4.stl` local coordinates,
 * centered between the inner cylindrical wall (r = 27.27 mm) and the top rim
 * overhang lip (r = 62.57 mm), resting flush on the interior floor (Z = 2.5 mm).
 */
export function computeBinLocalLandingTargets(shape: WasteSampleShapeKey): {
  safeRadialMm: number;
  localRimEntry: THREE.Vector3;
  localInnerNeck: THREE.Vector3;
  localFloorRest: THREE.Vector3;
} {
  const { halfRadial, halfHeight } = getSampleExtentsMm(shape);
  const minSafeR = BIN_LOCAL_INNER_WALL_R_MM + halfRadial + BIN_WALL_MARGIN_MM;
  const maxSafeR = BIN_LOCAL_TOP_OVERHANG_R_MM - halfRadial - BIN_WALL_MARGIN_MM;
  const safeRadialMm =
    minSafeR <= maxSafeR
      ? (minSafeR + maxSafeR) * 0.5
      : (BIN_LOCAL_INNER_WALL_R_MM + BIN_LOCAL_TOP_OVERHANG_R_MM) * 0.5;

  return {
    safeRadialMm,
    localRimEntry: new THREE.Vector3(
      safeRadialMm,
      0,
      BIN_LOCAL_RIM_Z_MM + halfHeight + 6,
    ),
    localInnerNeck: new THREE.Vector3(
      safeRadialMm,
      0,
      BIN_LOCAL_RIM_Z_MM - halfHeight - 14,
    ),
    localFloorRest: new THREE.Vector3(
      safeRadialMm,
      0,
      BIN_LOCAL_FLOOR_Z_MM + halfHeight,
    ),
  };
}

/**
 * Transforms a bin-local CAD millimeter point into live `cadGroup` coordinates
 * using the actual target bin mesh's current position and orientation
 * (accounting for base CAD offset, carousel rotation, and any exploded offset).
 */
export function binLocalToCadPoint(
  binMesh: Pick<THREE.Object3D, 'position' | 'quaternion'>,
  localPoint: THREE.Vector3,
  out: THREE.Vector3 = new THREE.Vector3(),
): THREE.Vector3 {
  return out.copy(localPoint).applyQuaternion(binMesh.quaternion).add(binMesh.position);
}

/**
 * Evaluates a smooth, unobstructed 3D trajectory (in native CAD mm inside `cadGroup`)
 * from the closed trapdoor hold point, past the pivoted trapdoor edge, through the
 * live transformed target bin's unobstructed top opening, down to rest flush on its floor.
 */
export function evaluateChuteToBinDrop(
  binMesh: Pick<THREE.Object3D, 'position' | 'quaternion'>,
  shape: WasteSampleShapeKey,
  progress01: number,
  out: THREE.Vector3 = new THREE.Vector3(),
): THREE.Vector3 {
  const t = THREE.MathUtils.clamp(progress01, 0, 1);
  const { localRimEntry, localInnerNeck, localFloorRest } = computeBinLocalLandingTargets(shape);

  _p0.set(CHUTE_HOLD_X_MM, CHUTE_HOLD_Y_MM, getChuteHoldZMm(shape));
  binLocalToCadPoint(binMesh, localRimEntry, _p2);
  binLocalToCadPoint(binMesh, localInnerNeck, _p3);
  binLocalToCadPoint(binMesh, localFloorRest, _p4);

  // Waypoint 1 glides off the sloped open trapdoor surface without slicing through it,
  // then curves smoothly into the live transformed target bin's unobstructed top opening.
  const trapClearY = Math.min(-55.5, THREE.MathUtils.lerp(_p0.y, _p2.y, 0.25));
  const trapClearX = THREE.MathUtils.lerp(_p0.x, _p2.x, 0.22);
  const trapClearZ = Math.max(_p2.z + 16, 305);
  _p1.set(trapClearX, trapClearY, trapClearZ);

  if (t <= 0.28) {
    // Segment 1: slide outward/downward along the open trapdoor chute toward clear exit (ease-in)
    const u = t / 0.28;
    const ease = u * u;
    return out.copy(_p0).lerp(_p1, ease);
  }

  if (t <= 0.52) {
    // Segment 2: steer cleanly over the bin rim opening into its unobstructed inner neck
    const u = (t - 0.28) / 0.24;
    const smooth = u * u * (3 - 2 * u);
    if (u <= 0.52) {
      const a = smooth / 0.52;
      return out.copy(_p1).lerp(_p2, Math.min(1, a));
    }
    const b = (smooth - 0.52) / 0.48;
    return out.copy(_p2).lerp(_p3, THREE.MathUtils.clamp(b, 0, 1));
  }

  // Segment 3: gravity drop straight inside target bin interior down to floor rest
  const u = (t - 0.52) / 0.48;
  const grav = u * u * (1.35 - 0.35 * u);
  return out.copy(_p3).lerp(_p4, THREE.MathUtils.clamp(grav, 0, 1));
}
