import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { StlPartConfig } from '../../config/stlModels';
import { loadCachedStlMetrics, ParsedStlMetrics } from '../../utils/stlPreviewRenderer';

export interface IsolatedComponentCanvasHandle {
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

export interface IsolatedComponentCanvasProps {
  part: StlPartConfig;
  /** Optional class override for sizing container. */
  className?: string;
  /** Called once STL metrics load so parent displays verified geometry info. */
  onMetricsLoaded?: (metrics: ParsedStlMetrics | null) => void;
  /** Called if WebGL cannot be initialized. */
  onWebGLUnavailable?: () => void;
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return true;
  }
}

export const IsolatedComponentCanvas = React.forwardRef<
  IsolatedComponentCanvasHandle,
  IsolatedComponentCanvasProps
>(({ part, className = '', onMetricsLoaded, onWebGLUnavailable }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const apiRef = useRef<IsolatedComponentCanvasHandle>({
    resetView: () => {},
    zoomIn: () => {},
    zoomOut: () => {},
  });

  useImperativeHandle(ref, () => ({
    resetView: () => apiRef.current.resetView(),
    zoomIn: () => apiRef.current.zoomIn(),
    zoomOut: () => apiRef.current.zoomOut(),
  }));

  const onMetricsLoadedRef = useRef(onMetricsLoaded);
  const onWebGLUnavailableRef = useRef(onWebGLUnavailable);
  onMetricsLoadedRef.current = onMetricsLoaded;
  onWebGLUnavailableRef.current = onWebGLUnavailable;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;

    setLoading(true);
    setErrorMsg(null);
    setContextLost(false);
    setWebglUnavailable(false);

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      setLoading(false);
      onWebGLUnavailableRef.current?.();
      return;
    }

    const initialWidth = Math.max(container.clientWidth || 0, 280);
    const initialHeight = Math.max(container.clientHeight || 0, 280);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.touchAction = 'none';
    canvasEl.setAttribute('aria-label', `Isolated 3D view of ${part.label}`);
    container.replaceChildren(canvasEl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d11');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    // Studio 3-point lighting tuned for dark graphite backdrop
    const hemi = new THREE.HemisphereLight('#c4dce6', '#162028', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.0);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#9dd9c1', 0.78);
    fillLight.position.set(-4, 2, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#54c98e', 0.85);
    rimLight.position.set(0, 4, -5);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(3.2, 16, '#263632', '#172024');
    grid.position.y = 0;
    scene.add(grid);

    const camera = new THREE.PerspectiveCamera(
      initialWidth < 480 ? 42 : 36,
      initialWidth / initialHeight,
      0.01,
      50,
    );
    const defaultTarget = new THREE.Vector3(0, 0.5, 0);
    let defaultDistance = 2.6;
    const defaultAzimuth = THREE.MathUtils.degToRad(38);
    const defaultPolar = 1.08;

    const controls = new OrbitControls(camera, canvasEl);
    controls.target.copy(defaultTarget);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 0.5;
    controls.maxDistance = 8.0;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.08;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };

    const applyDefaultCamera = () => {
      const spherical = new THREE.Spherical(defaultDistance, defaultPolar, defaultAzimuth);
      camera.position.copy(defaultTarget).add(new THREE.Vector3().setFromSpherical(spherical));
      controls.target.copy(defaultTarget);
      controls.update();
    };
    applyDefaultCamera();

    const zoomBy = (factor: number) => {
      const offset = camera.position.clone().sub(controls.target);
      const nextDist = THREE.MathUtils.clamp(
        offset.length() * factor,
        controls.minDistance,
        controls.maxDistance,
      );
      offset.setLength(nextDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    };

    apiRef.current = {
      resetView: applyDefaultCamera,
      zoomIn: () => zoomBy(0.8),
      zoomOut: () => zoomBy(1.25),
    };

    let ownedGeometry: THREE.BufferGeometry | null = null;
    let ownedMaterial: THREE.MeshStandardMaterial | null = null;
    let modelGroup: THREE.Group | null = null;
    let isContextLost = false;

    const renderFrame = () => {
      if (disposed || isContextLost) return;
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };
    rafId = requestAnimationFrame(renderFrame);

    const handleResize = () => {
      if (disposed || !container) return;
      const w = Math.max(container.clientWidth || 0, 1);
      const h = Math.max(container.clientHeight || 0, 1);
      camera.fov = w < 480 ? 42 : 36;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      cancelAnimationFrame(rafId);
      if (!disposed) setContextLost(true);
    };
    const handleContextRestored = () => {
      isContextLost = false;
      if (!disposed) {
        setContextLost(false);
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored, false);

    // Load cached STL geometry, clone so disposing this viewer never corrupts shared cache
    loadCachedStlMetrics(part.file)
      .then((metrics) => {
        if (disposed) return;

        ownedGeometry = metrics.geometry.clone();
        const isTransparent = Boolean(part.material.transparent || (part.material.opacity ?? 1) < 1);
        ownedMaterial = new THREE.MeshStandardMaterial({
          color: new THREE.Color(part.material.color),
          metalness: Math.max(0.18, part.material.metalness ?? 0.35),
          roughness: Math.min(0.66, part.material.roughness ?? 0.42),
          transparent: isTransparent,
          opacity: isTransparent ? Math.max(0.5, part.material.opacity ?? 0.55) : 1,
          side: part.material.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
          emissive: new THREE.Color('#0f2d21'),
          emissiveIntensity: 0.08,
        });

        const inner = new THREE.Group();
        const mesh = new THREE.Mesh(ownedGeometry, ownedMaterial);
        inner.add(mesh);

        // CAD Z-up -> Three.js Y-up
        inner.rotation.x = -Math.PI / 2;
        inner.updateMatrixWorld(true);

        const rawBox = new THREE.Box3().setFromObject(inner);
        const rawSize = new THREE.Vector3();
        const rawCenter = new THREE.Vector3();
        rawBox.getSize(rawSize);
        rawBox.getCenter(rawCenter);

        const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
        const targetSpan = 1.65;
        const uniformScale = targetSpan / maxDim;

        modelGroup = new THREE.Group();
        inner.scale.setScalar(uniformScale);
        inner.position.set(
          -rawCenter.x * uniformScale,
          -rawBox.min.y * uniformScale + 0.02,
          -rawCenter.z * uniformScale,
        );
        modelGroup.add(inner);
        scene.add(modelGroup);

        const scaledBox = new THREE.Box3().setFromObject(modelGroup);
        const scaledSize = new THREE.Vector3();
        const scaledCenter = new THREE.Vector3();
        scaledBox.getSize(scaledSize);
        scaledBox.getCenter(scaledCenter);

        const boundingRadius = Math.max(scaledSize.length() * 0.5, 0.35);
        defaultTarget.copy(scaledCenter);
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        defaultDistance = THREE.MathUtils.clamp((boundingRadius / Math.sin(fovRad / 2)) * 1.18, 1.45, 5.2);
        controls.minDistance = Math.max(0.45, boundingRadius * 0.9);
        controls.maxDistance = Math.max(5.5, defaultDistance * 2.8);
        applyDefaultCamera();

        onMetricsLoadedRef.current?.(metrics);
        setLoading(false);
      })
      .catch((err) => {
        if (disposed) return;
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load 3D component geometry.');
        onMetricsLoadedRef.current?.(null);
        setLoading(false);
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      if (modelGroup) {
        scene.remove(modelGroup);
      }
      ownedGeometry?.dispose();
      ownedMaterial?.dispose();
      grid.geometry.dispose();
      if (Array.isArray(grid.material)) {
        grid.material.forEach((m) => m.dispose());
      } else {
        grid.material.dispose();
      }
      envRT.dispose();
      controls.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [part]);

  return (
    <div className={`relative w-full h-full bg-[#090d11] overflow-hidden select-none ${className}`}>
      <div ref={containerRef} className="w-full h-full" />

      {loading && !webglUnavailable && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#090d11]/85 gap-3">
          <div className="w-7 h-7 rounded-full border-2 border-[#46B980]/25 border-t-[#46B980] animate-spin" />
          <p className="text-[12px] font-medium text-[#94A3B8]">Loading isolated 3D component…</p>
        </div>
      )}

      {(webglUnavailable || contextLost || errorMsg) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090d11]/95 p-6 text-center gap-2">
          <p className="text-[13px] font-medium text-[#F1F5F9]">
            {webglUnavailable
              ? '3D preview unavailable in this browser'
              : contextLost
                ? 'Graphics context interrupted'
                : 'Unable to display 3D component'}
          </p>
          <p className="text-[12px] text-[#94A3B8] max-w-sm leading-relaxed">
            {webglUnavailable
              ? 'Hardware-accelerated WebGL is required to rotate this component interactively. Verified specifications remain available beside this panel.'
              : contextLost
                ? 'Please wait a moment or reload the page to restore the 3D viewport.'
                : errorMsg}
          </p>
        </div>
      )}
    </div>
  );
});

IsolatedComponentCanvas.displayName = 'IsolatedComponentCanvas';
