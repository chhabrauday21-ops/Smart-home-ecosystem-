import * as THREE from 'three';
import type { AerovexOperatingModeId } from '../../../data/airPurifierData';

export interface AerovexMaterialSet {
  matteBody: THREE.MeshPhysicalMaterial;
  matteBodyUpper: THREE.MeshPhysicalMaterial;
  graphiteMetal: THREE.MeshPhysicalMaterial;
  darkTrim: THREE.MeshPhysicalMaterial;
  cavityDark: THREE.MeshStandardMaterial;
  rubberBase: THREE.MeshStandardMaterial;
  smokedGlass: THREE.MeshPhysicalMaterial;
  displayScreen: THREE.MeshStandardMaterial;
  blueGlowCore: THREE.MeshStandardMaterial;
  blueDiffuser: THREE.MeshPhysicalMaterial;
  cyanAccentLine: THREE.MeshStandardMaterial;
  preFilterMesh: THREE.MeshStandardMaterial;
  hepaMedia: THREE.MeshStandardMaterial;
  carbonCore: THREE.MeshStandardMaterial;
  impellerMetal: THREE.MeshStandardMaterial;
  rearSpecPlate: THREE.MeshStandardMaterial;
  frontWordmarkPlate: THREE.MeshStandardMaterial;
  airflowRibbon: THREE.MeshBasicMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  studioPlinth: THREE.MeshStandardMaterial;
  updateDisplay: (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => void;
  updateLightingState: (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => void;
  dispose: () => void;
}

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function createMattePolymerGrainTexture(
  size: number,
  seed: number,
  base: number,
  variance: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rand = createSeededRandom(seed);

  for (let i = 0; i < img.data.length; i += 4) {
    const n = base + (rand() - 0.5) * variance;
    const v = Math.max(0, Math.min(255, Math.round(n)));
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createBrushedMetalTexture(size: number, seed: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(seed);

  ctx.fillStyle = '#585858';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const lum = 72 + Math.round((rand() - 0.5) * 44);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(0, y, size, 1);
  }

  for (let i = 0; i < 650; i++) {
    const y = Math.floor(rand() * size);
    const x = Math.floor(rand() * size);
    const len = 30 + Math.floor(rand() * 140);
    const lum = 100 + Math.round((rand() - 0.5) * 56);
    ctx.fillStyle = `rgba(${lum},${lum},${lum},0.35)`;
    ctx.fillRect(x, y, len, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createPreFilterMeshTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(72, 84, 102, 0.92)';
  ctx.lineWidth = 3;

  const step = 16;
  for (let x = 0; x <= size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(18, 22, 28, 0.55)';
  ctx.fillRect(0, 0, size, size);

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#0d121a';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#2f3948';
  for (let y = 0; y < size; y += 10) {
    for (let x = 0; x < size; x += 10) {
      const ox = (y / 10) % 2 === 0 ? 0 : 5;
      ctx.fillRect((x + ox) % size, y, 2, 10);
      ctx.fillRect(x, y, 10, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCarbonGranuleTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(4099);

  ctx.fillStyle = '#15181d';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.2 + rand() * 2.8;
    const shade = 20 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWordmarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '600 40px "Outfit", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(204, 218, 236, 0.78)';
  ctx.fillText('A E R O V E X', 256, 52);

  ctx.font = '500 17px "Spline Sans Mono", ui-monospace, monospace';
  ctx.fillStyle = 'rgba(130, 152, 180, 0.62)';
  ctx.fillText('MODEL AP-01  ·  CONCEPT', 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRearSpecPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1218';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(110, 134, 168, 0.32)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.fillStyle = 'rgba(210, 224, 242, 0.85)';
  ctx.font = '600 28px "Outfit", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('AEROVEX AP-01', 42, 72);

  ctx.fillStyle = 'rgba(56, 155, 255, 0.88)';
  ctx.font = '500 14px "Spline Sans Mono", ui-monospace, monospace';
  ctx.fillText('AUTOWASTE SOLUTIONS INC.', 42, 102);

  ctx.strokeStyle = 'rgba(120, 146, 178, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(42, 124);
  ctx.lineTo(470, 124);
  ctx.stroke();

  const rows: Array<[string, string]> = [
    ['CATEGORY', 'SMART AIR PURIFIER — CONCEPT'],
    ['MODES', 'AUTO / SLEEP / MANUAL'],
    ['FILTRATION', '3-STAGE CONCEPT STACK'],
    ['STATUS', 'NOT VALIDATED · SAMPLE ONLY'],
  ];

  rows.forEach(([label, value], i) => {
    const y = 160 + i * 32;
    ctx.fillStyle = 'rgba(130, 146, 168, 0.72)';
    ctx.font = '500 13px "Spline Sans Mono", ui-monospace, monospace';
    ctx.fillText(label, 42, y);
    ctx.fillStyle = i === 3 ? 'rgba(34, 211, 238, 0.88)' : 'rgba(210, 224, 242, 0.8)';
    ctx.font = '500 14px "Spline Sans Mono", ui-monospace, monospace';
    ctx.fillText(value, 165, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48,
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.86)');
  grad.addColorStop(0.36, 'rgba(0, 0, 0, 0.56)');
  grad.addColorStop(0.66, 'rgba(0, 0, 0, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawDisplayScreen(
  ctx: CanvasRenderingContext2D,
  mode: AerovexOperatingModeId,
  fanLevel: 1 | 2 | 3,
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // Deep OLED obsidian glass background
  ctx.fillStyle = '#03060c';
  ctx.fillRect(0, 0, w, h);

  // Subtle internal electric blue glow wash
  const glowAlpha = mode === 'sleep' ? 0.11 : mode === 'auto' ? 0.19 : 0.24;
  const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.45, w * 0.62);
  bgGlow.addColorStop(0, `rgba(47, 142, 255, ${glowAlpha})`);
  bgGlow.addColorStop(0.55, `rgba(34, 211, 238, ${glowAlpha * 0.4})`);
  bgGlow.addColorStop(1, 'rgba(3, 6, 12, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  // Thin crisp inset frame
  ctx.strokeStyle = 'rgba(92, 168, 255, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Top header row
  ctx.fillStyle = 'rgba(148, 178, 214, 0.72)';
  ctx.font = '500 18px "Spline Sans Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('AP-01', 40, 56);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(34, 211, 238, 0.85)';
  ctx.fillText('CONCEPT UI', w - 40, 56);

  // Subtle horizontal divider
  ctx.strokeStyle = 'rgba(130, 172, 224, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(40, 74);
  ctx.lineTo(w - 40, 74);
  ctx.stroke();

  // Active Mode Title (no fake sensor numbers)
  const modeTitle = mode === 'auto' ? 'AUTO' : mode === 'sleep' ? 'SLEEP' : 'MANUAL';
  ctx.textAlign = 'left';
  ctx.fillStyle = mode === 'sleep' ? 'rgba(164, 206, 255, 0.88)' : '#e6f1ff';
  ctx.font = '600 66px "Outfit", system-ui, sans-serif';
  ctx.fillText(modeTitle, 38, 152);

  // Mode subtitle
  ctx.fillStyle = 'rgba(138, 168, 204, 0.78)';
  ctx.font = '500 16px "Spline Sans Mono", ui-monospace, monospace';
  const modeSub =
    mode === 'auto'
      ? 'ADAPTIVE PROFILE'
      : mode === 'sleep'
        ? 'LOW-PROFILE NIGHT'
        : 'DIRECT LEVEL SET';
  ctx.fillText(modeSub, 40, 184);

  // Right side: Conceptual Fan Level indicator
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(148, 178, 214, 0.72)';
  ctx.font = '500 16px "Spline Sans Mono", ui-monospace, monospace';
  ctx.fillText('FAN LEVEL', w - 40, 118);

  ctx.fillStyle = '#d6e9ff';
  ctx.font = '600 44px "Spline Sans Mono", ui-monospace, monospace';
  ctx.fillText(`${fanLevel}/3`, w - 40, 164);

  // 3 segmented illuminated power bars along bottom
  const barGap = 14;
  const barTotalW = w - 80;
  const barW = (barTotalW - barGap * 2) / 3;
  const barY = 208;
  const barH = 14;

  for (let i = 1; i <= 3; i++) {
    const bx = 40 + (i - 1) * (barW + barGap);
    ctx.fillStyle = 'rgba(148, 178, 214, 0.14)';
    ctx.fillRect(bx, barY, barW, barH);

    if (i <= fanLevel) {
      const grad = ctx.createLinearGradient(bx, barY, bx + barW, barY);
      if (mode === 'sleep') {
        grad.addColorStop(0, '#1c60c4');
        grad.addColorStop(1, '#2b95d8');
      } else {
        grad.addColorStop(0, '#2f8eff');
        grad.addColorStop(1, '#22d3ee');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(bx, barY, barW, barH);
    }
  }
}

export function createAerovexMaterials(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): AerovexMaterialSet {
  const polymerRoughness = createMattePolymerGrainTexture(256, 1337, 156, 36);
  const polymerBump = createMattePolymerGrainTexture(256, 7331, 128, 70);
  const brushedBump = createBrushedMetalTexture(256, 9001);
  const preFilterTex = createPreFilterMeshTexture();
  const carbonTex = createCarbonGranuleTexture();
  const wordmarkTex = createWordmarkTexture();
  const rearSpecTex = createRearSpecPlateTexture();
  const shadowTex = createContactShadowTexture();

  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = 512;
  displayCanvas.height = 256;
  const displayCtx = displayCanvas.getContext('2d')!;
  drawDisplayScreen(displayCtx, 'auto', 2);
  const displayTex = new THREE.CanvasTexture(displayCanvas);
  displayTex.colorSpace = THREE.SRGBColorSpace;

  const allTextures: THREE.Texture[] = [
    polymerRoughness,
    polymerBump,
    brushedBump,
    preFilterTex,
    carbonTex,
    wordmarkTex,
    rearSpecTex,
    shadowTex,
    displayTex,
  ];
  for (const t of allTextures) {
    t.anisotropy = Math.min(8, maxAnisotropy);
  }

  // Primary matte black polymer body (micro-bead texture, high roughness contrast vs metal trim)
  const matteBody = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#14171d'),
    metalness: 0.06,
    roughness: 0.64,
    roughnessMap: polymerRoughness,
    bumpMap: polymerBump,
    bumpScale: 0.0022,
    clearcoat: 0.08,
    clearcoatRoughness: 0.72,
    envMapIntensity: 0.85,
  });

  // Slightly cooler satin-black upper shell for subtle two-tone architectural reading
  const matteBodyUpper = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#171b23'),
    metalness: 0.09,
    roughness: 0.56,
    roughnessMap: polymerRoughness,
    bumpMap: polymerBump,
    bumpScale: 0.0018,
    clearcoat: 0.12,
    clearcoatRoughness: 0.62,
    envMapIntensity: 0.92,
  });

  // Dark anodized brushed graphite structural metal (distinct roughness >= 0.25 contrast vs body)
  const graphiteMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#282f3b'),
    metalness: 0.86,
    roughness: 0.3,
    bumpMap: brushedBump,
    bumpScale: 0.0025,
    anisotropy: isSoftwareGl ? 0 : 0.65,
    clearcoat: 0.14,
    clearcoatRoughness: 0.34,
    envMapIntensity: 1.25,
  });

  // Machined dark gunmetal bevel trim & louvers
  const darkTrim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1d232e'),
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.22,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.35,
  });

  // Deep acoustic cavity behind intake & outlet grilles
  const cavityDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#07090e'),
    metalness: 0.15,
    roughness: 0.92,
    envMapIntensity: 0.25,
  });

  // Concealed elastomer support feet
  const rubberBase = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0b0d11'),
    metalness: 0.0,
    roughness: 0.92,
    envMapIntensity: 0.2,
  });

  // Optical smoked glass front panel
  const smokedGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#060b14'),
    metalness: 0.04,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    envMapIntensity: 1.6,
  });

  // Dynamic digital status display
  const displayScreen = new THREE.MeshStandardMaterial({
    map: displayTex,
    emissive: new THREE.Color('#2f8eff'),
    emissiveMap: displayTex,
    emissiveIntensity: 1.08,
    metalness: 0.05,
    roughness: 0.18,
    toneMapped: false,
  });

  // Inner electric-blue LED light-guide core
  const blueGlowCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#389bff'),
    emissive: new THREE.Color('#22a8ff'),
    emissiveIntensity: 1.65,
    metalness: 0.1,
    roughness: 0.2,
    toneMapped: false,
  });

  // Frosted blue translucent diffuser lens covering LED strips
  const blueDiffuser = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#80d4ff'),
    emissive: new THREE.Color('#2f8eff'),
    emissiveIntensity: 0.45,
    metalness: 0.0,
    roughness: 0.26,
    transmission: isSoftwareGl ? 0 : 0.6,
    thickness: 0.08,
    ior: 1.49,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 0.78,
    depthWrite: false,
  });

  // Crisp subtle cyan trim line
  const cyanAccentLine = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#22d3ee'),
    emissive: new THREE.Color('#22d3ee'),
    emissiveIntensity: 1.15,
    metalness: 0.2,
    roughness: 0.25,
    toneMapped: false,
  });

  // Conceptual Pre-filter mesh drum
  const preFilterMesh = new THREE.MeshStandardMaterial({
    map: preFilterTex,
    color: new THREE.Color('#b0bfd4'),
    metalness: 0.55,
    roughness: 0.45,
    envMapIntensity: 0.85,
    side: THREE.DoubleSide,
  });

  // Conceptual pleated HEPA-type synthetic media
  const hepaMedia = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#cfd8e4'),
    metalness: 0.0,
    roughness: 0.88,
    envMapIntensity: 0.55,
  });

  // Conceptual granular Activated Carbon cylinder
  const carbonCore = new THREE.MeshStandardMaterial({
    map: carbonTex,
    color: new THREE.Color('#30353e'),
    metalness: 0.12,
    roughness: 0.94,
    envMapIntensity: 0.35,
  });

  // Internal centrifugal impeller blades
  const impellerMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3d4859'),
    metalness: 0.72,
    roughness: 0.34,
    envMapIntensity: 1.1,
  });

  // Rear laser-etched concept spec plate
  const rearSpecPlate = new THREE.MeshStandardMaterial({
    map: rearSpecTex,
    metalness: 0.35,
    roughness: 0.42,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Subtle etched front wordmark decal
  const frontWordmarkPlate = new THREE.MeshStandardMaterial({
    map: wordmarkTex,
    transparent: true,
    opacity: 0.9,
    metalness: 0.3,
    roughness: 0.4,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Optional subtle laminar airflow guide ribbons
  const airflowRibbon = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#38bdf8'),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Soft radial contact shadow plane grounded beneath tower
  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  // Dark studio floor disc
  const studioPlinth = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#090d16'),
    metalness: 0.25,
    roughness: 0.58,
    bumpMap: brushedBump,
    bumpScale: 0.0008,
    envMapIntensity: 0.65,
  });

  const allMaterials: THREE.Material[] = [
    matteBody,
    matteBodyUpper,
    graphiteMetal,
    darkTrim,
    cavityDark,
    rubberBase,
    smokedGlass,
    displayScreen,
    blueGlowCore,
    blueDiffuser,
    cyanAccentLine,
    preFilterMesh,
    hepaMedia,
    carbonCore,
    impellerMetal,
    rearSpecPlate,
    frontWordmarkPlate,
    airflowRibbon,
    contactShadow,
    studioPlinth,
  ];

  const updateDisplay = (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => {
    drawDisplayScreen(displayCtx, mode, fanLevel);
    displayTex.needsUpdate = true;
  };

  const updateLightingState = (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => {
    if (mode === 'sleep') {
      blueGlowCore.emissive.set('#1f78d8');
      blueGlowCore.emissiveIntensity = 0.78;
      blueDiffuser.emissiveIntensity = 0.22;
      cyanAccentLine.emissiveIntensity = 0.52;
      displayScreen.emissiveIntensity = 0.62;
    } else if (mode === 'auto') {
      blueGlowCore.emissive.set('#22a8ff');
      blueGlowCore.emissiveIntensity = 1.45;
      blueDiffuser.emissiveIntensity = 0.44;
      cyanAccentLine.emissiveIntensity = 1.05;
      displayScreen.emissiveIntensity = 1.05;
    } else {
      const intensityScale = fanLevel === 1 ? 1.1 : fanLevel === 2 ? 1.65 : 2.15;
      blueGlowCore.emissive.set('#28bfff');
      blueGlowCore.emissiveIntensity = intensityScale;
      blueDiffuser.emissiveIntensity = 0.34 + fanLevel * 0.14;
      cyanAccentLine.emissiveIntensity = 0.9 + fanLevel * 0.25;
      displayScreen.emissiveIntensity = 1.12;
    }
  };

  const dispose = () => {
    for (const m of allMaterials) m.dispose();
    for (const t of allTextures) t.dispose();
  };

  return {
    matteBody,
    matteBodyUpper,
    graphiteMetal,
    darkTrim,
    cavityDark,
    rubberBase,
    smokedGlass,
    displayScreen,
    blueGlowCore,
    blueDiffuser,
    cyanAccentLine,
    preFilterMesh,
    hepaMedia,
    carbonCore,
    impellerMetal,
    rearSpecPlate,
    frontWordmarkPlate,
    airflowRibbon,
    contactShadow,
    studioPlinth,
    updateDisplay,
    updateLightingState,
    dispose,
  };
}
