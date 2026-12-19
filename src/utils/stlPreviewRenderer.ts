import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  resolveStlModelUrl,
  STL_MODEL_MANIFEST,
  StlPartConfig,
} from '../config/stlModels';

export type TechnicalViewId = 'front' | 'side' | 'top' | 'iso' | 'exploded';

export interface ParsedStlMetrics {
  file: string;
  triangleCount: number;
  bboxMm: { x: number; y: number; z: number };
  minMm: { x: number; y: number; z: number };
  maxMm: { x: number; y: number; z: number };
  geometry: THREE.BufferGeometry;
}

export interface TechnicalRenderResult {
  view: TechnicalViewId;
  dataUrl: string;
  width: number;
  height: number;
  /** Projected CAD bounds in normalized image space (0..1) for exact dimension annotation placement. */
  projectedBounds: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  cadSizeMm: { x: number; y: number; z: number };
}

// --- Shared module-level caches (zero duplicate fetches, zero duplicate WebGL contexts) ---
const geometryPromiseCache = new Map<string, Promise<ParsedStlMetrics>>();
const thumbnailUrlCache = new Map<string, string>();
const technicalViewCache = new Map<TechnicalViewId, TechnicalRenderResult>();

let offscreenRenderer: THREE.WebGLRenderer | null = null;
let offscreenEnvMap: THREE.Texture | null = null;
let offscreenIsSoftwareGl = false;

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

function getOffscreenRenderer(): THREE.WebGLRenderer | null {
  if (offscreenRenderer) return offscreenRenderer;
  if (typeof document === 'undefined') return null;

  offscreenIsSoftwareGl = detectSoftwareGl();
  try {
    const canvas = document.createElement('canvas');
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !offscreenIsSoftwareGl,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'default',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(1);

    const pmrem = new THREE.PMREMGenerator(renderer);
    offscreenEnvMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    offscreenRenderer = renderer;
    return renderer;
  } catch {
    return null;
  }
}

function buildStudioLights(scene: THREE.Scene) {
  const hemi = new THREE.HemisphereLight('#c4dce6', '#162028', 0.9);
  scene.add(hemi);

  const key = new THREE.DirectionalLight('#fff6ea', 1.85);
  key.position.set(4, 6, 5);
  scene.add(key);

  const fill = new THREE.DirectionalLight('#9fd4bd', 0.72);
  fill.position.set(-5, 2, -3);
  scene.add(fill);

  const rim = new THREE.DirectionalLight('#d7f7e7', 0.9);
  rim.position.set(0, 4, -6);
  scene.add(rim);
}

/**
 * Fetches, parses, caches, and measures an original STL file from /models/.
 * Reuses the exact same BufferGeometry across thumbnails and orthographic views.
 */
export function loadCachedStlMetrics(file: string): Promise<ParsedStlMetrics> {
  const existing = geometryPromiseCache.get(file);
  if (existing) return existing;

  const task = (async () => {
    const url = resolveStlModelUrl(file);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`STL HTTP ${response.status}: ${file}`);
    }
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html')) {
      throw new Error(`Invalid STL response (HTML) for ${file}`);
    }
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength === 0) {
      throw new Error(`Empty STL buffer for ${file}`);
    }
    const loader = new STLLoader();
    const geometry = loader.parse(buffer);
    if (!geometry.getAttribute('normal')) {
      geometry.computeVertexNormals();
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    const posAttr = geometry.getAttribute('position');
    const triangleCount = posAttr ? Math.floor(posAttr.count / 3) : 0;

    const bbox = geometry.boundingBox ?? new THREE.Box3();
    const size = new THREE.Vector3();
    bbox.getSize(size);

    return {
      file,
      triangleCount,
      bboxMm: {
        x: Number(size.x.toFixed(2)),
        y: Number(size.y.toFixed(2)),
        z: Number(size.z.toFixed(2)),
      },
      minMm: {
        x: Number(bbox.min.x.toFixed(2)),
        y: Number(bbox.min.y.toFixed(2)),
        z: Number(bbox.min.z.toFixed(2)),
      },
      maxMm: {
        x: Number(bbox.max.x.toFixed(2)),
        y: Number(bbox.max.y.toFixed(2)),
        z: Number(bbox.max.z.toFixed(2)),
      },
      geometry,
    };
  })();

  geometryPromiseCache.set(file, task);
  task.catch(() => {
    geometryPromiseCache.delete(file);
  });
  return task;
}

export function getCachedThumbnail(file: string): string | null {
  return thumbnailUrlCache.get(file) ?? null;
}

// Serial render queue so simultaneous card renders never collide on the single offscreen WebGL context
let renderQueueChain: Promise<void> = Promise.resolve();

function enqueueOffscreenRender<T>(fn: () => T): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    renderQueueChain = renderQueueChain.then(() => {
      try {
        resolve(fn());
      } catch (err) {
        reject(err);
      }
    });
  });
}

function getPreviewCameraAngle(part: StlPartConfig): [number, number, number] {
  if (part.file === 'panel_bottom_DOOR_x3.stl' || part.file === 'panel_bottom_FIXED_x3.stl' || part.file === 'panel_top_x6.stl') {
    return [1.3, 0.7, 1.45];
  }
  if (part.file.includes('gear') || part.file === 'motor_pinion.stl') {
    return [1.1, 1.25, 1.15];
  }
  if (part.file === 'platform.stl' || part.file === 'base.stl' || part.file === 'rim_with_gearbox_and_hopper_hooks.stl') {
    return [1.35, 1.15, 1.35];
  }
  if (part.file === 'hinge_pin 3mm.stl' || part.file === 'link_bar.stl') {
    return [1.4, 0.8, 1.35];
  }
  return [1.4, 0.9, 1.4];
}

/**
 * Generates and caches a crisp 3D preview PNG of an individual original STL file.
 * Returns both the data URL and verified mesh metrics.
 */
export async function renderStlComponentThumbnail(
  part: StlPartConfig,
  size = 280,
): Promise<{ dataUrl: string; metrics: ParsedStlMetrics }> {
  const metrics = await loadCachedStlMetrics(part.file);
  const cachedUrl = thumbnailUrlCache.get(part.file);
  if (cachedUrl) {
    return { dataUrl: cachedUrl, metrics };
  }

  const dataUrl = await enqueueOffscreenRender(() => {
    const again = thumbnailUrlCache.get(part.file);
    if (again) return again;

    const renderer = getOffscreenRenderer();
    if (!renderer) {
      throw new Error('WebGL unavailable for STL preview generation.');
    }

    const width = Math.max(180, Math.round(size * 1.25));
    const height = Math.max(160, size);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1116');
    if (offscreenEnvMap) scene.environment = offscreenEnvMap;
    buildStudioLights(scene);

    // Clone only transform wrapper; share cached BufferGeometry directly
    const inner = new THREE.Group();
    const isTransparent = Boolean(part.material.transparent || (part.material.opacity ?? 1) < 1);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(part.material.color),
      metalness: Math.max(0.18, part.material.metalness ?? 0.35),
      roughness: Math.min(0.68, part.material.roughness ?? 0.42),
      transparent: isTransparent,
      opacity: isTransparent ? Math.max(0.45, part.material.opacity ?? 0.5) : 1,
      side: part.material.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
      emissive: new THREE.Color('#133326'),
      emissiveIntensity: 0.08,
    });

    const mesh = new THREE.Mesh(metrics.geometry, mat);
    inner.add(mesh);

    // Orient STL using native CAD Z-up -> Three.js Y-up convention
    inner.rotation.x = -Math.PI / 2;
    scene.add(inner);

    inner.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(inner);
    const center = new THREE.Vector3();
    const boxSize = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(boxSize);

    // Re-center in world coordinates around origin
    inner.position.sub(center);
    inner.updateMatrixWorld(true);

    // Subtle crisp edge lines for dark-background readability
    let edgesLine: THREE.LineSegments | null = null;
    try {
      const edgesGeo = new THREE.EdgesGeometry(metrics.geometry, 32);
      const edgesMat = new THREE.LineBasicMaterial({
        color: '#6ad19e',
        transparent: true,
        opacity: isTransparent ? 0.55 : 0.24,
      });
      edgesLine = new THREE.LineSegments(edgesGeo, edgesMat);
      mesh.add(edgesLine);
    } catch {
      edgesLine = null;
    }

    const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z, 1);
    const radius = Math.max(boxSize.length() * 0.5, 0.5);
    const fov = 34;
    const camera = new THREE.PerspectiveCamera(fov, width / height, maxDim * 0.01, maxDim * 20);
    const [dx, dy, dz] = getPreviewCameraAngle(part);
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(fov / 2))) * 1.12;
    camera.position.copy(dir.multiplyScalar(dist));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');

    // Cleanup temporary scene resources (keep shared cached BufferGeometry alive!)
    if (edgesLine) {
      edgesLine.geometry.dispose();
      (edgesLine.material as THREE.Material).dispose();
      mesh.remove(edgesLine);
    }
    mat.dispose();
    scene.clear();

    thumbnailUrlCache.set(part.file, url);
    return url;
  });

  return { dataUrl, metrics };
}

function projectBoxToImageUv(
  box: THREE.Box3,
  camera: THREE.Camera,
): { left: number; right: number; top: number; bottom: number } {
  const corners = [
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.min.x, box.min.y, box.max.z),
    new THREE.Vector3(box.min.x, box.max.y, box.min.z),
    new THREE.Vector3(box.min.x, box.max.y, box.max.z),
    new THREE.Vector3(box.max.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.min.y, box.max.z),
    new THREE.Vector3(box.max.x, box.max.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z),
  ];

  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;

  for (const c of corners) {
    c.project(camera);
    const u = (c.x + 1) * 0.5;
    const v = (1 - c.y) * 0.5;
    minX = Math.min(minX, u);
    maxX = Math.max(maxX, u);
    minY = Math.min(minY, v);
    maxY = Math.max(maxY, v);
  }

  return {
    left: THREE.MathUtils.clamp(minX, 0.04, 0.96),
    right: THREE.MathUtils.clamp(maxX, 0.04, 0.96),
    top: THREE.MathUtils.clamp(minY, 0.04, 0.96),
    bottom: THREE.MathUtils.clamp(maxY, 0.04, 0.96),
  };
}

/**
 * Generates exact Front, Side, Top (Orthographic), Isometric, and Exploded views
 * directly from the 23 original STL part files assembled with their verified CAD transforms.
 */
export async function renderTechnicalAssemblyView(
  view: TechnicalViewId,
  width = 1200,
  height = 840,
): Promise<TechnicalRenderResult> {
  const cached = technicalViewCache.get(view);
  if (cached) return cached;

  const manifest = STL_MODEL_MANIFEST['waste-sorter'];
  const uniqueFiles = Array.from(new Set(manifest.parts.map((p) => p.file)));
  const metricsList = await Promise.all(uniqueFiles.map((f) => loadCachedStlMetrics(f)));
  const metricsMap = new Map<string, ParsedStlMetrics>();
  for (const m of metricsList) metricsMap.set(m.file, m);

  return enqueueOffscreenRender(() => {
    const again = technicalViewCache.get(view);
    if (again) return again;

    const renderer = getOffscreenRenderer();
    if (!renderer) {
      throw new Error('WebGL unavailable to generate orthographic CAD view.');
    }

    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090e12');
    if (offscreenEnvMap) scene.environment = offscreenEnvMap;
    buildStudioLights(scene);

    const root = new THREE.Group();
    const cadGroup = new THREE.Group();
    cadGroup.rotation.x = -Math.PI / 2; // CAD Z-up -> Three.js Y-up
    root.add(cadGroup);

    const disposables: Array<() => void> = [];
    const tmpMat4 = new THREE.Matrix4();
    const tmpQuat = new THREE.Quaternion();
    const explodeFactor = view === 'exploded' ? 0.78 : 0;

    for (const partCfg of manifest.parts) {
      const m = metricsMap.get(partCfg.file);
      if (!m) continue;

      const isPanel = partCfg.file.startsWith('panel_');
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(partCfg.material.color),
        metalness: partCfg.material.metalness ?? 0.35,
        roughness: partCfg.material.roughness ?? 0.45,
        transparent: isPanel,
        opacity: isPanel ? 0.24 : 1,
        depthWrite: !isPanel,
        side: isPanel ? THREE.DoubleSide : THREE.FrontSide,
      });
      disposables.push(() => mat.dispose());

      const mesh = new THREE.Mesh(m.geometry, mat);
      const bx = (partCfg.cadPosition?.[0] ?? 0) + (partCfg.cadExplodedOffset?.[0] ?? 0) * explodeFactor;
      const by = (partCfg.cadPosition?.[1] ?? 0) + (partCfg.cadExplodedOffset?.[1] ?? 0) * explodeFactor;
      const bz = (partCfg.cadPosition?.[2] ?? 0) + (partCfg.cadExplodedOffset?.[2] ?? 0) * explodeFactor;
      mesh.position.set(bx, by, bz);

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

      // Add subtle blueprint edge lines for crisp orthographic engineering clarity
      if (!isPanel || view === 'top' || view === 'exploded') {
        try {
          const edgesGeo = new THREE.EdgesGeometry(m.geometry, isPanel ? 24 : 38);
          const edgesMat = new THREE.LineBasicMaterial({
            color: isPanel ? '#7dd4ab' : '#cfe3dc',
            transparent: true,
            opacity: view === 'front' || view === 'side' || view === 'top' ? 0.28 : 0.16,
          });
          const lines = new THREE.LineSegments(edgesGeo, edgesMat);
          mesh.add(lines);
          disposables.push(() => {
            edgesGeo.dispose();
            edgesMat.dispose();
          });
        } catch {
          // Safe skip
        }
      }

      cadGroup.add(mesh);
    }

    scene.add(root);
    root.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    bounds.getCenter(center);
    bounds.getSize(size);
    root.position.sub(center);
    root.updateMatrixWorld(true);
    const centeredBounds = new THREE.Box3().setFromObject(root);

    // Subtle ground grid only on non-top isometric/exploded views
    if (view === 'iso' || view === 'exploded') {
      const gridSize = view === 'exploded' ? 900 : 520;
      const grid = new THREE.GridHelper(gridSize, 16, '#234a39', '#14241e');
      grid.position.y = centeredBounds.min.y - 8;
      scene.add(grid);
      disposables.push(() => {
        grid.geometry.dispose();
        (grid.material as THREE.Material).dispose();
      });
    }

    const aspect = width / height;
    const pad = view === 'exploded' ? 1.24 : 1.38;
    let camera: THREE.Camera;

    if (view === 'front' || view === 'side' || view === 'top') {
      let spanX = size.x;
      let spanY = size.y;
      if (view === 'side') {
        spanX = size.z;
        spanY = size.y;
      } else if (view === 'top') {
        spanX = size.x;
        spanY = size.z;
      }

      const frustumH = Math.max(spanY, spanX / aspect) * pad;
      const frustumW = frustumH * aspect;
      const ortho = new THREE.OrthographicCamera(
        -frustumW / 2,
        frustumW / 2,
        frustumH / 2,
        -frustumH / 2,
        1,
        4000,
      );

      if (view === 'front') {
        ortho.position.set(0, 0, 1200);
        ortho.up.set(0, 1, 0);
      } else if (view === 'side') {
        ortho.position.set(1200, 0, 0);
        ortho.up.set(0, 1, 0);
      } else {
        ortho.position.set(0, 1200, 0);
        ortho.up.set(0, 0, -1);
      }
      ortho.lookAt(0, 0, 0);
      ortho.updateProjectionMatrix();
      camera = ortho;
    } else {
      const fov = 32;
      const persp = new THREE.PerspectiveCamera(fov, aspect, 1, 6000);
      const radius = size.length() * 0.5;
      const dist = (radius / Math.sin(THREE.MathUtils.degToRad(fov / 2))) * (view === 'exploded' ? 1.0 : 1.12);
      const dir =
        view === 'exploded'
          ? new THREE.Vector3(1.18, 0.72, 1.35).normalize()
          : new THREE.Vector3(1.05, 0.65, 1.25).normalize();
      persp.position.copy(dir.multiplyScalar(dist));
      persp.lookAt(0, 0, 0);
      persp.updateProjectionMatrix();
      camera = persp;
    }

    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const projectedBounds = projectBoxToImageUv(centeredBounds, camera);

    for (const d of disposables) d();
    scene.clear();

    const result: TechnicalRenderResult = {
      view,
      dataUrl,
      width,
      height,
      projectedBounds,
      cadSizeMm: {
        x: Number(size.x.toFixed(2)),
        y: Number(size.z.toFixed(2)), // CAD Y depth (Three Z)
        z: Number(size.y.toFixed(2)), // CAD Z height (Three Y)
      },
    };
    technicalViewCache.set(view, result);
    return result;
  });
}

/**
 * Generates a real downloadable annotated PNG sheet containing the rendered CAD view,
 * dimension lines (for orthographic views), and WS-01A title block.
 */
export async function exportAnnotatedTechnicalSheetPng(
  viewResult: TechnicalRenderResult,
  title: string,
  includeAnnotations: boolean,
): Promise<Blob> {
  const img = new Image();
  img.src = viewResult.dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to decode technical view image.'));
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable.');

  // Dark blueprint drafting sheet frame
  ctx.fillStyle = '#070b0e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle border
  ctx.strokeStyle = 'rgba(70, 185, 128, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

  // Draw main CAD view into central viewport area
  const vpX = 48;
  const vpY = 82;
  const vpW = canvas.width - 96;
  const vpH = canvas.height - 230;
  ctx.drawImage(img, vpX, vpY, vpW, vpH);

  // Top sheet header
  ctx.fillStyle = '#46b980';
  ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('GENERATED CAD VISUALIZATION · NOT AN OFFICIAL ENGINEERING DRAWING', 48, 60);
  ctx.fillStyle = '#c8d4d9';
  ctx.textAlign = 'right';
  ctx.fillText(`VIEW: ${title.toUpperCase()}  |  UNITS: mm  |  UP-AXIS: Z`, canvas.width - 48, 60);
  ctx.textAlign = 'left';

  // Dimension annotations for orthographic views
  if (includeAnnotations && (viewResult.view === 'front' || viewResult.view === 'side' || viewResult.view === 'top')) {
    const b = viewResult.projectedBounds;
    const x1 = vpX + b.left * vpW;
    const x2 = vpX + b.right * vpW;
    const y1 = vpY + b.top * vpH;
    const y2 = vpY + b.bottom * vpH;

    const hLabel =
      viewResult.view === 'front'
        ? '250.00 mm (X · across corners)'
        : viewResult.view === 'side'
          ? '216.51 mm (Y · across flats)'
          : '250.00 mm (X · across corners)';
    const vLabel =
      viewResult.view === 'top'
        ? '216.51 mm (Y · across flats)'
        : '450.00 mm (Z · overall height)';

    ctx.strokeStyle = '#46b980';
    ctx.fillStyle = '#6fe0a8';
    ctx.lineWidth = 1.5;

    // Bottom horizontal dimension line
    const dimY = Math.min(y2 + 34, vpY + vpH - 18);
    ctx.beginPath();
    ctx.moveTo(x1, y2 + 6);
    ctx.lineTo(x1, dimY + 6);
    ctx.moveTo(x2, y2 + 6);
    ctx.lineTo(x2, dimY + 6);
    ctx.moveTo(x1, dimY);
    ctx.lineTo(x2, dimY);
    ctx.stroke();
    ctx.font = '600 14px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(hLabel, (x1 + x2) / 2, dimY - 8);

    // Right vertical dimension line
    const dimX = Math.min(x2 + 36, vpX + vpW - 18);
    ctx.beginPath();
    ctx.moveTo(x2 + 6, y1);
    ctx.lineTo(dimX + 6, y1);
    ctx.moveTo(x2 + 6, y2);
    ctx.lineTo(dimX + 6, y2);
    ctx.moveTo(dimX, y1);
    ctx.lineTo(dimX, y2);
    ctx.stroke();
    ctx.save();
    ctx.translate(dimX + 20, (y1 + y2) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(vLabel, 0, 0);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // Title block bottom strip
  const tbY = canvas.height - 134;
  ctx.fillStyle = '#0d1419';
  ctx.fillRect(32, tbY, canvas.width - 64, 102);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.strokeRect(32, tbY, canvas.width - 64, 102);

  ctx.beginPath();
  ctx.moveTo(560, tbY);
  ctx.lineTo(560, tbY + 102);
  ctx.moveTo(1060, tbY);
  ctx.lineTo(1060, tbY + 102);
  ctx.moveTo(1320, tbY);
  ctx.lineTo(1320, tbY + 102);
  ctx.stroke();

  ctx.fillStyle = '#7e9098';
  ctx.font = '500 11px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('PROJECT', 52, tbY + 26);
  ctx.fillText('ORGANISATION', 580, tbY + 26);
  ctx.fillText('DRAWING NO.', 1080, tbY + 26);
  ctx.fillText('DATE', 1340, tbY + 26);

  ctx.fillStyle = '#eef4f6';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('Hexagonal Waste Separator System', 52, tbY + 58);
  ctx.fillText('Autowaste Solutions Inc.', 580, tbY + 58);
  ctx.font = '600 22px ui-monospace, SFMono-Regular, monospace';
  ctx.fillStyle = '#46b980';
  ctx.fillText('WS-01A', 1080, tbY + 58);
  ctx.fillStyle = '#eef4f6';
  ctx.font = '600 17px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('October 2024', 1340, tbY + 58);

  ctx.fillStyle = '#8fa1a8';
  ctx.font = '400 11px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('Source: 23 original STL part files (mesh bounding dims only — no tolerances specified)', 52, tbY + 84);
  ctx.fillText('Status: Visualization generated from CAD geometry', 580, tbY + 84);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG export failed.'));
    }, 'image/png');
  });
}
