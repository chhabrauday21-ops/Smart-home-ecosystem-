import * as THREE from 'three';
import type { Ws01aGroupId } from './ws01aHierarchy';

export interface Ws01aMaterialSet {
  aluminum: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  graphite: THREE.MeshPhysicalMaterial;
  pvcBinBody: THREE.MeshStandardMaterial;
  rubberFoot: THREE.MeshStandardMaterial;
  acrylicPanel: THREE.MeshPhysicalMaterial;
  acrylicEdgeLine: THREE.LineBasicMaterial;
  copperCoil: THREE.MeshStandardMaterial;
  opticalLens: THREE.MeshPhysicalMaterial;
  ledEmitter: THREE.MeshStandardMaterial;
  binRimMaterials: THREE.MeshStandardMaterial[];
  setHighlightState: (highlighted: boolean, dimmed: boolean, baseLedIntensity: number) => void;
  dispose: () => void;
}

export interface Ws01aMaterialLibrary {
  aluminum: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  graphite: THREE.MeshPhysicalMaterial;
  pvcBinBody: THREE.MeshStandardMaterial;
  rubberFoot: THREE.MeshStandardMaterial;
  acrylicPanel: THREE.MeshPhysicalMaterial;
  acrylicEdgeLine: THREE.LineBasicMaterial;
  copperCoil: THREE.MeshStandardMaterial;
  opticalLens: THREE.MeshPhysicalMaterial;
  ledEmitter: THREE.MeshStandardMaterial;
  binRimMaterials: THREE.MeshStandardMaterial[];
  guideLine: THREE.LineDashedMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  shadowCatcher?: THREE.ShadowMaterial;
  contactShadowTex: THREE.CanvasTexture;
  getGroupMaterials: (groupId: Ws01aGroupId) => Ws01aMaterialSet;
  setActiveGroupHighlight: (activeGroup: Ws01aGroupId | null) => void;
  setOpticalAccentIntensity: (intensity: number) => void;
  dispose: () => void;
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 1) {
      const v = 114 + Math.floor((Math.sin(y * 0.37) * 0.5 + 0.5) * 26);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 512, 1);
    }

    for (let i = 0; i < 2400; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 512;
      const w = 18 + (i % 48);
      const tone = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
      ctx.fillStyle = tone;
      ctx.fillRect(x, y, w, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const grad = ctx.createRadialGradient(256, 256, 36, 256, 256, 240);
    grad.addColorStop(0, 'rgba(2, 3, 6, 0.9)');
    grad.addColorStop(0.55, 'rgba(4, 6, 9, 0.45)');
    grad.addColorStop(1, 'rgba(8, 9, 13, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const HIGHLIGHT_EMISSIVE = new THREE.Color(0x2d8b5f);
const ZERO_EMISSIVE = new THREE.Color(0x000000);
const LED_EMISSIVE = new THREE.Color(0x46b980);

export function createWs01aMaterials(
  maxAnisotropy: number,
  enableShadows: boolean,
): Ws01aMaterialLibrary {
  const brushedMap = createBrushedMetalTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();

  const createMaterialSet = (): Ws01aMaterialSet => {
    const aluminum = new THREE.MeshStandardMaterial({
      color: 0x909aa8,
      metalness: 0.88,
      roughness: 0.24,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.0025,
      envMapIntensity: 1.3,
    });

    const steel = new THREE.MeshStandardMaterial({
      color: 0xaeb7c4,
      metalness: 0.92,
      roughness: 0.2,
      roughnessMap: brushedMap,
      envMapIntensity: 1.25,
    });

    const graphite = new THREE.MeshPhysicalMaterial({
      color: 0x161a24,
      metalness: 0.28,
      roughness: 0.46,
      clearcoat: 0.26,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.9,
    });

    const pvcBinBody = new THREE.MeshStandardMaterial({
      color: 0x222834,
      metalness: 0.08,
      roughness: 0.52,
      envMapIntensity: 0.7,
    });

    const rubberFoot = new THREE.MeshStandardMaterial({
      color: 0x0a0c10,
      metalness: 0.04,
      roughness: 0.9,
      envMapIntensity: 0.6,
    });

    const acrylicPanel = new THREE.MeshPhysicalMaterial({
      color: 0x9bb2bf,
      metalness: 0.04,
      roughness: 0.06,
      ior: 1.49,
      reflectivity: 0.92,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xdbe8f0),
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.2,
    });

    const acrylicEdgeLine = new THREE.LineBasicMaterial({
      color: 0xb8ccd8,
      transparent: true,
      opacity: 0.22,
    });

    const copperCoil = new THREE.MeshStandardMaterial({
      color: 0xc07a48,
      metalness: 0.88,
      roughness: 0.26,
      envMapIntensity: 1.05,
    });

    const opticalLens = new THREE.MeshPhysicalMaterial({
      color: 0x1c352c,
      metalness: 0.1,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      reflectivity: 0.95,
      envMapIntensity: 1.4,
    });

    const ledEmitter = new THREE.MeshStandardMaterial({
      color: 0x46b980,
      emissive: LED_EMISSIVE.clone(),
      emissiveIntensity: 1.35,
      metalness: 0.18,
      roughness: 0.22,
    });

    // Five distinct rim tones matching the 5 WS-01A categories
    const binAccentHex = [
      0x648ca8, // 1. Plastic
      0x8b93a0, // 2. Dry Waste
      0x46b980, // 3. Wet Organic
      0xb8864c, // 4. Metallic
      0x5a6270, // 5. Non-Metallic
    ];
    const binRimMaterials = binAccentHex.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          metalness: 0.18,
          roughness: 0.44,
          envMapIntensity: 0.75,
        }),
    );

    const standardAccentList: Array<{ mat: THREE.MeshStandardMaterial; baseEnv: number }> = [
      { mat: aluminum, baseEnv: 1.3 },
      { mat: steel, baseEnv: 1.25 },
      { mat: graphite, baseEnv: 0.9 },
      { mat: pvcBinBody, baseEnv: 0.7 },
      { mat: rubberFoot, baseEnv: 0.6 },
      { mat: copperCoil, baseEnv: 1.05 },
      { mat: opticalLens, baseEnv: 1.4 },
      ...binRimMaterials.map((mat) => ({ mat, baseEnv: 0.75 })),
    ];

    const setHighlightState = (
      highlighted: boolean,
      dimmed: boolean,
      baseLedIntensity: number,
    ) => {
      const envScale = highlighted ? 1.28 : dimmed ? 0.46 : 1;
      const emissivePower = highlighted ? 0.36 : 0;

      for (const { mat, baseEnv } of standardAccentList) {
        mat.envMapIntensity = baseEnv * envScale;
        mat.emissive.copy(highlighted ? HIGHLIGHT_EMISSIVE : ZERO_EMISSIVE);
        mat.emissiveIntensity = emissivePower;
      }

      acrylicPanel.opacity = highlighted ? 0.24 : dimmed ? 0.08 : 0.15;
      acrylicEdgeLine.opacity = highlighted ? 0.68 : dimmed ? 0.12 : 0.22;
      acrylicEdgeLine.color.setHex(highlighted ? 0x46b980 : 0xb8ccd8);

      ledEmitter.emissiveIntensity = highlighted
        ? baseLedIntensity * 1.45
        : dimmed
          ? baseLedIntensity * 0.55
          : baseLedIntensity;
    };

    const dispose = () => {
      aluminum.dispose();
      steel.dispose();
      graphite.dispose();
      pvcBinBody.dispose();
      rubberFoot.dispose();
      acrylicPanel.dispose();
      acrylicEdgeLine.dispose();
      copperCoil.dispose();
      opticalLens.dispose();
      ledEmitter.dispose();
      binRimMaterials.forEach((m) => m.dispose());
    };

    return {
      aluminum,
      steel,
      graphite,
      pvcBinBody,
      rubberFoot,
      acrylicPanel,
      acrylicEdgeLine,
      copperCoil,
      opticalLens,
      ledEmitter,
      binRimMaterials,
      setHighlightState,
      dispose,
    };
  };

  const baseSet = createMaterialSet();
  const groupSets = new Map<Ws01aGroupId, Ws01aMaterialSet>();
  let currentActiveGroup: Ws01aGroupId | null = null;
  let currentLedIntensity = 1.35;

  const getGroupMaterials = (groupId: Ws01aGroupId): Ws01aMaterialSet => {
    let set = groupSets.get(groupId);
    if (!set) {
      set = createMaterialSet();
      groupSets.set(groupId, set);
    }
    return set;
  };

  const applyHighlightStates = () => {
    groupSets.forEach((set, id) => {
      const highlighted = currentActiveGroup === id;
      const dimmed = currentActiveGroup !== null && currentActiveGroup !== id;
      set.setHighlightState(highlighted, dimmed, currentLedIntensity);
    });
    baseSet.ledEmitter.emissiveIntensity = currentLedIntensity;
  };

  const setActiveGroupHighlight = (activeGroup: Ws01aGroupId | null) => {
    if (currentActiveGroup === activeGroup) return;
    currentActiveGroup = activeGroup;
    applyHighlightStates();
  };

  const setOpticalAccentIntensity = (intensity: number) => {
    currentLedIntensity = intensity;
    applyHighlightStates();
  };

  const guideLine = new THREE.LineDashedMaterial({
    color: 0x46b980,
    dashSize: 0.032,
    gapSize: 0.024,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });

  const shadowCatcher = enableShadows
    ? new THREE.ShadowMaterial({
        color: 0x020306,
        opacity: 0.42,
      })
    : undefined;

  const dispose = () => {
    baseSet.dispose();
    groupSets.forEach((set) => set.dispose());
    groupSets.clear();
    guideLine.dispose();
    contactShadow.dispose();
    shadowCatcher?.dispose();
    brushedMap.dispose();
    contactShadowTex.dispose();
  };

  return {
    aluminum: baseSet.aluminum,
    steel: baseSet.steel,
    graphite: baseSet.graphite,
    pvcBinBody: baseSet.pvcBinBody,
    rubberFoot: baseSet.rubberFoot,
    acrylicPanel: baseSet.acrylicPanel,
    acrylicEdgeLine: baseSet.acrylicEdgeLine,
    copperCoil: baseSet.copperCoil,
    opticalLens: baseSet.opticalLens,
    ledEmitter: baseSet.ledEmitter,
    binRimMaterials: baseSet.binRimMaterials,
    guideLine,
    contactShadow,
    shadowCatcher,
    contactShadowTex,
    getGroupMaterials,
    setActiveGroupHighlight,
    setOpticalAccentIntensity,
    dispose,
  };
}

