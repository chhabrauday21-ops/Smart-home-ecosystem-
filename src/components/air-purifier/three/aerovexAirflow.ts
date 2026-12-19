import * as THREE from 'three';
import { AP01_DIM } from './aerovexGeometry';
import type { AerovexAssemblyPositions } from './aerovexModel';
import type { AerovexPartId } from './aerovexParts';

export type AirflowStageId =
  | 'intake'
  | 'inlet-fan'
  | 'lower-hepa'
  | 'booster-fan'
  | 'upper-hepa-exhaust';

export interface AirflowStageMeta {
  id: AirflowStageId;
  stageNumber: string;
  label: string;
  shortLabel: string;
  uRange: [number, number];
  partId: AerovexPartId;
  description: string;
  swatchHex: string;
}

export const AIRFLOW_DISCLAIMER =
  'ILLUSTRATIVE CROSS-SECTION FLOW — CONCEPTUAL SIMULATION ONLY';

export const AIRFLOW_STAGES: ReadonlyArray<AirflowStageMeta> = [
  {
    id: 'intake',
    stageNumber: '01',
    label: 'Stage 1 — Base Air Intake',
    shortLabel: 'Air Intake',
    uRange: [0.0, 0.18],
    partId: 'intake-louvers',
    description:
      'Ambient air enters horizontally from the sides through lower AIR INTAKE LOUVER SLOTS and curves upward inside the base cavity.',
    swatchHex: '#7A93B0',
  },
  {
    id: 'inlet-fan',
    stageNumber: '02',
    label: 'Stage 2 — Inlet Fan 1',
    shortLabel: 'Inlet Fan 1',
    uRange: [0.18, 0.36],
    partId: 'inlet-fan-1',
    description:
      'Lower DC Brushless Fan (Inlet Fan 1) drives incoming air vertically up toward Lower H13 HEPA Disc 1 (note: vertical arrow absent in short gap above Fan 1).',
    swatchHex: '#5EA8E8',
  },
  {
    id: 'lower-hepa',
    stageNumber: '03',
    label: 'Stage 3 — Lower H13 HEPA Disc 1',
    shortLabel: 'Lower H13 HEPA',
    uRange: [0.36, 0.54],
    partId: 'lower-hepa-1',
    description:
      'Airflow passes vertically through the first cylindrical pleated H13 HEPA filter disc before entering Booster Fan 2.',
    swatchHex: '#389BFF',
  },
  {
    id: 'booster-fan',
    stageNumber: '04',
    label: 'Stage 4 — Booster Fan 2',
    shortLabel: 'Booster Fan 2',
    uRange: [0.54, 0.72],
    partId: 'booster-fan-2',
    description:
      'Upper DC Brushless Fan (Booster Fan 2) draws air out of Lower HEPA Disc 1 and propels it upward into Upper HEPA Disc 2.',
    swatchHex: '#22B8F0',
  },
  {
    id: 'upper-hepa-exhaust',
    stageNumber: '05',
    label: 'Stage 5 — Upper H13 HEPA & Exhaust',
    shortLabel: 'Upper HEPA & Exit',
    uRange: [0.72, 1.0],
    partId: 'exhaust-vents',
    description:
      'Filtered air clears Upper H13 HEPA Disc 2, deflects off the solid electronics partition, and exits radially through side CLEAN AIR EXHAUST VENTS.',
    swatchHex: '#6EF2FF',
  },
];

export interface AirflowSystemHandle {
  group: THREE.Group;
  setActive: (active: boolean, assembly?: Readonly<AerovexAssemblyPositions>) => void;
  setHighlightedStage: (stage: AirflowStageId | null) => void;
  reset: (assembly?: Readonly<AerovexAssemblyPositions>) => void;
  update: (
    dt: number,
    playing: boolean,
    speedMultiplier: number,
    assembly?: Readonly<AerovexAssemblyPositions>,
  ) => void;
  dispose: () => void;
}

const PARTICLE_COUNT = 380;

const _cIntake = new THREE.Color('#7a93b0');
const _cFan1 = new THREE.Color('#5ea8e8');
const _cHepa1 = new THREE.Color('#389bff');
const _cFan2 = new THREE.Color('#22b8f0');
const _cOutlet = new THREE.Color('#6ef2ff');
const _cWork = new THREE.Color();

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.3, 'rgba(205,238,255,0.85)');
  grad.addColorStop(0.65, 'rgba(64,175,255,0.22)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sampleColor(u: number, out: THREE.Color) {
  if (u < 0.18) {
    out.copy(_cIntake).lerp(_cFan1, u / 0.18);
  } else if (u < 0.36) {
    out.copy(_cFan1).lerp(_cHepa1, (u - 0.18) / 0.18);
  } else if (u < 0.54) {
    out.copy(_cHepa1).lerp(_cFan2, (u - 0.36) / 0.18);
  } else if (u < 0.72) {
    out.copy(_cFan2).lerp(_cOutlet, (u - 0.54) / 0.18);
  } else {
    out.copy(_cOutlet);
  }
}

export function createAerovexAirflowSystem(): AirflowSystemHandle {
  const group = new THREE.Group();
  group.name = 'AeroSentinel_IllustrativeAirflowParticles';
  group.visible = false;

  const spriteTex = createSoftParticleTexture();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  const phase = new Float32Array(PARTICLE_COUNT);
  const initialPhase = new Float32Array(PARTICLE_COUNT);
  const angleSeed = new Float32Array(PARTICLE_COUNT);
  const radialSeed = new Float32Array(PARTICLE_COUNT);
  const speedSeed = new Float32Array(PARTICLE_COUNT);

  let seed = 20261216;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = i / PARTICLE_COUNT;
    phase[i] = p;
    initialPhase[i] = p;
    angleSeed[i] = rand() * Math.PI * 2;
    radialSeed[i] = 0.25 + rand() * 0.75;
    speedSeed[i] = 0.85 + rand() * 0.32;
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', colAttr);

  const mat = new THREE.PointsMaterial({
    size: 0.068,
    map: spriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  group.add(points);

  let active = false;
  let highlightedStage: AirflowStageId | null = null;
  let elapsed = 0;

  const evalStageBounds = (stage: AirflowStageId | null): [number, number] | null => {
    if (!stage) return null;
    return AIRFLOW_STAGES.find((s) => s.id === stage)?.uRange ?? null;
  };

  const DEFAULT_ASSEMBLY: AerovexAssemblyPositions = {
    intakeOffsetY: 0,
    fan1Y: AP01_DIM.fan1Y,
    hepa1Y: AP01_DIM.hepa1Y,
    fan2Y: AP01_DIM.fan2Y,
    hepa2Y: AP01_DIM.hepa2Y,
    exhaustOffsetY: 0,
    partitionY: AP01_DIM.partitionY,
  };

  const evaluateAllParticles = (assembly: Readonly<AerovexAssemblyPositions> = DEFAULT_ASSEMBLY) => {
    const bounds = evalStageBounds(highlightedStage);

    // Driven directly by live assembly group positions from aerovexModel.ts (single source of truth)
    const intakeCenterY = AP01_DIM.sideIntakeCenterY + assembly.intakeOffsetY;
    const fan1Y = assembly.fan1Y;
    const hepa1Y = assembly.hepa1Y;
    const fan2Y = assembly.fan2Y;
    const hepa2Y = assembly.hepa2Y;
    const exhaustY = AP01_DIM.frontOutletCenterY + assembly.exhaustOffsetY;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const u = phase[i];
      const baseAngle = angleSeed[i];
      const rScale = radialSeed[i];

      let x = 0;
      let y = 0;
      let z = 0;

      if (u < 0.18) {
        // Stage 1: Horizontal base radial intake turning upward into base cavity
        const t = u / 0.18;
        const r = THREE.MathUtils.lerp(0.58, 0.19 * rScale, t);
        x = Math.cos(baseAngle) * r;
        z = Math.sin(baseAngle) * r;
        y = THREE.MathUtils.lerp(intakeCenterY + (rScale - 0.5) * 0.08, fan1Y - 0.03, t * t);
      } else if (u < 0.36) {
        // Stage 2: Upward through Inlet Fan 1
        const t = (u - 0.18) / 0.18;
        const swirl = baseAngle + t * 1.6 + elapsed * 0.9;
        const r = 0.19 * rScale;
        x = Math.cos(swirl) * r;
        z = Math.sin(swirl) * r;
        y = THREE.MathUtils.lerp(fan1Y - 0.01, hepa1Y + 0.01, t);
      } else if (u < 0.54) {
        // Stage 3: Straight upward through Lower H13 HEPA Disc 1
        const t = (u - 0.36) / 0.18;
        const r = 0.21 * rScale;
        x = Math.cos(baseAngle + 1.6) * r;
        z = Math.sin(baseAngle + 1.6) * r;
        y = THREE.MathUtils.lerp(hepa1Y + 0.02, fan2Y - 0.02, t);
      } else if (u < 0.72) {
        // Stage 4: Boosted upward through Booster Fan 2 into Upper H13 HEPA Disc 2
        const t = (u - 0.54) / 0.18;
        const swirl = baseAngle + 1.6 + t * 1.8 + elapsed * 1.1;
        const r = 0.19 * rScale;
        x = Math.cos(swirl) * r;
        z = Math.sin(swirl) * r;
        y = THREE.MathUtils.lerp(fan2Y - 0.01, hepa2Y + 0.04, t);
      } else {
        // Stage 5: Clear Upper HEPA Disc 2 -> deflect radially out upper side Exhaust Vents
        const t = (u - 0.72) / 0.28;
        const r =
          t < 0.35
            ? 0.2 * rScale
            : THREE.MathUtils.lerp(0.2 * rScale, 0.66, (t - 0.35) / 0.65);
        x = Math.cos(baseAngle + 3.4) * r;
        z = Math.sin(baseAngle + 3.4) * r;
        y =
          t < 0.35
            ? THREE.MathUtils.lerp(hepa2Y + 0.04, exhaustY, t / 0.35)
            : exhaustY + (rScale - 0.5) * 0.16;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      sampleColor(u, _cWork);
      const edgeFade =
        u < 0.06 ? u / 0.06 : u > 0.9 ? Math.max(0, (1 - u) / 0.1) : 1;

      let stageFactor = 1;
      if (bounds) {
        stageFactor = u >= bounds[0] && u <= bounds[1] ? 1.35 : 0.16;
      }

      const lum = edgeFade * stageFactor;
      colors[i * 3] = Math.min(1.4, _cWork.r * lum);
      colors[i * 3 + 1] = Math.min(1.4, _cWork.g * lum);
      colors[i * 3 + 2] = Math.min(1.4, _cWork.b * lum);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  };

  const setActive = (next: boolean, assembly?: Readonly<AerovexAssemblyPositions>) => {
    active = next;
    group.visible = next;
    if (next) evaluateAllParticles(assembly);
  };

  const setHighlightedStage = (stage: AirflowStageId | null) => {
    highlightedStage = stage;
  };

  const reset = (assembly?: Readonly<AerovexAssemblyPositions>) => {
    elapsed = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) phase[i] = initialPhase[i];
    evaluateAllParticles(assembly);
  };

  const update = (
    dt: number,
    playing: boolean,
    speedMultiplier: number,
    assembly?: Readonly<AerovexAssemblyPositions>,
  ) => {
    if (!active) return;
    if (playing) {
      elapsed += dt * speedMultiplier;
      const baseRate = 0.16 * speedMultiplier;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        let nextU = phase[i] + dt * baseRate * speedSeed[i];
        if (nextU >= 1) nextU -= 1;
        phase[i] = nextU;
      }
    }
    evaluateAllParticles(assembly);
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
    spriteTex.dispose();
  };

  return { group, setActive, setHighlightedStage, reset, update, dispose };
}
