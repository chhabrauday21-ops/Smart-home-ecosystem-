import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { STL_MODEL_MANIFEST, StlPartConfig } from '../../config/stlModels';
import { loadCachedStlMetrics, ParsedStlMetrics } from '../../utils/stlPreviewRenderer';
import {
  binLocalToCadPoint,
  CHUTE_HOLD_X_MM,
  CHUTE_HOLD_Y_MM,
  computeBinLocalLandingTargets,
  evaluateChuteToBinDrop,
  getChuteHoldZMm,
  HOPPER_ENTRY_Z_MM,
} from '../../utils/wasteBinLanding';
import { WORKING_PRINCIPLE_STAGES } from './operatingCycleData';

export interface MechanicalStateReadout {
  carouselAngleDeg: number;
  targetAngleDeg: number;
  alignedBinIndex: number;
  trapdoorAngleDeg: number;
  trapdoorStatus: 'Closed' | 'Interlocked Closed' | 'Opening' | 'Open' | 'Closing';
  gearTrainMoving: boolean;
  shaftMoving: boolean;
  sampleStatus: string;
  stageProgress: number;
}

export interface WorkingPrincipleStlViewerProps {
  /** Active stage index (0..5). */
  stageIndex: number;
  /** Whether continuous sequence playback is running. */
  isPlaying: boolean;
  /** Playback speed multiplier (0.5..2.0). */
  speed: number;
  /** Selected destination bin index (0..3 -> Bin 1..Bin 4). */
  selectedBinIndex: number;
  /** Monotonic trigger to replay current cycle cleanly from Stage 0. */
  replayToken: number;
  /** Fired when playback finishes Stage 6 (reset). */
  onSequenceComplete: () => void;
  /** Fired when playback auto-advances to a new stage index (0..5). */
  onStageAdvance: (nextStageIndex: number) => void;
  /** Throttled mechanical state readout callback. */
  onMechanicalState: (state: MechanicalStateReadout) => void;
  /** Callback when STL files are loaded or error out. */
  onLoadProgress?: (loaded: boolean, error?: string) => void;
  /** Optional external canvas container for the small synchronized 3D overview. */
  overviewCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const TRAPDOOR_HINGE_MM = new THREE.Vector3(0, -34.3, 319.7);
const LINK_TAB_PIVOT_MM = new THREE.Vector3(-12.3, -24.7, 304.2);
const _cadZAxis = new THREE.Vector3(0, 0, 1);
const _cadXAxis = new THREE.Vector3(1, 0, 0);
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpQuatA = new THREE.Quaternion();
const _tmpQuatB = new THREE.Quaternion();
const _highlightColor = new THREE.Color('#46b980');
const _targetBinColor = new THREE.Color('#6fe0a8');

const ILLUSTRATIVE_GEAR_MULT = {
  compound_gear_B: -1.9,
  compound_gear_A: 3.5,
  motor_pinion: -7.2,
} as const;

const ROTATING_CAROUSEL_IDS = new Set([
  'platform',
  'bin_1',
  'bin_2',
  'bin_3',
  'bin_4',
  'center_rod_1',
  'center_rod_2',
  'center_rod_3_gear',
]);

const GEAR_IDS: ReadonlyArray<keyof typeof ILLUSTRATIVE_GEAR_MULT> = [
  'compound_gear_B',
  'compound_gear_A',
  'motor_pinion',
];

function computeTargetCarouselDeg(binIndex: number, currentDeg: number): number {
  const targetNorm = (((270 - binIndex * 90) % 360) + 360) % 360;
  const currentNorm = ((currentDeg % 360) + 360) % 360;
  let delta = targetNorm - currentNorm;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return currentDeg + delta;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface StageCameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

// Camera presets in normalized Three.js Y-up units (assembly height ≈ 2.25m, resting on y=0)
const STAGE_CAMERAS: readonly StageCameraPreset[] = [
  { pos: [1.65, 2.38, 1.95], target: [0.0, 1.85, 0.25] }, // 0: Input (Hopper)
  { pos: [1.45, 1.92, 1.75], target: [0.0, 1.56, 0.26] }, // 1: Holding (Trapdoor & link)
  { pos: [2.25, 1.65, 2.15], target: [0.0, 0.78, 0.0] },  // 2: Destination selection (4 bins)
  { pos: [2.15, 2.22, 2.05], target: [0.0, 1.18, 0.0] },  // 3: Carousel + gear train
  { pos: [1.55, 1.62, 1.85], target: [0.0, 1.25, 0.24] }, // 4: Discharge (trapdoor drop)
  { pos: [2.45, 1.85, 2.45], target: [0.0, 1.05, 0.0] },  // 5: Reset (full system)
];

const OVERVIEW_CAM_POS = new THREE.Vector3(2.95, 2.25, 2.95);
const OVERVIEW_CAM_TARGET = new THREE.Vector3(0, 1.08, 0);

interface BuiltPartRef {
  cfg: StlPartConfig;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  origPos: THREE.Vector3;
  origQuat: THREE.Quaternion;
  origColor: THREE.Color;
  origOpacity: number;
  origTransparent: boolean;
}

export const WorkingPrincipleStlViewer: React.FC<WorkingPrincipleStlViewerProps> = ({
  stageIndex,
  isPlaying,
  speed,
  selectedBinIndex,
  replayToken,
  onSequenceComplete,
  onStageAdvance,
  onMechanicalState,
  onLoadProgress,
  overviewCanvasRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    stageIndex,
    isPlaying,
    speed,
    selectedBinIndex,
    onSequenceComplete,
    onStageAdvance,
    onMechanicalState,
    onLoadProgress,
  });
  propsRef.current = {
    stageIndex,
    isPlaying,
    speed,
    selectedBinIndex,
    onSequenceComplete,
    onStageAdvance,
    onMechanicalState,
    onLoadProgress,
  };

  const userInteractingRef = useRef(false);
  const lastStageForCamRef = useRef(-1);
  const stageElapsedRef = useRef(0);
  const prevStageRef = useRef(stageIndex);
  const prevReplayTokenRef = useRef(replayToken);
  const carouselAngleRef = useRef(0);
  const trapdoorAngleRef = useRef(0);
  const gearBaseDegRef = useRef(0);
  const settledBinIndexRef = useRef<number | null>(null);
  const prevSelectedBinRef = useRef(selectedBinIndex);
  const camGoalPosRef = useRef(new THREE.Vector3(...STAGE_CAMERAS[0].pos));
  const camGoalTargetRef = useRef(new THREE.Vector3(...STAGE_CAMERAS[0].target));
  const camTransitionActiveRef = useRef(true);

  useEffect(() => {
    if (prevStageRef.current !== stageIndex) {
      prevStageRef.current = stageIndex;
      stageElapsedRef.current = 0;
      if (stageIndex === 0) {
        settledBinIndexRef.current = null;
      }
      const preset = STAGE_CAMERAS[Math.max(0, Math.min(5, stageIndex))];
      camGoalPosRef.current.set(...preset.pos);
      camGoalTargetRef.current.set(...preset.target);
      camTransitionActiveRef.current = true;
    }
  }, [stageIndex]);

  useEffect(() => {
    if (prevSelectedBinRef.current !== selectedBinIndex) {
      prevSelectedBinRef.current = selectedBinIndex;
      if (stageIndex === 4) {
        // Re-align carousel and replay discharge cleanly when bin changes during Stage 5
        stageElapsedRef.current = 0;
        settledBinIndexRef.current = null;
      }
    }
  }, [selectedBinIndex, stageIndex]);

  useEffect(() => {
    if (prevReplayTokenRef.current !== replayToken) {
      prevReplayTokenRef.current = replayToken;
      stageElapsedRef.current = 0;
      trapdoorAngleRef.current = 0;
      settledBinIndexRef.current = null;
      const preset = STAGE_CAMERAS[0];
      camGoalPosRef.current.set(...preset.pos);
      camGoalTargetRef.current.set(...preset.target);
      camTransitionActiveRef.current = true;
    }
  }, [replayToken]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch {
      propsRef.current.onLoadProgress?.(false, 'WebGL is unavailable in this browser.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(container.clientWidth, 320);
    const initH = Math.max(container.clientHeight, 260);
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090e12');
    scene.fog = new THREE.Fog('#090e12', 6.5, 16);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Balanced warm/cool studio lighting
    const hemi = new THREE.HemisphereLight('#c4dce6', '#162028', 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff5e6', 1.85);
    key.position.set(3.8, 5.5, 4.2);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 14;
      key.shadow.camera.left = -2.4;
      key.shadow.camera.right = 2.4;
      key.shadow.camera.top = 2.8;
      key.shadow.camera.bottom = -1.2;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const fill = new THREE.DirectionalLight('#90cbb2', 0.72);
    fill.position.set(-4.2, 2.2, -2.5);
    scene.add(fill);

    const rim = new THREE.DirectionalLight('#d8f7e8', 0.82);
    rim.position.set(0.2, 3.8, -4.8);
    scene.add(rim);

    // Subtle technical floor grid
    const grid = new THREE.GridHelper(6, 20, '#234a39', '#14221c');
    grid.position.y = 0;
    scene.add(grid);

    const detailCamera = new THREE.PerspectiveCamera(34, initW / initH, 0.05, 30);
    detailCamera.position.set(...STAGE_CAMERAS[0].pos);

    const overviewCamera = new THREE.PerspectiveCamera(36, 16 / 10, 0.05, 30);
    overviewCamera.position.copy(OVERVIEW_CAM_POS);
    overviewCamera.lookAt(OVERVIEW_CAM_TARGET);

    const controls = new OrbitControls(detailCamera, renderer.domElement);
    controls.target.set(...STAGE_CAMERAS[0].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.9;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const onControlStart = () => {
      userInteractingRef.current = true;
      camTransitionActiveRef.current = false;
    };
    const onControlEnd = () => {
      userInteractingRef.current = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Generic sample object (neutral geometric cube token — zero waste-recognition claims)
    const sampleGeo = new THREE.BoxGeometry(28, 24, 24);
    const sampleMat = new THREE.MeshStandardMaterial({
      color: '#46b980',
      emissive: '#1e6e48',
      emissiveIntensity: 0.35,
      metalness: 0.15,
      roughness: 0.36,
    });
    const sampleMesh = new THREE.Mesh(sampleGeo, sampleMat);
    sampleMesh.name = 'WP_Generic_Sample_Object';
    sampleMesh.castShadow = true;
    sampleMesh.visible = true;

    const rootGroup = new THREE.Group();
    const cadGroup = new THREE.Group();
    cadGroup.rotation.x = -Math.PI / 2; // Native CAD Z-up -> Three.js Y-up
    cadGroup.scale.setScalar(0.001); // mm -> m
    rootGroup.add(cadGroup);
    scene.add(rootGroup);

    const builtParts = new Map<string, BuiltPartRef>();
    const disposables: Array<() => void> = [];
    let isDisposed = false;
    let assemblyLoaded = false;
    let frameId = 0;
    let lastTime = performance.now();
    let lastTelemetryPush = 0;

    // Load all 23 unique STL geometries via shared cache
    const manifest = STL_MODEL_MANIFEST['waste-sorter'];
    const uniqueFiles = Array.from(new Set(manifest.parts.map((p) => p.file)));
    Promise.all(uniqueFiles.map((f) => loadCachedStlMetrics(f)))
      .then((metricsList) => {
        if (isDisposed) return;
        const map = new Map<string, ParsedStlMetrics>();
        for (const m of metricsList) map.set(m.file, m);

        const tmpMat4 = new THREE.Matrix4();
        const tmpQuat = new THREE.Quaternion();

        for (const partCfg of manifest.parts) {
          const m = map.get(partCfg.file);
          if (!m) continue;

          const isPanel = partCfg.file.startsWith('panel_');
          const baseOpacity = isPanel ? 0.14 : 1;
          const isTransparent = isPanel;

          const mat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(partCfg.material.color),
            metalness: partCfg.material.metalness ?? 0.35,
            roughness: partCfg.material.roughness ?? 0.45,
            transparent: isTransparent,
            opacity: baseOpacity,
            depthWrite: !isTransparent,
            side: isPanel ? THREE.DoubleSide : THREE.FrontSide,
          });
          disposables.push(() => mat.dispose());

          const mesh = new THREE.Mesh(m.geometry, mat);
          mesh.castShadow = !isPanel;
          mesh.receiveShadow = !isPanel;
          mesh.position.set(
            partCfg.cadPosition?.[0] ?? 0,
            partCfg.cadPosition?.[1] ?? 0,
            partCfg.cadPosition?.[2] ?? 0,
          );
          if (partCfg.cadRotationMatrix) {
            const rm = partCfg.cadRotationMatrix;
            tmpMat4.set(
              rm[0], rm[1], rm[2], 0,
              rm[3], rm[4], rm[5], 0,
              rm[6], rm[7], rm[8], 0,
              0, 0, 0, 1,
            );
            tmpQuat.setFromRotationMatrix(tmpMat4);
            mesh.quaternion.copy(tmpQuat);
          }

          cadGroup.add(mesh);
          builtParts.set(partCfg.id, {
            cfg: partCfg,
            mesh,
            origPos: mesh.position.clone(),
            origQuat: mesh.quaternion.clone(),
            origColor: mat.color.clone(),
            origOpacity: baseOpacity,
            origTransparent: isTransparent,
          });
        }

        cadGroup.add(sampleMesh);

        // Normalize & ground assembly to match ObjectStageSection dimensions
        rootGroup.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(rootGroup);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const normScale = 2.25 / maxDim;
        rootGroup.scale.setScalar(normScale);
        rootGroup.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(rootGroup);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        rootGroup.position.x -= center.x;
        rootGroup.position.z -= center.z;
        rootGroup.position.y -= scaledBox.min.y;
        rootGroup.updateMatrixWorld(true);

        assemblyLoaded = true;
        propsRef.current.onLoadProgress?.(true);
      })
      .catch((err) => {
        if (isDisposed) return;
        propsRef.current.onLoadProgress?.(
          false,
          err instanceof Error ? err.message : 'Unable to load STL assembly.',
        );
      });

    // Resize observer strictly tracks the detail viewport (deferred to rAF to avoid ResizeObserver loops)
    let resizeRafId = 0;
    let lastObsW = initW;
    let lastObsH = initH;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry || isDisposed) return;
      const w = Math.max(Math.round(entry.contentRect.width), 260);
      const h = Math.max(Math.round(entry.contentRect.height), 240);
      if (w === lastObsW && h === lastObsH) return;
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (isDisposed) return;
        lastObsW = w;
        lastObsH = h;
        renderer.setSize(w, h, false);
        detailCamera.aspect = w / h;
        detailCamera.updateProjectionMatrix();
      });
    });
    resizeObserver.observe(container);

    // Software-WebGL-safe frame pacing helper
    const scheduleNext = (cb: () => void) => {
      if (isDisposed) return;
      if (isSoftwareGl) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 65);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = requestAnimationFrame(cb);
      }
    };

    const tick = () => {
      if (isDisposed) return;
      const now = performance.now();
      const rawDt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const { stageIndex: sIdx, isPlaying: playing, speed: spd, selectedBinIndex: targetBin } = propsRef.current;
      const stageSpec = WORKING_PRINCIPLE_STAGES[Math.max(0, Math.min(5, sIdx))];

      // Compute target carousel angle for selected bin (Bin 1..4 at 90° spacing under 270° chute)
      const desiredCarouselDeg = computeTargetCarouselDeg(targetBin, carouselAngleRef.current);
      const prevCarouselDeg = carouselAngleRef.current;
      const carouselDiffForStage5 = desiredCarouselDeg - carouselAngleRef.current;
      const waitingForAlignmentInStage5 = sIdx === 4 && Math.abs(carouselDiffForStage5) > 0.6;

      // Advance stage timer (gate Stage 5 timer until carousel is aligned under Hopper)
      const dtSim = rawDt * spd;
      if (!waitingForAlignmentInStage5) {
        if (playing) {
          stageElapsedRef.current += dtSim;
        } else {
          // Gentle local preview progress so even paused manual inspection displays the stage clearly
          stageElapsedRef.current = Math.min(stageElapsedRef.current + rawDt * 0.9, stageSpec.durationSec);
        }
      }
      const p = THREE.MathUtils.clamp(stageElapsedRef.current / stageSpec.durationSec, 0, 1);

      const holdZMm = getChuteHoldZMm('working_principle');
      let gearMoving = false;
      let shaftMoving = false;
      let trapdoorStatus: MechanicalStateReadout['trapdoorStatus'] = 'Closed';
      let sampleStatus = 'Held above trapdoor';
      let sampleZMm = holdZMm;
      let sampleVisible = true;
      let dropFallT: number | null = null;
      let activeSettledBin: number | null = null;

      if (sIdx === 0) {
        // STAGE 1: INPUT — Sample enters Hopper.stl
        settledBinIndexRef.current = null;
        trapdoorAngleRef.current = THREE.MathUtils.damp(trapdoorAngleRef.current, 0, 8, rawDt);
        trapdoorStatus = 'Closed';
        const dropT = Math.min(p / 0.85, 1);
        const eased = 1 - Math.pow(1 - dropT, 2);
        sampleZMm = THREE.MathUtils.lerp(HOPPER_ENTRY_Z_MM, holdZMm, eased);
        sampleStatus = dropT < 1 ? 'Entering Hopper.stl' : 'Arrived above closed trapdoor';
      } else if (sIdx === 1) {
        // STAGE 2: HOLDING — Held above closed trapdoor
        settledBinIndexRef.current = null;
        trapdoorAngleRef.current = THREE.MathUtils.damp(trapdoorAngleRef.current, 0, 8, rawDt);
        trapdoorStatus = 'Closed';
        sampleZMm = holdZMm;
        sampleStatus = 'Held on closed _trapdoor.stl';
      } else if (sIdx === 2) {
        // STAGE 3: DESTINATION SELECTION — Held & interlocked while user picks Bin 1..4
        settledBinIndexRef.current = null;
        trapdoorAngleRef.current = THREE.MathUtils.damp(trapdoorAngleRef.current, 0, 8, rawDt);
        trapdoorStatus = 'Interlocked Closed';
        sampleZMm = holdZMm;
        sampleStatus = `Held · Target set to Bin ${targetBin + 1}`;
      } else if (sIdx === 3) {
        // STAGE 4: CAROUSEL POSITIONING — Rotate shaft, gears, platform & 4 bins toward target
        settledBinIndexRef.current = null;
        trapdoorAngleRef.current = THREE.MathUtils.damp(trapdoorAngleRef.current, 0, 10, rawDt);
        const diff = desiredCarouselDeg - carouselAngleRef.current;
        if (Math.abs(diff) > 0.35) {
          const stepRate = 110 * spd * rawDt;
          const step = Math.sign(diff) * Math.min(Math.abs(diff), stepRate);
          carouselAngleRef.current += step;
          gearBaseDegRef.current += step;
          gearMoving = true;
          shaftMoving = true;
          trapdoorStatus = 'Interlocked Closed';
          sampleStatus = `Held · Indexing to Bin ${targetBin + 1}`;
        } else {
          carouselAngleRef.current = desiredCarouselDeg;
          trapdoorStatus = 'Closed';
          sampleStatus = `Aligned over Bin ${targetBin + 1}`;
        }
        sampleZMm = holdZMm;
      } else if (sIdx === 4) {
        // STAGE 5: DISCHARGE — Ensure target bin is aligned, then open trapdoor & drop inside bin cavity
        if (waitingForAlignmentInStage5) {
          trapdoorAngleRef.current = THREE.MathUtils.damp(trapdoorAngleRef.current, 0, 12, rawDt);
          const stepRate = 135 * Math.max(spd, 1) * rawDt;
          const step = Math.sign(carouselDiffForStage5) * Math.min(Math.abs(carouselDiffForStage5), stepRate);
          carouselAngleRef.current += step;
          gearBaseDegRef.current += carouselAngleRef.current - prevCarouselDeg;
          gearMoving = true;
          shaftMoving = true;
          trapdoorStatus = 'Interlocked Closed';
          sampleZMm = holdZMm;
          sampleStatus = `Aligning Bin ${targetBin + 1} beneath chute`;
        } else {
          carouselAngleRef.current = desiredCarouselDeg;
          const openT = THREE.MathUtils.clamp(p / 0.36, 0, 1);
          trapdoorAngleRef.current = THREE.MathUtils.lerp(0, 60, openT);
          trapdoorStatus = openT < 0.96 ? 'Opening' : 'Open';
          if (p >= 0.24) {
            const fallT = THREE.MathUtils.clamp((p - 0.24) / 0.68, 0, 1);
            dropFallT = fallT;
            if (fallT >= 1) {
              settledBinIndexRef.current = targetBin;
              activeSettledBin = targetBin;
              sampleStatus = `Settled inside Bin ${targetBin + 1}`;
            } else {
              sampleStatus = `Dropping into Bin ${targetBin + 1}`;
            }
          } else {
            sampleZMm = holdZMm;
            sampleStatus = 'Releasing from _trapdoor.stl';
          }
        }
      } else {
        // STAGE 6: RESET — Close trapdoor while discharged sample remains visibly resting inside target bin
        const closeT = THREE.MathUtils.clamp(p / 0.6, 0, 1);
        trapdoorAngleRef.current = THREE.MathUtils.lerp(60, 0, closeT);
        trapdoorStatus = closeT < 0.96 ? 'Closing' : 'Closed';
        if (settledBinIndexRef.current === null) {
          carouselAngleRef.current = desiredCarouselDeg;
          settledBinIndexRef.current = targetBin;
        }
        activeSettledBin = settledBinIndexRef.current;
        sampleVisible = true;
        sampleStatus = `Inside Bin ${(activeSettledBin ?? targetBin) + 1} · Standby`;
      }

      // Advance automatic stage playback cleanly
      if (playing && p >= 1 && !waitingForAlignmentInStage5) {
        const carouselSettled =
          sIdx !== 3 || Math.abs(desiredCarouselDeg - carouselAngleRef.current) <= 0.6;
        if (carouselSettled) {
          stageElapsedRef.current = 0;
          if (sIdx < WORKING_PRINCIPLE_STAGES.length - 1) {
            propsRef.current.onStageAdvance(sIdx + 1);
          } else {
            propsRef.current.onSequenceComplete();
          }
        }
      }

      // Apply real CAD transforms to loaded STL meshes
      if (assemblyLoaded) {
        const carRad = THREE.MathUtils.degToRad(carouselAngleRef.current);
        const tdRad = THREE.MathUtils.degToRad(trapdoorAngleRef.current);
        const highlightSet = new Set(stageSpec.highlightPartIds);
        const targetBinPartId = `bin_${targetBin + 1}`;

        for (const [id, ref] of builtParts.entries()) {
          // 1. Carousel + Bins + Central Shaft
          if (ROTATING_CAROUSEL_IDS.has(id)) {
            _tmpQuatA.setFromAxisAngle(_cadZAxis, carRad);
            ref.mesh.quaternion.copy(_tmpQuatA).multiply(ref.origQuat);
            _tmpVecA.copy(ref.origPos).applyQuaternion(_tmpQuatA);
            ref.mesh.position.copy(_tmpVecA);
          }

          // 2. Top-Mounted Gear Train (about each gear's own shaft center)
          if (GEAR_IDS.includes(id as keyof typeof ILLUSTRATIVE_GEAR_MULT)) {
            const mult = ILLUSTRATIVE_GEAR_MULT[id as keyof typeof ILLUSTRATIVE_GEAR_MULT];
            _tmpQuatA.setFromAxisAngle(_cadZAxis, THREE.MathUtils.degToRad(gearBaseDegRef.current * mult));
            ref.mesh.quaternion.copy(_tmpQuatA).multiply(ref.origQuat);
          }

          // 3. Hinged Trapdoor around hinge_pin 3mm.stl axis (Y=-34.3, Z=319.7 mm)
          if (id === '_trapdoor') {
            _tmpQuatB.setFromAxisAngle(_cadXAxis, tdRad);
            ref.mesh.quaternion.copy(_tmpQuatB).multiply(ref.origQuat);
            _tmpVecA.copy(ref.origPos).sub(TRAPDOOR_HINGE_MM).applyQuaternion(_tmpQuatB).add(TRAPDOOR_HINGE_MM);
            ref.mesh.position.copy(_tmpVecA);
          }

          // 4. Link Bar pinned to trapdoor clevis tab
          if (id === 'link_bar') {
            _tmpQuatB.setFromAxisAngle(_cadXAxis, tdRad);
            _tmpVecB.copy(LINK_TAB_PIVOT_MM).sub(TRAPDOOR_HINGE_MM).applyQuaternion(_tmpQuatB).add(TRAPDOOR_HINGE_MM);
            _tmpQuatA.setFromAxisAngle(_cadXAxis, -tdRad * 0.28);
            ref.mesh.quaternion.copy(_tmpQuatA).multiply(ref.origQuat);
            _tmpVecA.copy(ref.origPos).sub(LINK_TAB_PIVOT_MM).applyQuaternion(_tmpQuatA).add(_tmpVecB);
            ref.mesh.position.copy(_tmpVecA);
          }

          // 5. Stage highlight & selected target bin emphasis
          const isTargetBin = id === targetBinPartId && sIdx >= 2;
          const isStageHighlighted = highlightSet.has(id);
          const mat = ref.mesh.material;

          if (isTargetBin) {
            mat.color.copy(ref.origColor).lerp(_targetBinColor, 0.42);
            mat.emissive.copy(_highlightColor);
            mat.emissiveIntensity = 0.28;
          } else if (isStageHighlighted) {
            mat.color.copy(ref.origColor).lerp(_highlightColor, 0.28);
            mat.emissive.copy(_highlightColor);
            mat.emissiveIntensity = 0.16;
          } else {
            mat.color.copy(ref.origColor);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }
        }

        // Generic sample object positioned from chute hold down into live transformed target bin interior
        sampleMesh.visible = sampleVisible;
        if (activeSettledBin !== null) {
          const settledRef = builtParts.get(`bin_${activeSettledBin + 1}`);
          if (settledRef) {
            const { localFloorRest } = computeBinLocalLandingTargets('working_principle');
            binLocalToCadPoint(settledRef.mesh, localFloorRest, _tmpVecA);
            sampleMesh.position.copy(_tmpVecA);
            // Align 24mm side radially and 28mm side tangentially inside the bin sector
            _tmpQuatA.setFromAxisAngle(_cadZAxis, Math.PI / 2);
            sampleMesh.quaternion.copy(settledRef.mesh.quaternion).multiply(_tmpQuatA);
          }
        } else if (dropFallT !== null) {
          const targetBinRef = builtParts.get(`bin_${targetBin + 1}`);
          if (targetBinRef) {
            evaluateChuteToBinDrop(targetBinRef.mesh, 'working_principle', dropFallT, _tmpVecA);
            sampleMesh.position.copy(_tmpVecA);
            const orientT = THREE.MathUtils.clamp((dropFallT - 0.25) / 0.35, 0, 1);
            _tmpQuatA.setFromAxisAngle(_cadZAxis, Math.PI / 2);
            _tmpQuatB.copy(targetBinRef.mesh.quaternion).multiply(_tmpQuatA);
            sampleMesh.quaternion.identity().slerp(_tmpQuatB, orientT);
          }
        } else {
          sampleMesh.position.set(CHUTE_HOLD_X_MM, CHUTE_HOLD_Y_MM, sampleZMm);
          sampleMesh.rotation.set(0, 0, sIdx === 0 ? p * 0.5 : 0);
        }
      }

      // Smooth damped camera transition to active stage focal angle
      if (camTransitionActiveRef.current && !userInteractingRef.current) {
        const k = isSoftwareGl ? 1 : 1 - Math.exp(-5.5 * rawDt);
        detailCamera.position.lerp(camGoalPosRef.current, k);
        controls.target.lerp(camGoalTargetRef.current, k);
        if (detailCamera.position.distanceTo(camGoalPosRef.current) < 0.015) {
          detailCamera.position.copy(camGoalPosRef.current);
          controls.target.copy(camGoalTargetRef.current);
          camTransitionActiveRef.current = false;
        }
      }
      controls.update();

      // Render small synchronized 3D overview first onto companion 2D canvas (single WebGL context, single detail pass)
      const ovCanvas = overviewCanvasRef.current;
      const vpW = Math.max(renderer.domElement.clientWidth, 1);
      const vpH = Math.max(renderer.domElement.clientHeight, 1);
      if (ovCanvas && ovCanvas.clientWidth > 0 && ovCanvas.clientHeight > 0) {
        const ovW = Math.round(ovCanvas.clientWidth);
        const ovH = Math.round(ovCanvas.clientHeight);
        if (ovCanvas.width !== ovW || ovCanvas.height !== ovH) {
          ovCanvas.width = ovW;
          ovCanvas.height = ovH;
        }
        const ctx = ovCanvas.getContext('2d');
        if (ctx) {
          const drawW = Math.min(ovW, vpW);
          const drawH = Math.min(ovH, vpH);
          overviewCamera.aspect = drawW / Math.max(drawH, 1);
          overviewCamera.updateProjectionMatrix();

          renderer.setScissorTest(true);
          renderer.setViewport(0, 0, drawW, drawH);
          renderer.setScissor(0, 0, drawW, drawH);
          renderer.render(scene, overviewCamera);
          renderer.setScissorTest(false);

          const dpr = renderer.getPixelRatio();
          const srcY = renderer.domElement.height - Math.round(drawH * dpr);
          ctx.clearRect(0, 0, ovW, ovH);
          ctx.drawImage(
            renderer.domElement,
            0,
            Math.max(0, srcY),
            Math.round(drawW * dpr),
            Math.round(drawH * dpr),
            0,
            0,
            ovW,
            ovH,
          );
        }
      }

      // Render primary detailed viewport pass once
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, vpW, vpH);
      renderer.render(scene, detailCamera);

      // Throttled telemetry emission (~8Hz) to keep React ultra-fast
      if (now - lastTelemetryPush > 120) {
        lastTelemetryPush = now;
        const normDeg = (((Math.round(carouselAngleRef.current) % 360) + 360) % 360);
        const alignedIdx = Math.round(((270 - normDeg + 360) % 360) / 90) % 4;
        propsRef.current.onMechanicalState({
          carouselAngleDeg: normDeg,
          targetAngleDeg: (((270 - targetBin * 90) % 360) + 360) % 360,
          alignedBinIndex: alignedIdx,
          trapdoorAngleDeg: Number(trapdoorAngleRef.current.toFixed(1)),
          trapdoorStatus,
          gearTrainMoving: gearMoving,
          shaftMoving,
          sampleStatus,
          stageProgress: p,
        });
      }

      // Ensure stage camera preset re-syncs only if props changed before mount
      if (lastStageForCamRef.current !== sIdx) {
        lastStageForCamRef.current = sIdx;
      }

      scheduleNext(tick);
    };

    scheduleNext(tick);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(resizeRafId);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      for (const d of disposables) d();
      sampleGeo.dispose();
      sampleMat.dispose();
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [overviewCanvasRef]);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full overflow-hidden" />;
};
