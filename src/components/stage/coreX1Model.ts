import * as THREE from 'three';
import type { Ws01aGroupId } from './ws01aHierarchy';
import type { Ws01aHotspotId } from './ws01aHotspots';
import {
  createAluminumExtrusionGeo,
  createHexDeckWithHoleGeo,
  createHollowRingHousingGeo,
  createInputFunnelGeo,
  createRadialSectorBinGeos,
  createSpurGearGeo,
} from './ws01aGeometry';
import { createWs01aMaterials } from './ws01aMaterials';

export interface CoreX1ModelResult {
  root: THREE.Group;
  pickableObjects: THREE.Object3D[];
  setExplodeProgress: (t: number) => void;
  setHighlightedGroup: (groupId: Ws01aGroupId | null) => void;
  getGroupAnchors: (out: Record<Ws01aGroupId, THREE.Vector3>) => void;
  getHotspotAnchors: (out: Record<Ws01aHotspotId, THREE.Vector3>) => void;
  setOpticalAccentIntensity: (intensity: number) => void;
  dispose: () => void;
}

interface ExplodingPanelRecord {
  panel: THREE.Mesh;
  edge: THREE.LineSegments;
  baseX: number;
  baseY: number;
  baseZ: number;
  normalX: number;
  normalZ: number;
}

interface ExplodingBinRecord {
  group: THREE.Group;
  dirX: number;
  dirZ: number;
}

const _localAnchor = new THREE.Vector3();

export function buildCoreX1Model(
  maxAnisotropy: number,
  enableShadows: boolean,
): CoreX1ModelResult {
  const root = new THREE.Group();
  root.name = 'CoreX1Root';

  const moduleGroup = new THREE.Group();
  moduleGroup.name = 'CoreX1Module';
  root.add(moduleGroup);

  const mats = createWs01aMaterials(maxAnisotropy, enableShadows);
  const geometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const configureShadow = (obj: THREE.Object3D, cast = true, receive = true) => {
    if (!enableShadows) return;
    obj.castShadow = cast;
    obj.receiveShadow = receive;
  };

  const tagGroup = (obj: THREE.Object3D, groupId: Ws01aGroupId) => {
    obj.traverse((child) => {
      child.userData.ws01aGroupId = groupId;
    });
  };

  const tagHotspot = (obj: THREE.Object3D, hotspotId: Ws01aHotspotId) => {
    obj.traverse((child) => {
      child.userData.ws01aHotspotId = hotspotId;
    });
  };

  // Proportions faithful to WS-01A (Overall height 1490 mm : hex width 700 mm ≈ 2.13:1)
  const hexRadius = 0.505;
  const baseY = 0.04;
  const midY = 0.96;
  const topY = 2.14;
  const postHeight = topY - baseY;
  const postCenterY = (topY + baseY) / 2;

  const corners: Array<[number, number]> = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    corners.push([Math.cos(angle) * hexRadius, Math.sin(angle) * hexRadius]);
  }

  const dummy = new THREE.Object3D();

  // ---------------------------------------------------------------------------
  // GROUP 1: STRUCTURAL ENCLOSURE (Aluminium Extrusions + Clear Acrylic Panels)
  // ---------------------------------------------------------------------------
  const enclosureMats = mats.getGroupMaterials('enclosure');
  const enclosureGroup = new THREE.Group();
  enclosureGroup.name = 'WS01A_VerticalHexEnclosure';

  const footGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.036, 0.04, 16));
  const footInst = new THREE.InstancedMesh(footGeo, enclosureMats.rubberFoot, 6);

  const postGeo = trackGeo(createAluminumExtrusionGeo(0.042, postHeight));
  postGeo.rotateX(Math.PI / 2); // Orient extrusion length vertically along Y
  const postInst = new THREE.InstancedMesh(postGeo, enclosureMats.aluminum, 6);

  corners.forEach(([cx, cz], idx) => {
    dummy.position.set(cx, 0.02, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    footInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, postCenterY, cz);
    dummy.rotation.set(0, (idx * Math.PI) / 3, 0);
    dummy.updateMatrix();
    postInst.setMatrixAt(idx, dummy.matrix);
  });
  footInst.instanceMatrix.needsUpdate = true;
  postInst.instanceMatrix.needsUpdate = true;
  footInst.computeBoundingSphere();
  postInst.computeBoundingSphere();
  configureShadow(footInst);
  configureShadow(postInst);
  enclosureGroup.add(footInst, postInst);

  // Horizontal hexagonal aluminium tie-beams (bottom, mid-deck, top rim) + transparent acrylic panels
  const sideLen = hexRadius;
  const beamGeo = trackGeo(createAluminumExtrusionGeo(0.036, sideLen - 0.01));
  beamGeo.rotateY(Math.PI / 2); // Orient extrusion along X so beamAngle aligns with side span
  const beamInst = new THREE.InstancedMesh(beamGeo, enclosureMats.aluminum, 18);

  const upperPanelHeight = topY - midY - 0.052;
  const lowerPanelHeight = midY - baseY - 0.052;
  const panelWidth = sideLen - 0.048;
  const upperPanelGeo = trackGeo(new THREE.PlaneGeometry(panelWidth, upperPanelHeight));
  const lowerPanelGeo = trackGeo(new THREE.PlaneGeometry(panelWidth, lowerPanelHeight));
  const upperEdgeGeo = trackGeo(new THREE.EdgesGeometry(upperPanelGeo));
  const lowerEdgeGeo = trackGeo(new THREE.EdgesGeometry(lowerPanelGeo));

  let beamIdx = 0;
  const ringLevels = [baseY + 0.02, midY, topY - 0.02];
  const explodingPanels: ExplodingPanelRecord[] = [];

  for (let side = 0; side < 6; side += 1) {
    const [x1, z1] = corners[side];
    const [x2, z2] = corners[(side + 1) % 6];
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    const beamAngle = -Math.atan2(z2 - z1, x2 - x1);
    const mLen = Math.hypot(mx, mz) || 1;
    const normalX = mx / mLen;
    const normalZ = mz / mLen;

    for (const levelY of ringLevels) {
      dummy.position.set(mx, levelY, mz);
      dummy.rotation.set(0, beamAngle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      beamInst.setMatrixAt(beamIdx, dummy.matrix);
      beamIdx += 1;
    }

    const upperY = (topY + midY) / 2;
    const upperPanel = new THREE.Mesh(upperPanelGeo, enclosureMats.acrylicPanel);
    upperPanel.position.set(mx, upperY, mz);
    upperPanel.rotation.y = beamAngle;
    upperPanel.renderOrder = 3;
    upperPanel.userData.isAcrylicPanel = true;

    const upperEdge = new THREE.LineSegments(upperEdgeGeo, enclosureMats.acrylicEdgeLine);
    upperEdge.position.copy(upperPanel.position);
    upperEdge.rotation.copy(upperPanel.rotation);

    const lowerY = (midY + baseY) / 2;
    const lowerPanel = new THREE.Mesh(lowerPanelGeo, enclosureMats.acrylicPanel);
    lowerPanel.position.set(mx, lowerY, mz);
    lowerPanel.rotation.y = beamAngle;
    lowerPanel.renderOrder = 3;
    lowerPanel.userData.isAcrylicPanel = true;

    const lowerEdge = new THREE.LineSegments(lowerEdgeGeo, enclosureMats.acrylicEdgeLine);
    lowerEdge.position.copy(lowerPanel.position);
    lowerEdge.rotation.copy(lowerPanel.rotation);

    explodingPanels.push(
      {
        panel: upperPanel,
        edge: upperEdge,
        baseX: mx,
        baseY: upperY,
        baseZ: mz,
        normalX,
        normalZ,
      },
      {
        panel: lowerPanel,
        edge: lowerEdge,
        baseX: mx,
        baseY: lowerY,
        baseZ: mz,
        normalX,
        normalZ,
      },
    );

    enclosureGroup.add(upperPanel, upperEdge, lowerPanel, lowerEdge);
  }
  beamInst.instanceMatrix.needsUpdate = true;
  beamInst.computeBoundingSphere();
  configureShadow(beamInst);
  enclosureGroup.add(beamInst);

  // Lower Hexagonal Base Plate & Upper Hexagonal Deck Collar
  const basePlateGeo = trackGeo(createHexDeckWithHoleGeo(hexRadius - 0.018, 0, 0.032));
  const basePlate = new THREE.Mesh(basePlateGeo, enclosureMats.graphite);
  basePlate.position.y = baseY + 0.022;
  configureShadow(basePlate);
  enclosureGroup.add(basePlate);

  const topDeckGeo = trackGeo(createHexDeckWithHoleGeo(hexRadius - 0.018, 0.345, 0.028));
  const topDeck = new THREE.Mesh(topDeckGeo, enclosureMats.graphite);
  topDeck.position.y = topY - 0.018;
  configureShadow(topDeck);
  enclosureGroup.add(topDeck);

  tagGroup(enclosureGroup, 'enclosure');
  tagHotspot(enclosureGroup, 'enclosure_frame');
  moduleGroup.add(enclosureGroup);

  // ---------------------------------------------------------------------------
  // GROUP 2: WASTE INPUT (Circular Opening & Funnel-Shaped Assembly)
  // ---------------------------------------------------------------------------
  const inputMats = mats.getGroupMaterials('waste_input');
  const inputGroup = new THREE.Group();
  inputGroup.name = 'WS01A_WasteInputFunnel';

  const funnelHeight = 0.34;
  const funnelBaseY = topY - funnelHeight + 0.012;
  const funnelGeo = trackGeo(createInputFunnelGeo(0.355, 0.145, funnelHeight));
  const funnelMesh = new THREE.Mesh(funnelGeo, inputMats.aluminum);
  funnelMesh.position.y = funnelBaseY;
  configureShadow(funnelMesh);
  inputGroup.add(funnelMesh);

  const rimCollarBaseY = topY + 0.014;
  const rimCollarGeo = trackGeo(new THREE.TorusGeometry(0.352, 0.015, 14, 48));
  rimCollarGeo.rotateX(Math.PI / 2);
  const rimCollar = new THREE.Mesh(rimCollarGeo, inputMats.steel);
  rimCollar.position.y = rimCollarBaseY;
  configureShadow(rimCollar);
  inputGroup.add(rimCollar);

  tagGroup(inputGroup, 'waste_input');
  tagHotspot(inputGroup, 'waste_input_port');
  moduleGroup.add(inputGroup);

  // ---------------------------------------------------------------------------
  // GROUP 3: INSPECTION SYSTEM (Fixed Sensor Hub + Camera + Probes + Coil + LED)
  // ---------------------------------------------------------------------------
  const inspectionMats = mats.getGroupMaterials('inspection');
  const sensorHubGroup = new THREE.Group();
  sensorHubGroup.name = 'WS01A_IntegratedSensorHub';
  const sensorHubBaseY = 1.62;
  sensorHubGroup.position.y = sensorHubBaseY;

  // 3 radial aluminium mounting struts linking fixed sensor hub to extrusion posts 0, 2, 4
  const strutLen = hexRadius - 0.25;
  const strutMidR = 0.235 + strutLen / 2;
  const strutGeo = trackGeo(new THREE.BoxGeometry(strutLen, 0.022, 0.024));
  const strutInst = new THREE.InstancedMesh(strutGeo, inspectionMats.aluminum, 3);
  for (let s = 0; s < 3; s += 1) {
    const a = (s * Math.PI * 2) / 3;
    dummy.position.set(Math.cos(a) * strutMidR, 0.04, Math.sin(a) * strutMidR);
    dummy.rotation.set(0, -a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    strutInst.setMatrixAt(s, dummy.matrix);
  }
  strutInst.instanceMatrix.needsUpdate = true;
  strutInst.computeBoundingSphere();
  configureShadow(strutInst);
  sensorHubGroup.add(strutInst);

  // Open hollow annular sensor housing (waste passes through central bore; copper coils line inner wall)
  const hubHousingGeo = trackGeo(createHollowRingHousingGeo(0.245, 0.174, 0.11));
  const hubHousing = new THREE.Mesh(hubHousingGeo, inspectionMats.graphite);
  configureShadow(hubHousing);
  sensorHubGroup.add(hubHousing);

  // High-Intensity LED Array (diffuser ring + 16 instanced emitters)
  const ledArrayGroup = new THREE.Group();
  const ledDiffuserGeo = trackGeo(new THREE.TorusGeometry(0.21, 0.008, 12, 40));
  ledDiffuserGeo.rotateX(Math.PI / 2);
  const ledDiffuser = new THREE.Mesh(ledDiffuserGeo, inspectionMats.ledEmitter);
  ledDiffuser.position.y = -0.056;
  ledArrayGroup.add(ledDiffuser);

  const ledNodeGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.01, 0.012, 10));
  const ledNodes = new THREE.InstancedMesh(ledNodeGeo, inspectionMats.ledEmitter, 16);
  for (let l = 0; l < 16; l += 1) {
    const a = (l * Math.PI * 2) / 16;
    dummy.position.set(Math.cos(a) * 0.21, -0.06, Math.sin(a) * 0.21);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    ledNodes.setMatrixAt(l, dummy.matrix);
  }
  ledNodes.instanceMatrix.needsUpdate = true;
  ledNodes.computeBoundingSphere();
  ledArrayGroup.add(ledNodes);
  sensorHubGroup.add(ledArrayGroup);

  // Inductive Metal Detection Coil (exposed coaxial dual-turn copper winding lining inner bore)
  const coilGroup = new THREE.Group();
  const coilGeo = trackGeo(new THREE.TorusGeometry(0.156, 0.011, 12, 40));
  coilGeo.rotateX(Math.PI / 2);
  const coilUpper = new THREE.Mesh(coilGeo, inspectionMats.copperCoil);
  coilUpper.position.y = -0.018;
  const coilLower = new THREE.Mesh(coilGeo, inspectionMats.copperCoil);
  coilLower.position.y = -0.044;
  coilGroup.add(coilUpper, coilLower);
  sensorHubGroup.add(coilGroup);

  // AI Vision Camera Module (canted inward toward trapdoor center)
  const camAssembly = new THREE.Group();
  const camBasePos = { x: 0.12, y: -0.068, z: 0 };
  camAssembly.position.set(camBasePos.x, camBasePos.y, camBasePos.z);
  camAssembly.rotation.z = -0.26;
  const camBarrelGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.056, 20));
  const camBarrel = new THREE.Mesh(camBarrelGeo, inspectionMats.graphite);
  const camBezelGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.028, 0.014, 20));
  const camBezel = new THREE.Mesh(camBezelGeo, inspectionMats.steel);
  camBezel.position.y = -0.032;
  const camGlassGeo = trackGeo(
    new THREE.SphereGeometry(0.02, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
  );
  const camGlass = new THREE.Mesh(camGlassGeo, inspectionMats.opticalLens);
  camGlass.rotation.x = Math.PI;
  camGlass.position.y = -0.037;
  camAssembly.add(camBarrel, camBezel, camGlass);
  sensorHubGroup.add(camAssembly);

  // Capacitive Moisture Probes (twin angled stainless electrode pins + insulator block)
  const probesGroup = new THREE.Group();
  const probeBlockGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.035, 0.085));
  const probeBlock = new THREE.Mesh(probeBlockGeo, inspectionMats.graphite);
  probeBlock.position.set(-0.14, -0.058, 0);
  const probePinGeo = trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.068, 12));
  const probeA = new THREE.Mesh(probePinGeo, inspectionMats.steel);
  probeA.position.set(-0.12, -0.088, 0.026);
  probeA.rotation.z = 0.25;
  const probeB = new THREE.Mesh(probePinGeo, inspectionMats.steel);
  probeB.position.set(-0.12, -0.088, -0.026);
  probeB.rotation.z = 0.25;
  probesGroup.add(probeBlock, probeA, probeB);
  sensorHubGroup.add(probesGroup);

  tagGroup(sensorHubGroup, 'inspection');
  tagHotspot(sensorHubGroup, 'led_array');
  tagHotspot(ledArrayGroup, 'led_array');
  tagHotspot(coilGroup, 'metal_detector_coil');
  tagHotspot(camAssembly, 'ai_vision_camera');
  tagHotspot(probesGroup, 'moisture_probes');
  moduleGroup.add(sensorHubGroup);

  // ---------------------------------------------------------------------------
  // GROUP 4: HOLDING MECHANISM (Servo-Controlled Holding Trapdoor Gate)
  // ---------------------------------------------------------------------------
  const holdingMats = mats.getGroupMaterials('holding');
  const trapdoorGroup = new THREE.Group();
  trapdoorGroup.name = 'WS01A_ServoTrapdoor';

  const trapdoorPlateBaseY = 1.18;
  const trapdoorGateGroup = new THREE.Group();
  trapdoorGateGroup.position.y = trapdoorPlateBaseY;

  const trapdoorPlateGeo = trackGeo(new THREE.CylinderGeometry(0.205, 0.205, 0.02, 36));
  const trapdoorPlate = new THREE.Mesh(trapdoorPlateGeo, holdingMats.steel);
  configureShadow(trapdoorPlate);

  const trapdoorRingGeo = trackGeo(new THREE.TorusGeometry(0.205, 0.012, 10, 36));
  trapdoorRingGeo.rotateX(Math.PI / 2);
  const trapdoorRing = new THREE.Mesh(trapdoorRingGeo, holdingMats.graphite);
  trapdoorGateGroup.add(trapdoorPlate, trapdoorRing);
  trapdoorGroup.add(trapdoorGateGroup);

  // Servo actuator housing + mounting bracket + linkage horn
  const servoAssemblyGroup = new THREE.Group();
  const servoBodyGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.062, 0.07));
  const servoBody = new THREE.Mesh(servoBodyGeo, holdingMats.graphite);
  servoBody.position.set(-0.32, 1.18, 0);
  configureShadow(servoBody);

  const servoBracketGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.018, 0.08));
  const servoBracket = new THREE.Mesh(servoBracketGeo, holdingMats.aluminum);
  servoBracket.position.set(-0.34, 1.142, 0);

  const servoHornGeo = trackGeo(new THREE.BoxGeometry(0.13, 0.016, 0.024));
  const servoHorn = new THREE.Mesh(servoHornGeo, holdingMats.aluminum);
  servoHorn.position.set(-0.245, 1.182, 0);

  servoAssemblyGroup.add(servoBody, servoBracket, servoHorn);
  trapdoorGroup.add(servoAssemblyGroup);

  tagGroup(trapdoorGroup, 'holding');
  tagHotspot(trapdoorGroup, 'holding_trapdoor');
  moduleGroup.add(trapdoorGroup);

  // ---------------------------------------------------------------------------
  // GROUP 5: COLLECTION MECHANISM (5 Bins + Rotating Platform + Shaft + Stepper + Gears)
  // ---------------------------------------------------------------------------
  const collectionMats = mats.getGroupMaterials('collection');
  const collectionGroup = new THREE.Group();
  collectionGroup.name = 'WS01A_CarouselCollectionSystem';

  // Central Vertical Shaft + Base Thrust Collar
  const shaftBaseY = 0.61;
  const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.08, 24));
  const centralShaft = new THREE.Mesh(shaftGeo, collectionMats.steel);
  centralShaft.position.y = shaftBaseY;
  configureShadow(centralShaft);
  collectionGroup.add(centralShaft);

  const bearingFlangeGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.095, 0.045, 24));
  const bearingFlange = new THREE.Mesh(bearingFlangeGeo, collectionMats.graphite);
  bearingFlange.position.y = 0.095;
  configureShadow(bearingFlange);
  collectionGroup.add(bearingFlange);

  // Toothed Spur Gear + Pinion + NEMA Stepper Motor Housing
  const mainGearBaseY = 0.82;
  const mainGearGeo = trackGeo(createSpurGearGeo(0.084, 24, 0.03, 0.032));
  const mainGear = new THREE.Mesh(mainGearGeo, collectionMats.steel);
  mainGear.position.set(0, mainGearBaseY, 0);
  configureShadow(mainGear);
  collectionGroup.add(mainGear);

  const stepperDriveGroup = new THREE.Group();
  const pinionGearGeo = trackGeo(createSpurGearGeo(0.042, 12, 0.03, 0.01));
  const pinionGear = new THREE.Mesh(pinionGearGeo, collectionMats.copperCoil);
  pinionGear.position.set(0.126, 0.82, 0);
  pinionGear.rotation.y = Math.PI / 12; // Align pinion teeth cleanly with main gear valleys
  configureShadow(pinionGear);

  const stepperBodyGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.1, 0.095));
  const stepperBody = new THREE.Mesh(stepperBodyGeo, collectionMats.graphite);
  stepperBody.position.set(0.126, 0.9, 0);
  configureShadow(stepperBody);

  const stepperCapGeo = trackGeo(new THREE.BoxGeometry(0.098, 0.018, 0.098));
  const stepperCap = new THREE.Mesh(stepperCapGeo, collectionMats.aluminum);
  stepperCap.position.set(0.126, 0.955, 0);

  const motorShaftGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 14));
  const motorShaft = new THREE.Mesh(motorShaftGeo, collectionMats.steel);
  motorShaft.position.set(0.126, 0.835, 0);

  stepperDriveGroup.add(pinionGear, stepperBody, stepperCap, motorShaft);
  collectionGroup.add(stepperDriveGroup);

  // Circular Rotating Carousel Platform (360-degree platform clearing hex inradius)
  const carouselBaseY = 0.145;
  const carouselDeckGeo = trackGeo(new THREE.CylinderGeometry(0.405, 0.405, 0.026, 40));
  const carouselDeck = new THREE.Mesh(carouselDeckGeo, collectionMats.aluminum);
  carouselDeck.position.y = carouselBaseY;
  configureShadow(carouselDeck);
  collectionGroup.add(carouselDeck);

  // 5 Separate Hollow Radial Sector PVC Collection Bins (72° radial compartments)
  const binGeos = createRadialSectorBinGeos(0.088, 0.378, 0.54, 0.485);
  trackGeo(binGeos.wallGeo);
  trackGeo(binGeos.floorGeo);
  trackGeo(binGeos.rimGeo);

  const binBaseY = 0.158;
  const explodingBins: ExplodingBinRecord[] = [];
  for (let b = 0; b < 5; b += 1) {
    const angle = (b * Math.PI * 2) / 5;
    const binGroup = new THREE.Group();
    binGroup.position.y = binBaseY;
    binGroup.rotation.y = angle;

    const wallMesh = new THREE.Mesh(binGeos.wallGeo, collectionMats.pvcBinBody);
    wallMesh.position.y = 0.018;
    configureShadow(wallMesh);

    const floorMesh = new THREE.Mesh(binGeos.floorGeo, collectionMats.pvcBinBody);
    configureShadow(floorMesh);

    const rimMesh = new THREE.Mesh(binGeos.rimGeo, collectionMats.binRimMaterials[b]);
    rimMesh.position.y = 0.525;

    binGroup.add(wallMesh, floorMesh, rimMesh);
    collectionGroup.add(binGroup);

    // Local rotation.y = angle maps local +X to (cos(angle), 0, -sin(angle)) in Three.js
    explodingBins.push({
      group: binGroup,
      dirX: Math.cos(angle),
      dirZ: -Math.sin(angle),
    });
  }

  tagGroup(collectionGroup, 'collection');
  tagHotspot(collectionGroup, 'five_bin_carousel');
  tagHotspot(centralShaft, 'central_shaft');
  tagHotspot(bearingFlange, 'central_shaft');
  tagHotspot(mainGear, 'stepper_drive_gear');
  tagHotspot(stepperDriveGroup, 'stepper_drive_gear');
  moduleGroup.add(collectionGroup);

  // ---------------------------------------------------------------------------
  // CAD EXPLOSION AXIS & RADIAL LEADER GUIDES (visible when exploded > 0.01)
  // ---------------------------------------------------------------------------
  const guidePositions: number[] = [
    // Central vertical assembly axis (shaft -> trapdoor -> sensor hub -> funnel -> rim)
    0, 0.85, 0, 0, 2.94, 0,
    // Servo linkage radial guide
    -0.205, 1.24, 0, -0.60, 1.24, 0,
    // Stepper gear radial guide
    0.084, 0.98, 0, 0.486, 0.98, 0,
  ];
  // 5 radial bin guide rails
  for (let b = 0; b < 5; b += 1) {
    const a = (b * Math.PI * 2) / 5;
    const dx = Math.cos(a);
    const dz = -Math.sin(a);
    guidePositions.push(dx * 0.24, 0.22, dz * 0.24, dx * 0.72, 0.22, dz * 0.72);
  }
  const guideGeo = trackGeo(new THREE.BufferGeometry());
  guideGeo.setAttribute('position', new THREE.Float32BufferAttribute(guidePositions, 3));
  const explosionGuides = new THREE.LineSegments(guideGeo, mats.guideLine);
  explosionGuides.computeLineDistances();
  explosionGuides.visible = false;
  explosionGuides.renderOrder = 2;
  moduleGroup.add(explosionGuides);

  // ---------------------------------------------------------------------------
  // GROUNDING CONTACT SHADOW PLANE
  // ---------------------------------------------------------------------------
  const contactPlaneGeo = trackGeo(new THREE.PlaneGeometry(3.8, 3.8));
  contactPlaneGeo.rotateX(-Math.PI / 2);
  const contactShadowPlane = new THREE.Mesh(contactPlaneGeo, mats.contactShadow);
  contactShadowPlane.position.y = 0.002;
  root.add(contactShadowPlane);

  if (mats.shadowCatcher) {
    const shadowCatcherGeo = trackGeo(new THREE.PlaneGeometry(6.5, 6.5));
    shadowCatcherGeo.rotateX(-Math.PI / 2);
    const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, mats.shadowCatcher);
    shadowCatcher.position.y = 0.001;
    shadowCatcher.receiveShadow = true;
    root.add(shadowCatcher);
  }

  let currentExplode = 0;

  const setExplodeProgress = (rawT: number) => {
    const t = THREE.MathUtils.clamp(rawT, 0, 1);
    currentExplode = t;

    // Group 1: Transparent acrylic panels slide radially outward along hex face normals
    const panelRadialOffset = 0.62 * t;
    for (const rec of explodingPanels) {
      const px = rec.baseX + rec.normalX * panelRadialOffset;
      const pz = rec.baseZ + rec.normalZ * panelRadialOffset;
      rec.panel.position.set(px, rec.baseY, pz);
      rec.edge.position.set(px, rec.baseY, pz);
    }

    // Group 2: Funnel & circular input opening lift vertically above top hexagonal deck
    funnelMesh.position.y = funnelBaseY + 0.56 * t;
    rimCollar.position.y = rimCollarBaseY + 0.78 * t;

    // Group 3: Sensor hub rises slightly and separates coil, LED array, camera & probes
    sensorHubGroup.position.y = sensorHubBaseY + 0.14 * t;
    coilGroup.position.y = -0.08 * t;
    ledArrayGroup.position.y = -0.17 * t;
    camAssembly.position.set(camBasePos.x + 0.1 * t, camBasePos.y - 0.09 * t, camBasePos.z);
    probesGroup.position.set(-0.1 * t, -0.09 * t, 0);

    // Group 4: Holding trapdoor & servo actuator separate along -X
    trapdoorGateGroup.position.y = trapdoorPlateBaseY + 0.06 * t;
    servoAssemblyGroup.position.set(-0.28 * t, 0.06 * t, 0);

    // Group 5: Carousel platform, central shaft, spur gear, stepper motor & 5 radial bins separate
    carouselDeck.position.y = carouselBaseY + 0.04 * t;
    centralShaft.position.y = shaftBaseY + 0.22 * t;
    mainGear.position.y = mainGearBaseY + 0.16 * t;
    stepperDriveGroup.position.set(0.36 * t, 0.16 * t, 0);

    const binRadialOffset = 0.48 * t;
    const binLift = 0.06 * t;
    for (const bin of explodingBins) {
      bin.group.position.set(
        bin.dirX * binRadialOffset,
        binBaseY + binLift,
        bin.dirZ * binRadialOffset,
      );
    }

    // Subtle CAD dashed axis/radial guide lines
    explosionGuides.visible = t > 0.015;
    mats.guideLine.opacity = 0.34 * t;
  };

  const setHighlightedGroup = (groupId: Ws01aGroupId | null) => {
    mats.setActiveGroupHighlight(groupId);
  };

  const getGroupAnchors = (out: Record<Ws01aGroupId, THREE.Vector3>) => {
    const t = currentExplode;
    moduleGroup.updateMatrixWorld();

    // 1. Structural enclosure: upper-right extrusion post / flared panel edge
    _localAnchor.set(0.48 + 0.44 * t, 1.56, 0.26 + 0.24 * t);
    out.enclosure.copy(_localAnchor).applyMatrix4(moduleGroup.matrixWorld);

    // 2. Waste input: circular upper opening & funnel rim
    _localAnchor.set(0, 2.08 + 0.7 * t, 0.32);
    out.waste_input.copy(_localAnchor).applyMatrix4(moduleGroup.matrixWorld);

    // 3. Inspection system: fixed sensor hub ring + camera side
    _localAnchor.set(0.24 + 0.12 * t, 1.62 + 0.06 * t, 0.08);
    out.inspection.copy(_localAnchor).applyMatrix4(moduleGroup.matrixWorld);

    // 4. Holding mechanism: servo-controlled trapdoor / actuator side
    _localAnchor.set(-0.28 - 0.22 * t, 1.18 + 0.06 * t, 0.1);
    out.holding.copy(_localAnchor).applyMatrix4(moduleGroup.matrixWorld);

    // 5. Collection mechanism: radial bin + carousel & stepper drive zone
    _localAnchor.set(0.32 + 0.36 * t, 0.48 + 0.1 * t, -0.18 - 0.16 * t);
    out.collection.copy(_localAnchor).applyMatrix4(moduleGroup.matrixWorld);
  };

  const getHotspotAnchors = (out: Record<Ws01aHotspotId, THREE.Vector3>) => {
    moduleGroup.updateMatrixWorld(true);

    // 1. Waste input port (rim collar front-right edge)
    _localAnchor.set(0.24, 0, 0.25);
    rimCollar.localToWorld(out.waste_input_port.copy(_localAnchor));

    // 2. AI vision camera (canted camera barrel inside hub)
    _localAnchor.set(0.02, -0.02, 0);
    camAssembly.localToWorld(out.ai_vision_camera.copy(_localAnchor));

    // 3. Moisture probes (probe insulator & electrode tips)
    _localAnchor.set(-0.14, -0.075, 0.02);
    probesGroup.localToWorld(out.moisture_probes.copy(_localAnchor));

    // 4. Metal detector coil (upper copper turn inside bore)
    _localAnchor.set(0, -0.02, 0.156);
    coilGroup.localToWorld(out.metal_detector_coil.copy(_localAnchor));

    // 5. LED array (illuminated perimeter ring)
    _localAnchor.set(-0.14, -0.056, -0.15);
    ledArrayGroup.localToWorld(out.led_array.copy(_localAnchor));

    // 6. Holding trapdoor (gate rim / servo link side)
    _localAnchor.set(-0.18, 0.01, 0.11);
    trapdoorGateGroup.localToWorld(out.holding_trapdoor.copy(_localAnchor));

    // 7. Five-bin carousel (front radial PVC bin upper rim)
    _localAnchor.set(0.26, 0.38, 0.08);
    explodingBins[0].group.localToWorld(out.five_bin_carousel.copy(_localAnchor));

    // 8. Central shaft (mid vertical shaft column)
    _localAnchor.set(0, -0.06, 0.032);
    centralShaft.localToWorld(out.central_shaft.copy(_localAnchor));

    // 9. Stepper motor and drive gear assembly (stepper motor housing & pinion)
    _localAnchor.set(0.16, 0.89, 0.05);
    stepperDriveGroup.localToWorld(out.stepper_drive_gear.copy(_localAnchor));

    // 10. Acrylic enclosure and aluminium frame (upper-right hex panel / corner upright)
    _localAnchor.set(0.14, 0.24, 0);
    explodingPanels[0].panel.localToWorld(out.enclosure_frame.copy(_localAnchor));
  };

  const pickableObjects: THREE.Object3D[] = [
    enclosureGroup,
    inputGroup,
    sensorHubGroup,
    trapdoorGroup,
    collectionGroup,
  ];

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    mats.dispose();
  };

  return {
    root,
    pickableObjects,
    setExplodeProgress,
    setHighlightedGroup,
    getGroupAnchors,
    getHotspotAnchors,
    setOpticalAccentIntensity: mats.setOpticalAccentIntensity,
    dispose,
  };
}
