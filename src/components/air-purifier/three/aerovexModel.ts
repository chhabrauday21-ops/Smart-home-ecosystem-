import * as THREE from 'three';
import type { AerovexOperatingModeId } from '../../../data/airPurifierData';
import {
  AP01_DIM,
  createAirflowCurves,
  createAxialFanBladeGeometry,
  createAxialFanFrameGeometry,
  createBaseFlangeShape,
  createHexagonShape,
  createHollowHexagonShape,
  createPleatedCylinderGeometry,
  createSolarWedgePedestalGeometry,
  extrudeVertical,
} from './aerovexGeometry';
import {
  AerovexMaterialSet,
  createAerovexMaterials,
} from './aerovexMaterials';
import {
  AEROVEX_PARTS,
  AerovexPartId,
  AerovexViewMode,
} from './aerovexParts';

export interface AerovexAssemblyPositions {
  intakeOffsetY: number;
  fan1Y: number;
  hepa1Y: number;
  fan2Y: number;
  hepa2Y: number;
  exhaustOffsetY: number;
  partitionY: number;
}

export interface AerovexModelHandle {
  root: THREE.Group;
  materials: AerovexMaterialSet;
  interactables: THREE.Object3D[];
  partAnchors: Readonly<Record<AerovexPartId, THREE.Object3D>>;
  getAssemblyPositions: () => Readonly<AerovexAssemblyPositions>;
  setMode: (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => void;
  setExploded: (amount: number) => void;
  setAirflowVisible: (visible: boolean) => void;
  spinImpeller: (deltaSec: number, active: boolean) => void;
  updateViewState: (
    viewMode: AerovexViewMode,
    selectedId: AerovexPartId | null,
    hoveredId: AerovexPartId | null,
    exploded: number,
    showAirflow: boolean,
    deltaSec: number,
    instant?: boolean,
  ) => boolean;
  dispose: () => void;
}

function createChamferedShelfShape(
  outerHexR: number,
  chamferDist: number,
  innerHexR: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  const halfChamfer = Math.max(0, (outerHexR - chamferDist) * Math.sqrt(3));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const tx = -uy;
    const ty = ux;
    const px0 = ux * chamferDist - tx * halfChamfer;
    const py0 = uy * chamferDist - ty * halfChamfer;
    const px1 = ux * chamferDist + tx * halfChamfer;
    const py1 = uy * chamferDist + ty * halfChamfer;
    if (i === 0) shape.moveTo(px0, py0);
    else shape.lineTo(px0, py0);
    shape.lineTo(px1, py1);
  }
  shape.closePath();

  const hole = new THREE.Path();
  for (let i = 5; i >= 0; i--) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * innerHexR;
    const y = Math.sin(a) * innerHexR;
    if (i === 5) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

function trackGeo<T extends THREE.BufferGeometry>(list: THREE.BufferGeometry[], geo: T): T {
  list.push(geo);
  return geo;
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function buildAxialFanUnit(
  geos: THREE.BufferGeometry[],
  materials: AerovexMaterialSet,
  name: string,
): { group: THREE.Group; rotor: THREE.Group } {
  const group = new THREE.Group();
  group.name = name;

  const frameGeo = trackGeo(
    geos,
    createAxialFanFrameGeometry(AP01_DIM.fanFrameW, 0.162, AP01_DIM.fanFrameH - 0.01),
  );
  const frameMesh = new THREE.Mesh(frameGeo, materials.graphiteMetal);
  frameMesh.position.y = 0.004;
  group.add(frameMesh);

  // Stationary central DC motor stator housing & 4 radial support struts anchored to frame bore
  const statorGeo = trackGeo(geos, new THREE.CylinderGeometry(0.052, 0.052, 0.044, 24));
  const statorMesh = new THREE.Mesh(statorGeo, materials.darkTrim);
  statorMesh.position.y = 0.036;
  group.add(statorMesh);

  const strutGeo = trackGeo(geos, new THREE.BoxGeometry(0.324, 0.012, 0.014));
  for (const angle of [Math.PI / 4, -Math.PI / 4]) {
    const strut = new THREE.Mesh(strutGeo, materials.darkTrim);
    strut.position.y = 0.022;
    strut.rotation.y = angle;
    group.add(strut);
  }

  // Spinning 7-blade impeller rotor mounted on central motor shaft
  const rotor = new THREE.Group();
  rotor.position.y = AP01_DIM.fanFrameH * 0.56;

  const hubGeo = trackGeo(geos, new THREE.CylinderGeometry(0.044, 0.048, 0.064, 24));
  const hubMesh = new THREE.Mesh(hubGeo, materials.darkTrim);
  rotor.add(hubMesh);

  const bladeGeo = trackGeo(geos, createAxialFanBladeGeometry());
  const bladeCount = 7;
  for (let i = 0; i < bladeCount; i++) {
    const blade = new THREE.Mesh(bladeGeo, materials.impellerMetal);
    blade.scale.setScalar(0.86);
    blade.rotation.y = (i / bladeCount) * Math.PI * 2;
    rotor.add(blade);
  }

  group.add(rotor);
  return { group, rotor };
}

function buildHepaDiscUnit(
  geos: THREE.BufferGeometry[],
  materials: AerovexMaterialSet,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const pleatGeo = trackGeo(
    geos,
    createPleatedCylinderGeometry(AP01_DIM.hepaR - 0.034, AP01_DIM.hepaR, AP01_DIM.hepaH - 0.026, 44),
  );
  const mediaMesh = new THREE.Mesh(pleatGeo, materials.hepaMedia);
  mediaMesh.position.y = 0.013;
  group.add(mediaMesh);

  // Inner cylindrical center liner sleeve
  const coreSleeveGeo = trackGeo(
    geos,
    new THREE.CylinderGeometry(0.056, 0.056, AP01_DIM.hepaH - 0.012, 24),
  );
  const coreSleeve = new THREE.Mesh(coreSleeveGeo, materials.darkTrim);
  coreSleeve.position.y = AP01_DIM.hepaH / 2;
  group.add(coreSleeve);

  // Upper & lower filter housing end-cap collars
  const capRingGeo = trackGeo(
    geos,
    new THREE.CylinderGeometry(AP01_DIM.hepaR + 0.006, AP01_DIM.hepaR + 0.006, 0.016, 36),
  );
  const botCap = new THREE.Mesh(capRingGeo, materials.graphiteMetal);
  botCap.position.y = 0.008;
  const topCap = new THREE.Mesh(capRingGeo, materials.graphiteMetal);
  topCap.position.y = AP01_DIM.hepaH - 0.008;
  group.add(botCap, topCap);

  return group;
}

/**
 * Builds an open-aperture 6-sided louvered band with top/bottom perimeter collar rings,
 * 6 corner vertical stiles, and real 3D angled slats spanning open air channels.
 */
function buildOpenLouverBand(
  geos: THREE.BufferGeometry[],
  group: THREE.Group,
  options: {
    baseY: number;
    bandH: number;
    collarH: number;
    slatCount: number;
    slatHeight: number;
    slatTiltX: number;
    ringMat: THREE.Material;
    slatMat: THREE.Material;
    faceDist: number;
    hexRadius: number;
    wallThickness: number;
  },
) {
  const {
    baseY,
    bandH,
    collarH,
    slatCount,
    slatHeight,
    slatTiltX,
    ringMat,
    slatMat,
    faceDist,
    hexRadius,
    wallThickness,
  } = options;

  const collarShape = createHollowHexagonShape(hexRadius, wallThickness);
  const collarGeo = trackGeo(
    geos,
    extrudeVertical(collarShape, collarH, {
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 1,
    }),
  );

  const botCollar = new THREE.Mesh(collarGeo, ringMat);
  botCollar.position.y = baseY;
  const topCollar = new THREE.Mesh(collarGeo, ringMat);
  topCollar.position.y = baseY + bandH - collarH;
  group.add(botCollar, topCollar);

  const apertureH = bandH - collarH * 2;
  const stileGeo = trackGeo(geos, new THREE.CylinderGeometry(0.022, 0.022, apertureH + 0.004, 6));
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const stile = new THREE.Mesh(stileGeo, ringMat);
    stile.position.set(
      Math.cos(angle) * (hexRadius - 0.014),
      baseY + collarH + apertureH / 2,
      -Math.sin(angle) * (hexRadius - 0.014),
    );
    stile.rotation.y = angle;
    group.add(stile);
  }

  const facetW = hexRadius;
  const apertureW = facetW - 0.056;
  const slatGeo = trackGeo(geos, new THREE.BoxGeometry(apertureW, slatHeight, 0.024));
  const jambGeo = trackGeo(geos, new THREE.BoxGeometry(0.012, apertureH + 0.002, wallThickness));

  const padY = 0.02;
  const slatSpan = Math.max(0.01, apertureH - padY * 2);
  const slatStep = slatCount > 1 ? slatSpan / (slatCount - 1) : 0;

  for (let f = 0; f < 6; f++) {
    const angle = (f / 6) * Math.PI * 2 + Math.PI / 6;
    const faceHolder = new THREE.Group();
    faceHolder.position.set(
      Math.sin(angle) * (faceDist - wallThickness * 0.45),
      baseY + bandH / 2,
      Math.cos(angle) * (faceDist - wallThickness * 0.45),
    );
    faceHolder.rotation.y = angle;

    const jambL = new THREE.Mesh(jambGeo, ringMat);
    jambL.position.set(-apertureW / 2 - 0.005, 0, 0);
    const jambR = new THREE.Mesh(jambGeo, ringMat);
    jambR.position.set(apertureW / 2 + 0.005, 0, 0);
    faceHolder.add(jambL, jambR);

    for (let s = 0; s < slatCount; s++) {
      const slat = new THREE.Mesh(slatGeo, slatMat);
      slat.position.set(0, -slatSpan / 2 + s * slatStep, 0.003);
      slat.rotation.x = slatTiltX;
      faceHolder.add(slat);
    }
    group.add(faceHolder);
  }
}

/**
 * Builds the dimensionally refined AeroSentinel Hexagonal Smart Air Purifier Mini-Tower
 * with fully separated exterior shroud panels and documented internal assembly sub-meshes.
 */
export function buildAerovexModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): AerovexModelHandle {
  const materials = createAerovexMaterials(maxAnisotropy, isSoftwareGl);
  const geos: THREE.BufferGeometry[] = [];
  const root = new THREE.Group();
  root.name = 'AeroSentinel_BlueprintRoot';

  let currentFanLevel: 1 | 2 | 3 = 2;
  let currentMode: AerovexOperatingModeId = 'auto';
  let currentPanelAlpha = 1.0;
  let panelTransparentApplied = false;

  const faceDist = AP01_DIM.hexRadius * Math.cos(Math.PI / 6);

  // ------------------------------------------------------------------
  // 1. HEAVY BASE MOUNTING FLANGE (85mm x 95mm · 4 bolt holes + floor)
  // ------------------------------------------------------------------
  const baseGroup = new THREE.Group();
  baseGroup.name = 'AS_BaseMountingFlange';

  const flangeShape = createBaseFlangeShape(AP01_DIM.baseFlangeW, AP01_DIM.baseFlangeD);
  const flangeGeo = trackGeo(
    geos,
    extrudeVertical(flangeShape, AP01_DIM.baseFlangeH, {
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    }),
  );
  const flangeMesh = new THREE.Mesh(flangeGeo, materials.graphiteMetal);
  baseGroup.add(flangeMesh);

  const washerGeo = trackGeo(geos, new THREE.RingGeometry(0.024, 0.04, 24));
  const holePositions: Array<[number, number]> = [
    [0, AP01_DIM.baseFlangeD / 2 - 0.072],
    [0, -AP01_DIM.baseFlangeD / 2 + 0.072],
    [-AP01_DIM.baseFlangeW / 2 + 0.07, 0],
    [AP01_DIM.baseFlangeW / 2 - 0.07, 0],
  ];
  for (const [hx, hz] of holePositions) {
    const washer = new THREE.Mesh(washerGeo, materials.impellerMetal);
    washer.rotation.x = -Math.PI / 2;
    washer.position.set(hx, AP01_DIM.baseFlangeH + 0.001, hz);
    baseGroup.add(washer);
  }

  const baseFloorShape = createHexagonShape(AP01_DIM.hexRadius - 0.004);
  const baseFloorGeo = trackGeo(geos, extrudeVertical(baseFloorShape, 0.014));
  const baseFloorMesh = new THREE.Mesh(baseFloorGeo, materials.darkTrim);
  baseFloorMesh.position.y = AP01_DIM.baseFlangeH;
  baseGroup.add(baseFloorMesh);

  enableShadows(baseGroup, true, true);
  root.add(baseGroup);

  // ------------------------------------------------------------------
  // 2. LOWER AIR INTAKE LOUVER SLOTS (Open 3D apertures · 5 slats / face)
  // ------------------------------------------------------------------
  const intakeGroup = new THREE.Group();
  intakeGroup.name = 'AS_AirIntakeLouvers';

  buildOpenLouverBand(geos, intakeGroup, {
    baseY: AP01_DIM.intakeY,
    bandH: AP01_DIM.intakeH,
    collarH: 0.024,
    slatCount: 5,
    slatHeight: 0.011,
    slatTiltX: 0.28,
    ringMat: materials.darkTrim,
    slatMat: materials.graphiteMetal,
    faceDist,
    hexRadius: AP01_DIM.hexRadius,
    wallThickness: AP01_DIM.wallThickness,
  });

  enableShadows(intakeGroup, true, true);
  root.add(intakeGroup);

  // ------------------------------------------------------------------
  // 3A. EXTERIOR HEXAGONAL SHROUD PANELS (Hidden cleanly in Internal View)
  // ------------------------------------------------------------------
  const exteriorPanelsGroup = new THREE.Group();
  exteriorPanelsGroup.name = 'AS_HexExteriorPanels';

  const midStartY = AP01_DIM.intakeY + AP01_DIM.intakeH; // 0.335
  const midH = AP01_DIM.exhaustY - midStartY; // 0.975
  const panelShape = new THREE.Shape();
  const pw = AP01_DIM.hexRadius - 0.022;
  const ph = midH - 0.012;
  panelShape.moveTo(-pw / 2, -ph / 2);
  panelShape.lineTo(pw / 2, -ph / 2);
  panelShape.lineTo(pw / 2, ph / 2);
  panelShape.lineTo(-pw / 2, ph / 2);
  panelShape.closePath();
  const midPanelGeo = trackGeo(
    geos,
    new THREE.ExtrudeGeometry(panelShape, {
      depth: AP01_DIM.wallThickness - 0.006,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      steps: 1,
    }),
  );
  midPanelGeo.translate(0, 0, -(AP01_DIM.wallThickness - 0.006) / 2);
  midPanelGeo.computeVertexNormals();

  const midBaseR = faceDist - AP01_DIM.wallThickness * 0.48;
  const midCenterY = midStartY + midH / 2;
  const midPanels: Array<{ mesh: THREE.Mesh; angle: number; baseY: number }> = [];

  for (let f = 0; f < 6; f++) {
    const angle = (f / 6) * Math.PI * 2 + Math.PI / 6;
    const panelMesh = new THREE.Mesh(midPanelGeo, materials.matteBody);
    panelMesh.position.set(
      Math.sin(angle) * midBaseR,
      midCenterY,
      Math.cos(angle) * midBaseR,
    );
    panelMesh.rotation.y = angle;
    panelMesh.renderOrder = 3;
    panelMesh.userData.isExteriorPanel = true;
    exteriorPanelsGroup.add(panelMesh);
    midPanels.push({ mesh: panelMesh, angle, baseY: midCenterY });
  }

  const headPanelShape = new THREE.Shape();
  const hpw = AP01_DIM.hexRadius - 0.022;
  const hph = AP01_DIM.controllerH - 0.01;
  headPanelShape.moveTo(-hpw / 2, -hph / 2);
  headPanelShape.lineTo(hpw / 2, -hph / 2);
  headPanelShape.lineTo(hpw / 2, hph / 2);
  headPanelShape.lineTo(-hpw / 2, hph / 2);
  headPanelShape.closePath();

  const headPanelGeo = trackGeo(
    geos,
    new THREE.ExtrudeGeometry(headPanelShape, {
      depth: AP01_DIM.wallThickness - 0.004,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0025,
      bevelSegments: 2,
      steps: 1,
    }),
  );
  headPanelGeo.translate(0, 0, -(AP01_DIM.wallThickness - 0.004) / 2);
  headPanelGeo.computeVertexNormals();

  const headBaseR = faceDist - AP01_DIM.wallThickness * 0.45;
  const headCenterY = AP01_DIM.controllerY + AP01_DIM.controllerH / 2;
  const headPanels: Array<{ mesh: THREE.Mesh; angle: number; baseY: number }> = [];

  for (let f = 0; f < 6; f++) {
    const angle = (f / 6) * Math.PI * 2 + Math.PI / 6;
    const headPanel = new THREE.Mesh(headPanelGeo, materials.matteBodyUpper);
    headPanel.position.set(
      Math.sin(angle) * headBaseR,
      headCenterY,
      Math.cos(angle) * headBaseR,
    );
    headPanel.rotation.y = angle;
    headPanel.renderOrder = 3;
    headPanel.userData.isExteriorPanel = true;
    exteriorPanelsGroup.add(headPanel);
    headPanels.push({ mesh: headPanel, angle, baseY: headCenterY });
  }

  enableShadows(exteriorPanelsGroup, true, true);
  root.add(exteriorPanelsGroup);

  // ------------------------------------------------------------------
  // 3B. INTERNAL STRUCTURAL SUPPORTS (6 Pillars + 4 Stepped Ledges + Partition)
  // ------------------------------------------------------------------
  const internalSupportsGroup = new THREE.Group();
  internalSupportsGroup.name = 'AS_InternalSupports';

  const pillarsLedgesGroup = new THREE.Group();
  pillarsLedgesGroup.name = 'AS_PillarsAndLedges';

  const pillarH = AP01_DIM.topCapY - AP01_DIM.baseFlangeH;
  const pillarBaseY = AP01_DIM.baseFlangeH + pillarH / 2;
  const pillarGeo = trackGeo(geos, new THREE.CylinderGeometry(0.015, 0.015, pillarH, 6));
  // Seated cleanly inside louver stiles (0.274 + 0.015 = 0.289) and outside shelves/HEPA caps (0.274 - 0.015 = 0.259 > 0.254)
  const pillarRadius = 0.274;
  const pillars: Array<{ mesh: THREE.Mesh; angle: number }> = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const pillar = new THREE.Mesh(pillarGeo, materials.graphiteMetal);
    pillar.position.set(
      Math.cos(angle) * pillarRadius,
      pillarBaseY,
      -Math.sin(angle) * pillarRadius,
    );
    pillar.rotation.y = angle;
    pillarsLedgesGroup.add(pillar);
    pillars.push({ mesh: pillar, angle });
  }

  const shelfShape = createChamferedShelfShape(0.292, 0.254, 0.22);
  const shelfGeo = trackGeo(geos, extrudeVertical(shelfShape, 0.014));
  const shelfBaseHeights = [
    AP01_DIM.fan1Y - 0.014,
    AP01_DIM.hepa1Y - 0.014,
    AP01_DIM.fan2Y - 0.014,
    AP01_DIM.hepa2Y - 0.014,
  ];
  const shelfExplodeY = [0.32, 0.56, 0.8, 1.04];
  const shelves: Array<{ mesh: THREE.Mesh; baseY: number; offsetY: number }> = [];
  for (let i = 0; i < shelfBaseHeights.length; i++) {
    const sy = shelfBaseHeights[i];
    const shelf = new THREE.Mesh(shelfGeo, materials.darkTrim);
    shelf.position.y = sy;
    pillarsLedgesGroup.add(shelf);
    shelves.push({ mesh: shelf, baseY: sy, offsetY: shelfExplodeY[i] });
  }

  internalSupportsGroup.add(pillarsLedgesGroup);

  const partitionShape = createHexagonShape(AP01_DIM.hexRadius - 0.006);
  const partitionGeo = trackGeo(geos, extrudeVertical(partitionShape, AP01_DIM.partitionH));
  const partitionMesh = new THREE.Mesh(partitionGeo, materials.darkTrim);
  partitionMesh.position.y = AP01_DIM.partitionY;
  internalSupportsGroup.add(partitionMesh);

  enableShadows(internalSupportsGroup, true, true);
  root.add(internalSupportsGroup);

  // ------------------------------------------------------------------
  // 4. INTERNAL STACK SEQUENCE: FAN 1 -> HEPA 1 -> FAN 2 -> HEPA 2
  // ------------------------------------------------------------------
  const internalGroup = new THREE.Group();
  internalGroup.name = 'AS_UpdatedStackSequence';

  const fan1Unit = buildAxialFanUnit(geos, materials, 'AS_InletFan1');
  fan1Unit.group.position.y = AP01_DIM.fan1Y;
  internalGroup.add(fan1Unit.group);

  const hepa1Group = buildHepaDiscUnit(geos, materials, 'AS_LowerHEPA1');
  hepa1Group.position.y = AP01_DIM.hepa1Y;
  internalGroup.add(hepa1Group);

  const fan2Unit = buildAxialFanUnit(geos, materials, 'AS_BoosterFan2');
  fan2Unit.group.position.y = AP01_DIM.fan2Y;
  internalGroup.add(fan2Unit.group);

  const hepa2Group = buildHepaDiscUnit(geos, materials, 'AS_UpperHEPA2');
  hepa2Group.position.y = AP01_DIM.hepa2Y;
  internalGroup.add(hepa2Group);

  enableShadows(internalGroup, true, true);
  root.add(internalGroup);

  // ------------------------------------------------------------------
  // 5. CLEAN AIR EXHAUST VENTS (Open 3D apertures · 8 slats / face)
  // ------------------------------------------------------------------
  const exhaustGroup = new THREE.Group();
  exhaustGroup.name = 'AS_CleanAirExhaustVents';

  buildOpenLouverBand(geos, exhaustGroup, {
    baseY: AP01_DIM.exhaustY,
    bandH: AP01_DIM.exhaustH,
    collarH: 0.026,
    slatCount: 8,
    slatHeight: 0.01,
    slatTiltX: -0.26,
    ringMat: materials.matteBodyUpper,
    slatMat: materials.graphiteMetal,
    faceDist,
    hexRadius: AP01_DIM.hexRadius,
    wallThickness: AP01_DIM.wallThickness,
  });

  enableShadows(exhaustGroup, true, true);
  root.add(exhaustGroup);

  // ------------------------------------------------------------------
  // 6. TOP-LEVEL SLIM AI CONTROLLER ELECTRONICS (ESP32, TinyML, MQ-135, PM2.5)
  // ------------------------------------------------------------------
  const electronicsGroup = new THREE.Group();
  electronicsGroup.name = 'AS_ControllerElectronics';

  const pcbGeo = trackGeo(geos, new THREE.BoxGeometry(0.195, 0.018, 0.185));
  const pcbMesh = new THREE.Mesh(pcbGeo, materials.pcbMat);
  pcbMesh.position.set(-0.025, AP01_DIM.controllerY + 0.085, -0.01);
  electronicsGroup.add(pcbMesh);

  // TinyML IC package & mounting frame seated cleanly on ESP32 PCB
  const tinyMlBaseGeo = trackGeo(geos, new THREE.BoxGeometry(0.082, 0.006, 0.082));
  const tinyMlBase = new THREE.Mesh(tinyMlBaseGeo, materials.impellerMetal);
  tinyMlBase.position.set(-0.025, AP01_DIM.controllerY + 0.096, -0.01);
  electronicsGroup.add(tinyMlBase);

  const tinyMlChipGeo = trackGeo(geos, new THREE.BoxGeometry(0.068, 0.012, 0.068));
  const tinyMlChip = new THREE.Mesh(tinyMlChipGeo, materials.darkTrim);
  tinyMlChip.position.set(-0.025, AP01_DIM.controllerY + 0.103, -0.01);
  electronicsGroup.add(tinyMlChip);

  // MQ-135 cylindrical metallic gas sensor + base flange
  const mqCollarGeo = trackGeo(geos, new THREE.CylinderGeometry(0.032, 0.032, 0.012, 16));
  const mqCollar = new THREE.Mesh(mqCollarGeo, materials.darkTrim);
  mqCollar.position.set(0.082, AP01_DIM.controllerY + 0.092, -0.062);
  electronicsGroup.add(mqCollar);

  const mqGeo = trackGeo(geos, new THREE.CylinderGeometry(0.028, 0.028, 0.044, 16));
  const mqMesh = new THREE.Mesh(mqGeo, materials.impellerMetal);
  mqMesh.position.set(0.082, AP01_DIM.controllerY + 0.114, -0.062);
  electronicsGroup.add(mqMesh);

  // PM2.5 particulate sensor block + optical vent slit
  const pmGeo = trackGeo(geos, new THREE.BoxGeometry(0.078, 0.04, 0.068));
  const pmMesh = new THREE.Mesh(pmGeo, materials.graphiteMetal);
  pmMesh.position.set(0.086, AP01_DIM.controllerY + 0.105, 0.044);
  electronicsGroup.add(pmMesh);

  const pmSlitGeo = trackGeo(geos, new THREE.BoxGeometry(0.008, 0.022, 0.042));
  const pmSlit = new THREE.Mesh(pmSlitGeo, materials.cavityDark);
  pmSlit.position.set(0.124, AP01_DIM.controllerY + 0.107, 0.044);
  electronicsGroup.add(pmSlit);

  enableShadows(electronicsGroup, true, true);
  root.add(electronicsGroup);

  // ------------------------------------------------------------------
  // 6B. CONCEPTUAL SCHEMATIC WIRING HARNESS (Solar -> ESP32 -> OLED / Dual Fans)
  // ------------------------------------------------------------------
  const wiringGroup = new THREE.Group();
  wiringGroup.name = 'AS_SchematicWiringHarness';

  const upperWiringGroup = new THREE.Group();
  const spineCornerX = -0.222;
  const spineCornerZ = -0.128;
  const spineBottomY = AP01_DIM.fan1Y + 0.055;
  const spineTopY = AP01_DIM.controllerY + 0.02;
  const spineBaseSpan = spineTopY - spineBottomY;

  // 1) 5V Solar Cap -> ESP32 PCB power lead
  const solarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, AP01_DIM.topCapY - 0.004, -0.04),
    new THREE.Vector3(-0.02, AP01_DIM.controllerY + 0.19, -0.04),
    new THREE.Vector3(-0.025, AP01_DIM.controllerY + 0.12, -0.04),
    new THREE.Vector3(-0.025, AP01_DIM.controllerY + 0.095, -0.03),
  ]);
  upperWiringGroup.add(
    new THREE.Mesh(trackGeo(geos, new THREE.TubeGeometry(solarCurve, 18, 0.0065, 8, false)), materials.wiringMat),
  );

  // 2) ESP32 PCB <-> Public AQI OLED bidirectional ribbon/wire
  const dispAngle = Math.PI / 6;
  const oledBackX = Math.sin(dispAngle) * (faceDist - 0.018);
  const oledBackZ = Math.cos(dispAngle) * (faceDist - 0.018);
  const oledCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, AP01_DIM.controllerY + 0.095, 0.045),
    new THREE.Vector3(0.06, AP01_DIM.controllerY + 0.135, 0.115),
    new THREE.Vector3(oledBackX, AP01_DIM.controllerY + 0.172, oledBackZ),
  ]);
  upperWiringGroup.add(
    new THREE.Mesh(trackGeo(geos, new THREE.TubeGeometry(oledCurve, 16, 0.0065, 8, false)), materials.wiringMat),
  );

  // 3) ESP32 PCB -> Top of vertical dual-fan PWM spine
  const spineEntryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.095, AP01_DIM.controllerY + 0.092, -0.055),
    new THREE.Vector3(-0.18, AP01_DIM.controllerY + 0.07, -0.1),
    new THREE.Vector3(spineCornerX, spineTopY, spineCornerZ),
  ]);
  upperWiringGroup.add(
    new THREE.Mesh(
      trackGeo(geos, new THREE.TubeGeometry(spineEntryCurve, 16, 0.0065, 8, false)),
      materials.wiringMat,
    ),
  );
  wiringGroup.add(upperWiringGroup);

  // 4) Vertical PWM bus spine running down back-left internal corner pillar
  const spineGeo = trackGeo(geos, new THREE.CylinderGeometry(0.0065, 0.0065, spineBaseSpan, 8));
  const spineMesh = new THREE.Mesh(spineGeo, materials.wiringMat);
  spineMesh.position.set(spineCornerX, (spineBottomY + spineTopY) / 2, spineCornerZ);
  wiringGroup.add(spineMesh);

  // 5) Booster Fan 2 PWM branch lead
  const fan2LeadGroup = new THREE.Group();
  const fan2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(spineCornerX, AP01_DIM.fan2Y + 0.055, spineCornerZ),
    new THREE.Vector3(-0.155, AP01_DIM.fan2Y + 0.052, -0.115),
    new THREE.Vector3(-0.05, AP01_DIM.fan2Y + 0.036, -0.035),
  ]);
  fan2LeadGroup.add(
    new THREE.Mesh(trackGeo(geos, new THREE.TubeGeometry(fan2Curve, 14, 0.006, 8, false)), materials.wiringMat),
  );
  wiringGroup.add(fan2LeadGroup);

  // 6) Inlet Fan 1 PWM branch lead
  const fan1LeadGroup = new THREE.Group();
  const fan1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(spineCornerX, AP01_DIM.fan1Y + 0.055, spineCornerZ),
    new THREE.Vector3(-0.155, AP01_DIM.fan1Y + 0.052, -0.115),
    new THREE.Vector3(-0.05, AP01_DIM.fan1Y + 0.036, -0.035),
  ]);
  fan1LeadGroup.add(
    new THREE.Mesh(trackGeo(geos, new THREE.TubeGeometry(fan1Curve, 14, 0.006, 8, false)), materials.wiringMat),
  );
  wiringGroup.add(fan1LeadGroup);

  enableShadows(wiringGroup, false, false);
  root.add(wiringGroup);

  // ------------------------------------------------------------------
  // 7. PUBLIC AQI SCREEN (OLED) & LED STATUS BAR (Front-Right Facet)
  // ------------------------------------------------------------------
  const displayGroup = new THREE.Group();
  displayGroup.name = 'AS_PublicAqiOled';

  const dispHolder = new THREE.Group();
  dispHolder.position.set(
    Math.sin(dispAngle) * (faceDist + 0.002),
    AP01_DIM.controllerY + 0.175,
    Math.cos(dispAngle) * (faceDist + 0.002),
  );
  dispHolder.rotation.y = dispAngle;

  const bezelGeo = trackGeo(geos, new THREE.BoxGeometry(0.215, 0.118, 0.018));
  const bezelMesh = new THREE.Mesh(bezelGeo, materials.darkTrim);
  dispHolder.add(bezelMesh);

  const screenGeo = trackGeo(geos, new THREE.PlaneGeometry(0.188, 0.092));
  const screenMesh = new THREE.Mesh(screenGeo, materials.displayScreen);
  screenMesh.position.z = 0.0105;
  dispHolder.add(screenMesh);

  const glassGeo = trackGeo(geos, new THREE.PlaneGeometry(0.198, 0.1));
  const glassMesh = new THREE.Mesh(glassGeo, materials.smokedGlass);
  glassMesh.position.z = 0.012;
  glassMesh.renderOrder = 4;
  dispHolder.add(glassMesh);

  const statusBarGeo = trackGeo(geos, new THREE.BoxGeometry(0.195, 0.015, 0.014));
  const statusBar = new THREE.Mesh(statusBarGeo, materials.blueGlowCore);
  statusBar.position.set(0, -0.088, 0.004);
  dispHolder.add(statusBar);

  displayGroup.add(dispHolder);
  root.add(displayGroup);

  // ------------------------------------------------------------------
  // 8. ANGLED SOLAR PANEL CAP (Overhanging hex rim + wedge + 5V panel + notch)
  // ------------------------------------------------------------------
  const solarGroup = new THREE.Group();
  solarGroup.name = 'AS_AngledSolarPanelCap';

  const capBaseShape = createHexagonShape(AP01_DIM.capOverhangR);
  const capBaseGeo = trackGeo(
    geos,
    extrudeVertical(capBaseShape, AP01_DIM.topCapRimH, {
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    }),
  );
  const capBaseMesh = new THREE.Mesh(capBaseGeo, materials.graphiteMetal);
  capBaseMesh.position.y = AP01_DIM.topCapY;
  solarGroup.add(capBaseMesh);

  const innerRimShape = createHollowHexagonShape(AP01_DIM.capOverhangR - 0.032, 0.022);
  const innerRimGeo = trackGeo(geos, extrudeVertical(innerRimShape, 0.007));
  const innerRimMesh = new THREE.Mesh(innerRimGeo, materials.darkTrim);
  innerRimMesh.position.y = AP01_DIM.topCapY + AP01_DIM.topCapRimH;
  solarGroup.add(innerRimMesh);

  const wedgeLowH = 0.01;
  const wedgeHighH = 0.068;
  const wedgeDepthZ = 0.34;
  const wedgeWidthX = 0.365;
  const wedgeGeo = trackGeo(
    geos,
    createSolarWedgePedestalGeometry(wedgeWidthX, wedgeDepthZ, wedgeLowH, wedgeHighH),
  );
  const wedgeMesh = new THREE.Mesh(wedgeGeo, materials.darkTrim);
  wedgeMesh.position.set(0.012, AP01_DIM.topCapY + AP01_DIM.topCapRimH, 0);
  solarGroup.add(wedgeMesh);

  const slopeAngle = Math.atan2(wedgeHighH - wedgeLowH, wedgeDepthZ);
  const wedgeTopCenterY =
    AP01_DIM.topCapY +
    AP01_DIM.topCapRimH +
    (wedgeLowH + wedgeHighH) / 2 +
    0.004 +
    0.004 / Math.cos(slopeAngle);
  const pvTiltHolder = new THREE.Group();
  pvTiltHolder.position.set(
    0.012,
    wedgeTopCenterY + 0.009 / Math.cos(slopeAngle),
    0,
  );
  pvTiltHolder.rotation.x = slopeAngle;

  const pvTrayGeo = trackGeo(geos, new THREE.BoxGeometry(0.375, 0.018, 0.352));
  const pvTray = new THREE.Mesh(pvTrayGeo, materials.darkTrim);
  pvTiltHolder.add(pvTray);

  const pvSurfaceGeo = trackGeo(geos, new THREE.PlaneGeometry(0.338, 0.318));
  const pvSurface = new THREE.Mesh(pvSurfaceGeo, materials.solarPanelMat);
  pvSurface.rotation.x = -Math.PI / 2;
  pvSurface.position.y = 0.0098;
  pvTiltHolder.add(pvSurface);
  solarGroup.add(pvTiltHolder);

  const notchFrameGeo = trackGeo(geos, new THREE.BoxGeometry(0.048, 0.012, 0.072));
  const notchFrame = new THREE.Mesh(notchFrameGeo, materials.darkTrim);
  notchFrame.position.set(-0.244, AP01_DIM.topCapY + AP01_DIM.topCapRimH + 0.003, 0);
  solarGroup.add(notchFrame);

  const notchGeo = trackGeo(geos, new THREE.BoxGeometry(0.036, 0.014, 0.058));
  const notchMesh = new THREE.Mesh(notchGeo, materials.cavityDark);
  notchMesh.position.set(-0.244, AP01_DIM.topCapY + AP01_DIM.topCapRimH + 0.004, 0);
  solarGroup.add(notchMesh);

  enableShadows(solarGroup, true, true);
  root.add(solarGroup);

  // ------------------------------------------------------------------
  // 9. AIRFLOW GUIDE RIBBONS & EXPLODED DATUM GUIDES
  // ------------------------------------------------------------------
  const airflowGroup = new THREE.Group();
  airflowGroup.name = 'AS_AirflowGuides';
  airflowGroup.visible = false;
  const airflowRibbons: Array<{ posAttr: THREE.BufferAttribute; baseY: Float32Array }> = [];
  for (const curve of createAirflowCurves()) {
    const tubeGeo = trackGeo(geos, new THREE.TubeGeometry(curve, 32, 0.0045, 6, false));
    const posAttr = tubeGeo.getAttribute('position') as THREE.BufferAttribute;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      baseY[i] = posAttr.getY(i);
    }
    airflowRibbons.push({ posAttr, baseY });
    const ribbon = new THREE.Mesh(tubeGeo, materials.airflowRibbon);
    airflowGroup.add(ribbon);
  }
  root.add(airflowGroup);

  const ribbonBaseAnchors = new Float32Array([
    AP01_DIM.sideIntakeCenterY,
    AP01_DIM.fan1Y,
    AP01_DIM.hepa1Y,
    AP01_DIM.fan2Y,
    AP01_DIM.hepa2Y,
    AP01_DIM.frontOutletCenterY,
  ]);
  const ribbonLiveAnchors = new Float32Array(ribbonBaseAnchors);

  // 20 guide segments: main +Y axis, 6 mid radial, 6 head radial, 1 OLED radial, 6 corner pillar radial vectors
  const GUIDE_SEGMENT_COUNT = 20;
  const guidePositions = new Float32Array(GUIDE_SEGMENT_COUNT * 6);
  const guideGeo = trackGeo(geos, new THREE.BufferGeometry());
  const guideAttr = new THREE.BufferAttribute(guidePositions, 3);
  guideGeo.setAttribute('position', guideAttr);
  const guideMat = new THREE.LineDashedMaterial({
    color: 0x38bdf8,
    dashSize: 0.05,
    gapSize: 0.036,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const guideLines = new THREE.LineSegments(guideGeo, guideMat);
  guideLines.frustumCulled = false;
  guideLines.visible = false;
  root.add(guideLines);

  const dispBaseR = faceDist + 0.002;
  const dispBaseY = AP01_DIM.controllerY + 0.175;

  const createAnchor = (name: string, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const anchor = new THREE.Object3D();
    anchor.name = name;
    anchor.position.set(x, y, z);
    parent.add(anchor);
    return anchor;
  };

  const wiringAnchor = createAnchor(
    'Anchor_Wiring',
    wiringGroup,
    spineCornerX,
    (spineBottomY + spineTopY) * 0.5,
    spineCornerZ,
  );

  const assemblyPositions: AerovexAssemblyPositions = {
    intakeOffsetY: 0,
    fan1Y: AP01_DIM.fan1Y,
    hepa1Y: AP01_DIM.hepa1Y,
    fan2Y: AP01_DIM.fan2Y,
    hepa2Y: AP01_DIM.hepa2Y,
    exhaustOffsetY: 0,
    partitionY: AP01_DIM.partitionY,
  };

  const partAnchors: Record<AerovexPartId, THREE.Object3D> = {
    'solar-cap': createAnchor('Anchor_SolarCap', solarGroup, 0.0, AP01_DIM.topCapY + 0.085, 0.24),
    'controller-bay': createAnchor(
      'Anchor_ControllerBay',
      electronicsGroup,
      -0.14,
      AP01_DIM.controllerY + 0.13,
      0.04,
    ),
    'wiring-harness': wiringAnchor,
    'aqi-oled': createAnchor('Anchor_Oled', dispHolder, 0.09, 0.015, 0.03),
    'exhaust-vents': createAnchor(
      'Anchor_Exhaust',
      exhaustGroup,
      0.26,
      AP01_DIM.exhaustY + AP01_DIM.exhaustH / 2,
      0.2,
    ),
    'upper-hepa-2': createAnchor('Anchor_UpperHepa', hepa2Group, -0.22, AP01_DIM.hepaH * 0.5, 0.15),
    'booster-fan-2': createAnchor(
      'Anchor_BoosterFan',
      fan2Unit.group,
      0.19,
      AP01_DIM.fanFrameH * 0.5,
      0.14,
    ),
    'lower-hepa-1': createAnchor('Anchor_LowerHepa', hepa1Group, -0.22, AP01_DIM.hepaH * 0.5, 0.15),
    'inlet-fan-1': createAnchor(
      'Anchor_InletFan',
      fan1Unit.group,
      0.19,
      AP01_DIM.fanFrameH * 0.5,
      0.14,
    ),
    'internal-supports': createAnchor(
      'Anchor_Supports',
      pillars[2].mesh,
      0.0,
      0.08,
      0.0,
    ),
    'intake-louvers': createAnchor(
      'Anchor_Intake',
      intakeGroup,
      0.26,
      AP01_DIM.intakeY + AP01_DIM.intakeH / 2,
      0.2,
    ),
    'hex-enclosure': createAnchor('Anchor_HexEnclosure', midPanels[0].mesh, 0.04, 0.15, 0.03),
    'base-flange': createAnchor('Anchor_BaseFlange', baseGroup, 0.0, 0.04, 0.36),
  };

  materials.updateDisplay(currentMode, currentFanLevel);
  materials.updateLightingState(currentMode, currentFanLevel);

  const setMode = (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => {
    currentMode = mode;
    currentFanLevel = fanLevel;
    materials.updateDisplay(mode, fanLevel);
    materials.updateLightingState(mode, fanLevel);
  };

  const setGuideSegment = (
    idx: number,
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
  ) => {
    const o = idx * 6;
    guidePositions[o] = ax;
    guidePositions[o + 1] = ay;
    guidePositions[o + 2] = az;
    guidePositions[o + 3] = bx;
    guidePositions[o + 4] = by;
    guidePositions[o + 5] = bz;
  };

  const mapRibbonY = (y0: number): number => {
    if (y0 <= ribbonBaseAnchors[0]) {
      return y0 + (ribbonLiveAnchors[0] - ribbonBaseAnchors[0]);
    }
    const lastIdx = ribbonBaseAnchors.length - 1;
    if (y0 >= ribbonBaseAnchors[lastIdx]) {
      return y0 + (ribbonLiveAnchors[lastIdx] - ribbonBaseAnchors[lastIdx]);
    }
    for (let k = 0; k < lastIdx; k++) {
      const a0 = ribbonBaseAnchors[k];
      const a1 = ribbonBaseAnchors[k + 1];
      if (y0 <= a1) {
        const u = (y0 - a0) / (a1 - a0);
        return ribbonLiveAnchors[k] + (ribbonLiveAnchors[k + 1] - ribbonLiveAnchors[k]) * u;
      }
    }
    return y0;
  };

  const setExploded = (amount: number) => {
    const e = THREE.MathUtils.clamp(amount, 0, 1);
    guideLines.visible = e > 0.03;
    guideMat.opacity = THREE.MathUtils.clamp((e - 0.03) * 0.72, 0, 0.56);

    // Two-phase non-colliding separation:
    // Phase 1 (0..0.48): stack & outer panels open rapidly while pillars lift clear of intake & exhaust bands.
    // Phase 2 (0.48..1.0): corner pillars slide radially outward along corner bisectors between opened mid panels.
    const p1 = THREE.MathUtils.clamp(e / 0.48, 0, 1);
    const p2 = THREE.MathUtils.clamp((e - 0.48) / 0.52, 0, 1);
    const s = 0.88 * p1 + 0.12 * e;

    // 1) Coaxial vertical stack separation (+Y, non-overlapping clearance from 0% to 100%)
    intakeGroup.position.y = s * 0.16;
    fan1Unit.group.position.y = AP01_DIM.fan1Y + s * 0.38;
    hepa1Group.position.y = AP01_DIM.hepa1Y + s * 0.62;
    fan2Unit.group.position.y = AP01_DIM.fan2Y + s * 0.86;
    hepa2Group.position.y = AP01_DIM.hepa2Y + s * 1.1;
    exhaustGroup.position.y = s * 1.34;
    partitionMesh.position.y = AP01_DIM.partitionY + s * 1.56;
    electronicsGroup.position.y = s * 1.78;
    solarGroup.position.y = s * 2.04;

    assemblyPositions.intakeOffsetY = intakeGroup.position.y;
    assemblyPositions.fan1Y = fan1Unit.group.position.y;
    assemblyPositions.hepa1Y = hepa1Group.position.y;
    assemblyPositions.fan2Y = fan2Unit.group.position.y;
    assemblyPositions.hepa2Y = hepa2Group.position.y;
    assemblyPositions.exhaustOffsetY = exhaustGroup.position.y;
    assemblyPositions.partitionY = partitionMesh.position.y;

    // Sync stationary airflow guide tubes directly from live assembly positions
    ribbonLiveAnchors[0] = AP01_DIM.sideIntakeCenterY + assemblyPositions.intakeOffsetY;
    ribbonLiveAnchors[1] = assemblyPositions.fan1Y;
    ribbonLiveAnchors[2] = assemblyPositions.hepa1Y;
    ribbonLiveAnchors[3] = assemblyPositions.fan2Y;
    ribbonLiveAnchors[4] = assemblyPositions.hepa2Y;
    ribbonLiveAnchors[5] = AP01_DIM.frontOutletCenterY + assemblyPositions.exhaustOffsetY;
    for (let r = 0; r < airflowRibbons.length; r++) {
      const ribbon = airflowRibbons[r];
      const { posAttr, baseY } = ribbon;
      for (let v = 0; v < baseY.length; v++) {
        posAttr.setY(v, mapRibbonY(baseY[v]));
      }
      posAttr.needsUpdate = true;
    }

    // 2) Public AQI OLED rises with controller bay and slides radially outward along +30° front-right facet normal
    const dispR = dispBaseR + s * 0.48;
    const dispY = dispBaseY + s * 1.78;
    dispHolder.position.set(Math.sin(dispAngle) * dispR, dispY, Math.cos(dispAngle) * dispR);

    // 3) Radial explosion of all 6 mid & 6 head shroud panels along exact facet normals
    const midExplodedR = midBaseR + s * 0.46;
    const midExplodedY = midCenterY + s * 0.56;
    for (let i = 0; i < midPanels.length; i++) {
      const p = midPanels[i];
      const sinA = Math.sin(p.angle);
      const cosA = Math.cos(p.angle);
      p.mesh.position.set(sinA * midExplodedR, midExplodedY, cosA * midExplodedR);
      setGuideSegment(
        1 + i,
        sinA * 0.24,
        midExplodedY,
        cosA * 0.24,
        sinA * midExplodedR,
        midExplodedY,
        cosA * midExplodedR,
      );
    }

    const headExplodedR = headBaseR + s * 0.42;
    const headExplodedY = headCenterY + s * 1.78;
    for (let i = 0; i < headPanels.length; i++) {
      const p = headPanels[i];
      const sinA = Math.sin(p.angle);
      const cosA = Math.cos(p.angle);
      p.mesh.position.set(sinA * headExplodedR, headExplodedY, cosA * headExplodedR);
      setGuideSegment(
        7 + i,
        sinA * 0.24,
        headExplodedY,
        cosA * 0.24,
        sinA * headExplodedR,
        headExplodedY,
        cosA * headExplodedR,
      );
    }

    // 4) Non-colliding separation of stepped support ledges (+Y between stack units) & 6 corner pillars (lift then outward radial along corners)
    for (let i = 0; i < shelves.length; i++) {
      const sh = shelves[i];
      sh.mesh.position.y = sh.baseY + s * sh.offsetY;
    }

    const pillarExpR = pillarRadius + p2 * 0.216;
    const pillarExpY = pillarBaseY + p1 * 0.46 + p2 * 0.08;
    for (let i = 0; i < pillars.length; i++) {
      const pl = pillars[i];
      const cosA = Math.cos(pl.angle);
      const sinA = Math.sin(pl.angle);
      const px = cosA * pillarExpR;
      const pz = -sinA * pillarExpR;
      pl.mesh.position.set(px, pillarExpY, pz);
      setGuideSegment(
        14 + i,
        cosA * pillarRadius,
        pillarExpY,
        -sinA * pillarRadius,
        px,
        pillarExpY,
        pz,
      );
    }

    // 5) Keep schematic wiring harness tracking exploded controller & dual fans
    upperWiringGroup.position.y = s * 1.78;
    fan1LeadGroup.position.y = s * 0.38;
    fan2LeadGroup.position.y = s * 0.86;
    const dynBottomY = spineBottomY + s * 0.38;
    const dynTopY = spineTopY + s * 1.78;
    spineMesh.position.y = (dynBottomY + dynTopY) / 2;
    spineMesh.scale.y = (dynTopY - dynBottomY) / spineBaseSpan;
    wiringAnchor.position.y = (dynBottomY + dynTopY) * 0.5;

    // 6) Dynamic connector guide segments: vertical axis spine & OLED vector
    setGuideSegment(0, 0, 0.07, 0, 0, AP01_DIM.topCapY + s * 2.04, 0);
    setGuideSegment(
      13,
      Math.sin(dispAngle) * 0.25,
      dispY,
      Math.cos(dispAngle) * 0.25,
      Math.sin(dispAngle) * dispR,
      dispY,
      Math.cos(dispAngle) * dispR,
    );

    if (guideLines.visible) {
      guideAttr.needsUpdate = true;
      guideLines.computeLineDistances();
    }
  };

  const setAirflowVisible = (visible: boolean) => {
    airflowGroup.visible = visible;
  };

  const spinImpeller = (deltaSec: number, active: boolean) => {
    if (!active) return;
    const speedRad =
      currentMode === 'sleep' ? 1.8 : currentMode === 'auto' ? 3.2 : 2.0 + currentFanLevel * 1.6;
    fan1Unit.rotor.rotation.y += deltaSec * speedRad;
    fan2Unit.rotor.rotation.y += deltaSec * speedRad * 1.08;
  };

  // Interactive part tagging, highlight & component-isolation buckets
  const interactables: THREE.Object3D[] = [];
  const clonedMaterials: THREE.Material[] = [];
  const protectedMaterials = new Set<THREE.Material>([
    materials.blueGlowCore,
    materials.cyanAccentLine,
    materials.displayScreen,
    materials.smokedGlass,
    materials.cavityDark,
    materials.airflowRibbon,
    materials.contactShadow,
  ]);

  interface HighlightEntry {
    mat: THREE.MeshStandardMaterial;
    baseColor: THREE.Color;
    baseEmissive: THREE.Color;
    baseIntensity: number;
  }

  const partBuckets = new Map<
    AerovexPartId,
    {
      entries: HighlightEntry[];
      highlightCurrent: number;
      dimCurrent: number;
      cloneCache: Map<THREE.Material, THREE.MeshStandardMaterial>;
    }
  >();

  const getBucket = (partId: AerovexPartId) => {
    let bucket = partBuckets.get(partId);
    if (!bucket) {
      bucket = {
        entries: [],
        highlightCurrent: 0,
        dimCurrent: 1,
        cloneCache: new Map(),
      };
      partBuckets.set(partId, bucket);
    }
    return bucket;
  };

  const exteriorWallEntries: THREE.MeshStandardMaterial[] = [];

  const tagPart = (container: THREE.Object3D, partId: AerovexPartId) => {
    const bucket = getBucket(partId);
    container.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      if (child.userData.aerovexPartId) return;
      const mesh = child as THREE.Mesh;
      mesh.userData.aerovexPartId = partId;
      interactables.push(mesh);

      const mat = mesh.material;
      if (
        !Array.isArray(mat) &&
        !protectedMaterials.has(mat) &&
        (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial
      ) {
        let cloned = bucket.cloneCache.get(mat);
        if (!cloned) {
          cloned = (mat as THREE.MeshStandardMaterial).clone();
          bucket.cloneCache.set(mat, cloned);
          clonedMaterials.push(cloned);
          bucket.entries.push({
            mat: cloned,
            baseColor: cloned.color.clone(),
            baseEmissive: cloned.emissive.clone(),
            baseIntensity: cloned.emissiveIntensity,
          });
          if (mesh.userData.isExteriorPanel) {
            exteriorWallEntries.push(cloned);
          }
        }
        mesh.material = cloned;
      }
    });
  };

  tagPart(solarGroup, 'solar-cap');
  tagPart(displayGroup, 'aqi-oled');
  tagPart(electronicsGroup, 'controller-bay');
  tagPart(wiringGroup, 'wiring-harness');
  tagPart(exhaustGroup, 'exhaust-vents');
  tagPart(hepa2Group, 'upper-hepa-2');
  tagPart(fan2Unit.group, 'booster-fan-2');
  tagPart(hepa1Group, 'lower-hepa-1');
  tagPart(fan1Unit.group, 'inlet-fan-1');
  tagPart(internalSupportsGroup, 'internal-supports');
  tagPart(intakeGroup, 'intake-louvers');
  tagPart(exteriorPanelsGroup, 'hex-enclosure');
  tagPart(baseGroup, 'base-flange');

  const _highlightColor = new THREE.Color('#28a8ff');

  const updateViewState = (
    viewMode: AerovexViewMode,
    selectedId: AerovexPartId | null,
    hoveredId: AerovexPartId | null,
    exploded: number,
    showAirflow: boolean,
    deltaSec: number,
    instant = false,
  ): boolean => {
    let stillAnimating = false;

    // 1) Resolve exterior shroud opacity & visibility for the 3 viewer modes
    let targetPanelAlpha = 1.0;
    if (viewMode === 'internal') {
      targetPanelAlpha = 0.0;
    } else if (viewMode === 'component') {
      if (selectedId === 'hex-enclosure') {
        targetPanelAlpha = 1.0;
      } else if (selectedId === null || AEROVEX_PARTS[selectedId]?.isInternal) {
        targetPanelAlpha = 0.12;
      } else {
        targetPanelAlpha = 1.0;
      }
    } else if (showAirflow && exploded < 0.25) {
      targetPanelAlpha = 0.16;
    }

    if (instant) {
      currentPanelAlpha = targetPanelAlpha;
    } else if (Math.abs(currentPanelAlpha - targetPanelAlpha) > 0.004) {
      currentPanelAlpha = THREE.MathUtils.damp(currentPanelAlpha, targetPanelAlpha, 8.5, deltaSec);
      stillAnimating = true;
    } else {
      currentPanelAlpha = targetPanelAlpha;
    }

    exteriorPanelsGroup.visible = currentPanelAlpha > 0.025;
    const shouldBeTransparent = currentPanelAlpha < 0.99;
    for (const wallMat of exteriorWallEntries) {
      if (panelTransparentApplied !== shouldBeTransparent) {
        wallMat.transparent = shouldBeTransparent;
        wallMat.depthWrite = !shouldBeTransparent;
        wallMat.needsUpdate = true;
      }
      wallMat.opacity = currentPanelAlpha;
    }
    panelTransparentApplied = shouldBeTransparent;

    // 2) Update selection/hover highlight and Component View isolation dimming
    partBuckets.forEach((bucket, partId) => {
      const highlightTarget =
        partId === selectedId ? (viewMode === 'component' ? 0.64 : 0.54) : partId === hoveredId ? 0.26 : 0;
      const dimTarget =
        viewMode === 'component' &&
        selectedId !== null &&
        partId !== selectedId &&
        partId !== hoveredId
          ? 0.34
          : 1.0;

      if (instant) {
        bucket.highlightCurrent = highlightTarget;
        bucket.dimCurrent = dimTarget;
      } else {
        if (Math.abs(bucket.highlightCurrent - highlightTarget) > 0.002) {
          bucket.highlightCurrent = THREE.MathUtils.damp(
            bucket.highlightCurrent,
            highlightTarget,
            10,
            deltaSec,
          );
          stillAnimating = true;
        } else {
          bucket.highlightCurrent = highlightTarget;
        }
        if (Math.abs(bucket.dimCurrent - dimTarget) > 0.003) {
          bucket.dimCurrent = THREE.MathUtils.damp(bucket.dimCurrent, dimTarget, 9, deltaSec);
          stillAnimating = true;
        } else {
          bucket.dimCurrent = dimTarget;
        }
      }

      const amt = bucket.highlightCurrent;
      const dim = bucket.dimCurrent;
      for (const entry of bucket.entries) {
        entry.mat.color.copy(entry.baseColor).multiplyScalar(dim);
        if (amt > 0.001) {
          entry.mat.emissive.copy(entry.baseEmissive).lerp(_highlightColor, 1);
          entry.mat.emissiveIntensity = entry.baseIntensity * dim + amt;
        } else {
          entry.mat.emissive.copy(entry.baseEmissive);
          entry.mat.emissiveIntensity = entry.baseIntensity * dim;
        }
      }
    });

    return stillAnimating;
  };

  const dispose = () => {
    for (const g of geos) g.dispose();
    for (const m of clonedMaterials) m.dispose();
    guideMat.dispose();
    materials.dispose();
  };

  return {
    root,
    materials,
    interactables,
    partAnchors,
    getAssemblyPositions: () => assemblyPositions,
    setMode,
    setExploded,
    setAirflowVisible,
    spinImpeller,
    updateViewState,
    dispose,
  };
}
