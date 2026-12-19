import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import {
  getUnitScale,
  resolveStlModelUrl,
  StlPartConfig,
  StlProductModelConfig,
  WasteSorterSubsystemId,
} from '../config/stlModels';

export interface StlLoadProgress {
  loadedCount: number;
  totalCount: number;
  currentFile: string;
}

export interface StlPartError {
  partId: string;
  file: string;
  url: string;
  message: string;
}

export interface LoadedStlPart {
  id: string;
  groupId: string;
  subsystem?: WasteSorterSubsystemId;
  label: string;
  file: string;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  config: StlPartConfig;
  basePosition: THREE.Vector3;
  explodedOffset: THREE.Vector3;
  originalColor: THREE.Color;
  originalEmissive: THREE.Color;
  originalEmissiveIntensity: number;
  originalOpacity: number;
  originalTransparent: boolean;
  dispose: () => void;
}

export interface LoadedStlAssembly {
  product: StlProductModelConfig['product'];
  /** Root normalized/grounded container in Three.js Y-up space. */
  group: THREE.Group;
  /** Inner container oriented in original CAD Z-up coordinates (mm scaled to m). */
  cadGroup: THREE.Group;
  /** Individual STL component instances. */
  parts: LoadedStlPart[];
  /** Combined reference preview mesh (assembly_preview.stl) if configured and loaded. */
  previewMesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null;
  /** Distinct source filenames successfully loaded. */
  loadedFiles: string[];
  /** Files that failed to load (if any). */
  errors: StlPartError[];
  /** Triangle counts per loaded filename. */
  triangleCounts: Record<string, number>;
  /** Exact axis-aligned bounding-box dimensions in mm measured directly from each STL file. */
  fileDimsMm: Record<string, { x: number; y: number; z: number }>;
  /** Bounding box of the normalized root group in Three.js Y-up space. */
  bounds: THREE.Box3;
  /** Physical size in original CAD millimeters before viewport normalization. */
  cadSizeMm: THREE.Vector3;
  /** Uniform viewport normalization scale factor applied to group. */
  normalizationScale: number;
  size: THREE.Vector3;
  getPartById: (id: string) => LoadedStlPart | undefined;
  /** Separates each part along its configured CAD exploded offset (0 = assembled, 1 = full offset). */
  applyExplode: (amount: number) => void;
  dispose: () => void;
}

export interface LoadStlPartOptions {
  defaultUnit?: StlProductModelConfig['defaultUnit'];
  defaultUpAxis?: StlProductModelConfig['defaultUpAxis'];
  signal?: AbortSignal;
}

export interface LoadStlAssemblyOptions {
  signal?: AbortSignal;
  onProgress?: (progress: StlLoadProgress) => void;
}

const DEG_TO_RAD = Math.PI / 180;
const _tmpMat4 = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();

function createStandardMaterial(config: StlPartConfig['material']): THREE.MeshStandardMaterial {
  const transparent = Boolean(
    config.transparent || (config.opacity !== undefined && config.opacity < 1),
  );
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.color),
    metalness: config.metalness ?? 0.28,
    roughness: config.roughness ?? 0.48,
    transparent,
    opacity: config.opacity ?? 1,
    depthWrite: !transparent,
    side: config.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    emissive: config.emissive ? new THREE.Color(config.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: config.emissiveIntensity ?? 0,
  });
}

/**
 * Fetches and parses a raw binary/ASCII STL BufferGeometry from public/models/.
 * Guards against SPA HTML fallback responses on missing files.
 */
async function fetchStlGeometry(
  file: string,
  signal?: AbortSignal,
): Promise<{ geometry: THREE.BufferGeometry; url: string; triangles: number }> {
  const url = resolveStlModelUrl(file);
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`STL file not found (${response.status}): ${url}`);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    throw new Error(
      `Expected STL file at ${url}, but received HTML. Confirm the file exists in public/models/.`,
    );
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength === 0) {
    throw new Error(`STL file is empty: ${url}`);
  }

  const loader = new STLLoader();
  const geometry = loader.parse(buffer);

  // STLLoader generates face normals automatically, recompute only if missing
  if (!geometry.getAttribute('normal')) {
    geometry.computeVertexNormals();
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const posAttr = geometry.getAttribute('position');
  const triangles = posAttr ? Math.floor(posAttr.count / 3) : 0;

  return { geometry, url, triangles };
}

/**
 * Loads a single STL part directly (standalone helper preserved for compatibility).
 */
export async function loadStlPart(
  config: StlPartConfig,
  options: LoadStlPartOptions = {},
): Promise<LoadedStlPart> {
  const { geometry } = await fetchStlGeometry(config.file, options.signal);

  const upAxis = config.upAxis ?? options.defaultUpAxis ?? 'Z';
  const unitScale = getUnitScale(config.unit ?? options.defaultUnit ?? 'mm');
  const partScale = unitScale * (config.scale ?? 1);

  if (upAxis === 'Z') {
    geometry.rotateX(-Math.PI / 2);
  }
  if (partScale !== 1) {
    geometry.scale(partScale, partScale, partScale);
  }
  if (config.center) {
    geometry.center();
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const material = createStandardMaterial(config.material);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = `STL_${config.id}`;
  mesh.castShadow = config.castShadow ?? true;
  mesh.receiveShadow = config.receiveShadow ?? true;
  mesh.userData.stlPartId = config.id;
  mesh.userData.stlGroupId = config.groupId ?? config.id;
  mesh.userData.stlLabel = config.label;
  mesh.userData.stlFile = config.file;
  mesh.userData.stlSubsystem = config.subsystem;

  const basePosition = new THREE.Vector3(
    config.position?.[0] ?? 0,
    config.position?.[1] ?? 0,
    config.position?.[2] ?? 0,
  );
  mesh.position.copy(basePosition);

  if (config.rotationDeg) {
    mesh.rotation.set(
      config.rotationDeg[0] * DEG_TO_RAD,
      config.rotationDeg[1] * DEG_TO_RAD,
      config.rotationDeg[2] * DEG_TO_RAD,
    );
  }

  const explodedOffset = new THREE.Vector3(
    config.explodedOffset?.[0] ?? 0,
    config.explodedOffset?.[1] ?? 0,
    config.explodedOffset?.[2] ?? 0,
  );

  return {
    id: config.id,
    groupId: config.groupId ?? config.id,
    subsystem: config.subsystem,
    label: config.label,
    file: config.file,
    mesh,
    config,
    basePosition,
    explodedOffset,
    originalColor: material.color.clone(),
    originalEmissive: material.emissive.clone(),
    originalEmissiveIntensity: material.emissiveIntensity,
    originalOpacity: material.opacity,
    originalTransparent: material.transparent,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * Loads an entire configured product STL assembly from public/models/.
 * - Deduplicates network fetches across repeated instances (e.g. bin_x4, panels, rods)
 * - Optionally loads assembly_preview.stl as the exact reference mesh
 * - Preserves exact CAD Z-up coordinate relationships inside cadGroup
 * - Uniformly normalizes and grounds the full assembly on y = 0
 */
export async function loadStlAssembly(
  productConfig: StlProductModelConfig,
  options: LoadStlAssemblyOptions = {},
): Promise<LoadedStlAssembly> {
  const activeParts = productConfig.parts.filter(
    (part) => part.enabled !== false && Boolean(part.file.trim()),
  );

  const group = new THREE.Group();
  group.name = `STL_Assembly_${productConfig.product}`;

  const cadGroup = new THREE.Group();
  cadGroup.name = `STL_CAD_ZUp_${productConfig.product}`;
  const unitScale = getUnitScale(productConfig.defaultUnit);

  // Rotate CAD Z-up -> Three.js Y-up once at the shared parent container so every
  // part's raw STL coordinates, rotation matrix, and exploded offset stay in native CAD space.
  if (productConfig.defaultUpAxis === 'Z') {
    cadGroup.rotation.x = -Math.PI / 2;
  }
  cadGroup.scale.setScalar(unitScale);
  group.add(cadGroup);

  const parts: LoadedStlPart[] = [];
  const errors: StlPartError[] = [];
  const partMap = new Map<string, LoadedStlPart>();
  const geometryCache = new Map<string, THREE.BufferGeometry>();
  const triangleCounts: Record<string, number> = {};
  const fileDimsMm: Record<string, { x: number; y: number; z: number }> = {};
  const loadedFiles: string[] = [];

  if (!productConfig.enabled || (activeParts.length === 0 && !productConfig.assemblyPreviewFile)) {
    return {
      product: productConfig.product,
      group,
      cadGroup,
      parts,
      previewMesh: null,
      loadedFiles,
      errors,
      triangleCounts,
      fileDimsMm,
      bounds: new THREE.Box3(),
      cadSizeMm: new THREE.Vector3(),
      normalizationScale: 1,
      size: new THREE.Vector3(),
      getPartById: () => undefined,
      applyExplode: () => {},
      dispose: () => {},
    };
  }

  // Deduplicate unique STL files to fetch each file from public/models/ strictly once
  const uniqueFiles = Array.from(
    new Set([
      ...(productConfig.assemblyPreviewFile ? [productConfig.assemblyPreviewFile] : []),
      ...activeParts.map((p) => p.file),
    ]),
  );

  let completed = 0;
  const totalCount = uniqueFiles.length;

  const fileResults = await Promise.allSettled(
    uniqueFiles.map(async (file) => {
      const result = await fetchStlGeometry(file, options.signal);
      completed += 1;
      options.onProgress?.({
        loadedCount: completed,
        totalCount,
        currentFile: file,
      });
      return { file, ...result };
    }),
  );

  const failedFileMessages = new Map<string, string>();
  for (let i = 0; i < fileResults.length; i += 1) {
    const res = fileResults[i];
    const file = uniqueFiles[i];
    if (res.status === 'fulfilled') {
      const geo = res.value.geometry;
      geometryCache.set(file, geo);
      triangleCounts[file] = res.value.triangles;
      if (geo.boundingBox) {
        const s = new THREE.Vector3();
        geo.boundingBox.getSize(s);
        fileDimsMm[file] = {
          x: Number(s.x.toFixed(2)),
          y: Number(s.y.toFixed(2)),
          z: Number(s.z.toFixed(2)),
        };
      }
      loadedFiles.push(file);
    } else {
      const message =
        res.reason instanceof Error ? res.reason.message : 'Failed to load STL file.';
      failedFileMessages.set(file, message);
      let url = file;
      try {
        url = resolveStlModelUrl(file);
      } catch {
        url = file;
      }
      errors.push({ partId: file, file, url, message });
    }
  }

  if (options.signal?.aborted) {
    geometryCache.forEach((geo) => geo.dispose());
    geometryCache.clear();
    throw new DOMException('STL assembly load aborted.', 'AbortError');
  }

  // Optional combined assembly_preview.stl reference mesh
  let previewMesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null = null;
  if (productConfig.assemblyPreviewFile) {
    const previewGeo = geometryCache.get(productConfig.assemblyPreviewFile);
    if (previewGeo) {
      const previewMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#191f2a'),
        metalness: 0.12,
        roughness: 0.52,
        envMapIntensity: 1.05,
      });
      previewMesh = new THREE.Mesh(previewGeo, previewMat);
      previewMesh.name = 'STL_assembly_preview';
      previewMesh.castShadow = true;
      previewMesh.receiveShadow = true;
      previewMesh.userData.stlFile = productConfig.assemblyPreviewFile;
      cadGroup.add(previewMesh);
    }
  }

  // Build individual STL component meshes sharing cached BufferGeometries
  const partsGroup = new THREE.Group();
  partsGroup.name = 'STL_Individual_Parts';
  cadGroup.add(partsGroup);

  for (const partCfg of activeParts) {
    const geometry = geometryCache.get(partCfg.file);
    if (!geometry) {
      continue;
    }

    const material = createStandardMaterial(partCfg.material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `STL_${partCfg.id}`;
    mesh.castShadow = partCfg.castShadow ?? true;
    mesh.receiveShadow = partCfg.receiveShadow ?? true;
    mesh.userData.stlPartId = partCfg.id;
    mesh.userData.stlGroupId = partCfg.groupId ?? partCfg.id;
    mesh.userData.stlLabel = partCfg.label;
    mesh.userData.stlFile = partCfg.file;
    mesh.userData.stlSubsystem = partCfg.subsystem;

    const basePosition = new THREE.Vector3(
      partCfg.cadPosition?.[0] ?? 0,
      partCfg.cadPosition?.[1] ?? 0,
      partCfg.cadPosition?.[2] ?? 0,
    );
    mesh.position.copy(basePosition);

    if (partCfg.cadRotationMatrix) {
      const m = partCfg.cadRotationMatrix;
      _tmpMat4.set(
        m[0], m[1], m[2], 0,
        m[3], m[4], m[5], 0,
        m[6], m[7], m[8], 0,
        0, 0, 0, 1,
      );
      _tmpQuat.setFromRotationMatrix(_tmpMat4);
      mesh.quaternion.copy(_tmpQuat);
    } else if (partCfg.rotationDeg) {
      mesh.rotation.set(
        partCfg.rotationDeg[0] * DEG_TO_RAD,
        partCfg.rotationDeg[1] * DEG_TO_RAD,
        partCfg.rotationDeg[2] * DEG_TO_RAD,
      );
    }

    if (partCfg.scale && partCfg.scale !== 1) {
      mesh.scale.setScalar(partCfg.scale);
    }

    const explodedOffset = new THREE.Vector3(
      partCfg.cadExplodedOffset?.[0] ?? 0,
      partCfg.cadExplodedOffset?.[1] ?? 0,
      partCfg.cadExplodedOffset?.[2] ?? 0,
    );

    const loadedPart: LoadedStlPart = {
      id: partCfg.id,
      groupId: partCfg.groupId ?? partCfg.id,
      subsystem: partCfg.subsystem,
      label: partCfg.label,
      file: partCfg.file,
      mesh,
      config: partCfg,
      basePosition,
      explodedOffset,
      originalColor: material.color.clone(),
      originalEmissive: material.emissive.clone(),
      originalEmissiveIntensity: material.emissiveIntensity,
      originalOpacity: material.opacity,
      originalTransparent: material.transparent,
      dispose: () => {
        material.dispose();
      },
    };

    parts.push(loadedPart);
    partMap.set(loadedPart.id, loadedPart);
    partsGroup.add(mesh);
  }

  // Compute physical CAD dimensions in millimeters from previewMesh or individual parts
  const cadSizeMm = new THREE.Vector3();
  const refBounds = new THREE.Box3();
  if (previewMesh) {
    previewMesh.geometry.computeBoundingBox();
    if (previewMesh.geometry.boundingBox) {
      refBounds.copy(previewMesh.geometry.boundingBox);
      refBounds.getSize(cadSizeMm);
    }
  } else if (partsGroup.children.length > 0) {
    partsGroup.updateMatrixWorld(true);
    refBounds.setFromObject(partsGroup);
    refBounds.getSize(cadSizeMm);
    cadSizeMm.divideScalar(unitScale);
  }

  // Hide preview mesh by default only when caller switches modes; caller controls visibility cleanly
  if (previewMesh) {
    previewMesh.visible = true;
  }

  // Compute world bounds in Three.js Y-up space & uniformly normalize to targetMaxDimension
  group.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(group);
  const size = new THREE.Vector3();
  let normalizationScale = 1;

  if (!bounds.isEmpty()) {
    bounds.getSize(size);
    if (productConfig.targetMaxDimension && productConfig.targetMaxDimension > 0) {
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 0) {
        normalizationScale = productConfig.targetMaxDimension / maxDim;
        group.scale.multiplyScalar(normalizationScale);
        group.updateMatrixWorld(true);
        bounds.setFromObject(group);
        bounds.getSize(size);
      }
    }

    const center = new THREE.Vector3();
    bounds.getCenter(center);
    group.position.x -= center.x;
    group.position.z -= center.z;
    if (productConfig.restOnFloor !== false) {
      group.position.y -= bounds.min.y;
    }
    group.updateMatrixWorld(true);
    bounds.setFromObject(group);
    bounds.getSize(size);
  }

  const applyExplode = (amount: number) => {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    for (const part of parts) {
      part.mesh.position
        .copy(part.basePosition)
        .addScaledVector(part.explodedOffset, t);
    }
  };

  const dispose = () => {
    if (previewMesh) {
      previewMesh.material.dispose();
    }
    for (const part of parts) {
      part.dispose();
    }
    geometryCache.forEach((geo) => geo.dispose());
    geometryCache.clear();
    parts.length = 0;
    partMap.clear();
  };

  return {
    product: productConfig.product,
    group,
    cadGroup,
    parts,
    previewMesh,
    loadedFiles,
    errors,
    triangleCounts,
    fileDimsMm,
    bounds,
    cadSizeMm,
    normalizationScale,
    size,
    getPartById: (id) => partMap.get(id),
    applyExplode,
    dispose,
  };
}
