import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  STL_MODEL_MANIFEST,
  WasteSorterSubsystemId,
} from '../../config/stlModels';
import {
  LoadedStlAssembly,
  LoadedStlPart,
  loadStlAssembly,
  StlPartError,
} from '../../utils/stlModelLoader';
import {
  binLocalToCadPoint,
  CHUTE_HOLD_X_MM,
  CHUTE_HOLD_Y_MM,
  computeBinLocalLandingTargets,
  evaluateChuteToBinDrop,
  getChuteHoldZMm,
  HOPPER_ENTRY_Z_MM,
} from '../../utils/wasteBinLanding';

export type StlViewMode = 'assembly' | 'components';

export type StlShellViewMode = 'external' | 'internal';

export type StlCameraPreset =
  | 'iso'
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'gearbox'
  | 'fit';

export interface StlLoadStatus {
  phase: 'loading' | 'ready' | 'partial' | 'error';
  loadedCount: number;
  totalCount: number;
  currentFile: string;
  loadedFiles: string[];
  errors: StlPartError[];
  triangleCounts: Record<string, number>;
  fileDimsMm: Record<string, { x: number; y: number; z: number }>;
  cadSizeMm: { x: number; y: number; z: number };
  instanceCount: number;
}

export interface StlPinProjection {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

export type SampleObjectShape = 'cube' | 'cylinder' | 'packet' | 'sphere';

export type SimulatorStage =
  | 'standby'
  | 'waste_input'
  | 'inspection'
  | 'classification'
  | 'positioning'
  | 'discharge'
  | 'complete'
  | 'paused'
  | 'estopped';

export type TrapdoorSimState = 'closed' | 'interlocked' | 'opening' | 'open' | 'closing';

export interface SimulatorEvent {
  id: number;
  stage: string;
  severity: 'info' | 'active' | 'warning' | 'fault';
  message: string;
  timeSec: number;
}

export interface SimulatedSensors {
  camera: string;
  moisture: string;
  metal: string;
}

export interface StlMotionConfig {
  /** Whether the automated mechanical cycle is currently running. */
  playing: boolean;
  /** Playback speed multiplier (0.25x - 3.0x). */
  speed: number;
  /** Enable central shaft & 4-bin carousel rotation (CAD Z axis at 0,0). */
  shaftCarouselEnabled: boolean;
  /** Enable top-mounted gear train rotation (illustrative alternating meshing directions). */
  gearTrainEnabled: boolean;
  /** Enable hinged trapdoor & link bar animation (CAD X axis at Y=-34.30, Z=319.70 mm). */
  trapdoorEnabled: boolean;
  /** Enable optional visual waste-drop item through stationary Hopper.stl. */
  dropEnabled: boolean;
  /** Configurable indexing angle step in degrees (simulation assumption, default 90°). */
  indexStepDeg: number;
  /** Configurable trapdoor max opening angle in degrees (default 60°, safe clearance above bins). */
  trapdoorLimitDeg: number;
  /** Generic sample object shape used inside the operating simulator. */
  sampleObjectShape?: SampleObjectShape;
  /** Currently selected destination bin index (0..3 -> Bin 1..Bin 4). */
  selectedBinIndex?: number;
}

export interface StlMotionTelemetry {
  phase: 'idle' | 'indexing' | 'opening' | 'dropping' | 'closing';
  cycleStage: SimulatorStage;
  pausedFromStage: SimulatorStage | null;
  carouselAngleDeg: number;
  carouselTargetDeg: number;
  trapdoorAngleDeg: number;
  trapdoorState: TrapdoorSimState;
  interlockEngaged: boolean;
  pinionAngleDeg: number;
  activeDropBinIndex: number; // 0..3 matching Bin 1..Bin 4
  selectedBinIndex: number; // 0..3 manually selected destination
  sampleObjectShape: SampleObjectShape;
  cycleCount: number;
  simDurationSec: number;
  simulatedSensors: SimulatedSensors | null;
}

export type SectionPlaneMode = 'off' | 'horizontal_z' | 'vertical_x' | 'vertical_y' | 'angled';

export interface CadPointMm {
  x: number;
  y: number;
  z: number;
  partId?: string;
  file?: string;
}

export interface MeasurementState {
  pointA: CadPointMm | null;
  pointB: CadPointMm | null;
  distanceMm: number | null;
  dxMm: number | null;
  dyMm: number | null;
  dzMm: number | null;
}

export interface InspectionConfig {
  /** Active point-to-point 3D measurement picking mode. */
  measureMode: boolean;
  /** Toggle subtle engineering millimeter grid on the CAD Z=0 base plane. */
  showEngineeringGrid: boolean;
  /** Toggle CAD-space XYZ axis indicator triad (X red, Y green, Z blue). */
  showAxes: boolean;
  /** Cross-section clipping plane orientation. */
  sectionMode: SectionPlaneMode;
  /** Clipping plane position offset in millimeters (CAD space). */
  sectionOffsetMm: number;
  /** Optional angle in degrees for 'angled' cross-section mode (0..180). */
  sectionAngleDeg: number;
  /** Flip clipped half-space direction. */
  sectionFlip: boolean;
  /** Show translucent guide quad visualizing the active clipping plane. */
  showSectionPlaneHelper: boolean;
}

export interface WasteSorterStlCanvasHandle {
  resetView: () => void;
  fitToScreen: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setCameraPreset: (preset: StlCameraPreset) => void;
  focusPart: (partId: string) => void;
  /** Mechanical motion imperative controls (zero canvas teardown, single loop). */
  stepMotionForward: () => void;
  stepMotionBackward: () => void;
  resetMotion: () => void;
  moveCarouselToBin: (binIndex: number) => void;
  stepCarouselBy: (deltaDeg: number) => void;
  setTrapdoorTarget: (openFraction: number) => void;
  triggerWasteDrop: () => void;
  /** 6-stage Operating Simulator imperative controls. */
  startOperatingCycle: (targetBinIndex: number, shape: SampleObjectShape) => void;
  pauseOperatingCycle: () => void;
  resumeOperatingCycle: () => void;
  emergencyStopSimulation: () => void;
  setSampleObjectShape: (shape: SampleObjectShape) => void;
  /** Clear point-to-point measurement markers & line. */
  clearMeasurement: () => void;
}

export type ExplodeGroupId =
  | 'frame'
  | 'rods'
  | 'panels'
  | 'shaft'
  | 'carousel'
  | 'gearbox'
  | 'hopper'
  | 'linkage'
  | 'unidentified';

export interface WasteSorterStlCanvasProps {
  /** 'assembly' displays assembly_preview.stl; 'components' displays all 50 individual STL instances. */
  viewMode?: StlViewMode;
  /** 'external' shows full enclosure panels; 'internal' hides outer shroud panels to expose internal mechanisms. */
  shellViewMode?: StlShellViewMode;
  /** Target exploded separation amount (0 = assembled, 1 = fully exploded along CAD axes). */
  explodeAmount?: number;
  /** Optional per-group exploded distance overrides (0..1) combined cleanly with global explodeAmount. */
  explodeGroupAmounts?: Partial<Record<ExplodeGroupId, number>>;
  /** When set, isolates strictly this single STL part instance in the viewport. */
  isolatedPartId?: string | null;
  /** When true, renders surrounding/unselected parts as translucent ghosted shells. */
  ghostedSurrounding?: boolean;
  /** Active illustrative assembly sequence step (1..7, null = sequence inactive / normal view). */
  assemblySequenceStep?: number | null;
  /** Optional engineering inspection mode configuration (measurement, clipping, grid, axes). */
  inspectionConfig?: InspectionConfig;
  /** Optional manual reduced-motion mode override disabling animated easing/transitions. */
  reducedMotionOverride?: boolean;
  /** Automatic slow turntable orbit (pauses automatically while user interacts). */
  autoRotate?: boolean;
  /** Subsystem visibility toggles (applies in 'components' mode). */
  visibleSubsystems?: Partial<Record<WasteSorterSubsystemId, boolean>>;
  /** Optional list of individual STL filenames to hide across all their instances. */
  hiddenFiles?: readonly string[];
  /** Currently selected individual STL part id for highlight. */
  selectedPartId?: string | null;
  /** Currently hovered individual STL part id for subtle highlight. */
  hoveredPartId?: string | null;
  /** Restrict loaded parts to specific subsystems (e.g. carousel view). */
  onlySubsystems?: readonly WasteSorterSubsystemId[];
  /** Enable/disable interactive wheel zoom (disable inside hero so page scrolling is unaffected). */
  allowWheelZoom?: boolean;
  /** Enable/disable panning (enabled by default in CAD viewer). */
  allowPan?: boolean;
  /** Enable/disable touch drag rotation. */
  allowTouchDrag?: boolean;
  /** Enable raycast click/hover selection directly on real STL meshes. */
  allowSelection?: boolean;
  /** Render transparent canvas background so parent studio glow shows through. */
  transparentBackground?: boolean;
  /** Initial orbit angle around Y in degrees. */
  initialAzimuthDeg?: number;
  /** Rotation in degrees for the rotating carousel group (used in CarouselShowcaseSection). */
  carouselRotationDeg?: number;
  /** Optional list of representative part IDs whose 3D screen positions should be projected for labels. */
  labelPartIds?: readonly string[];
  /** Optional mechanical motion simulation configuration (only active when provided). */
  motionConfig?: StlMotionConfig;
  /** Throttled readout callback reporting live mechanical motion telemetry. */
  onMotionTelemetry?: (telemetry: StlMotionTelemetry) => void;
  /** Reliable monotonic event emitter for the Operating Simulator log. */
  onSimEvent?: (event: SimulatorEvent) => void;
  /** Callback invoked when measurement endpoints change. */
  onMeasurementChange?: (state: MeasurementState) => void;
  /** Callback invoked with the exact CAD mm coordinate of a clicked surface point. */
  onInspectPoint?: (point: CadPointMm | null) => void;
  onSelectPart?: (partId: string | null) => void;
  onHoverPart?: (partId: string | null) => void;
  onProjectLabels?: (pins: StlPinProjection[]) => void;
  onAngleChange?: (deg: number) => void;
  onDraggingChange?: (dragging: boolean) => void;
  onLoadStatus?: (status: StlLoadStatus) => void;
  onWebGLUnavailable?: () => void;
  onContextLostChange?: (lost: boolean) => void;
}

const DEFAULT_SUBSYSTEMS: Record<WasteSorterSubsystemId, boolean> = {
  frame: true,
  rods_panels: true,
  hopper: true,
  carousel: true,
  shaft: true,
  gearbox: true,
  linkage: true,
  unidentified: true,
};

export const WASTE_SORTER_ENCLOSURE_PANEL_FILES: ReadonlySet<string> = new Set([
  'panel_bottom_FIXED_x3.stl',
  'panel_bottom_DOOR_x3.stl',
  'panel_top_x6.stl',
]);

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _highlightColor = new THREE.Color('#46b980');
const _hoverColor = new THREE.Color('#6fe0a8');
const _box3 = new THREE.Box3();
const _quatTmp = new THREE.Quaternion();
const _quatTmpB = new THREE.Quaternion();
const _cadZAxis = new THREE.Vector3(0, 0, 1);
const _cadXAxis = new THREE.Vector3(1, 0, 0);

// Verified CAD hinge & clevis coordinates (mm, native Z-up inside cadGroup)
const TRAPDOOR_HINGE_MM = new THREE.Vector3(0, -34.3, 319.7);
const LINK_TAB_PIVOT_MM = new THREE.Vector3(-12.3, -24.7, 304.2);
// Illustrative gear multipliers ONLY (tooth counts & exact ratios are NOT verified in STL repo)
const ILLUSTRATIVE_GEAR_MULT = {
  compound_gear_B: -1.9,
  compound_gear_A: 3.5,
  motor_pinion: -7.2,
} as const;
const DROP_BIN_COLORS = ['#46b980', '#b8a472', '#4ea1b8', '#7a8690'] as const;

function getPartExplodeGroup(part: LoadedStlPart): ExplodeGroupId {
  if (part.subsystem === 'rods_panels') {
    return part.file.startsWith('rod_') ? 'rods' : 'panels';
  }
  return (part.subsystem ?? 'frame') as ExplodeGroupId;
}

function getPartAssemblyStep(part: LoadedStlPart): number {
  const grp = getPartExplodeGroup(part);
  switch (grp) {
    case 'frame':
      return 1; // Base and frame
    case 'rods':
      return 2; // Structural rods
    case 'panels':
      return 3; // Enclosure panels
    case 'shaft':
    case 'unidentified': // pivot_pin sits beneath platform on base/shaft axis
      return 4; // Central shaft (+ unidentified pivot_pin)
    case 'carousel':
      return 5; // Carousel platform and bins
    case 'gearbox':
      return 6; // Gear train
    case 'hopper':
    case 'linkage':
      return 7; // Hopper, trapdoor, link_bar, hinge_pin
    default:
      return 7;
  }
}

const SAMPLE_SHAPE_LABELS: Record<SampleObjectShape, string> = {
  cube: 'Sample Cube',
  cylinder: 'Sample Cylinder',
  packet: 'Sample Packet',
  sphere: 'Sample Sphere',
};
const SIM_SENSOR_PRESETS: Record<SampleObjectShape, SimulatedSensors> = {
  cube: {
    camera: 'Generic cubic profile (SIMULATED)',
    moisture: 'Nominal dry state (SIMULATED)',
    metal: 'No metallic signal (SIMULATED)',
  },
  cylinder: {
    camera: 'Generic cylindrical profile (SIMULATED)',
    moisture: 'Nominal damp state (SIMULATED)',
    metal: 'No metallic signal (SIMULATED)',
  },
  packet: {
    camera: 'Generic flat packet profile (SIMULATED)',
    moisture: 'Nominal dry state (SIMULATED)',
    metal: 'Faint metallic profile (SIMULATED)',
  },
  sphere: {
    camera: 'Generic spherical profile (SIMULATED)',
    moisture: 'Nominal ambient state (SIMULATED)',
    metal: 'No metallic signal (SIMULATED)',
  },
};

function probeWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererString = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software Rasterizer|Microsoft Basic Render/i.test(
      rendererString,
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const WasteSorterStlCanvas = React.forwardRef<
  WasteSorterStlCanvasHandle,
  WasteSorterStlCanvasProps
>(
  (
    {
      viewMode = 'assembly',
      shellViewMode = 'external',
      explodeAmount = 0,
      explodeGroupAmounts,
      isolatedPartId = null,
      ghostedSurrounding = false,
      assemblySequenceStep = null,
      inspectionConfig,
      reducedMotionOverride = false,
      autoRotate = false,
      visibleSubsystems,
      hiddenFiles,
      selectedPartId = null,
      hoveredPartId = null,
      onlySubsystems,
      allowWheelZoom = true,
      allowPan = true,
      allowTouchDrag = true,
      allowSelection = true,
      transparentBackground = false,
      initialAzimuthDeg = 38,
      carouselRotationDeg = 0,
      labelPartIds,
      motionConfig,
      onMotionTelemetry,
      onSimEvent,
      onMeasurementChange,
      onInspectPoint,
      onSelectPart,
      onHoverPart,
      onProjectLabels,
      onAngleChange,
      onDraggingChange,
      onLoadStatus,
      onWebGLUnavailable,
      onContextLostChange,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    const stateRef = useRef({
      viewMode,
      shellViewMode,
      explodeAmount,
      explodeGroupAmounts,
      isolatedPartId,
      ghostedSurrounding,
      assemblySequenceStep,
      inspectionConfig,
      reducedMotionOverride,
      autoRotate,
      visibleSubsystems: { ...DEFAULT_SUBSYSTEMS, ...visibleSubsystems },
      hiddenFiles,
      selectedPartId,
      hoveredPartId,
      onlySubsystems,
      carouselRotationDeg,
      labelPartIds,
      motionConfig,
    });
    stateRef.current = {
      viewMode,
      shellViewMode,
      explodeAmount,
      explodeGroupAmounts,
      isolatedPartId,
      ghostedSurrounding,
      assemblySequenceStep,
      inspectionConfig,
      reducedMotionOverride,
      autoRotate,
      visibleSubsystems: { ...DEFAULT_SUBSYSTEMS, ...visibleSubsystems },
      hiddenFiles,
      selectedPartId,
      hoveredPartId,
      onlySubsystems,
      carouselRotationDeg,
      labelPartIds,
      motionConfig,
    };

    const callbacksRef = useRef({
      onMotionTelemetry,
      onSimEvent,
      onMeasurementChange,
      onInspectPoint,
      onSelectPart,
      onHoverPart,
      onProjectLabels,
      onAngleChange,
      onDraggingChange,
      onLoadStatus,
      onWebGLUnavailable,
      onContextLostChange,
    });
    callbacksRef.current = {
      onMotionTelemetry,
      onSimEvent,
      onMeasurementChange,
      onInspectPoint,
      onSelectPart,
      onHoverPart,
      onProjectLabels,
      onAngleChange,
      onDraggingChange,
      onLoadStatus,
      onWebGLUnavailable,
      onContextLostChange,
    };

    const requestRenderRef = useRef<(() => void) | null>(null);
    const applyVisualStateRef = useRef<(() => void) | null>(null);

    const apiRef = useRef<WasteSorterStlCanvasHandle>({
      resetView: () => {},
      fitToScreen: () => {},
      zoomIn: () => {},
      zoomOut: () => {},
      setCameraPreset: () => {},
      focusPart: () => {},
      stepMotionForward: () => {},
      stepMotionBackward: () => {},
      resetMotion: () => {},
      moveCarouselToBin: () => {},
      stepCarouselBy: () => {},
      setTrapdoorTarget: () => {},
      triggerWasteDrop: () => {},
      startOperatingCycle: () => {},
      pauseOperatingCycle: () => {},
      resumeOperatingCycle: () => {},
      emergencyStopSimulation: () => {},
      setSampleObjectShape: () => {},
      clearMeasurement: () => {},
    });

    useImperativeHandle(
      ref,
      () => ({
        resetView: () => apiRef.current.resetView(),
        fitToScreen: () => apiRef.current.fitToScreen(),
        zoomIn: () => apiRef.current.zoomIn(),
        zoomOut: () => apiRef.current.zoomOut(),
        setCameraPreset: (preset) => apiRef.current.setCameraPreset(preset),
        focusPart: (partId) => apiRef.current.focusPart(partId),
        stepMotionForward: () => apiRef.current.stepMotionForward(),
        stepMotionBackward: () => apiRef.current.stepMotionBackward(),
        resetMotion: () => apiRef.current.resetMotion(),
        moveCarouselToBin: (binIndex) => apiRef.current.moveCarouselToBin(binIndex),
        stepCarouselBy: (deltaDeg) => apiRef.current.stepCarouselBy(deltaDeg),
        setTrapdoorTarget: (openFraction) => apiRef.current.setTrapdoorTarget(openFraction),
        triggerWasteDrop: () => apiRef.current.triggerWasteDrop(),
        startOperatingCycle: (targetBinIndex, shape) =>
          apiRef.current.startOperatingCycle(targetBinIndex, shape),
        pauseOperatingCycle: () => apiRef.current.pauseOperatingCycle(),
        resumeOperatingCycle: () => apiRef.current.resumeOperatingCycle(),
        emergencyStopSimulation: () => apiRef.current.emergencyStopSimulation(),
        setSampleObjectShape: (shape) => apiRef.current.setSampleObjectShape(shape),
        clearMeasurement: () => apiRef.current.clearMeasurement(),
      }),
      [],
    );

    // Trigger scene updates whenever reactive visual props change (zero canvas teardown)
    useEffect(() => {
      applyVisualStateRef.current?.();
      requestRenderRef.current?.();
    }, [
      viewMode,
      shellViewMode,
      explodeAmount,
      explodeGroupAmounts,
      isolatedPartId,
      ghostedSurrounding,
      assemblySequenceStep,
      inspectionConfig,
      reducedMotionOverride,
      autoRotate,
      selectedPartId,
      hoveredPartId,
      carouselRotationDeg,
      visibleSubsystems,
      hiddenFiles,
      labelPartIds,
      motionConfig,
    ]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const { supported, isSoftwareGl } = probeWebGL();
      if (!supported) {
        callbacksRef.current.onWebGLUnavailable?.();
        return;
      }

      const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
      let prefersReducedMotion = motionMedia.matches;

      const initialWidth = Math.max(container.clientWidth, 260);
      const initialHeight = Math.max(container.clientHeight, 240);
      let cachedWidth = initialWidth;
      let cachedHeight = initialHeight;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: transparentBackground,
        });
      } catch {
        callbacksRef.current.onWebGLUnavailable?.();
        return;
      }

      renderer.setClearColor(0x08090d, transparentBackground ? 0 : 1);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initialWidth, initialHeight, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.localClippingEnabled = true;
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }

      const canvasEl = renderer.domElement;
      canvasEl.style.display = 'block';
      canvasEl.style.width = '100%';
      canvasEl.style.height = '100%';
      canvasEl.style.touchAction = allowTouchDrag ? 'none' : 'pan-y';
      canvasEl.setAttribute('aria-hidden', 'true');
      container.replaceChildren(canvasEl);

      const scene = new THREE.Scene();
      if (!transparentBackground) {
        scene.background = new THREE.Color(0x08090d);
        scene.fog = new THREE.FogExp2(0x08090d, 0.045);
      }

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const buildEnvironmentTexture = () => {
        const roomEnv = new RoomEnvironment();
        const rt = pmremGenerator.fromScene(roomEnv, 0.04);
        roomEnv.dispose();
        return rt;
      };

      let envRT = buildEnvironmentTexture();
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.85;

      // Balanced studio 3-point lighting with emerald rim
      const keyLight = new THREE.DirectionalLight(0xf6f9fc, 2.25);
      keyLight.position.set(3.6, 5.2, 3.8);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 14;
        keyLight.shadow.camera.left = -2.2;
        keyLight.shadow.camera.right = 2.2;
        keyLight.shadow.camera.top = 2.8;
        keyLight.shadow.camera.bottom = -1.2;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const hemiLight = new THREE.HemisphereLight(0xcddae2, 0x090b0f, 0.72);
      scene.add(hemiLight);

      const rimLight = new THREE.DirectionalLight(0x46b980, 1.15);
      rimLight.position.set(-3.8, 2.9, -3.5);
      scene.add(rimLight);

      const backFill = new THREE.DirectionalLight(0x9fb8c9, 0.55);
      backFill.position.set(0.5, 1.2, -4.0);
      scene.add(backFill);

      // Subtle grounded CAD floor grid & soft radial contact shadow
      const floorGroup = new THREE.Group();
      const shadowTex = createContactShadowTexture();
      const shadowPlaneGeo = new THREE.PlaneGeometry(2.6, 2.6);
      const shadowPlaneMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      });
      const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.001;
      floorGroup.add(shadowPlane);

      let gridHelper: THREE.GridHelper | null = null;
      if (!transparentBackground) {
        gridHelper = new THREE.GridHelper(4.8, 16, 0x26483a, 0x151b22);
        const gridMat = gridHelper.material;
        if (Array.isArray(gridMat)) {
          gridMat.forEach((m) => {
            m.transparent = true;
            m.opacity = 0.42;
          });
        } else {
          gridMat.transparent = true;
          gridMat.opacity = 0.42;
        }
        gridHelper.position.y = 0;
        floorGroup.add(gridHelper);
      }
      scene.add(floorGroup);

      // Framing constants updated once STL bounds load
      const baseTarget = new THREE.Vector3(0, 1.12, 0);
      let baseDistance = 4.15;
      const defaultAzimuthRad = THREE.MathUtils.degToRad(initialAzimuthDeg);
      const defaultPolarRad = 1.18;

      const camera = new THREE.PerspectiveCamera(
        initialWidth < 480 ? 44 : 36,
        initialWidth / initialHeight,
        0.05,
        40,
      );
      const _spherical = new THREE.Spherical(baseDistance, defaultPolarRad, defaultAzimuthRad);
      const _offset = new THREE.Vector3().setFromSpherical(_spherical);
      camera.position.copy(baseTarget).add(_offset);
      camera.lookAt(baseTarget);

      const controls = new OrbitControls(camera, canvasEl);
      controls.target.copy(baseTarget);
      controls.enableZoom = allowWheelZoom;
      controls.enablePan = allowPan;
      controls.screenSpacePanning = true;
      controls.enableRotate = true;
      controls.zoomSpeed = 0.8;
      controls.panSpeed = 0.7;
      controls.rotateSpeed = 0.72;
      controls.minDistance = 0.72;
      controls.maxDistance = 12.0;
      controls.minPolarAngle = 0.06;
      controls.maxPolarAngle = Math.PI - 0.06;
      controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
      controls.dampingFactor = 0.08;
      controls.autoRotate = false;
      controls.autoRotateSpeed = 1.7;
      controls.touches = allowTouchDrag
        ? {
            ONE: THREE.TOUCH.ROTATE,
            TWO: allowWheelZoom && allowPan ? THREE.TOUCH.DOLLY_PAN : THREE.TOUCH.DOLLY_ROTATE,
          }
        : {
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.ROTATE,
          };
      controls.update();

      // Dynamic runtime state
      let loadedAssembly: LoadedStlAssembly | null = null;
      let currentExplode = 0;
      const partExplodeFactors = new Map<string, number>();
      let lastSeqStepSeen: number | null = null;
      let currentCarouselDeg = 0;
      let transitionActive = false;
      const goalTarget = baseTarget.clone();
      let goalRadius = baseDistance;
      let goalAzimuth = defaultAzimuthRad;
      let goalPolar = defaultPolarRad;
      let isInViewport = true;
      let isPageVisible = !document.hidden;
      let isInteracting = false;
      let contextLost = false;
      let disposed = false;
      let lastReportedAngleDeg = -1;
      let lastRaycastTime = 0;

      // Saved original quaternions & positions for verified mechanical kinematics
      const originalQuats = new Map<string, THREE.Quaternion>();
      const originalPositions = new Map<string, THREE.Vector3>();
      const carouselPartIds = new Set<string>([
        'platform',
        'bin_1',
        'bin_2',
        'bin_3',
        'bin_4',
        'center_rod_1',
        'center_rod_2',
        'center_rod_3_gear',
      ]);
      const gearPartIds = ['compound_gear_B', 'compound_gear_A', 'motor_pinion'] as const;

      // Internal single-loop mechanical & operating simulator state (zero per-frame React re-renders)
      let simCarouselDeg = 0;
      let simCarouselGoalDeg = 0;
      let simGearDriverDeg = 0; // tracks driver angle even when carousel toggled independently
      let simTrapdoorDeg = 0;
      let simTrapdoorGoalDeg = 0;
      let simPhase: StlMotionTelemetry['phase'] = 'idle';
      let simPhaseTimer = 0;
      let simDropProgress = 0; // 0 = hidden, 0..0.4 = hopper->trapdoor, 0.4..0.55 = rest/open, 0.55..1.0 = trapdoor->bin
      let simDropActive = false;
      let simCycleCount = 0;
      let lastTelemetryEmit = 0;

      // 6-stage Operating Simulator state
      let simCycleActive = false;
      let simCycleStage: SimulatorStage = 'standby';
      let simPausedFromStage: SimulatorStage | null = null;
      let simTargetBinIndex = stateRef.current.motionConfig?.selectedBinIndex ?? 0; // 0..3 -> Bin 1..Bin 4
      let simSampleShape: SampleObjectShape = stateRef.current.motionConfig?.sampleObjectShape ?? 'cube';
      let simCycleElapsedSec = 0;
      let simDischargeSubStage: 'opening' | 'falling' | 'closing' = 'opening';
      let simDropFallT = 0;
      let simItemZMm = HOPPER_ENTRY_Z_MM;
      let simItemVisible = false;
      let simDropBinIndex = 3;
      let simManualDropPendingAlign = false;
      let simSettledBinIndex: number | null = null;
      let simSettledLocalPos: THREE.Vector3 | null = null;
      const simSettledLocalQuat = new THREE.Quaternion();
      let simSensors: SimulatedSensors | null = null;
      let simEventSeq = 1;
      let simLastInterlockWarn = false;

      // Pre-allocated reusable generic sample object geometries (sized ~18-22 mm to pass cleanly inside Hopper.stl)
      const sampleGeometries: Record<SampleObjectShape, THREE.BufferGeometry> = {
        cube: new THREE.BoxGeometry(19, 19, 19),
        cylinder: new THREE.CylinderGeometry(10, 10, 21, 18),
        packet: new THREE.BoxGeometry(22, 16, 10),
        sphere: new THREE.SphereGeometry(11, 20, 14),
      };
      // Align cylinder axis nicely with CAD Z-up
      sampleGeometries.cylinder.rotateX(Math.PI / 2);

      const dropItemMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#46b980'),
        emissive: new THREE.Color('#46b980'),
        emissiveIntensity: 0.35,
        metalness: 0.15,
        roughness: 0.35,
      });
      const dropItemMesh = new THREE.Mesh(sampleGeometries[simSampleShape], dropItemMat);
      dropItemMesh.name = 'SIM_Conceptual_Drop_Item';
      dropItemMesh.visible = false;
      dropItemMesh.castShadow = true;
      dropItemMesh.raycast = () => {};

      const setDropShape = (shape: SampleObjectShape) => {
        simSampleShape = shape;
        dropItemMesh.geometry = sampleGeometries[shape];
      };

      const clearSettledItem = () => {
        simSettledBinIndex = null;
        simSettledLocalPos = null;
        simSettledLocalQuat.identity();
      };

      const recordSettledInBin = (binIdx: number, shape: SampleObjectShape) => {
        const { localFloorRest } = computeBinLocalLandingTargets(shape);
        simSettledBinIndex = THREE.MathUtils.clamp(binIdx, 0, 3);
        simSettledLocalPos = localFloorRest.clone();
        // Align packet's wider 22mm edge tangentially inside sector cavity
        if (shape === 'packet') {
          simSettledLocalQuat.setFromAxisAngle(_cadZAxis, Math.PI / 2);
        } else {
          simSettledLocalQuat.identity();
        }
        simItemVisible = true;
      };

      const emitSimEvent = (
        stage: string,
        severity: SimulatorEvent['severity'],
        message: string,
      ) => {
        callbacksRef.current.onSimEvent?.({
          id: simEventSeq++,
          stage,
          severity,
          message,
          timeSec: Number(simCycleElapsedSec.toFixed(1)),
        });
      };

      const computeTargetCarouselAngleForBin = (binIndex: number, fromDeg: number): number => {
        // Under CAD Z+ CCW rotation, 270° (-Y) drop slot receives:
        // Bin 1 (idx 0)->270°, Bin 2 (idx 1)->180°, Bin 3 (idx 2)->90°, Bin 4 (idx 3)->0°
        const targetNorm = ((270 - binIndex * 90) % 360 + 360) % 360;
        const curNorm = ((fromDeg % 360) + 360) % 360;
        let delta = targetNorm - curNorm;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        return fromDeg + delta;
      };

      const computeActiveDropBinIndex = (angleDeg: number): number => {
        // angle 0° -> Bin 4 (idx 3), 90° -> Bin 3 (idx 2), 180° -> Bin 2 (idx 1), 270° -> Bin 1 (idx 0)
        const norm = ((angleDeg % 360) + 360) % 360;
        const binDeg = ((270 - norm) % 360 + 360) % 360;
        return Math.round(binDeg / 90) % 4;
      };

      const computeTrapdoorState = (): { state: TrapdoorSimState; interlockEngaged: boolean } => {
        const carouselMoving = Math.abs(simCarouselDeg - simCarouselGoalDeg) >= 0.35;
        if (carouselMoving) {
          return { state: 'interlocked', interlockEngaged: true };
        }
        const limitDeg = THREE.MathUtils.clamp(stateRef.current.motionConfig?.trapdoorLimitDeg || 60, 20, 85);
        if (simTrapdoorDeg <= 0.6 && simTrapdoorGoalDeg <= 0.6) {
          return { state: 'closed', interlockEngaged: false };
        }
        if (simTrapdoorGoalDeg > simTrapdoorDeg + 0.6) {
          return { state: 'opening', interlockEngaged: false };
        }
        if (simTrapdoorGoalDeg < simTrapdoorDeg - 0.6) {
          return { state: 'closing', interlockEngaged: false };
        }
        if (simTrapdoorDeg >= limitDeg * 0.85) {
          return { state: 'open', interlockEngaged: false };
        }
        return { state: simTrapdoorDeg > 0.6 ? 'open' : 'closed', interlockEngaged: false };
      };

      const getPartExplode = (partId: string): number =>
        partExplodeFactors.get(partId) ?? currentExplode;

      const applyMechanicalKinematics = () => {
        if (!loadedAssembly) return;
        const hasMotion = Boolean(stateRef.current.motionConfig);
        const effCarouselDeg = hasMotion ? simCarouselDeg : currentCarouselDeg;
        const effGearBaseDeg = hasMotion ? simGearDriverDeg : currentCarouselDeg;

        // 1. Central Shaft + Circular Platform + Four Sector Bins (all concentric at CAD 0,0,Z)
        const carouselRad = THREE.MathUtils.degToRad(hasMotion ? effCarouselDeg : -effCarouselDeg);
        _quatTmp.setFromAxisAngle(_cadZAxis, carouselRad);
        for (const part of loadedAssembly.parts) {
          if (!carouselPartIds.has(part.id)) continue;
          const effExplode = getPartExplode(part.id);
          const origQ = originalQuats.get(part.id);
          const origP = originalPositions.get(part.id);
          if (origQ) {
            part.mesh.quaternion.copy(_quatTmp).multiply(origQ);
          }
          if (origP) {
            _vec3A.copy(origP).addScaledVector(part.explodedOffset, effExplode);
            _vec3A.applyQuaternion(_quatTmp);
            part.mesh.position.copy(_vec3A);
          }
        }

        // 2. Top-Mounted Gear Train (each gear spins strictly about its OWN shaft center at fixed CAD X,Y)
        if (hasMotion) {
          for (const gId of gearPartIds) {
            const gPart = loadedAssembly.getPartById(gId);
            if (!gPart) continue;
            const effExplode = getPartExplode(gId);
            const origQ = originalQuats.get(gId);
            const origP = originalPositions.get(gId);
            const mult = ILLUSTRATIVE_GEAR_MULT[gId];
            if (origQ) {
              _quatTmpB.setFromAxisAngle(_cadZAxis, THREE.MathUtils.degToRad(effGearBaseDeg * mult));
              gPart.mesh.quaternion.copy(_quatTmpB).multiply(origQ);
            }
            if (origP) {
              gPart.mesh.position.copy(origP).addScaledVector(gPart.explodedOffset, effExplode);
            }
          }

          // 3. Hinged Trapdoor around verified hinge_pin 3mm.stl axis (CAD X at Y=-34.30, Z=319.70 mm)
          const tdRad = THREE.MathUtils.degToRad(simTrapdoorDeg);
          const tdPart = loadedAssembly.getPartById('_trapdoor');
          if (tdPart) {
            const effExplode = getPartExplode('_trapdoor');
            const origQ = originalQuats.get('_trapdoor');
            const origP = originalPositions.get('_trapdoor');
            if (origQ && origP) {
              _quatTmpB.setFromAxisAngle(_cadXAxis, tdRad);
              tdPart.mesh.quaternion.copy(_quatTmpB).multiply(origQ);
              _vec3A.copy(origP).sub(TRAPDOOR_HINGE_MM).applyQuaternion(_quatTmpB).add(TRAPDOOR_HINGE_MM);
              _vec3A.addScaledVector(tdPart.explodedOffset, effExplode);
              tdPart.mesh.position.copy(_vec3A);
            }
          }

          // 4. Link Bar kept strictly pinned to the moving trapdoor clevis tab (-12.3, -24.70, 304.20)
          const lbPart = loadedAssembly.getPartById('link_bar');
          if (lbPart) {
            const effExplode = getPartExplode('link_bar');
            const origQ = originalQuats.get('link_bar');
            const origP = originalPositions.get('link_bar');
            if (origQ && origP) {
              _quatTmpB.setFromAxisAngle(_cadXAxis, tdRad);
              _vec3B.copy(LINK_TAB_PIVOT_MM).sub(TRAPDOOR_HINGE_MM).applyQuaternion(_quatTmpB).add(TRAPDOOR_HINGE_MM);
              _quatTmp.setFromAxisAngle(_cadXAxis, -tdRad * 0.28);
              lbPart.mesh.quaternion.copy(_quatTmp).multiply(origQ);
              _vec3A.copy(origP).sub(LINK_TAB_PIVOT_MM).applyQuaternion(_quatTmp).add(_vec3B);
              _vec3A.addScaledVector(lbPart.explodedOffset, effExplode);
              lbPart.mesh.position.copy(_vec3A);
            }
          }

          // 5. Generic sample object tracked from Hopper.stl chute into live transformed target bin interior
          const showSettledInBin = (binIdx: number, colorHex: string) => {
            const settledBin = loadedAssembly?.getPartById(`bin_${binIdx + 1}`);
            if (!settledBin || !simSettledLocalPos) {
              dropItemMesh.visible = false;
              return;
            }
            binLocalToCadPoint(settledBin.mesh, simSettledLocalPos, _vec3A);
            dropItemMesh.position.copy(_vec3A);
            dropItemMesh.quaternion.copy(settledBin.mesh.quaternion).multiply(simSettledLocalQuat);
            dropItemMat.color.set(colorHex);
            dropItemMat.emissive.set(colorHex);
            dropItemMesh.visible = Boolean(settledBin.mesh.visible || loadedAssembly?.previewMesh?.visible);
          };

          const positionDroppingIntoBin = (binIdx: number, fallT: number, colorHex: string) => {
            const targetBinPart = loadedAssembly?.getPartById(`bin_${binIdx + 1}`);
            if (!targetBinPart) {
              dropItemMesh.visible = false;
              return;
            }
            evaluateChuteToBinDrop(targetBinPart.mesh, simSampleShape, fallT, _vec3A);
            dropItemMesh.position.copy(_vec3A);
            const orientT = THREE.MathUtils.clamp((fallT - 0.25) / 0.35, 0, 1);
            if (simSampleShape === 'packet') {
              _quatTmpB.setFromAxisAngle(_cadZAxis, Math.PI / 2);
              _quatTmp.copy(targetBinPart.mesh.quaternion).multiply(_quatTmpB);
            } else {
              _quatTmp.copy(targetBinPart.mesh.quaternion);
            }
            dropItemMesh.quaternion.identity().slerp(_quatTmp, orientT);
            dropItemMat.color.set(colorHex);
            dropItemMat.emissive.set(colorHex);
            dropItemMesh.visible = true;
          };

          if (
            simCycleActive ||
            simCycleStage === 'paused' ||
            simCycleStage === 'estopped' ||
            simCycleStage === 'complete'
          ) {
            const colorHex = DROP_BIN_COLORS[simSettledBinIndex ?? simTargetBinIndex] ?? '#46b980';
            if (simCycleStage === 'discharge' && simDischargeSubStage === 'falling') {
              positionDroppingIntoBin(simTargetBinIndex, simDropFallT, colorHex);
            } else if (simSettledBinIndex !== null && simSettledLocalPos) {
              showSettledInBin(simSettledBinIndex, colorHex);
            } else if (simItemVisible) {
              dropItemMesh.visible = true;
              dropItemMat.color.set(colorHex);
              dropItemMat.emissive.set(colorHex);
              dropItemMesh.position.set(CHUTE_HOLD_X_MM, CHUTE_HOLD_Y_MM, simItemZMm);
              if (simCycleStage === 'waste_input' || simCycleStage === 'inspection') {
                dropItemMesh.rotation.set(0, 0, simCycleElapsedSec * 0.8);
              } else {
                dropItemMesh.rotation.set(0, 0, 0);
              }
            } else {
              dropItemMesh.visible = false;
            }
          } else if (simDropActive && simDropProgress > 0 && simDropProgress < 1 && stateRef.current.motionConfig?.dropEnabled !== false) {
            const colorHex = DROP_BIN_COLORS[simDropBinIndex] ?? '#46b980';
            const holdZ = getChuteHoldZMm(simSampleShape);
            if (simDropProgress <= 0.4) {
              const t = simDropProgress / 0.4;
              const zMm = THREE.MathUtils.lerp(425, holdZ, t * t);
              dropItemMat.color.set(colorHex);
              dropItemMat.emissive.set(colorHex);
              dropItemMesh.position.set(CHUTE_HOLD_X_MM, CHUTE_HOLD_Y_MM, zMm);
              dropItemMesh.rotation.set(0, 0, 0);
              dropItemMesh.visible = true;
            } else if (simDropProgress <= 0.55) {
              dropItemMat.color.set(colorHex);
              dropItemMat.emissive.set(colorHex);
              dropItemMesh.position.set(CHUTE_HOLD_X_MM, CHUTE_HOLD_Y_MM, holdZ);
              dropItemMesh.rotation.set(0, 0, 0);
              dropItemMesh.visible = true;
            } else {
              const fallT = THREE.MathUtils.clamp((simDropProgress - 0.55) / 0.45, 0, 1);
              positionDroppingIntoBin(simDropBinIndex, fallT, colorHex);
            }
          } else if (simSettledBinIndex !== null && simSettledLocalPos && stateRef.current.motionConfig?.dropEnabled !== false) {
            const colorHex = DROP_BIN_COLORS[simSettledBinIndex] ?? '#46b980';
            showSettledInBin(simSettledBinIndex, colorHex);
          } else {
            dropItemMesh.visible = false;
          }
        }
      };

      const emitMotionTelemetry = (now: number, force = false) => {
        const cb = callbacksRef.current.onMotionTelemetry;
        if (!cb) return;
        if (!force && now - lastTelemetryEmit < 90) return;
        lastTelemetryEmit = now;
        const { state: tdState, interlockEngaged } = computeTrapdoorState();
        cb({
          phase: simPhase,
          cycleStage: simCycleStage,
          pausedFromStage: simPausedFromStage,
          carouselAngleDeg: ((Math.round(simCarouselDeg) % 360) + 360) % 360,
          carouselTargetDeg: ((Math.round(simCarouselGoalDeg) % 360) + 360) % 360,
          trapdoorAngleDeg: Number(simTrapdoorDeg.toFixed(1)),
          trapdoorState: tdState,
          interlockEngaged,
          pinionAngleDeg: ((Math.round(simGearDriverDeg * ILLUSTRATIVE_GEAR_MULT.motor_pinion) % 360) + 360) % 360,
          activeDropBinIndex: computeActiveDropBinIndex(simCarouselDeg),
          selectedBinIndex: simTargetBinIndex,
          sampleObjectShape: simSampleShape,
          cycleCount: simCycleCount,
          simDurationSec: Number(simCycleElapsedSec.toFixed(1)),
          simulatedSensors: simSensors,
        });
      };

      const raycaster = new THREE.Raycaster();
      const abortController = new AbortController();

      // Helper to compute exact camera framing from loaded bounds
      const computeFittedView = () => {
        if (!loadedAssembly) return;
        const size = loadedAssembly.size;
        const maxDim = Math.max(size.x, size.y, size.z, 0.5);
        const center = new THREE.Vector3();
        loadedAssembly.bounds.getCenter(center);
        if (stateRef.current.onlySubsystems && stateRef.current.onlySubsystems.length > 0) {
          // Compute tight bounding box around only visible subset
          const subsetBox = new THREE.Box3();
          const allowSet = new Set(stateRef.current.onlySubsystems);
          loadedAssembly.group.updateMatrixWorld(true);
          for (const part of loadedAssembly.parts) {
            if (part.subsystem && allowSet.has(part.subsystem)) {
              _box3.setFromObject(part.mesh);
              subsetBox.union(_box3);
            }
          }
          if (!subsetBox.isEmpty()) {
            subsetBox.getCenter(center);
            const subSize = new THREE.Vector3();
            subsetBox.getSize(subSize);
            const subMax = Math.max(subSize.x, subSize.y, subSize.z, 0.4);
            baseTarget.copy(center);
            const fovRad = THREE.MathUtils.degToRad(camera.fov);
            const aspect = Math.max(0.55, cachedWidth / Math.max(1, cachedHeight));
            const hFactor = aspect < 1 ? 1.18 / aspect : 1.0;
            baseDistance = THREE.MathUtils.clamp((subMax * 0.62) / Math.tan(fovRad * 0.5) * hFactor, 1.8, 7.5);
            return;
          }
        }
        baseTarget.copy(center);
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        const aspect = Math.max(0.55, cachedWidth / Math.max(1, cachedHeight));
        const hFactor = aspect < 1 ? 1.08 / aspect : 1.0;
        baseDistance = THREE.MathUtils.clamp(
          ((maxDim * 0.68) / Math.tan(fovRad * 0.5)) * hFactor,
          2.2,
          7.8,
        );
      };

      // Reusable emerald edge outline overlays (lazily cached EdgesGeometry per STL file)
      const edgesCache = new Map<string, THREE.EdgesGeometry>();
      const selectOutlineMat = new THREE.LineBasicMaterial({
        color: 0x46b980,
        transparent: true,
        opacity: 0.92,
        depthTest: true,
      });
      const hoverOutlineMat = new THREE.LineBasicMaterial({
        color: 0x6fe0a8,
        transparent: true,
        opacity: 0.48,
        depthTest: true,
      });
      const selectOutline = new THREE.LineSegments(new THREE.BufferGeometry(), selectOutlineMat);
      selectOutline.visible = false;
      selectOutline.renderOrder = 10;
      selectOutline.raycast = () => {};
      const hoverOutline = new THREE.LineSegments(new THREE.BufferGeometry(), hoverOutlineMat);
      hoverOutline.visible = false;
      hoverOutline.renderOrder = 9;
      hoverOutline.raycast = () => {};
      const emptyEdgeGeo = selectOutline.geometry;
      const hoverEmptyEdgeGeo = hoverOutline.geometry;

      const getEdgesGeometry = (part: LoadedStlPart): THREE.EdgesGeometry => {
        let cached = edgesCache.get(part.file);
        if (!cached) {
          cached = new THREE.EdgesGeometry(part.mesh.geometry, 28);
          edgesCache.set(part.file, cached);
        }
        return cached;
      };

      // --- Engineering Inspection Mode overlays (CAD millimeter space inside cadGroup) ---
      const inspectionGroup = new THREE.Group();
      inspectionGroup.name = 'Engineering_Inspection_Overlays';

      // 1. Subtle millimeter CAD base grid (400 x 400 mm at Z=0, rotated from XZ into CAD XY)
      const cadGridHelper = new THREE.GridHelper(400, 20, 0x46b980, 0x203238);
      cadGridHelper.rotation.x = Math.PI / 2;
      cadGridHelper.position.set(0, 0, -0.4);
      cadGridHelper.visible = false;
      cadGridHelper.raycast = () => {};
      const cadGridMats = Array.isArray(cadGridHelper.material)
        ? cadGridHelper.material
        : [cadGridHelper.material];
      cadGridMats.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.34;
        m.depthWrite = false;
      });
      inspectionGroup.add(cadGridHelper);

      // 2. Color-coded CAD XYZ axis indicator triad (X coral, Y emerald, Z blue-cyan CAD Up)
      const cadAxesGroup = new THREE.Group();
      cadAxesGroup.visible = false;
      const axisGeoX = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0.5),
        new THREE.Vector3(185, 0, 0.5),
      ]);
      const axisGeoY = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0.5),
        new THREE.Vector3(0, 185, 0.5),
      ]);
      const axisGeoZ = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0.5),
        new THREE.Vector3(0, 0, 495),
      ]);
      const axisMatX = new THREE.LineBasicMaterial({ color: 0xe06c65, depthTest: false, transparent: true, opacity: 0.92 });
      const axisMatY = new THREE.LineBasicMaterial({ color: 0x46b980, depthTest: false, transparent: true, opacity: 0.92 });
      const axisMatZ = new THREE.LineBasicMaterial({ color: 0x5fa8d3, depthTest: false, transparent: true, opacity: 0.92 });
      const axisLineX = new THREE.Line(axisGeoX, axisMatX);
      const axisLineY = new THREE.Line(axisGeoY, axisMatY);
      const axisLineZ = new THREE.Line(axisGeoZ, axisMatZ);
      [axisLineX, axisLineY, axisLineZ].forEach((l) => {
        l.renderOrder = 18;
        l.raycast = () => {};
        cadAxesGroup.add(l);
      });
      // Small tip cones in CAD space for unambiguous axis direction
      const axisTipGeo = new THREE.ConeGeometry(4.5, 13, 12);
      const tipMatX = new THREE.MeshBasicMaterial({ color: 0xe06c65, depthTest: false });
      const tipMatY = new THREE.MeshBasicMaterial({ color: 0x46b980, depthTest: false });
      const tipMatZ = new THREE.MeshBasicMaterial({ color: 0x5fa8d3, depthTest: false });
      const tipX = new THREE.Mesh(axisTipGeo, tipMatX);
      tipX.rotation.z = -Math.PI / 2;
      tipX.position.set(185, 0, 0.5);
      const tipY = new THREE.Mesh(axisTipGeo, tipMatY);
      tipY.position.set(0, 185, 0.5);
      const tipZ = new THREE.Mesh(axisTipGeo, tipMatZ);
      tipZ.rotation.x = Math.PI / 2;
      tipZ.position.set(0, 0, 495);
      [tipX, tipY, tipZ].forEach((t) => {
        t.renderOrder = 18;
        t.raycast = () => {};
        cadAxesGroup.add(t);
      });
      inspectionGroup.add(cadAxesGroup);

      // 3. Point-to-point 3D Measurement tool (CAD mm coordinates)
      let measurePtA: CadPointMm | null = null;
      let measurePtB: CadPointMm | null = null;
      const measureMarkerGeo = new THREE.SphereGeometry(4.2, 16, 12);
      const measureMatA = new THREE.MeshBasicMaterial({ color: 0x46b980, depthTest: false });
      const measureMatB = new THREE.MeshBasicMaterial({ color: 0xe8cf7b, depthTest: false });
      const measureMarkerA = new THREE.Mesh(measureMarkerGeo, measureMatA);
      const measureMarkerB = new THREE.Mesh(measureMarkerGeo, measureMatB);
      measureMarkerA.visible = false;
      measureMarkerB.visible = false;
      measureMarkerA.renderOrder = 22;
      measureMarkerB.renderOrder = 22;
      measureMarkerA.raycast = () => {};
      measureMarkerB.raycast = () => {};
      const measureLineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]);
      const measureLineMat = new THREE.LineBasicMaterial({
        color: 0xe8cf7b,
        depthTest: false,
        transparent: true,
        opacity: 0.95,
      });
      const measureLine = new THREE.Line(measureLineGeo, measureLineMat);
      measureLine.visible = false;
      measureLine.renderOrder = 21;
      measureLine.raycast = () => {};
      inspectionGroup.add(measureMarkerA, measureMarkerB, measureLine);

      const updateMeasureVisuals = () => {
        if (measurePtA) {
          measureMarkerA.position.set(measurePtA.x, measurePtA.y, measurePtA.z);
          measureMarkerA.visible = true;
        } else {
          measureMarkerA.visible = false;
        }
        if (measurePtB) {
          measureMarkerB.position.set(measurePtB.x, measurePtB.y, measurePtB.z);
          measureMarkerB.visible = true;
        } else {
          measureMarkerB.visible = false;
        }
        if (measurePtA && measurePtB) {
          const posAttr = measureLineGeo.getAttribute('position') as THREE.BufferAttribute;
          posAttr.setXYZ(0, measurePtA.x, measurePtA.y, measurePtA.z);
          posAttr.setXYZ(1, measurePtB.x, measurePtB.y, measurePtB.z);
          posAttr.needsUpdate = true;
          measureLine.visible = true;
          const dx = measurePtB.x - measurePtA.x;
          const dy = measurePtB.y - measurePtA.y;
          const dz = measurePtB.z - measurePtA.z;
          const dist = Math.hypot(dx, dy, dz);
          callbacksRef.current.onMeasurementChange?.({
            pointA: measurePtA,
            pointB: measurePtB,
            distanceMm: Number(dist.toFixed(2)),
            dxMm: Number(dx.toFixed(2)),
            dyMm: Number(dy.toFixed(2)),
            dzMm: Number(dz.toFixed(2)),
          });
        } else {
          measureLine.visible = false;
          callbacksRef.current.onMeasurementChange?.({
            pointA: measurePtA,
            pointB: null,
            distanceMm: null,
            dxMm: null,
            dyMm: null,
            dzMm: null,
          });
        }
      };

      // 4. Non-destructive interactive clipping plane (CAD space transformed to world space)
      const cadSectionNormal = new THREE.Vector3(0, 0, -1);
      const cadSectionPoint = new THREE.Vector3(0, 0, 225);
      const cadSectionPlane = new THREE.Plane();
      const worldSectionPlane = new THREE.Plane();
      const clipPlanesArr: THREE.Plane[] = [worldSectionPlane];
      const sectionHelperGeo = new THREE.PlaneGeometry(310, 310);
      const sectionHelperMat = new THREE.MeshBasicMaterial({
        color: 0x46b980,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const sectionHelperMesh = new THREE.Mesh(sectionHelperGeo, sectionHelperMat);
      sectionHelperMesh.visible = false;
      sectionHelperMesh.renderOrder = 15;
      sectionHelperMesh.raycast = () => {};
      const sectionBorderGeo = new THREE.EdgesGeometry(sectionHelperGeo);
      const sectionBorderMat = new THREE.LineBasicMaterial({
        color: 0x46b980,
        transparent: true,
        opacity: 0.55,
      });
      const sectionBorder = new THREE.LineSegments(sectionBorderGeo, sectionBorderMat);
      sectionBorder.raycast = () => {};
      sectionHelperMesh.add(sectionBorder);
      inspectionGroup.add(sectionHelperMesh);

      const updateClippingPlane = (): boolean => {
        const ic = stateRef.current.inspectionConfig;
        if (!loadedAssembly || !ic || ic.sectionMode === 'off') {
          sectionHelperMesh.visible = false;
          return false;
        }
        const sign = ic.sectionFlip ? -1 : 1;
        if (ic.sectionMode === 'horizontal_z') {
          cadSectionNormal.set(0, 0, -1 * sign);
          cadSectionPoint.set(0, 0, ic.sectionOffsetMm);
          sectionHelperMesh.rotation.set(0, 0, 0);
          sectionHelperMesh.position.set(0, 0, ic.sectionOffsetMm);
        } else if (ic.sectionMode === 'vertical_x') {
          cadSectionNormal.set(-1 * sign, 0, 0);
          cadSectionPoint.set(ic.sectionOffsetMm, 0, 225);
          sectionHelperMesh.rotation.set(0, Math.PI / 2, 0);
          sectionHelperMesh.position.set(ic.sectionOffsetMm, 0, 225);
        } else if (ic.sectionMode === 'vertical_y') {
          cadSectionNormal.set(0, -1 * sign, 0);
          cadSectionPoint.set(0, ic.sectionOffsetMm, 225);
          sectionHelperMesh.rotation.set(Math.PI / 2, 0, 0);
          sectionHelperMesh.position.set(0, ic.sectionOffsetMm, 225);
        } else {
          // Angled vertical slice rotating around CAD Z axis
          const rad = THREE.MathUtils.degToRad(ic.sectionAngleDeg || 45);
          cadSectionNormal.set(-Math.cos(rad) * sign, -Math.sin(rad) * sign, 0).normalize();
          cadSectionPoint.set(
            Math.cos(rad) * ic.sectionOffsetMm,
            Math.sin(rad) * ic.sectionOffsetMm,
            225,
          );
          sectionHelperMesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 0, 1),
            cadSectionNormal,
          );
          sectionHelperMesh.position.copy(cadSectionPoint);
        }
        loadedAssembly.cadGroup.updateMatrixWorld(true);
        cadSectionPlane.setFromNormalAndCoplanarPoint(cadSectionNormal, cadSectionPoint);
        worldSectionPlane.copy(cadSectionPlane).applyMatrix4(loadedAssembly.cadGroup.matrixWorld);
        sectionHelperMesh.visible = ic.showSectionPlaneHelper !== false;
        return true;
      };

      const applyVisualState = () => {
        if (!loadedAssembly) return;
        const st = stateRef.current;
        const ic = st.inspectionConfig;
        cadGridHelper.visible = Boolean(ic?.showEngineeringGrid);
        cadAxesGroup.visible = Boolean(ic?.showAxes);
        const clipActive = updateClippingPlane();
        const restricted = st.onlySubsystems ? new Set(st.onlySubsystems) : null;
        const seqStep = st.assemblySequenceStep ?? null;
        const hasGroupExplode = Boolean(
          st.explodeGroupAmounts && Object.values(st.explodeGroupAmounts).some((v) => (v ?? 0) > 0.005),
        );
        const anyPartExploded = Array.from(partExplodeFactors.values()).some((v) => v > 0.005);
        const showComponents =
          st.viewMode === 'components' ||
          st.shellViewMode === 'internal' ||
          st.explodeAmount > 0.005 ||
          currentExplode > 0.005 ||
          hasGroupExplode ||
          anyPartExploded ||
          Boolean(st.isolatedPartId) ||
          st.ghostedSurrounding ||
          seqStep !== null ||
          clipActive ||
          restricted !== null ||
          Boolean(st.selectedPartId) ||
          Boolean(st.hiddenFiles && st.hiddenFiles.length > 0) ||
          !Object.values(st.visibleSubsystems).every(Boolean);

        if (loadedAssembly.previewMesh) {
          loadedAssembly.previewMesh.visible = !showComponents;
          const prevWantsClip = clipActive ? clipPlanesArr : null;
          if (loadedAssembly.previewMesh.material.clippingPlanes !== prevWantsClip) {
            loadedAssembly.previewMesh.material.clippingPlanes = prevWantsClip;
            loadedAssembly.previewMesh.material.needsUpdate = true;
          }
        }

        // Detach outlines cleanly before re-attaching to active exact mesh instance
        selectOutline.removeFromParent();
        selectOutline.visible = false;
        hoverOutline.removeFromParent();
        hoverOutline.visible = false;

        const hiddenFileSet = st.hiddenFiles && st.hiddenFiles.length > 0 ? new Set(st.hiddenFiles) : null;

        for (const part of loadedAssembly.parts) {
          const allowedBySubset = !restricted || (part.subsystem ? restricted.has(part.subsystem) : false);
          const hiddenByShellView =
            st.shellViewMode === 'internal' &&
            WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(part.file);
          const allowedByToggle =
            (part.subsystem ? st.visibleSubsystems[part.subsystem] !== false : true) &&
            !(hiddenFileSet && hiddenFileSet.has(part.file)) &&
            !hiddenByShellView;
          const partStep = getPartAssemblyStep(part);
          const inSequence = seqStep === null || partStep <= seqStep;
          const isCurrentSeqStage = seqStep !== null && partStep === seqStep;
          const isIsolatedTarget = Boolean(st.isolatedPartId && part.id === st.isolatedPartId);
          const blockedByIsolation = Boolean(st.isolatedPartId && !isIsolatedTarget);

          // If ghosted surrounding is ON while isolating or stepping sequence, show non-target parts faintly
          const showAsGhostSurrounding =
            st.ghostedSurrounding &&
            showComponents &&
            allowedBySubset &&
            !hiddenByShellView &&
            (blockedByIsolation || (seqStep !== null && !inSequence));

          const isVisible =
            showComponents &&
            allowedBySubset &&
            (isIsolatedTarget ||
              showAsGhostSurrounding ||
              (!blockedByIsolation && allowedByToggle && inSequence));
          part.mesh.visible = isVisible;

          // Exact per-instance highlight so e.g. Bin 01 selects independently from Bins 02-04
          const isSelected = Boolean(st.selectedPartId && part.id === st.selectedPartId);
          const isHovered = !isSelected && Boolean(st.hoveredPartId && part.id === st.hoveredPartId);

          const mat = part.mesh.material;
          const wantsClip = clipActive ? clipPlanesArr : null;
          if (mat.clippingPlanes !== wantsClip) {
            mat.clippingPlanes = wantsClip;
            mat.side = clipActive || part.config.material.doubleSide ? THREE.DoubleSide : THREE.FrontSide;
            mat.needsUpdate = true;
          }
          const prevTransparent = mat.transparent;
          if (showAsGhostSurrounding) {
            mat.color.copy(part.originalColor);
            mat.emissive.setHex(0x16242b);
            mat.emissiveIntensity = 0.08;
            mat.opacity = 0.12;
            mat.transparent = true;
            mat.depthWrite = false;
          } else if (isSelected || isIsolatedTarget) {
            mat.color.copy(part.originalColor).lerp(_highlightColor, isSelected ? 0.45 : 0.12);
            mat.emissive.copy(_highlightColor);
            mat.emissiveIntensity = isSelected ? 0.4 : 0.14;
            mat.opacity = Math.max(part.originalOpacity, 0.92);
            mat.transparent = mat.opacity < 0.99;
            mat.depthWrite = !mat.transparent;
            if (isVisible && isSelected) {
              selectOutline.geometry = getEdgesGeometry(part);
              selectOutline.visible = true;
              part.mesh.add(selectOutline);
            }
          } else if (isHovered) {
            mat.color.copy(part.originalColor).lerp(_hoverColor, 0.3);
            mat.emissive.copy(_hoverColor);
            mat.emissiveIntensity = 0.2;
            mat.opacity = Math.max(part.originalOpacity, part.originalTransparent ? 0.6 : 1);
            mat.transparent = part.originalTransparent;
            mat.depthWrite = !part.originalTransparent;
            if (isVisible) {
              hoverOutline.geometry = getEdgesGeometry(part);
              hoverOutline.visible = true;
              part.mesh.add(hoverOutline);
            }
          } else if (isCurrentSeqStage) {
            mat.color.copy(part.originalColor).lerp(_highlightColor, 0.2);
            mat.emissive.copy(_highlightColor);
            mat.emissiveIntensity = 0.18;
            mat.opacity = Math.max(part.originalOpacity, part.originalTransparent ? 0.58 : 1);
            mat.transparent = part.originalTransparent;
            mat.depthWrite = !part.originalTransparent;
          } else if (st.selectedPartId || (st.ghostedSurrounding && seqStep === null && !st.isolatedPartId)) {
            // Subtle ghosted transparency of surrounding components for clear internal inspection
            mat.color.copy(part.originalColor);
            mat.emissive.copy(part.originalEmissive);
            mat.emissiveIntensity = part.originalEmissiveIntensity;
            mat.opacity = st.ghostedSurrounding
              ? part.originalTransparent
                ? Math.min(part.originalOpacity, 0.14)
                : 0.16
              : part.originalTransparent
                ? part.originalOpacity * 0.42
                : 0.34;
            mat.transparent = true;
            mat.depthWrite = false;
          } else {
            mat.color.copy(part.originalColor);
            mat.emissive.copy(part.originalEmissive);
            mat.emissiveIntensity = part.originalEmissiveIntensity;
            mat.opacity = part.originalOpacity;
            mat.transparent = part.originalTransparent;
            mat.depthWrite = !part.originalTransparent;
          }
          if (mat.transparent !== prevTransparent) {
            mat.needsUpdate = true;
          }
        }
      };

      applyVisualStateRef.current = applyVisualState;

      // Software-GL fenceSync frame pacing
      const rawGl = renderer.getContext();
      const isWebGL2 =
        typeof WebGL2RenderingContext !== 'undefined' && rawGl instanceof WebGL2RenderingContext;
      let syncPending = false;
      let syncPollRafId: number | null = null;
      let syncTimeoutId: number | null = null;

      const cancelPendingSync = () => {
        if (syncPollRafId !== null) {
          cancelAnimationFrame(syncPollRafId);
          syncPollRafId = null;
        }
        if (syncTimeoutId !== null) {
          window.clearTimeout(syncTimeoutId);
          syncTimeoutId = null;
        }
        syncPending = false;
      };

      const afterDraw = (cb: () => void) => {
        if (!isSoftwareGl || !isWebGL2) {
          cb();
          return;
        }
        const gl2 = rawGl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          syncPending = true;
          syncTimeoutId = window.setTimeout(() => {
            syncTimeoutId = null;
            syncPending = false;
            cb();
          }, 80);
          return;
        }
        gl2.flush();
        syncPending = true;
        const start = performance.now();
        const poll = () => {
          syncPollRafId = null;
          if (disposed || contextLost) {
            gl2.deleteSync(sync);
            syncPending = false;
            return;
          }
          const status = gl2.clientWaitSync(sync, 0, 0);
          if (
            status === gl2.ALREADY_SIGNALED ||
            status === gl2.CONDITION_SATISFIED ||
            performance.now() - start > 80
          ) {
            gl2.deleteSync(sync);
            syncTimeoutId = window.setTimeout(() => {
              syncTimeoutId = null;
              syncPending = false;
              cb();
            }, 80);
          } else {
            syncPollRafId = requestAnimationFrame(poll);
          }
        };
        syncPollRafId = requestAnimationFrame(poll);
      };

      let rafId: number | null = null;
      let lastFrameNow: number | null = null;

      const projectLabels = () => {
        const ids = stateRef.current.labelPartIds;
        if (!ids || ids.length === 0 || !loadedAssembly || !callbacksRef.current.onProjectLabels) {
          return;
        }
        loadedAssembly.group.updateMatrixWorld(true);
        const pins: StlPinProjection[] = [];
        for (const id of ids) {
          const part = loadedAssembly.getPartById(id);
          if (!part || !part.mesh.visible) {
            pins.push({ id, label: part?.label ?? id, x: 0, y: 0, visible: false });
            continue;
          }
          _box3.setFromObject(part.mesh);
          _box3.getCenter(_projVec);
          _projVec.project(camera);
          const inFront = _projVec.z >= -1 && _projVec.z <= 1;
          const x = (_projVec.x + 1) * 0.5 * cachedWidth;
          const y = (-_projVec.y + 1) * 0.5 * cachedHeight;
          const visible =
            inFront && x >= 24 && x <= cachedWidth - 24 && y >= 24 && y <= cachedHeight - 24;
          pins.push({ id, label: part.label, x, y, visible });
        }
        callbacksRef.current.onProjectLabels(pins);
      };

      const renderFrame = (now: number) => {
        rafId = null;
        if (disposed || contextLost) return;

        const dt =
          lastFrameNow === null
            ? 1 / 60
            : Math.min(0.05, Math.max(0.001, (now - lastFrameNow) / 1000));
        lastFrameNow = now;

        let needsMoreFrames = false;

        const effectiveReducedMotion =
          prefersReducedMotion || Boolean(stateRef.current.reducedMotionOverride);
        // Smooth camera preset / reset transitions
        if (transitionActive) {
          if (effectiveReducedMotion || isSoftwareGl) {
            controls.target.copy(goalTarget);
            _spherical.set(goalRadius, goalPolar, goalAzimuth);
            _offset.setFromSpherical(_spherical);
            camera.position.copy(controls.target).add(_offset);
            camera.lookAt(controls.target);
            transitionActive = false;
          } else {
            const lambda = 9.5;
            controls.target.lerp(goalTarget, 1 - Math.exp(-lambda * dt));
            _offset.copy(camera.position).sub(controls.target);
            _spherical.setFromVector3(_offset);
            _spherical.radius = THREE.MathUtils.damp(_spherical.radius, goalRadius, lambda, dt);
            _spherical.phi = THREE.MathUtils.damp(_spherical.phi, goalPolar, lambda, dt);
            let deltaTheta = goalAzimuth - _spherical.theta;
            while (deltaTheta > Math.PI) deltaTheta -= Math.PI * 2;
            while (deltaTheta < -Math.PI) deltaTheta += Math.PI * 2;
            _spherical.theta += deltaTheta * (1 - Math.exp(-lambda * dt));
            _offset.setFromSpherical(_spherical);
            camera.position.copy(controls.target).add(_offset);
            camera.lookAt(controls.target);

            if (
              Math.abs(_spherical.radius - goalRadius) < 0.006 &&
              Math.abs(_spherical.phi - goalPolar) < 0.003 &&
              Math.abs(deltaTheta) < 0.003 &&
              controls.target.distanceTo(goalTarget) < 0.005
            ) {
              controls.target.copy(goalTarget);
              _spherical.set(goalRadius, goalPolar, goalAzimuth);
              _offset.setFromSpherical(_spherical);
              camera.position.copy(controls.target).add(_offset);
              camera.lookAt(controls.target);
              transitionActive = false;
            } else {
              needsMoreFrames = true;
            }
          }
        } else {
          // Pause autoRotate while user drags or software-GL / reduced motion is active
          const shouldSpin =
            stateRef.current.autoRotate &&
            !isInteracting &&
            !effectiveReducedMotion &&
            !isSoftwareGl &&
            isInViewport &&
            isPageVisible;
          controls.autoRotate = shouldSpin;
          const moved = controls.update();
          if (shouldSpin || moved || isInteracting) {
            needsMoreFrames = true;
          }
        }

        // Smooth exploded-view & assembly-sequence transitions along original CAD axes
        if (loadedAssembly) {
          const st = stateRef.current;
          const globalTargetExplode = THREE.MathUtils.clamp(st.explodeAmount, 0, 1);
          const groupOverrides = st.explodeGroupAmounts;
          const seqStep = st.assemblySequenceStep ?? null;

          // When entering a new assembly sequence step, start that stage's parts outward so they glide cleanly into place
          if (seqStep !== lastSeqStepSeen) {
            if (seqStep !== null && (lastSeqStepSeen === null || seqStep > lastSeqStepSeen)) {
              for (const part of loadedAssembly.parts) {
                if (getPartAssemblyStep(part) === seqStep) {
                  partExplodeFactors.set(part.id, effectiveReducedMotion || isSoftwareGl ? 0 : 0.92);
                }
              }
            }
            lastSeqStepSeen = seqStep;
          }

          let explodeChanged = false;
          if (Math.abs(currentExplode - globalTargetExplode) > 0.001) {
            if (effectiveReducedMotion || isSoftwareGl) {
              currentExplode = globalTargetExplode;
            } else {
              currentExplode = THREE.MathUtils.damp(currentExplode, globalTargetExplode, 7.2, dt);
              if (Math.abs(currentExplode - globalTargetExplode) <= 0.002) {
                currentExplode = globalTargetExplode;
              } else {
                needsMoreFrames = true;
              }
            }
            explodeChanged = true;
          }

          for (const part of loadedAssembly.parts) {
            const grp = getPartExplodeGroup(part);
            const grpAmount = groupOverrides?.[grp];
            const target =
              seqStep !== null
                ? 0 // Assembly sequence brings parts smoothly into their exact original assembled position
                : grpAmount !== undefined
                  ? THREE.MathUtils.clamp(Math.max(globalTargetExplode, grpAmount), 0, 1)
                  : globalTargetExplode;
            const prev = partExplodeFactors.get(part.id) ?? 0;
            let next = prev;
            if (Math.abs(prev - target) > 0.001) {
              if (effectiveReducedMotion || isSoftwareGl) {
                next = target;
              } else {
                next = THREE.MathUtils.damp(prev, target, seqStep !== null ? 5.6 : 7.2, dt);
                if (Math.abs(next - target) <= 0.002) {
                  next = target;
                } else {
                  needsMoreFrames = true;
                }
              }
              partExplodeFactors.set(part.id, next);
              explodeChanged = true;
            }
            if (explodeChanged) {
              const origP = originalPositions.get(part.id);
              if (origP) {
                part.mesh.position.copy(origP).addScaledVector(part.explodedOffset, next);
              }
            }
          }

          if (explodeChanged) {
            applyMechanicalKinematics();
            applyVisualState();
          }

          const mc = stateRef.current.motionConfig;
          if (!mc) {
            // Legacy carousel-only rotation (CarouselShowcaseSection)
            const targetCarDeg = stateRef.current.carouselRotationDeg;
            if (Math.abs(currentCarouselDeg - targetCarDeg) > 0.05) {
              if (effectiveReducedMotion || isSoftwareGl) {
                currentCarouselDeg = targetCarDeg;
              } else {
                currentCarouselDeg = THREE.MathUtils.damp(currentCarouselDeg, targetCarDeg, 6.0, dt);
                if (Math.abs(currentCarouselDeg - targetCarDeg) <= 0.08) {
                  currentCarouselDeg = targetCarDeg;
                } else {
                  needsMoreFrames = true;
                }
              }
              applyMechanicalKinematics();
            }
          } else {
            // Full verified mechanical motion & 6-stage Operating Simulator inside the single animation loop
            const speed = THREE.MathUtils.clamp(mc.speed || 1, 0.25, 3.0);
            const dtSim = dt * speed;
            const limitDeg = THREE.MathUtils.clamp(mc.trapdoorLimitDeg || 60, 20, 85);
            const stepDeg = THREE.MathUtils.clamp(mc.indexStepDeg || 90, 15, 180);
            let motionChanged = false;

            // Keep selected destination bin synchronized with UI while not actively cycling
            if (
              !simCycleActive &&
              !simDropActive &&
              simCycleStage !== 'paused' &&
              simCycleStage !== 'estopped' &&
              typeof mc.selectedBinIndex === 'number'
            ) {
              const clampedBin = THREE.MathUtils.clamp(mc.selectedBinIndex, 0, 3);
              if (clampedBin !== simTargetBinIndex) {
                simTargetBinIndex = clampedBin;
              }
            }

            if (simCycleStage === 'estopped' || simCycleStage === 'paused') {
              // Hard software freeze while E-stopped or paused — do not advance timers or actuators
              if (simCycleStage === 'estopped') {
                simCarouselGoalDeg = simCarouselDeg;
                simTrapdoorGoalDeg = simTrapdoorDeg;
              }
            } else if (simCycleActive && isPageVisible) {
              // 6-stage Operating Simulator state machine
              const holdZ = getChuteHoldZMm(simSampleShape);
              needsMoreFrames = true;
              simCycleElapsedSec += dtSim;
              motionChanged = true;

              if (simCycleStage === 'waste_input') {
                simItemVisible = true;
                simPhaseTimer += dtSim;
                const t = Math.min(1, simPhaseTimer / 1.15);
                simItemZMm = THREE.MathUtils.lerp(HOPPER_ENTRY_Z_MM, holdZ, t * t);
                if (t >= 1) {
                  simItemZMm = holdZ;
                  simCycleStage = 'inspection';
                  simPhaseTimer = 0;
                  simSensors = SIM_SENSOR_PRESETS[simSampleShape];
                  emitSimEvent(
                    'Inspection',
                    'active',
                    'Conceptual inspection started (Camera, Moisture, Metal — SIMULATED, not in STL).',
                  );
                  emitMotionTelemetry(now, true);
                }
              } else if (simCycleStage === 'inspection') {
                simItemVisible = true;
                simItemZMm = holdZ;
                simPhaseTimer += dtSim;
                if (simPhaseTimer >= 1.75) {
                  simCycleStage = 'classification';
                  simPhaseTimer = 0;
                  emitSimEvent(
                    'Classification',
                    'active',
                    `Manual destination confirmed: Bin ${simTargetBinIndex + 1} (${SAMPLE_SHAPE_LABELS[simSampleShape]}).`,
                  );
                  emitMotionTelemetry(now, true);
                }
              } else if (simCycleStage === 'classification') {
                simItemVisible = true;
                simItemZMm = holdZ;
                simPhaseTimer += dtSim;
                if (simPhaseTimer >= 0.85) {
                  simCycleStage = 'positioning';
                  simPhase = 'indexing';
                  simPhaseTimer = 0;
                  simTrapdoorGoalDeg = 0; // Software interlock: close before indexing
                  simCarouselGoalDeg = computeTargetCarouselAngleForBin(simTargetBinIndex, simCarouselDeg);
                  const targetNorm = ((Math.round(simCarouselGoalDeg) % 360) + 360) % 360;
                  emitSimEvent(
                    'Positioning',
                    'active',
                    `Rotating carousel toward Bin ${simTargetBinIndex + 1} (${targetNorm}°). Trapdoor interlock ENGAGED.`,
                  );
                  emitMotionTelemetry(now, true);
                }
              } else if (simCycleStage === 'positioning') {
                simItemVisible = true;
                simItemZMm = holdZ;
                // Strict software simulation interlock: never open trapdoor before carousel reaches target
                const carouselErr = Math.abs(simCarouselDeg - simCarouselGoalDeg);
                simTrapdoorGoalDeg = 0;
                if (carouselErr < 0.35) {
                  simCarouselDeg = simCarouselGoalDeg;
                  simCycleStage = 'discharge';
                  simDischargeSubStage = 'opening';
                  simDropFallT = 0;
                  simPhase = 'opening';
                  simPhaseTimer = 0;
                  simTrapdoorGoalDeg = limitDeg;
                  emitSimEvent(
                    'Discharge',
                    'active',
                    `Carousel aligned at Bin ${simTargetBinIndex + 1}. Interlock released — opening trapdoor to ${limitDeg}°.`,
                  );
                  emitMotionTelemetry(now, true);
                }
              } else if (simCycleStage === 'discharge') {
                simItemVisible = true;
                if (simDischargeSubStage === 'opening') {
                  simTrapdoorGoalDeg = limitDeg;
                  simItemZMm = holdZ;
                  if (Math.abs(simTrapdoorDeg - limitDeg) < 0.8) {
                    simTrapdoorDeg = limitDeg;
                    simDischargeSubStage = 'falling';
                    simDropFallT = 0;
                    simPhase = 'dropping';
                    simPhaseTimer = 0;
                    emitSimEvent(
                      'Discharge',
                      'info',
                      `${SAMPLE_SHAPE_LABELS[simSampleShape]} released into Bin ${simTargetBinIndex + 1}.`,
                    );
                    emitMotionTelemetry(now, true);
                  }
                } else if (simDischargeSubStage === 'falling') {
                  simPhaseTimer += dtSim;
                  simDropFallT = Math.min(1, simPhaseTimer / 0.95);
                  if (simDropFallT >= 1) {
                    recordSettledInBin(simTargetBinIndex, simSampleShape);
                    simDischargeSubStage = 'closing';
                    simPhase = 'closing';
                    simTrapdoorGoalDeg = 0;
                    simPhaseTimer = 0;
                    emitSimEvent(
                      'Settled',
                      'info',
                      `${SAMPLE_SHAPE_LABELS[simSampleShape]} landed inside Bin ${simTargetBinIndex + 1}.`,
                    );
                    emitMotionTelemetry(now, true);
                  }
                } else if (simDischargeSubStage === 'closing') {
                  simTrapdoorGoalDeg = 0;
                  if (Math.abs(simTrapdoorDeg) < 0.6) {
                    simTrapdoorDeg = 0;
                    simCycleActive = false;
                    simCycleStage = 'complete';
                    simPhase = 'idle';
                    simPhaseTimer = 0;
                    simCycleCount += 1;
                    emitSimEvent(
                      'Complete',
                      'info',
                      `Cycle #${simCycleCount} complete → Bin ${simTargetBinIndex + 1} (${simCycleElapsedSec.toFixed(1)}s sim duration).`,
                    );
                    emitMotionTelemetry(now, true);
                  }
                }
              }
            } else if (mc.playing && isPageVisible) {
              // Legacy continuous manual mechanical loop (used only by Manual Controls tab)
              if (simCycleStage === 'complete') {
                simCycleStage = 'standby';
              }
              needsMoreFrames = true;
              if (simPhase === 'idle') {
                clearSettledItem();
                if (mc.shaftCarouselEnabled || mc.gearTrainEnabled) {
                  simPhase = 'indexing';
                  simCarouselGoalDeg = Math.round(simCarouselDeg / stepDeg) * stepDeg + stepDeg;
                  simPhaseTimer = 0;
                } else if (mc.trapdoorEnabled) {
                  simPhase = 'opening';
                  simTrapdoorGoalDeg = limitDeg;
                  simPhaseTimer = 0;
                } else if (mc.dropEnabled) {
                  simPhase = 'dropping';
                  simDropBinIndex = computeActiveDropBinIndex(simCarouselDeg);
                  simDropActive = true;
                  simDropProgress = 0;
                }
              } else if (simPhase === 'indexing') {
                if (!mc.shaftCarouselEnabled && mc.gearTrainEnabled) {
                  simGearDriverDeg += 42 * dtSim;
                  simPhaseTimer += dtSim;
                  motionChanged = true;
                  if (simPhaseTimer > 1.8) {
                    simDropBinIndex = computeActiveDropBinIndex(simCarouselDeg);
                    simPhase = mc.trapdoorEnabled ? 'opening' : mc.dropEnabled ? 'dropping' : 'indexing';
                    simTrapdoorGoalDeg = mc.trapdoorEnabled ? limitDeg : 0;
                    simPhaseTimer = 0;
                  }
                } else if (Math.abs(simCarouselDeg - simCarouselGoalDeg) < 0.25) {
                  simCarouselDeg = simCarouselGoalDeg;
                  if (mc.gearTrainEnabled) {
                    simGearDriverDeg = simCarouselDeg;
                  }
                  simPhaseTimer += dtSim;
                  if (simPhaseTimer > 0.3) {
                    simDropBinIndex = computeActiveDropBinIndex(simCarouselDeg);
                    if (mc.dropEnabled) {
                      clearSettledItem();
                      simDropActive = true;
                      simDropProgress = 0;
                      simPhase = mc.trapdoorEnabled ? 'opening' : 'dropping';
                      simTrapdoorGoalDeg = mc.trapdoorEnabled ? limitDeg : 0;
                    } else if (mc.trapdoorEnabled) {
                      simPhase = 'opening';
                      simTrapdoorGoalDeg = limitDeg;
                    } else {
                      simCycleCount += 1;
                      simPhase = 'idle';
                    }
                    simPhaseTimer = 0;
                    emitMotionTelemetry(now, true);
                  }
                }
              } else if (simPhase === 'opening') {
                simTrapdoorGoalDeg = limitDeg;
                simDropBinIndex = computeActiveDropBinIndex(simCarouselDeg);
                if (mc.dropEnabled && !simDropActive) {
                  clearSettledItem();
                  simDropActive = true;
                  simDropProgress = 0;
                }
                if (simDropActive && simDropProgress < 0.42) {
                  simDropProgress = Math.min(0.42, simDropProgress + 0.55 * dtSim);
                  motionChanged = true;
                }
                if (Math.abs(simTrapdoorDeg - limitDeg) < 0.5) {
                  simTrapdoorDeg = limitDeg;
                  simPhase = mc.dropEnabled ? 'dropping' : 'closing';
                  simPhaseTimer = 0;
                  if (!mc.dropEnabled) simTrapdoorGoalDeg = 0;
                  emitMotionTelemetry(now, true);
                }
              } else if (simPhase === 'dropping') {
                if (!simDropActive) {
                  simDropBinIndex = computeActiveDropBinIndex(simCarouselDeg);
                  simDropActive = true;
                  simDropProgress = 0.45;
                }
                simDropProgress += 0.68 * dtSim;
                motionChanged = true;
                if (simDropProgress >= 1) {
                  simDropActive = false;
                  simDropProgress = 0;
                  recordSettledInBin(simDropBinIndex, simSampleShape);
                  if (mc.trapdoorEnabled) {
                    simPhase = 'closing';
                    simTrapdoorGoalDeg = 0;
                  } else {
                    simCycleCount += 1;
                    simPhase = 'idle';
                  }
                  emitMotionTelemetry(now, true);
                }
              } else if (simPhase === 'closing') {
                simTrapdoorGoalDeg = 0;
                if (Math.abs(simTrapdoorDeg) < 0.4) {
                  simTrapdoorDeg = 0;
                  simCycleCount += 1;
                  simPhase = 'idle';
                  simPhaseTimer = 0;
                  emitMotionTelemetry(now, true);
                }
              }
            } else if (simDropActive) {
              // Manual triggered one-shot waste drop: wait for carousel alignment interlock, then drop into target bin interior
              needsMoreFrames = true;
              const carouselMovingNow = Math.abs(simCarouselDeg - simCarouselGoalDeg) >= 0.35;
              if (simManualDropPendingAlign || carouselMovingNow) {
                simTrapdoorGoalDeg = 0;
                if (simDropProgress < 0.4) {
                  simDropProgress = Math.min(0.4, simDropProgress + 0.62 * dtSim);
                }
                if (!carouselMovingNow) {
                  simCarouselDeg = simCarouselGoalDeg;
                  simManualDropPendingAlign = false;
                  if (mc.trapdoorEnabled) simTrapdoorGoalDeg = limitDeg;
                }
              } else if (simDropProgress < 0.4 && mc.trapdoorEnabled) {
                simDropProgress += 0.62 * dtSim;
                if (simDropProgress >= 0.4) simTrapdoorGoalDeg = limitDeg;
              } else if (simDropProgress < 0.55 && mc.trapdoorEnabled && Math.abs(simTrapdoorDeg - limitDeg) > 1.5) {
                simTrapdoorGoalDeg = limitDeg;
                simDropProgress = Math.min(0.54, simDropProgress + 0.1 * dtSim);
              } else {
                simDropProgress += 0.72 * dtSim;
              }
              motionChanged = true;
              if (simDropProgress >= 1) {
                simDropActive = false;
                simDropProgress = 0;
                simManualDropPendingAlign = false;
                recordSettledInBin(simDropBinIndex, simSampleShape);
                if (mc.trapdoorEnabled) simTrapdoorGoalDeg = 0;
                simCycleCount += 1;
                simPhase = 'idle';
                emitSimEvent(
                  'Settled',
                  'info',
                  `Test ${SAMPLE_SHAPE_LABELS[simSampleShape]} landed inside Bin ${simDropBinIndex + 1}.`,
                );
                emitMotionTelemetry(now, true);
              }
            }

            // Smoothly damp carousel & shaft toward goal angle (frozen while paused/estopped)
            if (
              simCycleStage !== 'estopped' &&
              simCycleStage !== 'paused' &&
              Math.abs(simCarouselDeg - simCarouselGoalDeg) > 0.05
            ) {
              const prev = simCarouselDeg;
              if (effectiveReducedMotion || isSoftwareGl) {
                simCarouselDeg = simCarouselGoalDeg;
              } else {
                simCarouselDeg = THREE.MathUtils.damp(simCarouselDeg, simCarouselGoalDeg, 4.4 * speed, dt);
                if (Math.abs(simCarouselDeg - simCarouselGoalDeg) <= 0.1) {
                  simCarouselDeg = simCarouselGoalDeg;
                } else {
                  needsMoreFrames = true;
                }
              }
              if (mc.gearTrainEnabled) {
                simGearDriverDeg += simCarouselDeg - prev;
              }
              motionChanged = true;
            }

            // Software interlock enforcement on trapdoor actuation: never permit opening while carousel moves
            const carouselIsMoving = Math.abs(simCarouselDeg - simCarouselGoalDeg) >= 0.35;
            if (carouselIsMoving && simTrapdoorGoalDeg > 0.5) {
              simTrapdoorGoalDeg = 0;
              if (!simLastInterlockWarn) {
                simLastInterlockWarn = true;
                emitSimEvent(
                  'Interlock',
                  'warning',
                  'Trapdoor blocked by software interlock while carousel is moving.',
                );
              }
            } else if (!carouselIsMoving) {
              simLastInterlockWarn = false;
            }

            // Smoothly damp trapdoor toward goal angle (frozen while paused/estopped)
            if (
              simCycleStage !== 'estopped' &&
              simCycleStage !== 'paused' &&
              Math.abs(simTrapdoorDeg - simTrapdoorGoalDeg) > 0.05
            ) {
              if (effectiveReducedMotion || isSoftwareGl) {
                simTrapdoorDeg = simTrapdoorGoalDeg;
              } else {
                simTrapdoorDeg = THREE.MathUtils.damp(simTrapdoorDeg, simTrapdoorGoalDeg, 6.0 * speed, dt);
                if (Math.abs(simTrapdoorDeg - simTrapdoorGoalDeg) <= 0.1) {
                  simTrapdoorDeg = simTrapdoorGoalDeg;
                } else {
                  needsMoreFrames = true;
                }
              }
              motionChanged = true;
            }

            if (motionChanged) {
              applyMechanicalKinematics();
              emitMotionTelemetry(now);
            }
          }
        }

        // Hide floor grid / contact shadow when orbiting underneath so Bottom view is unobstructed
        floorGroup.visible = camera.position.y >= 0.04;

        // Report normalized azimuth angle
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        const angleDeg =
          ((Math.round(THREE.MathUtils.radToDeg(_spherical.theta)) % 360) + 360) % 360;
        if (angleDeg !== lastReportedAngleDeg) {
          lastReportedAngleDeg = angleDeg;
          callbacksRef.current.onAngleChange?.(angleDeg);
        }

        try {
          renderer.render(scene, camera);
        } catch {
          disposed = true;
          callbacksRef.current.onWebGLUnavailable?.();
          return;
        }

        projectLabels();

        if (needsMoreFrames && !syncPending) {
          afterDraw(() => {
            if (!disposed && !contextLost && rafId === null) {
              rafId = requestAnimationFrame(renderFrame);
            }
          });
        } else if (!needsMoreFrames) {
          lastFrameNow = null;
        }
      };

      const requestRender = () => {
        if (disposed || contextLost || rafId !== null) return;
        rafId = requestAnimationFrame(renderFrame);
      };
      requestRenderRef.current = requestRender;

      const computeVisibleFit = (targetOut: THREE.Vector3): number => {
        if (!loadedAssembly) {
          targetOut.copy(baseTarget);
          return baseDistance;
        }
        const fitBox = new THREE.Box3();
        loadedAssembly.group.updateMatrixWorld(true);
        const usePreview = Boolean(loadedAssembly.previewMesh?.visible);
        if (usePreview && loadedAssembly.previewMesh) {
          fitBox.setFromObject(loadedAssembly.previewMesh);
        } else {
          for (const p of loadedAssembly.parts) {
            if (!p.mesh.visible) continue;
            _box3.setFromObject(p.mesh);
            fitBox.union(_box3);
          }
        }
        if (fitBox.isEmpty()) {
          fitBox.copy(loadedAssembly.bounds);
        }
        fitBox.getCenter(targetOut);
        const sz = fitBox.getSize(_vec3A);
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const aspect = Math.max(0.55, cachedWidth / Math.max(1, cachedHeight));
        const hFov = 2 * Math.atan(Math.tan(vFov * 0.5) * aspect);
        const maxVert = Math.max(sz.y, 0.35);
        const maxHoriz = Math.max(sz.x, sz.z, 0.35);
        const distV = (maxVert * 0.62) / Math.tan(vFov * 0.5);
        const distH = (maxHoriz * 0.62) / Math.tan(hFov * 0.5);
        return THREE.MathUtils.clamp(Math.max(distV, distH) * 1.12, controls.minDistance, controls.maxDistance);
      };

      const fitToScreen = () => {
        const fittedDist = computeVisibleFit(goalTarget);
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        goalRadius = fittedDist;
        goalAzimuth = _spherical.theta;
        goalPolar = _spherical.phi;
        transitionActive = true;
        requestRender();
      };

      const setCameraPreset = (preset: StlCameraPreset) => {
        if (preset === 'fit') {
          fitToScreen();
          return;
        }
        const fittedDist = computeVisibleFit(goalTarget);
        switch (preset) {
          case 'front':
            goalAzimuth = 0;
            goalPolar = Math.PI * 0.5;
            goalRadius = fittedDist;
            break;
          case 'rear':
            goalAzimuth = Math.PI;
            goalPolar = Math.PI * 0.5;
            goalRadius = fittedDist;
            break;
          case 'left':
            goalAzimuth = -Math.PI / 2;
            goalPolar = Math.PI * 0.5;
            goalRadius = fittedDist;
            break;
          case 'right':
            goalAzimuth = Math.PI / 2;
            goalPolar = Math.PI * 0.5;
            goalRadius = fittedDist;
            break;
          case 'top':
            goalAzimuth = 0;
            goalPolar = 0.08;
            goalRadius = fittedDist * 1.04;
            break;
          case 'bottom':
            goalAzimuth = 0;
            goalPolar = Math.PI - 0.14;
            goalRadius = fittedDist * 1.04;
            break;
          case 'gearbox':
            if (loadedAssembly) {
              const gearTray = loadedAssembly.getPartById('gear_tray');
              if (gearTray) {
                loadedAssembly.group.updateMatrixWorld(true);
                _box3.setFromObject(gearTray.mesh);
                _box3.getCenter(goalTarget);
              } else {
                goalTarget.set(baseTarget.x, baseTarget.y + 0.85, baseTarget.z);
              }
            }
            goalAzimuth = -0.55;
            goalPolar = 0.82;
            goalRadius = 1.48;
            break;
          case 'iso':
          default:
            goalTarget.copy(baseTarget);
            goalAzimuth = defaultAzimuthRad;
            goalPolar = defaultPolarRad;
            goalRadius = baseDistance;
            break;
        }
        transitionActive = true;
        requestRender();
      };

      const focusPart = (partId: string) => {
        if (!loadedAssembly) return;
        const part = loadedAssembly.getPartById(partId);
        if (!part) return;
        loadedAssembly.group.updateMatrixWorld(true);
        _box3.setFromObject(part.mesh);
        if (_box3.isEmpty()) return;
        _box3.getCenter(goalTarget);
        const s = _box3.getSize(_vec3A);
        const maxD = Math.max(s.x, s.y, s.z, 0.18);
        goalRadius = THREE.MathUtils.clamp(maxD * 3.0, 0.9, 4.6);
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        goalAzimuth = _spherical.theta;
        goalPolar = THREE.MathUtils.clamp(_spherical.phi, 0.25, Math.PI - 0.25);
        transitionActive = true;
        requestRender();
      };

      const syncGoalFromCamera = () => {
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        goalTarget.copy(controls.target);
        goalRadius = _spherical.radius;
        goalAzimuth = _spherical.theta;
        goalPolar = _spherical.phi;
      };

      apiRef.current = {
        resetView: () => setCameraPreset('iso'),
        fitToScreen,
        zoomIn: () => {
          syncGoalFromCamera();
          goalRadius = THREE.MathUtils.clamp(goalRadius * 0.82, controls.minDistance, controls.maxDistance);
          transitionActive = true;
          requestRender();
        },
        zoomOut: () => {
          syncGoalFromCamera();
          goalRadius = THREE.MathUtils.clamp(goalRadius * 1.22, controls.minDistance, controls.maxDistance);
          transitionActive = true;
          requestRender();
        },
        setCameraPreset,
        focusPart,
        stepMotionForward: () => {
          if (simCycleStage === 'estopped') return;
          const stepDeg = stateRef.current.motionConfig?.indexStepDeg || 90;
          simCarouselGoalDeg = Math.round(simCarouselGoalDeg / stepDeg) * stepDeg + stepDeg;
          simPhase = 'indexing';
          emitSimEvent('Manual', 'info', `Carousel stepped forward by +${stepDeg}° (assumption).`);
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        stepMotionBackward: () => {
          if (simCycleStage === 'estopped') return;
          const stepDeg = stateRef.current.motionConfig?.indexStepDeg || 90;
          simCarouselGoalDeg = Math.round(simCarouselGoalDeg / stepDeg) * stepDeg - stepDeg;
          simPhase = 'indexing';
          emitSimEvent('Manual', 'info', `Carousel stepped backward by −${stepDeg}° (assumption).`);
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        resetMotion: () => {
          simCarouselDeg = 0;
          simCarouselGoalDeg = 0;
          simGearDriverDeg = 0;
          simTrapdoorDeg = 0;
          simTrapdoorGoalDeg = 0;
          simDropActive = false;
          simDropProgress = 0;
          simDropFallT = 0;
          simManualDropPendingAlign = false;
          clearSettledItem();
          simPhase = 'idle';
          simPhaseTimer = 0;
          simCycleActive = false;
          simCycleStage = 'standby';
          simPausedFromStage = null;
          simCycleElapsedSec = 0;
          simItemVisible = false;
          simItemZMm = HOPPER_ENTRY_Z_MM;
          simSensors = null;
          simLastInterlockWarn = false;
          simCycleCount = 0;
          applyMechanicalKinematics();
          emitSimEvent('Standby', 'info', 'Simulator reset to standby. Emergency Stop cleared.');
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        moveCarouselToBin: (binIndex: number) => {
          if (simCycleStage === 'estopped') return;
          simTargetBinIndex = THREE.MathUtils.clamp(binIndex, 0, 3);
          simCarouselGoalDeg = computeTargetCarouselAngleForBin(simTargetBinIndex, simCarouselGoalDeg);
          simPhase = 'indexing';
          emitSimEvent('Manual', 'info', `Carousel indexing to Bin ${simTargetBinIndex + 1}.`);
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        stepCarouselBy: (deltaDeg: number) => {
          if (simCycleStage === 'estopped') return;
          simCarouselGoalDeg += deltaDeg;
          simPhase = 'indexing';
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        setTrapdoorTarget: (openFraction: number) => {
          if (simCycleStage === 'estopped') return;
          const clamped = THREE.MathUtils.clamp(openFraction, 0, 1);
          if (clamped > 0 && Math.abs(simCarouselDeg - simCarouselGoalDeg) >= 0.35) {
            simTrapdoorGoalDeg = 0;
            emitSimEvent(
              'Interlock',
              'warning',
              'Manual trapdoor open blocked: carousel has not reached target position.',
            );
            emitMotionTelemetry(performance.now(), true);
            requestRender();
            return;
          }
          const limitDeg = THREE.MathUtils.clamp(stateRef.current.motionConfig?.trapdoorLimitDeg || 60, 20, 85);
          simTrapdoorGoalDeg = clamped * limitDeg;
          emitSimEvent('Manual', 'info', clamped > 0 ? `Trapdoor opening to ${Math.round(simTrapdoorGoalDeg)}°.` : 'Trapdoor closing.');
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        triggerWasteDrop: () => {
          if (simCycleStage === 'estopped') return;
          if (!simCycleActive && simCycleStage === 'complete') {
            simCycleStage = 'standby';
          }
          clearSettledItem();
          // Determine intended bin: follow commanded goal bin or currently aligned bin under chute, and align cleanly if straddling an inter-bin gap
          const goalBinIdx = computeActiveDropBinIndex(simCarouselGoalDeg);
          simDropBinIndex = goalBinIdx;
          const alignedDeg = computeTargetCarouselAngleForBin(goalBinIdx, simCarouselDeg);
          const angularErr = Math.abs(simCarouselDeg - alignedDeg);
          if (angularErr >= 1.5 || Math.abs(simCarouselDeg - simCarouselGoalDeg) >= 0.35) {
            simCarouselGoalDeg = alignedDeg;
            simManualDropPendingAlign = true;
            simTrapdoorGoalDeg = 0;
          } else {
            simCarouselGoalDeg = alignedDeg;
            simManualDropPendingAlign = false;
          }
          simDropActive = true;
          simDropProgress = 0.01;
          simPhase = 'dropping';
          emitSimEvent(
            'Manual',
            'info',
            `Triggered test drop (${SAMPLE_SHAPE_LABELS[simSampleShape]}) into Bin ${simDropBinIndex + 1}.`,
          );
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        startOperatingCycle: (targetBinIndex: number, shape: SampleObjectShape) => {
          if (simCycleStage === 'estopped') {
            emitSimEvent('E-Stop', 'fault', 'Cannot start cycle while Emergency Stop is active. Reset first.');
            return;
          }
          simTargetBinIndex = THREE.MathUtils.clamp(targetBinIndex, 0, 3);
          setDropShape(shape);
          clearSettledItem();
          simDropActive = false;
          simDropProgress = 0;
          simDropFallT = 0;
          simManualDropPendingAlign = false;
          simCycleActive = true;
          simCycleStage = 'waste_input';
          simPausedFromStage = null;
          simCycleElapsedSec = 0;
          simPhaseTimer = 0;
          simPhase = 'idle';
          simTrapdoorGoalDeg = 0;
          simItemZMm = HOPPER_ENTRY_Z_MM;
          simItemVisible = true;
          simSensors = null;
          simLastInterlockWarn = false;
          applyMechanicalKinematics();
          emitSimEvent(
            'Waste Input',
            'active',
            `Cycle started — feeding ${SAMPLE_SHAPE_LABELS[shape]} into the intake hopper (target: Bin ${simTargetBinIndex + 1}).`,
          );
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        pauseOperatingCycle: () => {
          if (!simCycleActive || simCycleStage === 'paused' || simCycleStage === 'estopped') return;
          simPausedFromStage = simCycleStage;
          simCycleStage = 'paused';
          emitSimEvent('Paused', 'warning', `Simulation paused at stage: ${simPausedFromStage.replace('_', ' ')}.`);
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        resumeOperatingCycle: () => {
          if (simCycleStage !== 'paused' || !simPausedFromStage) return;
          const resumed = simPausedFromStage;
          simCycleStage = resumed;
          simPausedFromStage = null;
          emitSimEvent('Resumed', 'active', `Simulation resumed at stage: ${resumed.replace('_', ' ')}.`);
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        emergencyStopSimulation: () => {
          simCarouselGoalDeg = simCarouselDeg;
          simTrapdoorGoalDeg = simTrapdoorDeg;
          simCycleActive = false;
          simDropActive = false;
          simPausedFromStage = simCycleStage !== 'standby' && simCycleStage !== 'complete' ? simCycleStage : null;
          simCycleStage = 'estopped';
          simPhase = 'idle';
          applyMechanicalKinematics();
          emitSimEvent(
            'E-Stop',
            'fault',
            'Emergency Stop Simulation engaged — all motion frozen (software only, not a physical safety interlock).',
          );
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        setSampleObjectShape: (shape: SampleObjectShape) => {
          setDropShape(shape);
          if (simSettledBinIndex !== null) {
            recordSettledInBin(simSettledBinIndex, shape);
          }
          applyMechanicalKinematics();
          emitMotionTelemetry(performance.now(), true);
          requestRender();
        },
        clearMeasurement: () => {
          measurePtA = null;
          measurePtB = null;
          updateMeasureVisuals();
          requestRender();
        },
      };

      // Controls & raycast pointer interaction
      const onControlsStart = () => {
        transitionActive = false;
        isInteracting = true;
        callbacksRef.current.onDraggingChange?.(true);
        requestRender();
      };
      const onControlsChange = () => requestRender();
      const onControlsEnd = () => {
        isInteracting = false;
        callbacksRef.current.onDraggingChange?.(false);
        requestRender();
      };
      controls.addEventListener('start', onControlsStart);
      controls.addEventListener('change', onControlsChange);
      controls.addEventListener('end', onControlsEnd);

      let downX = 0;
      let downY = 0;
      const activePointers = new Set<number>();
      let wasMultiTouch = false;
      const getHitResult = (
        e: PointerEvent,
        includeHiddenPreviewParts = false,
      ): { part: LoadedStlPart; pointWorld: THREE.Vector3 } | null => {
        if (!loadedAssembly || !allowSelection) return null;
        const rect = canvasEl.getBoundingClientRect();
        _pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        _pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        raycaster.setFromCamera(_pointerNdc, camera);
        const st = stateRef.current;
        const restricted = st.onlySubsystems ? new Set(st.onlySubsystems) : null;
        const hiddenFileSet = st.hiddenFiles && st.hiddenFiles.length > 0 ? new Set(st.hiddenFiles) : null;
        const pickableMeshes: THREE.Object3D[] = [];
        for (const p of loadedAssembly.parts) {
          const allowedBySubset = !restricted || (p.subsystem ? restricted.has(p.subsystem) : false);
          const hiddenByShellView =
            st.shellViewMode === 'internal' &&
            WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(p.file);
          const allowedByToggle =
            (p.subsystem ? st.visibleSubsystems[p.subsystem] !== false : true) &&
            !(hiddenFileSet && hiddenFileSet.has(p.file)) &&
            !hiddenByShellView;
          if (p.mesh.visible || (includeHiddenPreviewParts && allowedBySubset && allowedByToggle)) {
            pickableMeshes.push(p.mesh);
          }
        }
        if (pickableMeshes.length === 0) return null;
        const hits = raycaster.intersectObjects(pickableMeshes, false);
        if (hits.length === 0) return null;
        const partId = hits[0].object.userData.stlPartId;
        const part = typeof partId === 'string' ? loadedAssembly.getPartById(partId) ?? null : null;
        return part ? { part, pointWorld: hits[0].point.clone() } : null;
      };
      const getHitPart = (e: PointerEvent, includeHiddenPreviewParts = false): LoadedStlPart | null =>
        getHitResult(e, includeHiddenPreviewParts)?.part ?? null;

      const onPointerDown = (e: PointerEvent) => {
        activePointers.add(e.pointerId);
        if (activePointers.size > 1) {
          wasMultiTouch = true;
        }
        downX = e.clientX;
        downY = e.clientY;
      };
      const onPointerUp = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        const skipMulti = wasMultiTouch;
        if (activePointers.size === 0) {
          wasMultiTouch = false;
        }
        if (skipMulti || !allowSelection || disposed) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const tapLimit = e.pointerType === 'touch' ? 12 : 6;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > tapLimit) return;
        // Seamless click selection even when viewing assembly_preview.stl
        const inAssemblyPreview = Boolean(loadedAssembly?.previewMesh?.visible);
        const res = getHitResult(e, inAssemblyPreview);
        if (res && loadedAssembly) {
          const cadLocal = loadedAssembly.cadGroup.worldToLocal(res.pointWorld.clone());
          const pt: CadPointMm = {
            x: Number(cadLocal.x.toFixed(2)),
            y: Number(cadLocal.y.toFixed(2)),
            z: Number(cadLocal.z.toFixed(2)),
            partId: res.part.id,
            file: res.part.file,
          };
          callbacksRef.current.onInspectPoint?.(pt);
          if (stateRef.current.inspectionConfig?.measureMode) {
            if (!measurePtA || (measurePtA && measurePtB)) {
              measurePtA = pt;
              measurePtB = null;
            } else {
              measurePtB = pt;
            }
            updateMeasureVisuals();
            requestRender();
            return;
          }
        } else if (!stateRef.current.inspectionConfig?.measureMode) {
          callbacksRef.current.onInspectPoint?.(null);
        }
        callbacksRef.current.onSelectPart?.(res ? res.part.id : null);
      };
      const onPointerCancel = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        if (activePointers.size === 0) {
          wasMultiTouch = false;
        }
      };
      const onPointerMove = (e: PointerEvent) => {
        if (!allowSelection || disposed || isInteracting || e.pointerType !== 'mouse') return;
        const now = performance.now();
        if (now - lastRaycastTime < 55) return;
        lastRaycastTime = now;
        const inAssemblyPreview = Boolean(loadedAssembly?.previewMesh?.visible);
        const hit = getHitPart(e, inAssemblyPreview);
        const hitId = hit ? hit.id : null;
        canvasEl.style.cursor = hitId ? 'pointer' : '';
        if (hitId !== stateRef.current.hoveredPartId) {
          callbacksRef.current.onHoverPart?.(hitId);
        }
      };
      const onPointerLeave = () => {
        canvasEl.style.cursor = '';
        if (stateRef.current.hoveredPartId) {
          callbacksRef.current.onHoverPart?.(null);
        }
      };

      canvasEl.addEventListener('pointerdown', onPointerDown, { passive: true });
      canvasEl.addEventListener('pointerup', onPointerUp, { passive: true });
      canvasEl.addEventListener('pointercancel', onPointerCancel, { passive: true });
      canvasEl.addEventListener('pointermove', onPointerMove, { passive: true });
      canvasEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

      // Begin loading real binary STL files from public/models/
      const manifest = STL_MODEL_MANIFEST['waste-sorter'];
      callbacksRef.current.onLoadStatus?.({
        phase: 'loading',
        loadedCount: 0,
        totalCount: 24,
        currentFile: manifest.assemblyPreviewFile ?? 'assembly_preview.stl',
        loadedFiles: [],
        errors: [],
        triangleCounts: {},
        fileDimsMm: {},
        cadSizeMm: { x: 250, y: 216.51, z: 450 },
        instanceCount: 0,
      });

      loadStlAssembly(manifest, {
        signal: abortController.signal,
        onProgress: (prog) => {
          if (disposed) return;
          callbacksRef.current.onLoadStatus?.({
            phase: 'loading',
            loadedCount: prog.loadedCount,
            totalCount: prog.totalCount,
            currentFile: prog.currentFile,
            loadedFiles: [],
            errors: [],
            triangleCounts: {},
            fileDimsMm: {},
            cadSizeMm: { x: 250, y: 216.51, z: 450 },
            instanceCount: 0,
          });
        },
      })
        .then((assembly) => {
          if (disposed) {
            assembly.dispose();
            return;
          }
          loadedAssembly = assembly;
          for (const part of assembly.parts) {
            originalQuats.set(part.id, part.mesh.quaternion.clone());
            originalPositions.set(part.id, part.basePosition.clone());
          }
          scene.add(assembly.group);
          assembly.cadGroup.add(dropItemMesh);
          assembly.cadGroup.add(inspectionGroup);
          computeFittedView();
          // Place camera cleanly on initial fitted framing
          controls.target.copy(baseTarget);
          _spherical.set(baseDistance, defaultPolarRad, defaultAzimuthRad);
          _offset.setFromSpherical(_spherical);
          camera.position.copy(baseTarget).add(_offset);
          camera.lookAt(baseTarget);
          controls.update();

          // Seat contact shadow directly beneath the assembly / subset
          if (stateRef.current.onlySubsystems?.length) {
            shadowPlane.position.y = Math.max(0.001, baseTarget.y - 0.52);
          } else {
            shadowPlane.position.y = 0.001;
          }

          applyVisualState();
          currentExplode = THREE.MathUtils.clamp(stateRef.current.explodeAmount, 0, 1);
          if (currentExplode > 0) {
            assembly.applyExplode(currentExplode);
          }

          const hasErrors = assembly.errors.length > 0;
          const phase =
            assembly.loadedFiles.length === 0
              ? 'error'
              : hasErrors
                ? 'partial'
                : 'ready';

          callbacksRef.current.onLoadStatus?.({
            phase,
            loadedCount: assembly.loadedFiles.length,
            totalCount: assembly.loadedFiles.length + assembly.errors.length,
            currentFile: '',
            loadedFiles: assembly.loadedFiles,
            errors: assembly.errors,
            triangleCounts: assembly.triangleCounts,
            fileDimsMm: assembly.fileDimsMm,
            cadSizeMm: {
              x: Number(assembly.cadSizeMm.x.toFixed(2)),
              y: Number(assembly.cadSizeMm.y.toFixed(2)),
              z: Number(assembly.cadSizeMm.z.toFixed(2)),
            },
            instanceCount: assembly.parts.length,
          });

          if (!isSoftwareGl) {
            try {
              renderer.compile(scene, camera);
            } catch {
              // non-fatal
            }
          }

          requestRender();
        })
        .catch((err) => {
          if (disposed) return;
          if (err instanceof DOMException && err.name === 'AbortError') return;
          callbacksRef.current.onLoadStatus?.({
            phase: 'error',
            loadedCount: 0,
            totalCount: 24,
            currentFile: '',
            loadedFiles: [],
            errors: [
              {
                partId: 'assembly',
                file: 'assembly_preview.stl',
                url: '/models/assembly_preview.stl',
                message: err instanceof Error ? err.message : 'Failed to load STL assembly.',
              },
            ],
            triangleCounts: {},
            fileDimsMm: {},
            cadSizeMm: { x: 0, y: 0, z: 0 },
            instanceCount: 0,
          });
        });

      // Responsive container resize (deferred via rAF with updateStyle=false to prevent ResizeObserver loops)
      let resizeRafId = 0;
      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed) return;
        const w = Math.floor(entry.contentRect.width);
        const h = Math.floor(entry.contentRect.height);
        if (w < 1 || h < 1 || (w === cachedWidth && h === cachedHeight)) return;
        cancelAnimationFrame(resizeRafId);
        resizeRafId = requestAnimationFrame(() => {
          if (disposed) return;
          cachedWidth = w;
          cachedHeight = h;
          camera.fov = w < 480 ? 44 : 36;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          computeFittedView();
          requestRender();
        });
      });
      resizeObserver.observe(container);

      const onMotionChange = (e: MediaQueryListEvent) => {
        prefersReducedMotion = e.matches;
        controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
        requestRender();
      };
      motionMedia.addEventListener('change', onMotionChange);

      const onVisibilityChange = () => {
        isPageVisible = !document.hidden;
        if (isPageVisible && isInViewport) requestRender();
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        cancelPendingSync();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        callbacksRef.current.onContextLostChange?.(true);
      };
      const onContextRestored = () => {
        contextLost = false;
        try {
          envRT.dispose();
          envRT = buildEnvironmentTexture();
          scene.environment = envRT.texture;
        } catch {
          callbacksRef.current.onWebGLUnavailable?.();
          return;
        }
        callbacksRef.current.onContextLostChange?.(false);
        requestRender();
      };
      canvasEl.addEventListener('webglcontextlost', onContextLost);
      canvasEl.addEventListener('webglcontextrestored', onContextRestored);

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry || disposed) return;
          isInViewport = entry.isIntersecting;
          if (entry.isIntersecting) requestRender();
        },
        { threshold: 0.04 },
      );
      intersectionObserver.observe(container);

      // Initial clear frame
      requestRender();

      return () => {
        disposed = true;
        abortController.abort();
        requestRenderRef.current = null;
        applyVisualStateRef.current = null;
        cancelPendingSync();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
        cancelAnimationFrame(resizeRafId);
        intersectionObserver.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        motionMedia.removeEventListener('change', onMotionChange);
        canvasEl.removeEventListener('pointerdown', onPointerDown);
        canvasEl.removeEventListener('pointerup', onPointerUp);
        canvasEl.removeEventListener('pointercancel', onPointerCancel);
        canvasEl.removeEventListener('pointermove', onPointerMove);
        canvasEl.removeEventListener('pointerleave', onPointerLeave);
        canvasEl.removeEventListener('webglcontextlost', onContextLost);
        canvasEl.removeEventListener('webglcontextrestored', onContextRestored);
        controls.removeEventListener('start', onControlsStart);
        controls.removeEventListener('change', onControlsChange);
        controls.removeEventListener('end', onControlsEnd);
        controls.dispose();
        selectOutline.removeFromParent();
        hoverOutline.removeFromParent();
        edgesCache.forEach((edgeGeo) => edgeGeo.dispose());
        edgesCache.clear();
        emptyEdgeGeo.dispose();
        hoverEmptyEdgeGeo.dispose();
        selectOutlineMat.dispose();
        hoverOutlineMat.dispose();
        dropItemMesh.removeFromParent();
        Object.values(sampleGeometries).forEach((g) => g.dispose());
        dropItemMat.dispose();
        inspectionGroup.removeFromParent();
        cadGridHelper.geometry.dispose();
        cadGridMats.forEach((m) => m.dispose());
        axisGeoX.dispose();
        axisGeoY.dispose();
        axisGeoZ.dispose();
        axisMatX.dispose();
        axisMatY.dispose();
        axisMatZ.dispose();
        axisTipGeo.dispose();
        tipMatX.dispose();
        tipMatY.dispose();
        tipMatZ.dispose();
        measureMarkerGeo.dispose();
        measureMatA.dispose();
        measureMatB.dispose();
        measureLineGeo.dispose();
        measureLineMat.dispose();
        sectionHelperGeo.dispose();
        sectionHelperMat.dispose();
        sectionBorderGeo.dispose();
        sectionBorderMat.dispose();
        if (loadedAssembly) {
          loadedAssembly.dispose();
        }
        shadowPlaneGeo.dispose();
        shadowPlaneMat.dispose();
        shadowTex.dispose();
        if (gridHelper) {
          gridHelper.geometry.dispose();
          if (Array.isArray(gridHelper.material)) {
            gridHelper.material.forEach((m) => m.dispose());
          } else {
            gridHelper.material.dispose();
          }
        }
        envRT.dispose();
        pmremGenerator.dispose();
        renderer.dispose();
        container.replaceChildren();
      };
    }, [allowPan, allowSelection, allowTouchDrag, allowWheelZoom, initialAzimuthDeg, transparentBackground]);

    return (
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive Three.js viewer for the original Hexagonal Waste Separator System STL CAD model"
      />
    );
  },
);

WasteSorterStlCanvas.displayName = 'WasteSorterStlCanvas';
