import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCoreX1Model } from './coreX1Model';

export interface CoreX1CanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  rotateBy: (degrees: number) => void;
  resetView: () => void;
  setScrollProgress: (progress: number) => void;
}

interface CoreX1CanvasProps {
  initialAngleDeg?: number;
  enableScrollEffects?: boolean;
  onAngleChange: (angleDeg: number) => void;
  onDraggingChange?: (dragging: boolean) => void;
  onReady: () => void;
  onWebGLUnavailable: () => void;
  onContextLostChange?: (lost: boolean) => void;
}

const TARGET_CENTER = new THREE.Vector3(0, 1.15, 0);
const DEFAULT_POLAR_RAD = 1.24; // slight elevated angle showcasing top hopper + internal 5-bin carousel
const MIN_DISTANCE = 2.8;
const MAX_DISTANCE = 8.6;
const MAX_CURSOR_YAW_RAD = 0.48; // ~27.5 deg horizontal cursor influence
const MAX_CURSOR_PITCH_RAD = 0.14; // ~8 deg vertical tilt limit

// Pre-allocated scratch math helpers (zero per-frame GC allocations)
const _Y_AXIS = new THREE.Vector3(0, 1, 0);
const _camOffset = new THREE.Vector3();
const _camRightXZ = new THREE.Vector3();
const _localTiltAxis = new THREE.Vector3();
const _upVec = new THREE.Vector3();
const _cursorTiltQuat = new THREE.Quaternion();
const _idleSwayQuat = new THREE.Quaternion();
const _idleSwayEuler = new THREE.Euler();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function computeResponsiveDistance(width: number, height: number): number {
  const aspect = Math.max(0.65, width / Math.max(1, height));
  if (width < 640) {
    return THREE.MathUtils.clamp(4.95 / aspect, 4.9, 6.4);
  }
  if (aspect < 1.15) {
    return THREE.MathUtils.clamp(5.15 / aspect, 4.85, 6.6);
  }
  return 4.75;
}

function computeResponsiveFov(width: number): number {
  return width < 480 ? 42 : 38;
}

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

    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }

    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export const CoreX1Canvas = React.forwardRef<CoreX1CanvasHandle, CoreX1CanvasProps>(
  (
    {
      initialAngleDeg = 42,
      enableScrollEffects = true,
      onAngleChange,
      onDraggingChange,
      onReady,
      onWebGLUnavailable,
      onContextLostChange,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const scrollEffectsEnabledRef = useRef(enableScrollEffects);
    scrollEffectsEnabledRef.current = enableScrollEffects;

    const callbacksRef = useRef({
      onAngleChange,
      onDraggingChange,
      onReady,
      onWebGLUnavailable,
      onContextLostChange,
    });
    callbacksRef.current = {
      onAngleChange,
      onDraggingChange,
      onReady,
      onWebGLUnavailable,
      onContextLostChange,
    };

    // Imperative goal bridge accessed inside animation effect
    const apiRef = useRef<CoreX1CanvasHandle>({
      zoomIn: () => {},
      zoomOut: () => {},
      rotateBy: () => {},
      resetView: () => {},
      setScrollProgress: () => {},
    });

    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => apiRef.current.zoomIn(),
        zoomOut: () => apiRef.current.zoomOut(),
        rotateBy: (deg: number) => apiRef.current.rotateBy(deg),
        resetView: () => apiRef.current.resetView(),
        setScrollProgress: (progress: number) => apiRef.current.setScrollProgress(progress),
      }),
      [],
    );

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const { supported, isSoftwareGl } = probeWebGL();
      if (!supported) {
        callbacksRef.current.onWebGLUnavailable();
        return;
      }

      const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
      let prefersReducedMotion = motionMedia.matches;

      const initialWidth = Math.max(container.clientWidth, 300);
      const initialHeight = Math.max(container.clientHeight, 300);
      let cachedWidth = initialWidth;
      let cachedHeight = initialHeight;
      let baseDistance = computeResponsiveDistance(initialWidth, initialHeight);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        });
      } catch {
        callbacksRef.current.onWebGLUnavailable();
        return;
      }

      renderer.setClearColor(0x08090d, 1);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(initialWidth, initialHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = !isSoftwareGl;
      if (!isSoftwareGl) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }

      const canvasEl = renderer.domElement;
      canvasEl.style.display = 'block';
      canvasEl.style.width = '100%';
      canvasEl.style.height = '100%';
      canvasEl.setAttribute('aria-hidden', 'true');
      container.replaceChildren(canvasEl);

      // Scene & Environment
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x08090d);
      scene.fog = new THREE.FogExp2(0x08090d, 0.045);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const buildEnvironmentTexture = () => {
        const roomEnv = new RoomEnvironment();
        const rt = pmremGenerator.fromScene(roomEnv, 0.04);
        roomEnv.dispose();
        return rt;
      };

      let envRT: THREE.WebGLRenderTarget;
      let model: ReturnType<typeof buildCoreX1Model>;
      try {
        envRT = buildEnvironmentTexture();
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.72;

        // Controlled 3-Point Studio Lighting
        const keyLight = new THREE.DirectionalLight(0xf6f8ff, 2.2);
        keyLight.position.set(4.2, 5.8, 3.6);
        if (!isSoftwareGl) {
          keyLight.castShadow = true;
          keyLight.shadow.mapSize.set(1024, 1024);
          keyLight.shadow.camera.near = 1.0;
          keyLight.shadow.camera.far = 14.0;
          keyLight.shadow.camera.left = -2.6;
          keyLight.shadow.camera.right = 2.6;
          keyLight.shadow.camera.top = 2.6;
          keyLight.shadow.camera.bottom = -2.6;
          keyLight.shadow.bias = -0.0005;
          keyLight.shadow.normalBias = 0.02;
        }
        scene.add(keyLight);

        const fillLight = new THREE.HemisphereLight(0xc2cad6, 0x08090d, 0.58);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0x46b980, 1.15);
        rimLight.position.set(-4.0, 2.8, -4.2);
        scene.add(rimLight);

        const frontAccentLight = new THREE.PointLight(0x46b980, 0.5, 6.0, 2.0);
        frontAccentLight.position.set(0.8, 1.4, 2.3);
        scene.add(frontAccentLight);

        // Procedural WS-01A Hexagonal Waste Separator Module
        const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
        model = buildCoreX1Model(maxAnisotropy, !isSoftwareGl);
        scene.add(model.root);
      } catch {
        pmremGenerator.dispose();
        renderer.dispose();
        container.replaceChildren();
        callbacksRef.current.onWebGLUnavailable();
        return;
      }

      // Responsive Camera
      const camera = new THREE.PerspectiveCamera(
        computeResponsiveFov(initialWidth),
        initialWidth / initialHeight,
        0.1,
        40,
      );
      const initialAzimuthRad = THREE.MathUtils.degToRad(initialAngleDeg);
      const isDesktopViewport = initialWidth >= 768;
      const shouldRunIntroSettle = isDesktopViewport && !isSoftwareGl && !prefersReducedMotion;
      const startAzimuthRad = shouldRunIntroSettle
        ? initialAzimuthRad + THREE.MathUtils.degToRad(10)
        : initialAzimuthRad;
      const startDistance = shouldRunIntroSettle ? baseDistance * 1.05 : baseDistance;

      const _spherical = new THREE.Spherical(startDistance, DEFAULT_POLAR_RAD, startAzimuthRad);
      const _offset = new THREE.Vector3();

      _offset.setFromSpherical(_spherical);
      camera.position.copy(TARGET_CENTER).add(_offset);
      camera.lookAt(TARGET_CENTER);

      // OrbitControls
      const controls = new OrbitControls(camera, canvasEl);
      controls.target.copy(TARGET_CENTER);
      controls.enablePan = false;
      controls.enableZoom = true;
      controls.zoomSpeed = 0.72;
      controls.rotateSpeed = 0.72;
      controls.minDistance = MIN_DISTANCE;
      controls.maxDistance = MAX_DISTANCE;
      controls.minPolarAngle = 0.24;
      controls.maxPolarAngle = Math.PI * 0.475;
      controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
      controls.dampingFactor = 0.075;
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      };
      controls.update();

      const moduleGroup = model.root.getObjectByName('CoreX1Module') ?? null;

      // Transition goal state for smooth +, -, arrow-key, Reset, and intro settle
      let transitionActive = false;
      let introSettled = !shouldRunIntroSettle;
      let goalRadius = baseDistance;
      let goalAzimuth = initialAzimuthRad;
      let goalPolar = DEFAULT_POLAR_RAD;
      let opticalGlow = 1.35;
      let lastReportedAngle = Math.round(initialAngleDeg);
      let firstFrameDelivered = false;
      let contextLost = false;
      let disposed = false;

      // Continuous & cursor-blended rotation state (frame-rate independent via dt)
      let animTime = 0;
      let autoYaw = 0;
      let motionFactor = prefersReducedMotion ? 0 : shouldRunIntroSettle ? 0.15 : 1;
      let isInViewport = false;
      let isPageVisible = !document.hidden;
      let isPointerInside = false;
      let targetCursorX = 0;
      let targetCursorY = 0;
      let currentCursorX = 0;
      let currentCursorY = 0;
      let targetScrollProgress = 0.5;
      let currentScrollProgress = 0.5;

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

      const afterDraw = (onReadyForNext: () => void) => {
        if (!isSoftwareGl || !isWebGL2) {
          onReadyForNext();
          return;
        }
        const gl2 = rawGl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          syncPending = true;
          syncTimeoutId = window.setTimeout(() => {
            syncTimeoutId = null;
            syncPending = false;
            onReadyForNext();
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
              onReadyForNext();
            }, 80);
          } else {
            syncPollRafId = requestAnimationFrame(poll);
          }
        };
        syncPollRafId = requestAnimationFrame(poll);
      };

      // Coalesced Render Loop
      let rafId: number | null = null;
      let lastFrameNow: number | null = null;
      let isInteracting = false;

      const emitAngleIfChanged = () => {
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        const effectiveRad = _spherical.theta - model.root.rotation.y;
        const deg = ((Math.round(THREE.MathUtils.radToDeg(effectiveRad)) % 360) + 360) % 360;
        if (deg !== lastReportedAngle) {
          lastReportedAngle = deg;
          callbacksRef.current.onAngleChange(deg);
        }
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

        if (transitionActive) {
          _offset.copy(camera.position).sub(controls.target);
          _spherical.setFromVector3(_offset);

          if (prefersReducedMotion || isSoftwareGl) {
            _spherical.radius = goalRadius;
            _spherical.theta = goalAzimuth;
            _spherical.phi = goalPolar;
            transitionActive = false;
          } else {
            const lambda = 10;
            _spherical.radius = THREE.MathUtils.damp(_spherical.radius, goalRadius, lambda, dt);
            _spherical.phi = THREE.MathUtils.damp(_spherical.phi, goalPolar, lambda, dt);

            // Shortest angular interpolation on azimuth
            let deltaTheta = goalAzimuth - _spherical.theta;
            while (deltaTheta > Math.PI) deltaTheta -= Math.PI * 2;
            while (deltaTheta < -Math.PI) deltaTheta += Math.PI * 2;
            _spherical.theta += deltaTheta * (1 - Math.exp(-lambda * dt));

            if (
              Math.abs(_spherical.radius - goalRadius) < 0.004 &&
              Math.abs(_spherical.phi - goalPolar) < 0.002 &&
              Math.abs(deltaTheta) < 0.002
            ) {
              _spherical.radius = goalRadius;
              _spherical.theta = goalAzimuth;
              _spherical.phi = goalPolar;
              transitionActive = false;
            } else {
              needsMoreFrames = true;
            }
          }

          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);
          camera.lookAt(controls.target);
          controls.update();
        } else {
          const moved = controls.update();
          if (moved || isInteracting) {
            needsMoreFrames = true;
          }
        }

        // Continuous automatic Y-axis turntable rotation blended with smooth cursor-based orientation
        const shouldAutoRotate = !prefersReducedMotion && isInViewport && isPageVisible;
        const targetMotionFactor = shouldAutoRotate && !isInteracting ? 1 : 0;

        if (prefersReducedMotion) {
          motionFactor = 0;
          currentCursorX = 0;
          currentCursorY = 0;
          currentScrollProgress = 0.5;
          model.root.scale.setScalar(1);
          model.root.position.y = 0;
          model.root.rotation.y = autoYaw;
          if (moduleGroup) {
            moduleGroup.quaternion.identity();
            moduleGroup.position.y = 0;
          }
        } else {
          const factorLambda = isInteracting ? 12 : 3.2;
          motionFactor = THREE.MathUtils.damp(motionFactor, targetMotionFactor, factorLambda, dt);
          if (Math.abs(motionFactor - targetMotionFactor) < 0.002) {
            motionFactor = targetMotionFactor;
          }

          const cursorActive = isPointerInside && !isInteracting && isInViewport && isPageVisible;
          const goalCursorX = cursorActive ? targetCursorX : 0;
          const goalCursorY = cursorActive ? targetCursorY : 0;
          const cursorLambda = cursorActive ? 5.5 : isInteracting ? 10 : 2.8;

          currentCursorX = THREE.MathUtils.damp(currentCursorX, goalCursorX, cursorLambda, dt);
          currentCursorY = THREE.MathUtils.damp(currentCursorY, goalCursorY, cursorLambda, dt);
          if (Math.abs(currentCursorX - goalCursorX) < 0.0008) currentCursorX = goalCursorX;
          if (Math.abs(currentCursorY - goalCursorY) < 0.0008) currentCursorY = goalCursorY;

          // Subtle scroll-linked scale + elevation + yaw accent (desktop/tablet only)
          const scrollMotionActive = scrollEffectsEnabledRef.current && !isSoftwareGl;
          const goalScroll = scrollMotionActive ? targetScrollProgress : 0.5;
          currentScrollProgress = THREE.MathUtils.damp(currentScrollProgress, goalScroll, 6, dt);
          if (Math.abs(currentScrollProgress - goalScroll) < 0.0008) {
            currentScrollProgress = goalScroll;
          }

          let scrollYawOffset = 0;
          if (scrollMotionActive) {
            const enterMix = smoothstep(0.06, 0.44, currentScrollProgress);
            const exitMix = smoothstep(0.58, 0.96, currentScrollProgress);
            const targetScale = 0.93 + 0.09 * enterMix - 0.06 * exitMix;
            model.root.scale.setScalar(targetScale);
            model.root.position.y = THREE.MathUtils.clamp(
              0.04 + (0.5 - currentScrollProgress) * 0.08,
              0,
              0.08,
            );
            scrollYawOffset = (currentScrollProgress - 0.5) * 0.24;
          } else {
            model.root.scale.setScalar(1);
            model.root.position.y = 0;
          }

          if (motionFactor > 0.001) {
            animTime += dt * motionFactor;
            // Slow, organic Y-axis turntable rotation (~0.14 rad/s, ~45s per revolution)
            const ySpeed = 0.14 * (1 + 0.08 * Math.sin(animTime * 0.42));
            autoYaw -= ySpeed * dt * motionFactor;
          }

          model.root.rotation.y = autoYaw + currentCursorX * MAX_CURSOR_YAW_RAD + scrollYawOffset;

          if (moduleGroup) {
            const idleRotX =
              (Math.sin(animTime * 0.47) * 0.02 + Math.sin(animTime * 0.23) * 0.007) * motionFactor;
            const idleRotZ =
              (Math.cos(animTime * 0.37) * 0.015 + Math.sin(animTime * 0.19) * 0.005) * motionFactor;

            // Align vertical cursor tilt to viewer screen-horizontal axis regardless of Y spin
            _camOffset.copy(camera.position).sub(controls.target);
            _camRightXZ.set(_camOffset.z, 0, -_camOffset.x);
            if (_camRightXZ.lengthSq() < 1e-6) {
              _camRightXZ.set(1, 0, 0);
            } else {
              _camRightXZ.normalize();
            }
            _localTiltAxis.copy(_camRightXZ).applyAxisAngle(_Y_AXIS, -model.root.rotation.y);

            const cursorPitch = currentCursorY * MAX_CURSOR_PITCH_RAD;
            _cursorTiltQuat.setFromAxisAngle(_localTiltAxis, cursorPitch);
            _idleSwayEuler.set(idleRotX, 0, idleRotZ);
            _idleSwayQuat.setFromEuler(_idleSwayEuler);

            moduleGroup.quaternion.copy(_cursorTiltQuat).multiply(_idleSwayQuat);

            // Dynamic floor clearance so tilted chassis corners stay above the shadow plane
            _upVec.set(0, 1, 0).applyQuaternion(moduleGroup.quaternion);
            const sinTilt = Math.sqrt(Math.max(0, 1 - _upVec.y * _upVec.y));
            const idleLift = (0.036 + Math.sin(animTime * 0.53) * 0.006) * motionFactor;
            const tiltClearance = sinTilt > 0.001 ? 0.58 * sinTilt + 0.012 : 0;
            moduleGroup.position.y = Math.max(idleLift, tiltClearance);
          }

          const factorSettling = Math.abs(motionFactor - targetMotionFactor) > 0.002;
          const cursorSettling =
            Math.abs(currentCursorX - goalCursorX) > 0.001 ||
            Math.abs(currentCursorY - goalCursorY) > 0.001;
          const scrollSettling = Math.abs(currentScrollProgress - goalScroll) > 0.001;
          if (shouldAutoRotate || factorSettling || cursorSettling || scrollSettling) {
            needsMoreFrames = true;
          }
        }

        // Smooth controlled optical waveguide luminance response during interaction/settle
        const targetGlow = isInteracting || transitionActive ? 1.68 : 1.35;
        if (!prefersReducedMotion && !isSoftwareGl) {
          opticalGlow = THREE.MathUtils.damp(opticalGlow, targetGlow, 7, dt);
          if (Math.abs(opticalGlow - targetGlow) > 0.01) {
            needsMoreFrames = true;
          } else {
            opticalGlow = targetGlow;
          }
        } else {
          opticalGlow = targetGlow;
        }
        model.setOpticalAccentIntensity(opticalGlow);

        try {
          renderer.render(scene, camera);
        } catch {
          disposed = true;
          callbacksRef.current.onWebGLUnavailable();
          return;
        }
        emitAngleIfChanged();

        if (!firstFrameDelivered) {
          firstFrameDelivered = true;
          callbacksRef.current.onReady();
        }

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

      // Controls events
      const handleControlsStart = () => {
        introSettled = true;
        transitionActive = false;
        isInteracting = true;
        callbacksRef.current.onDraggingChange?.(true);
        requestRender();
      };

      const handleControlsChange = () => {
        requestRender();
      };

      const handleControlsEnd = () => {
        isInteracting = false;
        callbacksRef.current.onDraggingChange?.(false);
        requestRender();
      };

      controls.addEventListener('start', handleControlsStart);
      controls.addEventListener('change', handleControlsChange);
      controls.addEventListener('end', handleControlsEnd);

      // Cursor hover interactive rotation (mouse/pen only; touch uses OrbitControls drag)
      const handlePointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch' || prefersReducedMotion || disposed) return;
        isPointerInside = true;
        if (
          Number.isFinite(e.offsetX) &&
          Number.isFinite(e.offsetY) &&
          cachedWidth > 0 &&
          cachedHeight > 0
        ) {
          targetCursorX = THREE.MathUtils.clamp((e.offsetX / cachedWidth) * 2 - 1, -1, 1);
          targetCursorY = THREE.MathUtils.clamp((e.offsetY / cachedHeight) * 2 - 1, -1, 1);
        } else {
          const rect = canvasEl.getBoundingClientRect();
          targetCursorX = THREE.MathUtils.clamp(
            ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
            -1,
            1,
          );
          targetCursorY = THREE.MathUtils.clamp(
            ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1,
            -1,
            1,
          );
        }
        requestRender();
      };

      const handlePointerLeave = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        isPointerInside = false;
        requestRender();
      };

      canvasEl.addEventListener('pointermove', handlePointerMove, { passive: true });
      canvasEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });

      // Expose camera action helpers
      const syncGoalsFromCamera = () => {
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        if (!transitionActive) {
          goalRadius = _spherical.radius;
          goalAzimuth = _spherical.theta;
          goalPolar = _spherical.phi;
        }
      };

      apiRef.current = {
        zoomIn: () => {
          syncGoalsFromCamera();
          goalRadius = THREE.MathUtils.clamp(goalRadius * 0.86, MIN_DISTANCE, MAX_DISTANCE);
          transitionActive = true;
          requestRender();
        },
        zoomOut: () => {
          syncGoalsFromCamera();
          goalRadius = THREE.MathUtils.clamp(goalRadius * 1.16, MIN_DISTANCE, MAX_DISTANCE);
          transitionActive = true;
          requestRender();
        },
        rotateBy: (degrees: number) => {
          syncGoalsFromCamera();
          goalAzimuth += THREE.MathUtils.degToRad(degrees);
          transitionActive = true;
          requestRender();
        },
        resetView: () => {
          goalRadius = baseDistance;
          goalAzimuth = initialAzimuthRad;
          goalPolar = DEFAULT_POLAR_RAD;
          transitionActive = true;
          requestRender();
        },
        setScrollProgress: (progress: number) => {
          targetScrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
          if (scrollEffectsEnabledRef.current && isInViewport && isPageVisible) {
            requestRender();
          }
        },
      };

      // Responsive container resize
      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed) return;
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        cachedWidth = w;
        cachedHeight = h;

        const prevBase = baseDistance;
        baseDistance = computeResponsiveDistance(w, h);
        camera.fov = computeResponsiveFov(w);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);

        // Adjust zoom proportionally if breakpoint distance shifted and user isn't dragging
        if (!isInteracting && Math.abs(prevBase - baseDistance) > 0.05) {
          _offset.copy(camera.position).sub(controls.target);
          _spherical.setFromVector3(_offset);
          const ratio = _spherical.radius / prevBase;
          _spherical.radius = THREE.MathUtils.clamp(baseDistance * ratio, MIN_DISTANCE, MAX_DISTANCE);
          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);
          controls.update();
        }

        requestRender();
      });
      resizeObserver.observe(container);

      // Reduced-motion change listener
      const handleMotionChange = (e: MediaQueryListEvent) => {
        prefersReducedMotion = e.matches;
        controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
        requestRender();
      };
      motionMedia.addEventListener('change', handleMotionChange);

      // Pause continuous rotation when browser tab is backgrounded
      const handleVisibilityChange = () => {
        isPageVisible = !document.hidden;
        if (isPageVisible && isInViewport) {
          requestRender();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      // WebGL Context Loss Handling
      const handleContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        cancelPendingSync();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        callbacksRef.current.onContextLostChange?.(true);
      };

      const handleContextRestored = () => {
        contextLost = false;
        try {
          envRT.dispose();
          envRT = buildEnvironmentTexture();
          scene.environment = envRT.texture;
        } catch {
          callbacksRef.current.onWebGLUnavailable();
          return;
        }
        callbacksRef.current.onContextLostChange?.(false);
        requestRender();
      };

      canvasEl.addEventListener('webglcontextlost', handleContextLost);
      canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

      // Keep continuous rotation active only while visible in viewport + trigger one-time intro settle
      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry || disposed) return;
          isInViewport = entry.isIntersecting;
          if (entry.isIntersecting) {
            if (!introSettled) {
              introSettled = true;
              goalRadius = baseDistance;
              goalAzimuth = initialAzimuthRad;
              goalPolar = DEFAULT_POLAR_RAD;
              transitionActive = true;
            }
            requestRender();
          } else {
            isPointerInside = false;
            requestRender();
          }
        },
        { threshold: 0.05 },
      );
      intersectionObserver.observe(container);

      if (!isSoftwareGl) {
        try {
          renderer.compile(scene, camera);
        } catch {
          // Non-fatal pre-warm skip; runtime render still catches fatal errors
        }
      }

      // Render initial frame
      requestRender();

      return () => {
        disposed = true;
        cancelPendingSync();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
        intersectionObserver.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        motionMedia.removeEventListener('change', handleMotionChange);
        canvasEl.removeEventListener('pointermove', handlePointerMove);
        canvasEl.removeEventListener('pointerleave', handlePointerLeave);
        canvasEl.removeEventListener('webglcontextlost', handleContextLost);
        canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);
        controls.removeEventListener('start', handleControlsStart);
        controls.removeEventListener('change', handleControlsChange);
        controls.removeEventListener('end', handleControlsEnd);
        controls.dispose();
        envRT.dispose();
        pmremGenerator.dispose();
        model.dispose();
        renderer.dispose();
        container.replaceChildren();
      };
    }, [initialAngleDeg]);

    return (
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive Three.js WS-01A Hexagonal Waste Separator 3D viewport"
      />
    );
  },
);

CoreX1Canvas.displayName = 'CoreX1Canvas';
