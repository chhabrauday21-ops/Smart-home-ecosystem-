import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { AerovexOperatingModeId } from '../../../data/airPurifierData';
import {
  AirflowStageId,
  AirflowSystemHandle,
  createAerovexAirflowSystem,
} from './aerovexAirflow';
import { buildAerovexModel, AerovexModelHandle } from './aerovexModel';
import { AEROVEX_PARTS, AerovexPartId, AerovexViewMode } from './aerovexParts';
import {
  AEROVEX_CAMERA_PRESETS,
  AerovexCameraPreset,
  AerovexCameraPresetId,
} from './aerovexPresets';

export type { AerovexCameraPreset, AerovexCameraPresetId };
export { AEROVEX_CAMERA_PRESETS };

const HERO_PRESET: AerovexCameraPreset = {
  id: 'hero',
  label: 'Isometric View',
  position: [2.42, 1.82, 3.0],
  target: [0, 1.1, 0],
};

const EXPLODED_OVERVIEW_PRESET: AerovexCameraPreset = {
  id: 'hero',
  label: 'Exploded Isometric',
  position: [4.85, 2.85, 6.85],
  target: [0, 2.05, 0],
};

const SHORT_CALLOUT_LABELS: Readonly<Record<AerovexPartId, string>> = {
  'solar-cap': 'Solar Panel Cap',
  'controller-bay': 'AI Controller & Sensors',
  'wiring-harness': 'Power & PWM Wiring',
  'aqi-oled': 'Public AQI OLED',
  'exhaust-vents': 'Clean Air Exhaust',
  'upper-hepa-2': 'Upper H13 HEPA 2',
  'booster-fan-2': 'Booster Fan 2',
  'lower-hepa-1': 'Lower H13 HEPA 1',
  'inlet-fan-1': 'Inlet Fan 1',
  'internal-supports': 'Structural Supports',
  'intake-louvers': 'Air Intake Louvers',
  'hex-enclosure': 'Hex Shroud Panels',
  'base-flange': 'Base Mounting Flange',
};

const CALLOUT_ORDER: ReadonlyArray<AerovexPartId> = [
  'solar-cap',
  'controller-bay',
  'wiring-harness',
  'aqi-oled',
  'exhaust-vents',
  'upper-hepa-2',
  'booster-fan-2',
  'lower-hepa-1',
  'inlet-fan-1',
  'internal-supports',
  'intake-louvers',
  'hex-enclosure',
  'base-flange',
];

export interface AerovexCanvasHandle {
  setPreset: (presetId: AerovexCameraPresetId) => void;
  focusPart: (partId: AerovexPartId, explodeOverride?: number) => void;
  frameExploded: (isExploded: boolean) => void;
  resetAirflow: () => void;
  resetCamera: () => void;
  resetView: () => void;
}

interface AerovexCanvasProps {
  active?: boolean;
  mode: AerovexOperatingModeId;
  fanLevel: 1 | 2 | 3;
  exploded: number;
  viewMode?: AerovexViewMode;
  showAirflow: boolean;
  airflowPlaying: boolean;
  airflowStage: AirflowStageId | null;
  autoRotate: boolean;
  showLabels?: boolean;
  allowAssembledLabels?: boolean;
  selectedPart: AerovexPartId | null;
  onSelectPart?: (partId: AerovexPartId | null) => void;
  onHoverPart?: (partId: AerovexPartId | null) => void;
  onManualPresetBreak?: () => void;
  onReady?: () => void;
  onWebGLUnavailable?: () => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _targetPosGoal = new THREE.Vector3();
const _targetLookGoal = new THREE.Vector3();
const _camOffset = new THREE.Vector3();
const _camRightXZ = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _tiltYawQuat = new THREE.Quaternion();
const _tiltPitchQuat = new THREE.Quaternion();
const _pointerNdc = new THREE.Vector2();
const _projVec = new THREE.Vector3();
const _goalOffset = new THREE.Vector3();
const _curOffset = new THREE.Vector3();
const _goalSpherical = new THREE.Spherical();
const _curSpherical = new THREE.Spherical();

const MIN_ORBIT_DIST = 1.65;
const MAX_ORBIT_DIST = 12.0;
const MIN_POLAR_ANGLE = 0.06;
const MAX_POLAR_ANGLE = Math.PI * 0.492;
const SAFE_POLAR_MARGIN = 0.012;
const FLOOR_CLEARANCE_Y = 0.14;
const MAX_TRANSITION_SEC = 1.25;

interface LabelProjSlot {
  id: AerovexPartId;
  ax: number;
  ay: number;
  ly: number;
  side: 'L' | 'R';
  visible: boolean;
}

const MAX_CURSOR_YAW_RAD = 0.088; // subtle ~5 deg horizontal camera-relative response
const MAX_CURSOR_PITCH_RAD = 0.018; // subtle ~1 deg tilt keeps base feet grounded on plinth
const IDLE_RESUME_MS = 3800;
const CLICK_TRAVEL_PX = 6;

function isEffectivelyVisible(obj: THREE.Object3D): boolean {
  let node: THREE.Object3D | null = obj;
  while (node) {
    if (!node.visible) return false;
    node = node.parent;
  }
  return true;
}

function probeWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: false };

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererString = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software Rasterizer|Microsoft Basic Render/i.test(
        rendererString,
      );

    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function getResponsiveFov(width: number): number {
  if (width < 460) return 44;
  if (width < 768) return 40;
  return 36;
}

function getResponsiveDistanceScale(width: number, height: number): number {
  const aspect = Math.max(0.65, width / Math.max(1, height));
  if (aspect < 0.9) return 1.32;
  if (aspect < 1.2) return 1.14;
  return 1;
}

export const AerovexCanvas = React.forwardRef<AerovexCanvasHandle, AerovexCanvasProps>(
  (
    {
      active = true,
      mode,
      fanLevel,
      exploded,
      viewMode = 'external',
      showAirflow,
      airflowPlaying,
      airflowStage,
      autoRotate,
      showLabels = false,
      allowAssembledLabels = false,
      selectedPart,
      onSelectPart,
      onHoverPart,
      onManualPresetBreak,
      onReady,
      onWebGLUnavailable,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const labelOverlayRef = useRef<HTMLDivElement | null>(null);
    const btnRefs = useRef<Partial<Record<AerovexPartId, HTMLButtonElement | null>>>({});
    const lineRefs = useRef<Partial<Record<AerovexPartId, SVGPolylineElement | null>>>({});
    const dotRefs = useRef<Partial<Record<AerovexPartId, SVGCircleElement | null>>>({});
    const [contextLostUi, setContextLostUi] = React.useState(false);

    const stateRef = useRef({
      active,
      mode,
      fanLevel,
      exploded,
      viewMode,
      showAirflow,
      airflowPlaying,
      airflowStage,
      autoRotate,
      showLabels,
      allowAssembledLabels,
      selectedPart,
    });
    stateRef.current = {
      active,
      mode,
      fanLevel,
      exploded,
      viewMode,
      showAirflow,
      airflowPlaying,
      airflowStage,
      autoRotate,
      showLabels,
      allowAssembledLabels,
      selectedPart,
    };

    const callbacksRef = useRef({
      onSelectPart,
      onHoverPart,
      onManualPresetBreak,
      onReady,
      onWebGLUnavailable,
    });
    callbacksRef.current = {
      onSelectPart,
      onHoverPart,
      onManualPresetBreak,
      onReady,
      onWebGLUnavailable,
    };

    const syncRef = useRef<(() => void) | null>(null);
    const hoverBridgeRef = useRef<((partId: AerovexPartId | null) => void) | null>(null);
    const apiRef = useRef<AerovexCanvasHandle>({
      setPreset: () => {},
      focusPart: () => {},
      frameExploded: () => {},
      resetAirflow: () => {},
      resetCamera: () => {},
      resetView: () => {},
    });

    useImperativeHandle(
      ref,
      () => ({
        setPreset: (id) => apiRef.current.setPreset(id),
        focusPart: (partId, explodeOverride) => apiRef.current.focusPart(partId, explodeOverride),
        frameExploded: (isExploded) => apiRef.current.frameExploded(isExploded),
        resetAirflow: () => apiRef.current.resetAirflow(),
        resetCamera: () => apiRef.current.resetCamera(),
        resetView: () => apiRef.current.resetView(),
      }),
      [],
    );

    useEffect(() => {
      syncRef.current?.();
    }, [
      active,
      mode,
      fanLevel,
      exploded,
      viewMode,
      showAirflow,
      airflowPlaying,
      airflowStage,
      autoRotate,
      showLabels,
      allowAssembledLabels,
      selectedPart,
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

      const initW = Math.max(container.clientWidth, 320);
      const initH = Math.max(container.clientHeight, 320);
      const isTouchOrCompact = initW < 768 || navigator.maxTouchPoints > 0;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        });
      } catch {
        callbacksRef.current.onWebGLUnavailable?.();
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isTouchOrCompact ? 1.5 : 2),
      );
      renderer.setSize(initW, initH, false);
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.cursor = 'grab';
      renderer.domElement.setAttribute(
        'aria-label',
        'Interactive 3D structural model of the AeroSentinel hexagonal air purifier',
      );
      if (container.firstChild) {
        container.innerHTML = '';
      }
      container.appendChild(renderer.domElement);

      // Scene setup with subtle horizon-matched obsidian studio fog
      const scene = new THREE.Scene();
      const bgHex = 0x050911;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 7.2, 16.0);

      // Controlled studio environment reflections (RoomEnvironment + PMREM on every device)
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      // Camera
      const camera = new THREE.PerspectiveCamera(getResponsiveFov(initW), initW / initH, 0.1, 40);
      const distScale = getResponsiveDistanceScale(initW, initH);
      camera.position.set(
        HERO_PRESET.position[0] * distScale,
        HERO_PRESET.position[1] * (distScale > 1 ? 1.06 : 1),
        HERO_PRESET.position[2] * distScale,
      );

      // OrbitControls with damped drag, scroll zoom bounds, touch-drag & pinch zoom
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...HERO_PRESET.target);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.065;
      controls.enablePan = true;
      controls.screenSpacePanning = true;
      controls.panSpeed = 0.72;
      controls.minDistance = MIN_ORBIT_DIST;
      controls.maxDistance = MAX_ORBIT_DIST;
      controls.minPolarAngle = MIN_POLAR_ANGLE;
      controls.maxPolarAngle = MAX_POLAR_ANGLE;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.85;
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      };
      controls.autoRotate = false;
      controls.autoRotateSpeed = 1.7;
      controls.update();

      // Studio lighting rig with subtle blue ambient fill + soft shadows
      const hemi = new THREE.HemisphereLight(0x88bcff, 0x0d1320, 0.92);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xf3f7ff, 2.55);
      keyLight.position.set(3.8, 5.4, 4.2);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        const shadowRes = isTouchOrCompact ? 1024 : 2048;
        keyLight.shadow.mapSize.set(shadowRes, shadowRes);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 14;
        keyLight.shadow.camera.left = -2.8;
        keyLight.shadow.camera.right = 2.8;
        keyLight.shadow.camera.top = 3.6;
        keyLight.shadow.camera.bottom = -1.2;
        keyLight.shadow.bias = -0.0004;
        keyLight.shadow.normalBias = 0.025;
        keyLight.shadow.radius = 3.5;
      }
      scene.add(keyLight);

      // Soft warm-neutral fill to reveal matte polymer micro-grain & bevels
      const fillLight = new THREE.DirectionalLight(0xfff1e0, 0.72);
      fillLight.position.set(-4.2, 2.2, 2.6);
      scene.add(fillLight);

      // Crisp electric-blue rim light sculpting the rounded corners
      const rimLight = new THREE.DirectionalLight(0x4ea8ff, 2.0);
      rimLight.position.set(-2.6, 3.6, -4.4);
      scene.add(rimLight);

      // Subtle secondary cool-cyan rim from rear-right for bevel separation
      const rightAccentRim = new THREE.DirectionalLight(0x22d3ee, 0.65);
      rightAccentRim.position.set(3.4, 2.8, -3.2);
      scene.add(rightAccentRim);

      // Subtle cool-blue studio ground bounce near base
      const basePoolLight = new THREE.PointLight(0x2896ff, 0.9, 3.4, 2);
      basePoolLight.position.set(0, 0.16, 0.62);
      scene.add(basePoolLight);

      if (!isSoftwareGl && initW >= 640) {
        RectAreaLightUniformsLib.init();
        const softboxLeft = new THREE.RectAreaLight(0xd9ecff, 3.1, 0.9, 3.2);
        softboxLeft.position.set(-2.8, 1.5, 2.1);
        softboxLeft.lookAt(0, 1.15, 0);
        scene.add(softboxLeft);

        const softboxRight = new THREE.RectAreaLight(0x52b0ff, 3.0, 0.7, 2.8);
        softboxRight.position.set(2.9, 1.65, -1.6);
        softboxRight.lookAt(0, 1.15, 0);
        scene.add(softboxRight);
      }

      // Build procedural AEROVEX AP-01 tower model with actual-geometry tagging
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const model: AerovexModelHandle = buildAerovexModel(maxAniso, isSoftwareGl);
      model.setMode(stateRef.current.mode, stateRef.current.fanLevel);
      model.setExploded(stateRef.current.exploded);
      model.setAirflowVisible(stateRef.current.showAirflow);
      model.updateViewState(
        stateRef.current.viewMode,
        stateRef.current.selectedPart,
        null,
        stateRef.current.exploded,
        stateRef.current.showAirflow,
        0,
        true,
      );
      scene.add(model.root);

      // Conceptual 6-stage airflow particle simulation (mounted on tower root so it inherits subtle parallax)
      const airflowSystem: AirflowSystemHandle = createAerovexAirflowSystem();
      airflowSystem.setHighlightedStage(stateRef.current.airflowStage);
      airflowSystem.setActive(stateRef.current.showAirflow, model.getAssemblyPositions());
      model.root.add(airflowSystem.group);

      // Studio ground plinth + dual-layer ambient occlusion & soft contact shadow
      const plinthGeo = new THREE.CylinderGeometry(2.65, 2.8, 0.06, 64);
      const plinthMesh = new THREE.Mesh(plinthGeo, model.materials.studioPlinth);
      plinthMesh.position.y = -0.03;
      plinthMesh.receiveShadow = true;
      scene.add(plinthMesh);

      const ambientShadowGeo = new THREE.PlaneGeometry(2.6, 2.15);
      const ambientShadowMat = model.materials.contactShadow.clone();
      ambientShadowMat.opacity = 0.42;
      const ambientShadowPlane = new THREE.Mesh(ambientShadowGeo, ambientShadowMat);
      ambientShadowPlane.rotation.x = -Math.PI / 2;
      ambientShadowPlane.position.y = 0.001;
      scene.add(ambientShadowPlane);

      const shadowGeo = new THREE.PlaneGeometry(1.75, 1.35);
      const shadowPlane = new THREE.Mesh(shadowGeo, model.materials.contactShadow);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.002;
      scene.add(shadowPlane);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      const updateAccentLight = (m: AerovexOperatingModeId, lvl: 1 | 2 | 3) => {
        if (m === 'sleep') {
          basePoolLight.intensity = 0.45;
          basePoolLight.color.setHex(0x1f72cf);
        } else if (m === 'auto') {
          basePoolLight.intensity = 0.9;
          basePoolLight.color.setHex(0x2896ff);
        } else {
          basePoolLight.intensity = 0.72 + lvl * 0.25;
          basePoolLight.color.setHex(0x22c8ff);
        }
      };
      updateAccentLight(stateRef.current.mode, stateRef.current.fanLevel);

      // Interactive state
      const raycaster = new THREE.Raycaster();
      let currentExploded = stateRef.current.exploded;
      let cameraTransitionActive = false;
      let transitionElapsedSec = 0;
      let isSyncingControls = false;
      let isVisibleOnScreen = true;
      let isPageVisible = !document.hidden;
      let contextLost = false;
      let isDragging = false;
      let isPointerInside = false;
      let targetCursorX = 0;
      let targetCursorY = 0;
      let currentCursorX = 0;
      let currentCursorY = 0;
      let hoveredPart: AerovexPartId | null = null;
      let lastRaycastAt = 0;
      let pointerDownX = 0;
      let pointerDownY = 0;
      let pointerDownInsideCanvas = false;
      let wasMultiTouch = false;
      const activePointers = new Set<number>();
      let lastManualInteractAt = 0;
      let resumeTimerId = 0;

      let disposed = false;
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let lastTime = performance.now();

      function canRenderNow() {
        return (
          !disposed &&
          !contextLost &&
          stateRef.current.active &&
          isPageVisible &&
          isVisibleOnScreen
        );
      }

      function markManualInteraction() {
        lastManualInteractAt = performance.now();
        window.clearTimeout(resumeTimerId);
        // Schedule a gentle wake-up render when the idle pause expires so auto-rotate resumes smoothly
        if (stateRef.current.autoRotate && !prefersReducedMotion && !isSoftwareGl) {
          resumeTimerId = window.setTimeout(() => {
            if (canRenderNow() && isVisibleOnScreen) {
              lastTime = performance.now();
              requestRender();
            }
          }, IDLE_RESUME_MS + 40);
        }
      }

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || contextLost) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      // Pre-allocated screen projection slots for 3D callout labels (zero per-frame GC)
      const labelSlots: LabelProjSlot[] = CALLOUT_ORDER.map((id) => ({
        id,
        ax: 0,
        ay: 0,
        ly: 0,
        side: 'R',
        visible: false,
      }));
      const leftSlots: LabelProjSlot[] = [];
      const rightSlots: LabelProjSlot[] = [];

      function resolveColumnOverlaps(list: LabelProjSlot[], minY: number, maxY: number) {
        if (list.length === 0) return;
        list.sort((a, b) => a.ay - b.ay);
        const minGap = Math.min(24, (maxY - minY) / Math.max(1, list.length));
        list[0].ly = Math.max(minY, Math.min(maxY, list[0].ay));
        for (let i = 1; i < list.length; i++) {
          list[i].ly = Math.max(list[i].ay, list[i - 1].ly + minGap);
        }
        const lastIdx = list.length - 1;
        if (list[lastIdx].ly > maxY) {
          list[lastIdx].ly = maxY;
          for (let i = lastIdx - 1; i >= 0; i--) {
            list[i].ly = Math.min(list[i].ly, list[i + 1].ly - minGap);
          }
          if (list[0].ly < minY) {
            list[0].ly = minY;
          }
        }
      }

      function resolveCompactOverlaps(list: LabelProjSlot[], w: number, h: number) {
        if (list.length === 0) return;
        const minX = 18;
        const maxX = Math.max(minX + 20, w - 18);
        const minY = 40;
        const maxY = Math.max(minY + 60, h - 54);
        for (let i = 0; i < list.length; i++) {
          list[i].ax = THREE.MathUtils.clamp(list[i].ax, minX, maxX);
          list[i].ly = THREE.MathUtils.clamp(list[i].ay, minY, maxY);
        }
        const sepX = 28;
        const sepY = 22;
        for (let pass = 0; pass < 4; pass++) {
          for (let i = 0; i < list.length; i++) {
            const a = list[i];
            for (let j = i + 1; j < list.length; j++) {
              const b = list[j];
              const dx = b.ax - a.ax;
              const dy = b.ly - a.ly;
              if (Math.abs(dx) < sepX && Math.abs(dy) < sepY) {
                const pushY = (sepY - Math.abs(dy)) * 0.52;
                const dirY = dy >= 0 ? 1 : -1;
                a.ly -= dirY * pushY;
                b.ly += dirY * pushY;
                if (Math.abs(dx) < sepX * 0.7) {
                  const pushX = (sepX - Math.abs(dx)) * 0.28;
                  const dirX = dx >= 0 ? 1 : -1;
                  a.ax -= dirX * pushX;
                  b.ax += dirX * pushX;
                }
              }
            }
            a.ax = THREE.MathUtils.clamp(a.ax, minX, maxX);
            a.ly = THREE.MathUtils.clamp(a.ly, minY, maxY);
          }
        }
      }

      function updateProjectedLabels() {
        const overlay = labelOverlayRef.current;
        if (!overlay) return;

        const w = renderer.domElement.clientWidth;
        const h = renderer.domElement.clientHeight;
        const hasAssembledContext = Boolean(stateRef.current.allowAssembledLabels);
        const explodedVisible = currentExploded > 0.04;
        const shouldShow =
          Boolean(stateRef.current.showLabels) &&
          (explodedVisible || hasAssembledContext) &&
          w >= 200 &&
          h >= 180;

        if (!shouldShow) {
          overlay.style.opacity = '0';
          overlay.style.visibility = 'hidden';
          overlay.style.pointerEvents = 'none';
          overlay.setAttribute('aria-hidden', 'true');
          for (let i = 0; i < labelSlots.length; i++) {
            const id = labelSlots[i].id;
            const btn = btnRefs.current[id];
            const line = lineRefs.current[id];
            const dot = dotRefs.current[id];
            if (btn) {
              btn.style.opacity = '0';
              btn.style.pointerEvents = 'none';
              btn.tabIndex = -1;
            }
            if (line) line.setAttribute('points', '-99,-99 -99,-99');
            if (dot) {
              dot.setAttribute('cx', '-99');
              dot.setAttribute('cy', '-99');
            }
          }
          return;
        }

        const isCompact = w < 500 || h < 340;
        overlay.dataset.compact = isCompact ? 'true' : 'false';
        overlay.style.visibility = 'visible';
        overlay.setAttribute('aria-hidden', 'false');
        const targetOpacity =
          hasAssembledContext && !explodedVisible
            ? 1
            : hasAssembledContext
              ? 1
              : THREE.MathUtils.clamp((currentExploded - 0.04) * 8, 0.25, 1);
        overlay.style.opacity = String(targetOpacity);
        leftSlots.length = 0;
        rightSlots.length = 0;

        const cx = w * 0.5;
        const hideInternalInAssembledExternal =
          !explodedVisible && stateRef.current.viewMode === 'external';
        for (let i = 0; i < labelSlots.length; i++) {
          const slot = labelSlots[i];
          const anchor = model.partAnchors[slot.id];
          if (
            !anchor ||
            !isEffectivelyVisible(anchor) ||
            (hideInternalInAssembledExternal && AEROVEX_PARTS[slot.id]?.isInternal)
          ) {
            slot.visible = false;
            continue;
          }
          anchor.getWorldPosition(_projVec);
          _projVec.project(camera);
          if (_projVec.z < -1 || _projVec.z > 1) {
            slot.visible = false;
            continue;
          }
          const ax = (_projVec.x * 0.5 + 0.5) * w;
          const ay = (-_projVec.y * 0.5 + 0.5) * h;
          slot.ax = ax;
          slot.ay = ay;
          slot.visible = true;
          if (isCompact) {
            rightSlots.push(slot);
          } else if (ax < cx - 6) {
            slot.side = 'L';
            leftSlots.push(slot);
          } else {
            slot.side = 'R';
            rightSlots.push(slot);
          }
        }

        if (isCompact) {
          resolveCompactOverlaps(rightSlots, w, h);
        } else {
          const minY = 44;
          const maxY = Math.max(minY + 140, h - (h > 560 ? 116 : 64));
          resolveColumnOverlaps(leftSlots, minY, maxY);
          resolveColumnOverlaps(rightSlots, minY, maxY);
        }

        const sel = stateRef.current.selectedPart;
        const hov = hoveredPart;

        for (let i = 0; i < labelSlots.length; i++) {
          const slot = labelSlots[i];
          const btn = btnRefs.current[slot.id];
          const line = lineRefs.current[slot.id];
          const dot = dotRefs.current[slot.id];
          if (!btn || !line || !dot) continue;

          if (!slot.visible) {
            btn.style.transform = 'translate3d(-9999px, -9999px, 0)';
            btn.style.opacity = '0';
            btn.style.pointerEvents = 'none';
            btn.tabIndex = -1;
            line.setAttribute('points', '-99,-99 -99,-99');
            dot.setAttribute('cx', '-99');
            dot.setAttribute('cy', '-99');
            continue;
          }

          const isHi = sel === slot.id || hov === slot.id;
          btn.dataset.active = isHi ? 'true' : 'false';
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'auto';
          btn.tabIndex = 0;

          if (isCompact) {
            const badgeW = btn.offsetWidth || 26;
            const bx = THREE.MathUtils.clamp(Math.round(slot.ax - badgeW * 0.5), 6, Math.max(6, w - badgeW - 6));
            const by = Math.round(slot.ly - 10);
            btn.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
            line.setAttribute('points', '-99,-99 -99,-99');
            dot.setAttribute('cx', '-99');
            dot.setAttribute('cy', '-99');
            continue;
          }

          const btnW = btn.offsetWidth || 144;
          const ax = Math.round(slot.ax);
          const ay = Math.round(slot.ay);
          const ly = Math.round(slot.ly);

          let btnLeft: number;
          let edgeX: number;
          let elbowX: number;

          if (slot.side === 'L') {
            const maxRight = Math.min(ax - 24, cx - 56);
            const rightEdge = Math.max(btnW + 10, maxRight);
            btnLeft = Math.max(8, rightEdge - btnW);
            edgeX = btnLeft + btnW;
            elbowX = Math.round((ax + edgeX) * 0.5);
          } else {
            const minLeft = Math.max(ax + 24, cx + 56);
            btnLeft = Math.min(w - btnW - 8, minLeft);
            edgeX = btnLeft;
            elbowX = Math.round((ax + edgeX) * 0.5);
          }

          btn.style.transform = `translate3d(${Math.round(btnLeft)}px, ${ly - 11}px, 0)`;

          line.setAttribute('points', `${ax},${ay} ${elbowX},${ly} ${Math.round(edgeX)},${ly}`);
          line.setAttribute('stroke', isHi ? '#67e8f9' : 'rgba(56,189,248,0.52)');
          line.setAttribute('stroke-width', isHi ? '1.5' : '1.05');
          dot.setAttribute('cx', String(ax));
          dot.setAttribute('cy', String(ay));
          dot.setAttribute('fill', isHi ? '#67e8f9' : '#38bdf8');
        }
      }

      function requestRender() {
        if (!canRenderNow()) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          if (!canRenderNow()) {
            renderBusy = false;
            return;
          }
          renderDirty = false;

          const now = performance.now();
          const realDt = Math.max(0.001, (now - lastTime) / 1000);
          const dt = Math.min(0.05, realDt);
          lastTime = now;

          let needsMore = false;

          // Smooth exploded-view transition
          const expGoal = stateRef.current.exploded;
          if (Math.abs(currentExploded - expGoal) > 0.0015) {
            currentExploded = prefersReducedMotion
              ? expGoal
              : THREE.MathUtils.damp(currentExploded, expGoal, 6.5, dt);
            model.setExploded(currentExploded);
            needsMore = true;
          } else if (currentExploded !== expGoal) {
            currentExploded = expGoal;
            model.setExploded(currentExploded);
          }

          // Smooth spherical scripted camera transition (damping disabled mid-flight; always terminates)
          const wasTransitioning = cameraTransitionActive;
          if (cameraTransitionActive) {
            transitionElapsedSec += realDt;
            controls.enableDamping = false;
            if (prefersReducedMotion || transitionElapsedSec >= MAX_TRANSITION_SEC) {
              camera.position.copy(_targetPosGoal);
              controls.target.copy(_targetLookGoal);
              cameraTransitionActive = false;
            } else {
              const alpha = 1 - Math.exp(-7.5 * dt);
              _curOffset.subVectors(camera.position, controls.target);
              if (_curOffset.lengthSq() < 0.0001) {
                _curOffset.copy(_goalOffset);
              }
              _curSpherical.setFromVector3(_curOffset);

              let dTheta = _goalSpherical.theta - _curSpherical.theta;
              while (dTheta > Math.PI) dTheta -= Math.PI * 2;
              while (dTheta < -Math.PI) dTheta += Math.PI * 2;

              const nextR = THREE.MathUtils.lerp(_curSpherical.radius, _goalSpherical.radius, alpha);
              const nextPhi = THREE.MathUtils.lerp(_curSpherical.phi, _goalSpherical.phi, alpha);
              const nextTheta = _curSpherical.theta + dTheta * alpha;

              controls.target.lerp(_targetLookGoal, alpha);
              _curSpherical.set(nextR, nextPhi, nextTheta);
              _curOffset.setFromSpherical(_curSpherical);
              camera.position.copy(controls.target).add(_curOffset);

              const posDone = camera.position.distanceToSquared(_targetPosGoal) < 0.0005;
              const tgtDone = controls.target.distanceToSquared(_targetLookGoal) < 0.0002;
              if (posDone && tgtDone) {
                camera.position.copy(_targetPosGoal);
                controls.target.copy(_targetLookGoal);
                cameraTransitionActive = false;
              } else {
                needsMore = true;
              }
            }
          }

          // Subtle cursor-driven parallax sway (disabled on drag, touch, software GL, or reduced-motion)
          const cursorAllowed =
            !isSoftwareGl &&
            !prefersReducedMotion &&
            isPointerInside &&
            !isDragging &&
            !cameraTransitionActive &&
            isVisibleOnScreen;
          const goalCX = cursorAllowed ? targetCursorX : 0;
          const goalCY = cursorAllowed ? targetCursorY : 0;
          const cursorLambda = cursorAllowed ? 4.8 : isDragging ? 9.5 : 3.2;
          currentCursorX = THREE.MathUtils.damp(currentCursorX, goalCX, cursorLambda, dt);
          currentCursorY = THREE.MathUtils.damp(currentCursorY, goalCY, cursorLambda, dt);

          if (
            Math.abs(currentCursorX) > 0.0005 ||
            Math.abs(currentCursorY) > 0.0005
          ) {
            _camOffset.subVectors(camera.position, controls.target);
            _camRightXZ.crossVectors(_camOffset, _upAxis);
            if (_camRightXZ.lengthSq() > 0.0001) {
              _camRightXZ.normalize();
              _tiltPitchQuat.setFromAxisAngle(
                _camRightXZ,
                currentCursorY * MAX_CURSOR_PITCH_RAD,
              );
            } else {
              _tiltPitchQuat.identity();
            }
            _tiltYawQuat.setFromAxisAngle(_upAxis, currentCursorX * MAX_CURSOR_YAW_RAD);
            model.root.quaternion.copy(_tiltPitchQuat).multiply(_tiltYawQuat);
            if (Math.abs(currentCursorX - goalCX) > 0.002 || Math.abs(currentCursorY - goalCY) > 0.002) {
              needsMore = true;
            }
          } else {
            model.root.quaternion.identity();
          }

          // Slow continuous auto-rotation paused during interaction & idle grace period
          const idleLongEnough =
            lastManualInteractAt === 0 || now - lastManualInteractAt >= IDLE_RESUME_MS;
          const canRotate =
            !isSoftwareGl &&
            !prefersReducedMotion &&
            isVisibleOnScreen &&
            stateRef.current.autoRotate &&
            !isDragging &&
            !cameraTransitionActive &&
            !stateRef.current.selectedPart &&
            idleLongEnough;
          controls.autoRotate = canRotate;
          if (canRotate) {
            needsMore = true;
          }

          // Synchronize 3 viewer modes (External, Internal, Component) & highlighting
          const viewSettling = model.updateViewState(
            stateRef.current.viewMode,
            stateRef.current.selectedPart,
            hoveredPart,
            currentExploded,
            stateRef.current.showAirflow,
            dt,
            prefersReducedMotion || isSoftwareGl,
          );
          if (viewSettling) {
            needsMore = true;
          }

          // Conceptual 6-stage airflow particle animation
          const airflowAnimActive =
            stateRef.current.showAirflow &&
            stateRef.current.airflowPlaying &&
            !isSoftwareGl &&
            !prefersReducedMotion &&
            isVisibleOnScreen;
          if (stateRef.current.showAirflow) {
            const speedMult =
              stateRef.current.mode === 'sleep'
                ? 0.62
                : stateRef.current.mode === 'auto'
                  ? 1.0
                  : 0.72 + stateRef.current.fanLevel * 0.34;
            airflowSystem.update(
              dt,
              airflowAnimActive,
              speedMult,
              model.getAssemblyPositions(),
            );
            if (airflowAnimActive) {
              needsMore = true;
            }
          }

          // Gentle internal impeller rotation when exposed via Internal/Exploded/Airflow view
          const spinActive =
            !isSoftwareGl &&
            !prefersReducedMotion &&
            isVisibleOnScreen &&
            (currentExploded > 0.05 ||
              airflowAnimActive ||
              stateRef.current.viewMode === 'internal');
          if (spinActive) {
            model.spinImpeller(dt, true);
            needsMore = true;
          }

          isSyncingControls = true;
          const changed = controls.update();
          isSyncingControls = false;
          if (wasTransitioning && !cameraTransitionActive) {
            controls.enableDamping = !isSoftwareGl;
          }
          if (changed && !isSoftwareGl && !cameraTransitionActive) {
            needsMore = true;
          }

          renderer.render(scene, camera);
          updateProjectedLabels();

          const finish = () => {
            renderBusy = false;
            if (disposed) return;
            if (renderDirty || needsMore) {
              requestRender();
            }
          };

          if (isSoftwareGl) {
            afterDraw(finish);
          } else {
            finish();
          }
        });
      }

      const pickPartAtClientPoint = (
        clientX: number,
        clientY: number,
      ): AerovexPartId | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return null;
        _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(_pointerNdc, camera);
        const hits = raycaster.intersectObjects(model.interactables, false);
        const vm = stateRef.current.viewMode;
        const sel = stateRef.current.selectedPart;
        const allowPickThroughHousing =
          ((vm === 'component' && sel !== 'hex-enclosure') ||
            (vm === 'external' && stateRef.current.showAirflow)) &&
          currentExploded < 0.25;
        let housingFallback: AerovexPartId | null = null;
        for (const hit of hits) {
          if (!isEffectivelyVisible(hit.object)) continue;
          const partId = hit.object.userData.aerovexPartId as AerovexPartId | undefined;
          if (!partId) continue;
          if (
            allowPickThroughHousing &&
            (hit.object.userData.isExteriorPanel || partId === 'hex-enclosure')
          ) {
            housingFallback ??= partId;
            continue;
          }
          return partId;
        }
        return housingFallback;
      };

      const updateCursorStyle = () => {
        if (isDragging) {
          renderer.domElement.style.cursor = 'grabbing';
        } else if (hoveredPart) {
          renderer.domElement.style.cursor = 'pointer';
        } else {
          renderer.domElement.style.cursor = 'grab';
        }
      };

      const handlePointerEnter = () => {
        isPointerInside = true;
        requestRender();
      };

      const handlePointerLeave = () => {
        isPointerInside = false;
        targetCursorX = 0;
        targetCursorY = 0;
        if (hoveredPart !== null) {
          hoveredPart = null;
          callbacksRef.current.onHoverPart?.(null);
        }
        updateCursorStyle();
        requestRender();
      };

      const handlePointerDown = (e: PointerEvent) => {
        activePointers.add(e.pointerId);
        if (activePointers.size > 1) {
          wasMultiTouch = true;
        }
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
        pointerDownInsideCanvas = true;
        isDragging = true;
        markManualInteraction();
        updateCursorStyle();
      };

      const handlePointerMove = (e: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return;

        if (e.pointerType === 'mouse' && !isDragging) {
          isPointerInside = true;
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          targetCursorX = THREE.MathUtils.clamp(nx, -1, 1);
          targetCursorY = THREE.MathUtils.clamp(ny, -1, 1);

          // Throttled actual-geometry hover raycast (~30fps)
          const now = performance.now();
          if (now - lastRaycastAt > 34) {
            lastRaycastAt = now;
            const hit = pickPartAtClientPoint(e.clientX, e.clientY);
            if (hit !== hoveredPart) {
              hoveredPart = hit;
              callbacksRef.current.onHoverPart?.(hit);
              updateCursorStyle();
            }
          }
          requestRender();
        }
      };

      const handlePointerUp = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        const startedInside = pointerDownInsideCanvas;
        const multi = wasMultiTouch;
        if (activePointers.size === 0) {
          pointerDownInsideCanvas = false;
          wasMultiTouch = false;
          isDragging = false;
        }
        updateCursorStyle();
        if (!startedInside || multi || activePointers.size > 0) return;
        const travel = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
        if (travel <= CLICK_TRAVEL_PX) {
          const hit = pickPartAtClientPoint(e.clientX, e.clientY);
          const next = hit && hit === stateRef.current.selectedPart ? null : hit;
          callbacksRef.current.onSelectPart?.(next);
          if (next) {
            markManualInteraction();
          }
          requestRender();
        }
      };

      const handlePointerCancel = (e: PointerEvent) => {
        activePointers.delete(e.pointerId);
        if (activePointers.size === 0) {
          pointerDownInsideCanvas = false;
          wasMultiTouch = false;
          isDragging = false;
        }
        updateCursorStyle();
      };

      const handleWheel = () => {
        markManualInteraction();
      };

      const handleControlsStart = () => {
        cameraTransitionActive = false;
        controls.enableDamping = !isSoftwareGl;
        isDragging = true;
        markManualInteraction();
        callbacksRef.current.onManualPresetBreak?.();
        updateCursorStyle();
      };

      const handleControlsEnd = () => {
        isDragging = false;
        markManualInteraction();
        updateCursorStyle();
      };

      const handleControlsChange = () => {
        // Keep panned camera target & height safely bounded to prevent floor/mesh clipping
        controls.target.x = THREE.MathUtils.clamp(controls.target.x, -1.65, 1.65);
        controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.15, 4.2);
        controls.target.z = THREE.MathUtils.clamp(controls.target.z, -1.65, 1.65);
        if (camera.position.y < FLOOR_CLEARANCE_Y) {
          camera.position.y = FLOOR_CLEARANCE_Y;
        }
        if (!isSyncingControls) {
          requestRender();
        }
      };

      const dom = renderer.domElement;
      dom.addEventListener('pointerenter', handlePointerEnter);
      dom.addEventListener('pointerleave', handlePointerLeave);
      dom.addEventListener('pointerdown', handlePointerDown);
      dom.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerCancel);
      dom.addEventListener('wheel', handleWheel, { passive: true });
      controls.addEventListener('start', handleControlsStart);
      controls.addEventListener('end', handleControlsEnd);
      controls.addEventListener('change', handleControlsChange);

      // Sync React prop updates into Three.js without tearing down canvas
      syncRef.current = () => {
        model.setMode(stateRef.current.mode, stateRef.current.fanLevel);
        model.setAirflowVisible(stateRef.current.showAirflow);
        airflowSystem.setHighlightedStage(stateRef.current.airflowStage);
        airflowSystem.setActive(stateRef.current.showAirflow, model.getAssemblyPositions());
        updateAccentLight(stateRef.current.mode, stateRef.current.fanLevel);
        updateProjectedLabels();
        lastTime = performance.now();
        requestRender();
      };

      hoverBridgeRef.current = (partId) => {
        if (hoveredPart !== partId) {
          hoveredPart = partId;
          requestRender();
        }
      };

      const applyCameraGoal = (
        pos: [number, number, number],
        target: [number, number, number],
      ) => {
        const w = Math.max(container.clientWidth, 300);
        const h = Math.max(container.clientHeight, 300);
        const scale = getResponsiveDistanceScale(w, h);

        _targetLookGoal.set(
          THREE.MathUtils.clamp(target[0], -1.65, 1.65),
          THREE.MathUtils.clamp(target[1], 0.15, 4.2),
          THREE.MathUtils.clamp(target[2], -1.65, 1.65),
        );
        _targetPosGoal.set(
          pos[0] * scale,
          Math.max(FLOOR_CLEARANCE_Y, pos[1] * (scale > 1 ? 1.06 : 1)),
          pos[2] * scale,
        );
        _goalOffset.subVectors(_targetPosGoal, _targetLookGoal);
        if (_goalOffset.lengthSq() < 0.0001) {
          _goalOffset.set(2.42, 0.72, 3.0);
        }

        // Clamp every scripted destination strictly inside OrbitControls angular & distance limits
        _goalSpherical.setFromVector3(_goalOffset);
        _goalSpherical.radius = THREE.MathUtils.clamp(
          _goalSpherical.radius,
          MIN_ORBIT_DIST + 0.02,
          MAX_ORBIT_DIST - 0.05,
        );
        _goalSpherical.phi = THREE.MathUtils.clamp(
          _goalSpherical.phi,
          MIN_POLAR_ANGLE + SAFE_POLAR_MARGIN,
          MAX_POLAR_ANGLE - SAFE_POLAR_MARGIN,
        );
        _goalOffset.setFromSpherical(_goalSpherical);
        _targetPosGoal.copy(_targetLookGoal).add(_goalOffset);
        if (_targetPosGoal.y < FLOOR_CLEARANCE_Y) {
          _targetPosGoal.y = FLOOR_CLEARANCE_Y;
          _goalOffset.subVectors(_targetPosGoal, _targetLookGoal);
          _goalSpherical.setFromVector3(_goalOffset);
          _goalSpherical.phi = THREE.MathUtils.clamp(
            _goalSpherical.phi,
            MIN_POLAR_ANGLE + SAFE_POLAR_MARGIN,
            MAX_POLAR_ANGLE - SAFE_POLAR_MARGIN,
          );
          _goalSpherical.radius = THREE.MathUtils.clamp(
            _goalSpherical.radius,
            MIN_ORBIT_DIST + 0.02,
            MAX_ORBIT_DIST - 0.05,
          );
          _goalOffset.setFromSpherical(_goalSpherical);
          _targetPosGoal.copy(_targetLookGoal).add(_goalOffset);
        }

        controls.enableDamping = false;
        controls.autoRotate = false;
        transitionElapsedSec = 0;
        cameraTransitionActive = true;
        markManualInteraction();
        lastTime = performance.now();
        requestRender();
      };

      const applyPreset = (id: AerovexCameraPresetId) => {
        const resolvedId = id === 'side' ? 'right' : id;
        const base =
          resolvedId === 'hero'
            ? stateRef.current.exploded > 0.35
              ? EXPLODED_OVERVIEW_PRESET
              : HERO_PRESET
            : AEROVEX_CAMERA_PRESETS.find((p) => p.id === resolvedId) ?? HERO_PRESET;
        if (stateRef.current.exploded > 0.35 && resolvedId !== 'hero') {
          if (resolvedId === 'top') {
            applyCameraGoal([0, 7.2, 0.48], [0, 2.1, 0]);
          } else {
            const pull = 1.95;
            applyCameraGoal(
              [base.position[0] * pull, 2.38, base.position[2] * pull],
              [0, 2.05, 0],
            );
          }
        } else {
          applyCameraGoal(base.position, base.target);
        }
      };

      const focusPart = (partId: AerovexPartId, explodeOverride?: number) => {
        const meta = AEROVEX_PARTS[partId];
        if (!meta) return;
        const effExplode = explodeOverride ?? stateRef.current.exploded;
        if (effExplode > 0.35) {
          applyCameraGoal(meta.explodedFocusPosition, meta.explodedFocusTarget);
        } else {
          applyCameraGoal(meta.focusPosition, meta.focusTarget);
        }
      };

      const frameExploded = (isExploded: boolean) => {
        const goal = isExploded ? EXPLODED_OVERVIEW_PRESET : HERO_PRESET;
        applyCameraGoal(goal.position, goal.target);
      };

      apiRef.current = {
        setPreset: applyPreset,
        focusPart,
        frameExploded,
        resetAirflow: () => {
          airflowSystem.reset(model.getAssemblyPositions());
          lastTime = performance.now();
          requestRender();
        },
        resetCamera: () => {
          lastManualInteractAt = 0;
          applyCameraGoal(HERO_PRESET.position, HERO_PRESET.target);
        },
        resetView: () => {
          lastManualInteractAt = 0;
          applyCameraGoal(HERO_PRESET.position, HERO_PRESET.target);
        },
      };

      let resizeRafId = 0;
      let lastObsW = initW;
      let lastObsH = initH;
      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed) return;
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w < 1 || h < 1 || (w === lastObsW && h === lastObsH)) return;
        cancelAnimationFrame(resizeRafId);
        resizeRafId = requestAnimationFrame(() => {
          if (disposed) return;
          lastObsW = w;
          lastObsH = h;
          camera.fov = getResponsiveFov(w);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
          requestRender();
        });
      });
      resizeObserver.observe(container);

      const visibilityObserver = new IntersectionObserver(
        (entries) => {
          isVisibleOnScreen = entries[0]?.isIntersecting ?? true;
          if (isVisibleOnScreen) {
            lastTime = performance.now();
            requestRender();
          }
        },
        { threshold: 0.05 },
      );
      visibilityObserver.observe(container);

      const handleVisibilityChange = () => {
        isPageVisible = !document.hidden;
        if (canRenderNow() && isVisibleOnScreen) {
          lastTime = performance.now();
          requestRender();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      const handleMotionChange = (e: MediaQueryListEvent) => {
        prefersReducedMotion = e.matches;
        requestRender();
      };
      motionMedia.addEventListener('change', handleMotionChange);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        renderBusy = false;
        setContextLostUi(true);
      };
      const handleContextRestored = () => {
        contextLost = false;
        setContextLostUi(false);
        lastTime = performance.now();
        requestRender();
      };
      dom.addEventListener('webglcontextlost', handleContextLost);
      dom.addEventListener('webglcontextrestored', handleContextRestored);

      requestRender();
      callbacksRef.current.onReady?.();

      return () => {
        disposed = true;
        hoverBridgeRef.current = null;
        cancelAnimationFrame(resizeRafId);
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.clearTimeout(resumeTimerId);
        resizeObserver.disconnect();
        visibilityObserver.disconnect();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        motionMedia.removeEventListener('change', handleMotionChange);
        dom.removeEventListener('pointerenter', handlePointerEnter);
        dom.removeEventListener('pointerleave', handlePointerLeave);
        dom.removeEventListener('pointerdown', handlePointerDown);
        dom.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerCancel);
        dom.removeEventListener('wheel', handleWheel);
        controls.removeEventListener('start', handleControlsStart);
        controls.removeEventListener('end', handleControlsEnd);
        controls.removeEventListener('change', handleControlsChange);
        controls.dispose();
        dom.removeEventListener('webglcontextlost', handleContextLost);
        dom.removeEventListener('webglcontextrestored', handleContextRestored);

        airflowSystem.dispose();
        model.dispose();
        plinthGeo.dispose();
        ambientShadowGeo.dispose();
        ambientShadowMat.dispose();
        shadowGeo.dispose();
        envTex.dispose();
        scene.clear();
        scene.environment = null;
        renderer.dispose();
        if (dom.parentNode === container) {
          container.removeChild(dom);
        }
      };
    }, []);

    return (
      <div className="relative w-full h-full">
        <div ref={mountRef} className="w-full h-full touch-none select-none" />
        {contextLostUi && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050911]/95 p-6 text-center gap-2">
            <span className="font-mono text-[12px] text-[var(--ap-cyan)]">
              WebGL context paused
            </span>
            <p className="font-mono text-[11px] text-secondary-text max-w-xs">
              Graphics context was suspended by the browser. Scroll or wait briefly for automatic restoration.
            </p>
          </div>
        )}
        <div
          ref={labelOverlayRef}
          data-compact="false"
          aria-hidden={!showLabels}
          aria-label="Component callout labels"
          style={{ opacity: 0, visibility: 'hidden' }}
          className="group/overlay pointer-events-none absolute inset-0 overflow-hidden z-10 transition-opacity duration-150"
        >
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none group-data-[compact=true]/overlay:hidden"
            aria-hidden="true"
          >
            {CALLOUT_ORDER.map((partId) => (
              <g key={partId}>
                <circle
                  ref={(el) => {
                    dotRefs.current[partId] = el;
                  }}
                  r={2.5}
                  cx={-99}
                  cy={-99}
                  fill="#38bdf8"
                />
                <polyline
                  ref={(el) => {
                    lineRefs.current[partId] = el;
                  }}
                  points="-99,-99 -99,-99"
                  fill="none"
                  stroke="rgba(56,189,248,0.52)"
                  strokeWidth={1.05}
                />
              </g>
            ))}
          </svg>
          {CALLOUT_ORDER.map((partId) => {
            const meta = AEROVEX_PARTS[partId];
            const shortLabel = SHORT_CALLOUT_LABELS[partId];
            return (
              <button
                key={partId}
                ref={(el) => {
                  btnRefs.current[partId] = el;
                }}
                type="button"
                tabIndex={-1}
                data-active="false"
                title={`${meta.index} · ${shortLabel}`}
                aria-label={`${meta.index}: ${shortLabel}`}
                onClick={() => callbacksRef.current.onSelectPart?.(partId)}
                onMouseEnter={() => {
                  hoverBridgeRef.current?.(partId);
                  callbacksRef.current.onHoverPart?.(partId);
                }}
                onMouseLeave={() => {
                  hoverBridgeRef.current?.(null);
                  callbacksRef.current.onHoverPart?.(null);
                }}
                style={{ transform: 'translate3d(-9999px, -9999px, 0)', opacity: 0, pointerEvents: 'none' }}
                className="pointer-events-none absolute top-0 left-0 px-2 py-0.5 group-data-[compact=true]/overlay:px-1.5 group-data-[compact=true]/overlay:py-0.5 rounded border border-[var(--ap-hairline-strong)] bg-[#060b14]/95 hover:border-[var(--ap-cyan)] hover:text-white data-[active=true]:border-[var(--ap-cyan)] data-[active=true]:bg-[rgba(22,68,124,0.96)] data-[active=true]:text-white font-mono text-[10px] leading-tight whitespace-nowrap text-[var(--ap-ice)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/75"
              >
                <span className="text-[var(--ap-cyan)] mr-1 group-data-[compact=true]/overlay:mr-0 tabular-nums">
                  {meta.index}
                </span>
                <span className="group-data-[compact=true]/overlay:hidden">
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  },
);
AerovexCanvas.displayName = 'AerovexCanvas';
