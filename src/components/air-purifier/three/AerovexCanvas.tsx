import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { AerovexOperatingModeId } from '../../../data/airPurifierData';
import { buildAerovexModel, AerovexModelHandle } from './aerovexModel';

export type AerovexCameraPresetId = 'hero' | 'front' | 'side' | 'top' | 'rear';

export interface AerovexCameraPreset {
  id: AerovexCameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const AEROVEX_CAMERA_PRESETS: ReadonlyArray<AerovexCameraPreset> = [
  { id: 'hero', label: '3/4 View', position: [2.45, 1.85, 3.05], target: [0, 1.12, 0] },
  { id: 'front', label: 'Front', position: [0, 1.38, 3.75], target: [0, 1.14, 0] },
  { id: 'side', label: 'Side Intake', position: [3.35, 1.05, 0.28], target: [0, 0.85, 0] },
  { id: 'top', label: 'Top Outlet', position: [1.15, 3.25, 1.45], target: [0, 1.82, 0] },
  { id: 'rear', label: 'Rear', position: [-1.45, 1.45, -3.25], target: [0, 1.05, 0] },
];

export interface AerovexCanvasHandle {
  setPreset: (presetId: AerovexCameraPresetId) => void;
  resetView: () => void;
}

interface AerovexCanvasProps {
  mode: AerovexOperatingModeId;
  fanLevel: 1 | 2 | 3;
  exploded: number;
  showAirflow: boolean;
  autoRotate: boolean;
  onUserInteract?: () => void;
  onReady?: () => void;
  onWebGLUnavailable?: () => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _targetPosGoal = new THREE.Vector3();
const _targetLookGoal = new THREE.Vector3();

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
  if (aspect < 1.2) return 1.15;
  return 1;
}

export const AerovexCanvas = React.forwardRef<AerovexCanvasHandle, AerovexCanvasProps>(
  (
    {
      mode,
      fanLevel,
      exploded,
      showAirflow,
      autoRotate,
      onUserInteract,
      onReady,
      onWebGLUnavailable,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    const stateRef = useRef({
      mode,
      fanLevel,
      exploded,
      showAirflow,
      autoRotate,
    });
    stateRef.current = { mode, fanLevel, exploded, showAirflow, autoRotate };

    const callbacksRef = useRef({ onUserInteract, onReady, onWebGLUnavailable });
    callbacksRef.current = { onUserInteract, onReady, onWebGLUnavailable };

    const syncRef = useRef<(() => void) | null>(null);
    const apiRef = useRef<AerovexCanvasHandle>({
      setPreset: () => {},
      resetView: () => {},
    });

    useImperativeHandle(
      ref,
      () => ({
        setPreset: (id) => apiRef.current.setPreset(id),
        resetView: () => apiRef.current.resetView(),
      }),
      [],
    );

    useEffect(() => {
      syncRef.current?.();
    }, [mode, fanLevel, exploded, showAirflow, autoRotate]);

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
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initW, initH);
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.setAttribute(
        'aria-label',
        'Interactive 3D concept model of the AEROVEX AP-01 Smart Air Purifier',
      );
      container.appendChild(renderer.domElement);

      // Scene setup with subtle horizon-matched studio obsidian fog
      const scene = new THREE.Scene();
      const bgHex = 0x050911;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 7.5, 16.5);

      // Studio environment reflections (PMREM + RoomEnvironment on every device)
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmremGenerator.dispose();

      // Camera
      const camera = new THREE.PerspectiveCamera(getResponsiveFov(initW), initW / initH, 0.1, 40);
      const heroPreset = AEROVEX_CAMERA_PRESETS[0];
      const distScale = getResponsiveDistanceScale(initW, initH);
      camera.position.set(
        heroPreset.position[0] * distScale,
        heroPreset.position[1] * (distScale > 1 ? 1.06 : 1),
        heroPreset.position[2] * distScale,
      );

      // OrbitControls (damping disabled on software WebGL per spec)
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...heroPreset.target);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.065;
      controls.enablePan = false;
      controls.minDistance = 1.9;
      controls.maxDistance = 6.8;
      controls.minPolarAngle = 0.22;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.85;
      controls.autoRotate = false;
      controls.autoRotateSpeed = 0.9;
      controls.update();

      // Balanced studio 3-point lighting rig + optional RectAreaLight softboxes (GPU)
      const hemi = new THREE.HemisphereLight(0x9bc6ff, 0x0f141e, 0.85);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xf3f7ff, 2.5);
      keyLight.position.set(3.8, 5.4, 4.2);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        keyLight.shadow.mapSize.set(2048, 2048);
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

      // Soft warm-neutral fill to sculpt opposite bevels
      const fillLight = new THREE.DirectionalLight(0xfff1e0, 0.72);
      fillLight.position.set(-4.2, 2.2, 2.6);
      scene.add(fillLight);

      // Crisp electric-blue rim backlight separating matte black corners from dark void
      const rimLight = new THREE.DirectionalLight(0x4ea8ff, 1.85);
      rimLight.position.set(-2.6, 3.6, -4.4);
      scene.add(rimLight);

      // Cool subtle ground glow pool near tower base
      const basePoolLight = new THREE.PointLight(0x2896ff, 0.85, 3.2, 2);
      basePoolLight.position.set(0, 0.16, 0.55);
      scene.add(basePoolLight);

      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const softboxLeft = new THREE.RectAreaLight(0xd9ecff, 3.2, 0.9, 3.2);
        softboxLeft.position.set(-2.8, 1.5, 2.1);
        softboxLeft.lookAt(0, 1.15, 0);
        scene.add(softboxLeft);

        const softboxRight = new THREE.RectAreaLight(0x63b8ff, 2.8, 0.7, 2.8);
        softboxRight.position.set(2.9, 1.65, -1.6);
        softboxRight.lookAt(0, 1.15, 0);
        scene.add(softboxRight);
      }

      // Build modular procedural AEROVEX AP-01 concept tower
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const model: AerovexModelHandle = buildAerovexModel(maxAniso, isSoftwareGl);
      model.setMode(stateRef.current.mode, stateRef.current.fanLevel);
      model.setExploded(stateRef.current.exploded);
      model.setAirflowVisible(stateRef.current.showAirflow);
      scene.add(model.root);

      // Studio ground plinth + soft radial contact shadow (flush below y = 0)
      const plinthGeo = new THREE.CylinderGeometry(2.6, 2.75, 0.06, 64);
      const plinthMesh = new THREE.Mesh(plinthGeo, model.materials.studioPlinth);
      plinthMesh.position.y = -0.03;
      plinthMesh.receiveShadow = true;
      scene.add(plinthMesh);

      const shadowGeo = new THREE.PlaneGeometry(1.75, 1.35);
      const shadowPlane = new THREE.Mesh(shadowGeo, model.materials.contactShadow);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.002;
      scene.add(shadowPlane);

      // Pre-warm shaders once on GPU
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Subtle camera rim tint reacts to operating mode
      const updateAccentLight = (m: AerovexOperatingModeId, lvl: 1 | 2 | 3) => {
        if (m === 'sleep') {
          basePoolLight.intensity = 0.42;
          basePoolLight.color.setHex(0x1f72cf);
        } else if (m === 'auto') {
          basePoolLight.intensity = 0.85;
          basePoolLight.color.setHex(0x2896ff);
        } else {
          basePoolLight.intensity = 0.65 + lvl * 0.25;
          basePoolLight.color.setHex(0x22c8ff);
        }
      };
      updateAccentLight(stateRef.current.mode, stateRef.current.fanLevel);

      // Animated transition state
      let currentExploded = stateRef.current.exploded;
      let cameraTransitionActive = false;
      let isVisibleOnScreen = true;
      let disposed = false;
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let lastTime = performance.now();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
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

      function requestRender() {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(() => {
          if (disposed) return;
          renderDirty = false;

          const now = performance.now();
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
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

          // Smooth scripted camera preset transition (cancelled on user drag)
          if (cameraTransitionActive) {
            if (prefersReducedMotion) {
              camera.position.copy(_targetPosGoal);
              controls.target.copy(_targetLookGoal);
              cameraTransitionActive = false;
            } else {
              camera.position.lerp(_targetPosGoal, 1 - Math.exp(-6.8 * dt));
              controls.target.lerp(_targetLookGoal, 1 - Math.exp(-6.8 * dt));
              if (
                camera.position.distanceToSquared(_targetPosGoal) < 0.0004 &&
                controls.target.distanceToSquared(_targetLookGoal) < 0.0002
              ) {
                camera.position.copy(_targetPosGoal);
                controls.target.copy(_targetLookGoal);
                cameraTransitionActive = false;
              } else {
                needsMore = true;
              }
            }
          }

          // Sync auto-rotate only on GPU and when visible / motion allowed
          const canRotate =
            !isSoftwareGl &&
            !prefersReducedMotion &&
            isVisibleOnScreen &&
            stateRef.current.autoRotate;
          controls.autoRotate = canRotate;
          if (canRotate) {
            needsMore = true;
          }

          // Gently spin exposed impeller blades during exploded GPU inspection
          const spinActive = !isSoftwareGl && !prefersReducedMotion && isVisibleOnScreen && currentExploded > 0.05;
          if (spinActive) {
            model.spinImpeller(dt, true);
            needsMore = true;
          }

          const changed = controls.update();
          if (changed && !isSoftwareGl) {
            needsMore = true;
          }

          renderer.render(scene, camera);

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

      const handleControlsStart = () => {
        cameraTransitionActive = false;
        if (stateRef.current.autoRotate) {
          callbacksRef.current.onUserInteract?.();
        }
      };
      const handleControlsChange = () => {
        requestRender();
      };
      controls.addEventListener('start', handleControlsStart);
      controls.addEventListener('change', handleControlsChange);

      // Sync React prop updates into Three.js without tearing down canvas
      syncRef.current = () => {
        model.setMode(stateRef.current.mode, stateRef.current.fanLevel);
        model.setAirflowVisible(stateRef.current.showAirflow);
        updateAccentLight(stateRef.current.mode, stateRef.current.fanLevel);
        lastTime = performance.now();
        requestRender();
      };

      const applyPreset = (id: AerovexCameraPresetId) => {
        const preset =
          AEROVEX_CAMERA_PRESETS.find((p) => p.id === id) ?? AEROVEX_CAMERA_PRESETS[0];
        const w = Math.max(container.clientWidth, 300);
        const h = Math.max(container.clientHeight, 300);
        const scale = getResponsiveDistanceScale(w, h);
        const expOffsetY = stateRef.current.exploded * 0.62;

        _targetPosGoal.set(
          preset.position[0] * scale,
          preset.position[1] * (scale > 1 ? 1.06 : 1) + expOffsetY * 0.55,
          preset.position[2] * scale,
        );
        _targetLookGoal.set(
          preset.target[0],
          preset.target[1] + expOffsetY * 0.65,
          preset.target[2],
        );
        cameraTransitionActive = true;
        lastTime = performance.now();
        requestRender();
      };

      apiRef.current = {
        setPreset: applyPreset,
        resetView: () => applyPreset('hero'),
      };

      // Responsive ResizeObserver (ignores < 1px while Air Purifier tab is hidden)
      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w < 1 || h < 1) return;
        camera.fov = getResponsiveFov(w);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      });
      resizeObserver.observe(container);

      // Pause optional continuous rotation when scrolled offscreen or container hidden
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

      const handleMotionChange = (e: MediaQueryListEvent) => {
        prefersReducedMotion = e.matches;
        requestRender();
      };
      motionMedia.addEventListener('change', handleMotionChange);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        renderBusy = false;
      };
      const handleContextRestored = () => {
        requestRender();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      // Initial render
      requestRender();
      callbacksRef.current.onReady?.();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        visibilityObserver.disconnect();
        motionMedia.removeEventListener('change', handleMotionChange);
        controls.removeEventListener('start', handleControlsStart);
        controls.removeEventListener('change', handleControlsChange);
        controls.dispose();
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

        model.dispose();
        plinthGeo.dispose();
        shadowGeo.dispose();
        envTex.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    return <div ref={mountRef} className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing" />;
  },
);
AerovexCanvas.displayName = 'AerovexCanvas';
