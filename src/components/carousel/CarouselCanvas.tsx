import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCarouselModel } from './carouselModel';

export interface BinPinProjection {
  x: number;
  y: number;
  visible: boolean;
}

export interface CarouselCanvasHandle {
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

interface CarouselCanvasProps {
  selectedBinIndex: number | null;
  demoRotating: boolean;
  stepVersion: number;
  onSelectBin: (binIndex: number | null) => void;
  onProjectBins: (pins: BinPinProjection[]) => void;
  onCarouselAngleChange: (angleDeg: number) => void;
  onAlignmentChange?: (aligned: boolean) => void;
  onDraggingChange?: (dragging: boolean) => void;
  onReady: () => void;
  onWebGLUnavailable: () => void;
  onContextLostChange?: (lost: boolean) => void;
}

const TARGET_CENTER = new THREE.Vector3(0, 0.56, 0);
const DEFAULT_AZIMUTH_RAD = 0.64;
const DEFAULT_POLAR_RAD = 1.04; // elevated CAD angle revealing all 5 radial compartments + central shaft + gear drive
const MIN_DISTANCE = 2.1;
const MAX_DISTANCE = 6.2;

const _projVec = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

function computeResponsiveDistance(width: number, height: number): number {
  const aspect = Math.max(0.7, width / Math.max(1, height));
  if (width < 640) {
    return THREE.MathUtils.clamp(3.35 / aspect, 3.1, 4.3);
  }
  if (aspect < 1.15) {
    return THREE.MathUtils.clamp(3.25 / aspect, 3.0, 4.1);
  }
  return 2.95;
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
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export const CarouselCanvas = React.forwardRef<CarouselCanvasHandle, CarouselCanvasProps>(
  (
    {
      selectedBinIndex,
      demoRotating,
      stepVersion,
      onSelectBin,
      onProjectBins,
      onCarouselAngleChange,
      onAlignmentChange,
      onDraggingChange,
      onReady,
      onWebGLUnavailable,
      onContextLostChange,
    },
    ref,
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    const selectedBinRef = useRef<number | null>(selectedBinIndex);
    selectedBinRef.current = selectedBinIndex;

    const demoRotatingRef = useRef(demoRotating);
    demoRotatingRef.current = demoRotating;

    const syncTriggerRef = useRef<((fromStep?: boolean) => void) | null>(null);

    const callbacksRef = useRef({
      onSelectBin,
      onProjectBins,
      onCarouselAngleChange,
      onAlignmentChange,
      onDraggingChange,
      onReady,
      onWebGLUnavailable,
      onContextLostChange,
    });
    callbacksRef.current = {
      onSelectBin,
      onProjectBins,
      onCarouselAngleChange,
      onAlignmentChange,
      onDraggingChange,
      onReady,
      onWebGLUnavailable,
      onContextLostChange,
    };

    useEffect(() => {
      syncTriggerRef.current?.(false);
    }, [selectedBinIndex, demoRotating]);

    useEffect(() => {
      if (stepVersion > 0) {
        syncTriggerRef.current?.(true);
      }
    }, [stepVersion]);

    const apiRef = useRef<CarouselCanvasHandle>({
      resetView: () => {},
      zoomIn: () => {},
      zoomOut: () => {},
    });

    useImperativeHandle(
      ref,
      () => ({
        resetView: () => apiRef.current.resetView(),
        zoomIn: () => apiRef.current.zoomIn(),
        zoomOut: () => apiRef.current.zoomOut(),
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
      renderer.toneMappingExposure = 1.18;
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

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x08090d);
      scene.fog = new THREE.FogExp2(0x08090d, 0.05);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const buildEnvironmentTexture = () => {
        const roomEnv = new RoomEnvironment();
        const rt = pmremGenerator.fromScene(roomEnv, 0.04);
        roomEnv.dispose();
        return rt;
      };

      let envRT: THREE.WebGLRenderTarget;
      let model: ReturnType<typeof buildCarouselModel>;
      try {
        envRT = buildEnvironmentTexture();
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.8;

        const keyLight = new THREE.DirectionalLight(0xf6f8ff, 2.35);
        keyLight.position.set(3.8, 5.2, 3.2);
        if (!isSoftwareGl) {
          keyLight.castShadow = true;
          keyLight.shadow.mapSize.set(1024, 1024);
          keyLight.shadow.camera.near = 1.0;
          keyLight.shadow.camera.far = 12.0;
          keyLight.shadow.camera.left = -2.0;
          keyLight.shadow.camera.right = 2.0;
          keyLight.shadow.camera.top = 2.0;
          keyLight.shadow.camera.bottom = -2.0;
          keyLight.shadow.bias = -0.0005;
          keyLight.shadow.normalBias = 0.02;
        }
        scene.add(keyLight);

        const fillLight = new THREE.HemisphereLight(0xc8d0dc, 0x08090d, 0.66);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0x46b980, 1.28);
        rimLight.position.set(-3.6, 2.6, -3.8);
        scene.add(rimLight);

        const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
        model = buildCarouselModel(maxAnisotropy, !isSoftwareGl);
        scene.add(model.root);
      } catch {
        pmremGenerator.dispose();
        renderer.dispose();
        container.replaceChildren();
        callbacksRef.current.onWebGLUnavailable();
        return;
      }

      const camera = new THREE.PerspectiveCamera(
        initialWidth < 480 ? 44 : 38,
        initialWidth / initialHeight,
        0.1,
        30,
      );

      const _spherical = new THREE.Spherical(baseDistance, DEFAULT_POLAR_RAD, DEFAULT_AZIMUTH_RAD);
      const _offset = new THREE.Vector3().setFromSpherical(_spherical);
      camera.position.copy(TARGET_CENTER).add(_offset);
      camera.lookAt(TARGET_CENTER);

      const controls = new OrbitControls(camera, canvasEl);
      controls.target.copy(TARGET_CENTER);
      controls.enablePan = false;
      controls.enableZoom = true;
      controls.enableRotate = true;
      controls.zoomSpeed = 0.72;
      controls.rotateSpeed = 0.72;
      controls.minDistance = MIN_DISTANCE;
      controls.maxDistance = MAX_DISTANCE;
      controls.minPolarAngle = 0.25;
      controls.maxPolarAngle = Math.PI * 0.46;
      controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
      controls.dampingFactor = 0.075;
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      };
      controls.update();

      // Mechanical rotation & C1 smooth S-curve indexing state
      let carouselAngleRad = 0;
      let startCarouselAngleRad = 0;
      let startCarouselVelRad = 0;
      let goalCarouselAngleRad = 0;
      let currentCarouselVelRad = 0;
      let indexAnimElapsed = 0;
      let indexAnimDuration = 0.85;
      let indexingTransition = false;
      let lastReportedAngleDeg = -1;
      let lastReportedAligned: boolean | null = null;

      let transitionActive = false;
      let goalRadius = baseDistance;
      let goalAzimuth = DEFAULT_AZIMUTH_RAD;
      let goalPolar = DEFAULT_POLAR_RAD;

      let isInViewport = false;
      let isPageVisible = !document.hidden;
      let isInteracting = false;
      let firstFrameDelivered = false;
      let contextLost = false;
      let disposed = false;

      const anchorVectors: THREE.Vector3[] = Array.from(
        { length: 5 },
        () => new THREE.Vector3(),
      );
      const projectedPins: BinPinProjection[] = Array.from({ length: 5 }, () => ({
        x: 0,
        y: 0,
        visible: false,
      }));
      const raycaster = new THREE.Raycaster();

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

      let rafId: number | null = null;
      let lastFrameNow: number | null = null;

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

          if (!transitionActive) {
            const prevDamping = controls.enableDamping;
            controls.enableDamping = false;
            controls.update();
            controls.enableDamping = prevDamping;
            camera.position.copy(controls.target).add(_offset);
            camera.lookAt(controls.target);
          }
        } else {
          const moved = controls.update();
          if (moved || isInteracting) {
            needsMoreFrames = true;
          }
        }

        // Controlled 360-degree carousel rotation & C1 Hermite S-curve indexing
        const canDemoSpin =
          demoRotatingRef.current && !prefersReducedMotion && isInViewport && isPageVisible;
        if (canDemoSpin) {
          const demoAngularSpeed = -0.44;
          carouselAngleRad += demoAngularSpeed * dt;
          currentCarouselVelRad = demoAngularSpeed;
          indexingTransition = false;
          needsMoreFrames = true;
        } else if (indexingTransition) {
          if (prefersReducedMotion) {
            carouselAngleRad = goalCarouselAngleRad;
            currentCarouselVelRad = 0;
            indexingTransition = false;
          } else {
            indexAnimElapsed += dt;
            const u = THREE.MathUtils.clamp(indexAnimElapsed / Math.max(0.001, indexAnimDuration), 0, 1);
            if (u >= 1) {
              carouselAngleRad = goalCarouselAngleRad;
              currentCarouselVelRad = 0;
              indexingTransition = false;
            } else {
              const u2 = u * u;
              const u3 = u2 * u;
              const h00 = 2 * u3 - 3 * u2 + 1;
              const h10 = (u3 - 2 * u2 + u) * indexAnimDuration;
              const h01 = -2 * u3 + 3 * u2;
              carouselAngleRad =
                h00 * startCarouselAngleRad +
                h10 * startCarouselVelRad +
                h01 * goalCarouselAngleRad;

              const dh00 = (6 * u2 - 6 * u) / indexAnimDuration;
              const dh10 = 3 * u2 - 4 * u + 1;
              const dh01 = (-6 * u2 + 6 * u) / indexAnimDuration;
              currentCarouselVelRad =
                dh00 * startCarouselAngleRad +
                dh10 * startCarouselVelRad +
                dh01 * goalCarouselAngleRad;

              needsMoreFrames = true;
            }
          }
        } else {
          currentCarouselVelRad = 0;
        }

        model.setCarouselAngle(carouselAngleRad);
        model.setSelectedBin(selectedBinRef.current);

        const isAligned =
          !demoRotatingRef.current && !indexingTransition && selectedBinRef.current !== null;
        model.setAlignmentState(isAligned);
        if (isAligned !== lastReportedAligned) {
          lastReportedAligned = isAligned;
          callbacksRef.current.onAlignmentChange?.(isAligned);
        }

        // Normalized carousel angle readout
        const deg =
          ((Math.round(THREE.MathUtils.radToDeg(-carouselAngleRad)) % 360) + 360) % 360;
        if (deg !== lastReportedAngleDeg) {
          lastReportedAngleDeg = deg;
          callbacksRef.current.onCarouselAngleChange(deg);
        }

        try {
          renderer.render(scene, camera);
        } catch {
          disposed = true;
          callbacksRef.current.onWebGLUnavailable();
          return;
        }

        // Project 5 bin label anchors
        model.getBinLabelAnchors(anchorVectors);
        for (let i = 0; i < 5; i += 1) {
          _projVec.copy(anchorVectors[i]).project(camera);
          const inFront = _projVec.z >= -1 && _projVec.z <= 1;
          const px = (_projVec.x + 1) * 0.5 * cachedWidth;
          const py = (-_projVec.y + 1) * 0.5 * cachedHeight;
          projectedPins[i].x = px;
          projectedPins[i].y = py;
          projectedPins[i].visible =
            inFront && px >= 28 && px <= cachedWidth - 28 && py >= 28 && py <= cachedHeight - 28;
        }
        callbacksRef.current.onProjectBins(projectedPins);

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

      syncTriggerRef.current = (fromStep?: boolean) => {
        if (!demoRotatingRef.current && selectedBinRef.current !== null) {
          const desiredMod = -((selectedBinRef.current * Math.PI * 2) / 5);
          let delta = desiredMod - carouselAngleRad;
          if (fromStep) {
            // Consistent forward stepping direction (-72 deg sequence)
            while (delta > -0.05) delta -= Math.PI * 2;
            while (delta <= -Math.PI * 2 - 0.05) delta += Math.PI * 2;
          } else {
            // Smooth minimal angular path (consistent -72 deg for consecutive picks including 05 -> 01)
            while (delta > Math.PI) delta -= Math.PI * 2;
            while (delta < -Math.PI) delta += Math.PI * 2;
          }
          if (Math.abs(delta) > 0.002) {
            startCarouselAngleRad = carouselAngleRad;
            startCarouselVelRad = THREE.MathUtils.clamp(currentCarouselVelRad, -1.2, 1.2);
            goalCarouselAngleRad = carouselAngleRad + delta;
            indexAnimElapsed = 0;
            indexAnimDuration = THREE.MathUtils.clamp(0.75 + Math.abs(delta) * 0.42, 0.72, 1.5);
            indexingTransition = true;
          } else {
            carouselAngleRad = carouselAngleRad + delta;
            goalCarouselAngleRad = carouselAngleRad;
            currentCarouselVelRad = 0;
            indexingTransition = false;
          }
        }
        requestRender();
      };

      const handleControlsStart = () => {
        transitionActive = false;
        isInteracting = true;
        callbacksRef.current.onDraggingChange?.(true);
        requestRender();
      };
      const handleControlsChange = () => requestRender();
      const handleControlsEnd = () => {
        isInteracting = false;
        callbacksRef.current.onDraggingChange?.(false);
        requestRender();
      };

      controls.addEventListener('start', handleControlsStart);
      controls.addEventListener('change', handleControlsChange);
      controls.addEventListener('end', handleControlsEnd);

      let pointerDownX = 0;
      let pointerDownY = 0;
      const handlePointerDown = (e: PointerEvent) => {
        if (disposed) return;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
      };
      const handlePointerUp = (e: PointerEvent) => {
        if (disposed) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) return;

        const rect = canvasEl.getBoundingClientRect();
        _pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        _pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

        raycaster.setFromCamera(_pointerNdc, camera);
        const hits = raycaster.intersectObjects(model.pickableBins, true);
        if (hits.length === 0) {
          callbacksRef.current.onSelectBin(null);
          return;
        }
        const hitIdx = hits[0].object.userData.carouselBinIndex;
        if (typeof hitIdx === 'number') {
          callbacksRef.current.onSelectBin(hitIdx);
        }
      };

      canvasEl.addEventListener('pointerdown', handlePointerDown, { passive: true });
      canvasEl.addEventListener('pointerup', handlePointerUp, { passive: true });

      const syncCameraGoals = () => {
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
          syncCameraGoals();
          goalRadius = THREE.MathUtils.clamp(goalRadius * 0.86, MIN_DISTANCE, MAX_DISTANCE);
          transitionActive = true;
          requestRender();
        },
        zoomOut: () => {
          syncCameraGoals();
          goalRadius = THREE.MathUtils.clamp(goalRadius * 1.16, MIN_DISTANCE, MAX_DISTANCE);
          transitionActive = true;
          requestRender();
        },
        resetView: () => {
          goalRadius = baseDistance;
          goalAzimuth = DEFAULT_AZIMUTH_RAD;
          goalPolar = DEFAULT_POLAR_RAD;
          transitionActive = true;
          requestRender();
        },
      };

      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed) return;
        const rawW = entry.contentRect.width;
        const rawH = entry.contentRect.height;
        if (rawW < 1 || rawH < 1) return;
        const w = Math.floor(rawW);
        const h = Math.floor(rawH);
        cachedWidth = w;
        cachedHeight = h;
        baseDistance = computeResponsiveDistance(w, h);
        camera.fov = w < 480 ? 44 : 38;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      });
      resizeObserver.observe(container);

      const handleMotionChange = (e: MediaQueryListEvent) => {
        prefersReducedMotion = e.matches;
        controls.enableDamping = !isSoftwareGl && !prefersReducedMotion;
        requestRender();
      };
      motionMedia.addEventListener('change', handleMotionChange);

      const handleVisibilityChange = () => {
        isPageVisible = !document.hidden;
        if (isPageVisible && isInViewport) {
          requestRender();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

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

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry || disposed) return;
          isInViewport = entry.isIntersecting;
          if (entry.isIntersecting) {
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
          // non-fatal
        }
      }

      requestRender();

      return () => {
        disposed = true;
        syncTriggerRef.current = null;
        cancelPendingSync();
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
        intersectionObserver.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        motionMedia.removeEventListener('change', handleMotionChange);
        canvasEl.removeEventListener('pointerdown', handlePointerDown);
        canvasEl.removeEventListener('pointerup', handlePointerUp);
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
    }, []);

    return (
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive Three.js WS-01A five-bin collection carousel viewport"
      />
    );
  },
);

CarouselCanvas.displayName = 'CarouselCanvas';
