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
  cyanAccentLine: THREE.MeshStandardMaterial;
  hepaMedia: THREE.MeshStandardMaterial;
  impellerMetal: THREE.MeshStandardMaterial;
  solarPanelMat: THREE.MeshPhysicalMaterial;
  pcbMat: THREE.MeshStandardMaterial;
  wiringMat: THREE.MeshStandardMaterial;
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
    const lum = 72 + Math.round((rand() - 0.5) * 40);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

function createSolarCellTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#071426';
  ctx.fillRect(0, 0, size, size);

  const cols = 6;
  const rows = 5;
  const pad = 16;
  const cellW = (size - pad * 2) / cols;
  const cellH = (size - pad * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * cellW;
      const y = pad + r * cellH;
      const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
      grad.addColorStop(0, '#0b2548');
      grad.addColorStop(0.55, '#103563');
      grad.addColorStop(1, '#091f3d');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 3, y + 3, cellW - 6, cellH - 6);

      // Subtle busbar traces
      ctx.strokeStyle = 'rgba(136, 204, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + cellW * 0.33, y + 3);
      ctx.lineTo(x + cellW * 0.33, y + cellH - 3);
      ctx.moveTo(x + cellW * 0.67, y + 3);
      ctx.lineTo(x + cellW * 0.67, y + cellH - 3);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#3d5066';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPcbTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c1f2c';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 24; i < size; i += 28) {
    ctx.beginPath();
    ctx.moveTo(18, i);
    ctx.lineTo(size - 18, i);
    ctx.stroke();
  }

  ctx.fillStyle = '#182230';
  ctx.fillRect(68, 72, 112, 92);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(68, 72, 112, 92);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 18px "Spline Sans Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ESP32', 124, 116);
  ctx.font = '500 12px "Spline Sans Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('TinyML', 124, 138);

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
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.49);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.28, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.58, 'rgba(2,6,14,0.28)');
  grad.addColorStop(0.84, 'rgba(3,8,18,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioPlinthTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const bg = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.5);
  bg.addColorStop(0, '#050810');
  bg.addColorStop(0.24, '#090f1b');
  bg.addColorStop(0.62, '#0c1424');
  bg.addColorStop(1, '#050911');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle precision datum reference rings on machined plinth
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
  ctx.lineWidth = 1.2;
  for (const r of [size * 0.16, size * 0.28, size * 0.4]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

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

  ctx.fillStyle = '#03060c';
  ctx.fillRect(0, 0, w, h);

  const glowAlpha = mode === 'sleep' ? 0.12 : mode === 'auto' ? 0.2 : 0.26;
  const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.48, w * 0.62);
  bgGlow.addColorStop(0, `rgba(47, 142, 255, ${glowAlpha})`);
  bgGlow.addColorStop(0.55, `rgba(34, 211, 238, ${glowAlpha * 0.4})`);
  bgGlow.addColorStop(1, 'rgba(3, 6, 12, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(92, 168, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.fillStyle = 'rgba(148, 178, 214, 0.78)';
  ctx.font = '500 17px "Spline Sans Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PUBLIC AQI', 34, 48);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(34, 211, 238, 0.88)';
  ctx.fillText('ESP32 SIM', w - 34, 48);

  ctx.strokeStyle = 'rgba(130, 172, 224, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(34, 66);
  ctx.lineTo(w - 34, 66);
  ctx.stroke();

  const simAqi = mode === 'sleep' ? '36' : fanLevel === 3 ? '28' : '32';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e6f1ff';
  ctx.font = '600 64px "Outfit", system-ui, sans-serif';
  ctx.fillText(`${simAqi}`, 34, 144);

  ctx.fillStyle = 'rgba(34, 211, 238, 0.9)';
  ctx.font = '600 22px "Spline Sans Mono", monospace';
  ctx.fillText('NORMAL', 132, 138);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(148, 178, 214, 0.75)';
  ctx.font = '500 16px "Spline Sans Mono", monospace';
  ctx.fillText('PWM STEP', w - 34, 110);
  ctx.fillStyle = '#d6e9ff';
  ctx.font = '600 38px "Spline Sans Mono", monospace';
  ctx.fillText(`${fanLevel}/3`, w - 34, 152);

  const barGap = 12;
  const barTotalW = w - 68;
  const barW = (barTotalW - barGap * 2) / 3;
  const barY = 196;
  const barH = 14;
  for (let i = 1; i <= 3; i++) {
    const bx = 34 + (i - 1) * (barW + barGap);
    ctx.fillStyle = 'rgba(148, 178, 214, 0.14)';
    ctx.fillRect(bx, barY, barW, barH);
    if (i <= fanLevel) {
      const grad = ctx.createLinearGradient(bx, barY, bx + barW, barY);
      grad.addColorStop(0, '#2f8eff');
      grad.addColorStop(1, '#22d3ee');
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
  const solarTex = createSolarCellTexture();
  const pcbTex = createPcbTexture();
  const shadowTex = createContactShadowTexture();
  const plinthTex = createStudioPlinthTexture();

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
    solarTex,
    pcbTex,
    shadowTex,
    plinthTex,
    displayTex,
  ];
  for (const t of allTextures) {
    t.anisotropy = Math.min(8, maxAnisotropy);
  }

  const matteBody = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#141921'),
    metalness: 0.08,
    roughness: 0.6,
    roughnessMap: polymerRoughness,
    bumpMap: polymerBump,
    bumpScale: 0.0022,
    clearcoat: 0.12,
    clearcoatRoughness: 0.64,
    envMapIntensity: 0.96,
  });

  const matteBodyUpper = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#191f2a'),
    metalness: 0.12,
    roughness: 0.52,
    roughnessMap: polymerRoughness,
    bumpMap: polymerBump,
    bumpScale: 0.0018,
    clearcoat: 0.16,
    clearcoatRoughness: 0.54,
    envMapIntensity: 1.05,
  });

  const graphiteMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2c3646'),
    metalness: 0.86,
    roughness: 0.28,
    bumpMap: brushedBump,
    bumpScale: 0.0022,
    anisotropy: isSoftwareGl ? 0 : 0.65,
    clearcoat: 0.16,
    clearcoatRoughness: 0.32,
    envMapIntensity: 1.32,
  });

  const darkTrim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1e2533'),
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.22,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.36,
  });

  const cavityDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#070a10'),
    metalness: 0.15,
    roughness: 0.9,
    envMapIntensity: 0.25,
  });

  const rubberBase = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0b0e14'),
    metalness: 0.0,
    roughness: 0.92,
    envMapIntensity: 0.2,
  });

  const smokedGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#060c16'),
    metalness: 0.04,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    envMapIntensity: 1.6,
  });

  const displayScreen = new THREE.MeshStandardMaterial({
    map: displayTex,
    emissive: new THREE.Color('#2f8eff'),
    emissiveMap: displayTex,
    emissiveIntensity: 1.08,
    metalness: 0.05,
    roughness: 0.18,
    toneMapped: false,
  });

  const blueGlowCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#389bff'),
    emissive: new THREE.Color('#22a8ff'),
    emissiveIntensity: 1.6,
    metalness: 0.1,
    roughness: 0.2,
    toneMapped: false,
  });

  const cyanAccentLine = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#22d3ee'),
    emissive: new THREE.Color('#22d3ee'),
    emissiveIntensity: 1.15,
    metalness: 0.2,
    roughness: 0.25,
    toneMapped: false,
  });

  const hepaMedia = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d2dbe7'),
    metalness: 0.0,
    roughness: 0.86,
    envMapIntensity: 0.55,
  });

  const impellerMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#475569'),
    metalness: 0.72,
    roughness: 0.34,
    envMapIntensity: 1.1,
  });

  const solarPanelMat = new THREE.MeshPhysicalMaterial({
    map: solarTex,
    metalness: 0.38,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.4,
  });

  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    metalness: 0.3,
    roughness: 0.45,
    envMapIntensity: 0.8,
  });

  const wiringMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1d4ed8'),
    emissive: new THREE.Color('#0284c7'),
    emissiveIntensity: 0.38,
    metalness: 0.28,
    roughness: 0.42,
    envMapIntensity: 0.9,
  });

  const airflowRibbon = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#38bdf8'),
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });

  const studioPlinth = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b6c8e0'),
    map: plinthTex,
    metalness: 0.28,
    roughness: 0.56,
    bumpMap: brushedBump,
    bumpScale: 0.0008,
    envMapIntensity: 0.68,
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
    cyanAccentLine,
    hepaMedia,
    impellerMetal,
    solarPanelMat,
    pcbMat,
    wiringMat,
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
      cyanAccentLine.emissiveIntensity = 0.52;
      displayScreen.emissiveIntensity = 0.65;
    } else if (mode === 'auto') {
      blueGlowCore.emissive.set('#22a8ff');
      blueGlowCore.emissiveIntensity = 1.45;
      cyanAccentLine.emissiveIntensity = 1.05;
      displayScreen.emissiveIntensity = 1.05;
    } else {
      const intensityScale = fanLevel === 1 ? 1.1 : fanLevel === 2 ? 1.6 : 2.1;
      blueGlowCore.emissive.set('#28bfff');
      blueGlowCore.emissiveIntensity = intensityScale;
      cyanAccentLine.emissiveIntensity = 0.9 + fanLevel * 0.24;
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
    cyanAccentLine,
    hepaMedia,
    impellerMetal,
    solarPanelMat,
    pcbMat,
    wiringMat,
    airflowRibbon,
    contactShadow,
    studioPlinth,
    updateDisplay,
    updateLightingState,
    dispose,
  };
}
