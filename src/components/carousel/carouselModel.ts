import * as THREE from 'three';
import { createAluminumExtrusionGeo, createRadialSectorBinGeos, createSpurGearGeo } from '../stage/ws01aGeometry';
import { CAROUSEL_BINS } from './carouselData';

export interface CarouselModelResult {
  root: THREE.Group;
  pickableBins: THREE.Object3D[];
  setCarouselAngle: (angleRad: number) => void;
  setSelectedBin: (binIndex: number | null) => void;
  setAlignmentState: (aligned: boolean) => void;
  getBinLabelAnchors: (out: THREE.Vector3[]) => void;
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

    for (let i = 0; i < 2000; i += 1) {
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

const _anchorScratch = new THREE.Vector3();
const _highlightEmissive = new THREE.Color(0x2e9463);
const _zeroEmissive = new THREE.Color(0x000000);

export function buildCarouselModel(
  maxAnisotropy: number,
  enableShadows: boolean,
): CarouselModelResult {
  const root = new THREE.Group();
  root.name = 'WS01A_CarouselShowcaseRoot';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const configureShadow = (obj: THREE.Object3D, cast = true, receive = true) => {
    if (!enableShadows) return;
    obj.castShadow = cast;
    obj.receiveShadow = receive;
  };

  const brushedMap = createBrushedMetalTexture(maxAnisotropy);
  const contactShadowTex = createContactShadowTexture();
  textures.push(brushedMap, contactShadowTex);

  // Industrial Materials
  const aluminumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x909aa8,
      metalness: 0.88,
      roughness: 0.24,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.0025,
      envMapIntensity: 1.3,
    }),
  );

  const frameDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x454d59,
      metalness: 0.78,
      roughness: 0.34,
      roughnessMap: brushedMap,
      envMapIntensity: 1.0,
    }),
  );

  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb4bdc9,
      metalness: 0.92,
      roughness: 0.2,
      roughnessMap: brushedMap,
      envMapIntensity: 1.28,
    }),
  );

  const graphiteMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x161a24,
      metalness: 0.28,
      roughness: 0.46,
      clearcoat: 0.26,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.9,
    }),
  );

  const copperPinionMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc07a48,
      metalness: 0.88,
      roughness: 0.25,
      envMapIntensity: 1.1,
    }),
  );

  const indexMarkerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x46b980,
      emissive: new THREE.Color(0x46b980),
      emissiveIntensity: 1.1,
      metalness: 0.2,
      roughness: 0.28,
    }),
  );

  const releaseZoneMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x46b980,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const alignmentBeamMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x46b980,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );

  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  );

  // ---------------------------------------------------------------------------
  // 1. STATIONARY BASE PLINTH, CENTRAL VERTICAL SHAFT & THRUST BEARING
  // ---------------------------------------------------------------------------
  const stationaryGroup = new THREE.Group();
  root.add(stationaryGroup);

  const plinthGeo = trackGeo(new THREE.CylinderGeometry(1.02, 1.05, 0.036, 48));
  const plinthMesh = new THREE.Mesh(plinthGeo, graphiteMat);
  plinthMesh.position.y = 0.018;
  configureShadow(plinthMesh, false, true);
  stationaryGroup.add(plinthMesh);

  // Stationary front-right alignment marker (0 deg reference where active bin aligns beneath release point)
  const indexArrowGeo = trackGeo(new THREE.ConeGeometry(0.036, 0.085, 4));
  indexArrowGeo.rotateZ(Math.PI / 2);
  const indexArrow = new THREE.Mesh(indexArrowGeo, indexMarkerMat);
  indexArrow.position.set(1.06, 0.072, 0);
  stationaryGroup.add(indexArrow);

  // Stationary sector arc on plinth beneath the +X release zone (-33 deg .. +33 deg)
  const zoneArcGeo = trackGeo(new THREE.RingGeometry(0.875, 0.96, 28, 1, -0.58, 1.16));
  zoneArcGeo.rotateX(-Math.PI / 2);
  const zoneArcMesh = new THREE.Mesh(zoneArcGeo, releaseZoneMat);
  zoneArcMesh.position.y = 0.038;
  stationaryGroup.add(zoneArcMesh);

  const bearingGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.175, 0.075, 32));
  const bearingMesh = new THREE.Mesh(bearingGeo, graphiteMat);
  bearingMesh.position.y = 0.072;
  configureShadow(bearingMesh);
  stationaryGroup.add(bearingMesh);

  // Central Vertical Shaft (Stationary structural axis)
  const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 1.24, 28));
  const centralShaft = new THREE.Mesh(shaftGeo, steelMat);
  centralShaft.position.y = 0.66;
  configureShadow(centralShaft);
  stationaryGroup.add(centralShaft);

  const shaftCapGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.052, 0.025, 28));
  const shaftCap = new THREE.Mesh(shaftCapGeo, aluminumMat);
  shaftCap.position.y = 1.292;
  configureShadow(shaftCap);
  stationaryGroup.add(shaftCap);

  // ---------------------------------------------------------------------------
  // 2. STATIONARY MACHINE FRAME UPRIGHTS & UPPER RELEASE CHUTE / TRAPDOOR
  //    (Open front-right arc so rotating bins & gears remain 100% unobstructed)
  // ---------------------------------------------------------------------------
  const uprightGeo = trackGeo(createAluminumExtrusionGeo(0.038, 1.22));
  uprightGeo.rotateX(Math.PI / 2);
  const postAnglesDeg = [125, 210, 295];
  const postRadius = 0.975;

  for (const deg of postAnglesDeg) {
    const rad = THREE.MathUtils.degToRad(deg);
    const postMesh = new THREE.Mesh(uprightGeo, frameDarkMat);
    postMesh.position.set(Math.cos(rad) * postRadius, 0.646, -Math.sin(rad) * postRadius);
    postMesh.rotation.y = rad;
    configureShadow(postMesh, false, true);
    stationaryGroup.add(postMesh);
  }

  // Stationary upper tie-ring anchoring the perimeter posts
  const upperFrameRingGeo = trackGeo(new THREE.TorusGeometry(0.975, 0.016, 10, 48));
  upperFrameRingGeo.rotateX(Math.PI / 2);
  const upperFrameRing = new THREE.Mesh(upperFrameRingGeo, frameDarkMat);
  upperFrameRing.position.y = 1.255;
  stationaryGroup.add(upperFrameRing);

  // Stationary cantilever bridge extending from central shaft collar to +X release point (x = 0.478)
  const bridgeCollarGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.042, 24));
  const bridgeCollar = new THREE.Mesh(bridgeCollarGeo, graphiteMat);
  bridgeCollar.position.set(0, 1.235, 0);
  configureShadow(bridgeCollar);
  stationaryGroup.add(bridgeCollar);

  const bridgeArmGeo = trackGeo(new THREE.BoxGeometry(0.54, 0.032, 0.068));
  const bridgeArm = new THREE.Mesh(bridgeArmGeo, aluminumMat);
  bridgeArm.position.set(0.27, 1.235, 0);
  configureShadow(bridgeArm);
  stationaryGroup.add(bridgeArm);

  // Stationary Release Chute & Servo Holding Gate directly above the +X sector midpoint (x = 0.478)
  const releaseChuteGroup = new THREE.Group();
  releaseChuteGroup.position.set(0.478, 1.105, 0);
  stationaryGroup.add(releaseChuteGroup);

  const chuteSleeveGeo = trackGeo(new THREE.CylinderGeometry(0.128, 0.118, 0.22, 32, 1, true));
  const chuteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4351,
      metalness: 0.72,
      roughness: 0.32,
      side: THREE.DoubleSide,
      envMapIntensity: 0.95,
    }),
  );
  const chuteSleeve = new THREE.Mesh(chuteSleeveGeo, chuteMat);
  configureShadow(chuteSleeve);
  releaseChuteGroup.add(chuteSleeve);

  const chuteFlangeGeo = trackGeo(new THREE.TorusGeometry(0.128, 0.012, 10, 32));
  chuteFlangeGeo.rotateX(Math.PI / 2);
  const chuteTopFlange = new THREE.Mesh(chuteFlangeGeo, steelMat);
  chuteTopFlange.position.y = 0.11;
  releaseChuteGroup.add(chuteTopFlange);

  const chuteLowerFlange = new THREE.Mesh(chuteFlangeGeo, steelMat);
  chuteLowerFlange.position.y = -0.105;
  releaseChuteGroup.add(chuteLowerFlange);

  // Closed stationary holding trapdoor plate & side servo actuator at throat of release point
  const trapdoorDiscGeo = trackGeo(new THREE.CylinderGeometry(0.114, 0.114, 0.014, 28));
  const trapdoorDisc = new THREE.Mesh(trapdoorDiscGeo, steelMat);
  trapdoorDisc.position.y = -0.112;
  releaseChuteGroup.add(trapdoorDisc);

  const gateServoGeo = trackGeo(new THREE.BoxGeometry(0.056, 0.044, 0.064));
  const gateServo = new THREE.Mesh(gateServoGeo, graphiteMat);
  gateServo.position.set(0.145, -0.092, 0);
  releaseChuteGroup.add(gateServo);

  // Stationary Alignment Sightline & Target Ring projecting directly down into the aligned bin
  const sightBeamGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.17, 16));
  const sightBeam = new THREE.Mesh(sightBeamGeo, alignmentBeamMat);
  sightBeam.position.set(0.478, 0.9, 0);
  stationaryGroup.add(sightBeam);

  const targetRingGeo = trackGeo(new THREE.RingGeometry(0.088, 0.108, 32));
  targetRingGeo.rotateX(-Math.PI / 2);
  const targetRingMesh = new THREE.Mesh(targetRingGeo, releaseZoneMat);
  targetRingMesh.position.set(0.478, 0.818, 0);
  stationaryGroup.add(targetRingMesh);

  // ---------------------------------------------------------------------------
  // 3. STATIONARY STEPPER MOTOR + PINION GEAR ASSEMBLY (Meshes 2:1 with Main Gear)
  //    Positioned on rear-left quadrant (-125 deg) so front release point stays clear
  // ---------------------------------------------------------------------------
  const stepperMountGroup = new THREE.Group();
  stepperMountGroup.rotation.y = -2.18;
  stationaryGroup.add(stepperMountGroup);

  const bracketArmGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.028, 0.072));
  const bracketArm = new THREE.Mesh(bracketArmGeo, aluminumMat);
  bracketArm.position.set(0.11, 1.155, 0);
  configureShadow(bracketArm);

  const bracketCollarGeo = trackGeo(new THREE.CylinderGeometry(0.074, 0.074, 0.036, 24));
  const bracketCollar = new THREE.Mesh(bracketCollarGeo, graphiteMat);
  bracketCollar.position.set(0, 1.155, 0);
  configureShadow(bracketCollar);

  const stepperBodyGeo = trackGeo(new THREE.BoxGeometry(0.165, 0.175, 0.165));
  const stepperBody = new THREE.Mesh(stepperBodyGeo, graphiteMat);
  stepperBody.position.set(0.222, 1.05, 0);
  configureShadow(stepperBody);

  const stepperCapGeo = trackGeo(new THREE.BoxGeometry(0.17, 0.026, 0.17));
  const stepperCap = new THREE.Mesh(stepperCapGeo, aluminumMat);
  stepperCap.position.set(0.222, 1.148, 0);
  configureShadow(stepperCap);

  const motorShaftGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 16));
  const motorShaft = new THREE.Mesh(motorShaftGeo, steelMat);
  motorShaft.position.set(0.222, 0.935, 0);

  // 12-tooth copper pinion gear (pitchRadius 0.074; meshes cleanly with 24-tooth spur gear pitchRadius 0.148)
  const pinionGeo = trackGeo(createSpurGearGeo(0.074, 12, 0.048, 0.019));
  const pinionGear = new THREE.Mesh(pinionGeo, copperPinionMat);
  pinionGear.position.set(0.222, 0.905, 0);
  pinionGear.rotation.y = Math.PI / 12;
  configureShadow(pinionGear);

  stepperMountGroup.add(
    bracketArm,
    bracketCollar,
    stepperBody,
    stepperCap,
    motorShaft,
    pinionGear,
  );

  // ---------------------------------------------------------------------------
  // 4. ROTATING CAROUSEL ASSEMBLY (Turntable Platform + 5 PVC Bins + Main Spur Gear)
  //    Bins remain rigidly seated on the turntable deck (zero vertical deformation)
  // ---------------------------------------------------------------------------
  const turntableGroup = new THREE.Group();
  root.add(turntableGroup);

  const deckGeo = trackGeo(new THREE.CylinderGeometry(0.86, 0.875, 0.044, 56));
  const carouselDeck = new THREE.Mesh(deckGeo, aluminumMat);
  carouselDeck.position.y = 0.118;
  configureShadow(carouselDeck);
  turntableGroup.add(carouselDeck);

  const deckRimGeo = trackGeo(new THREE.TorusGeometry(0.865, 0.014, 12, 56));
  deckRimGeo.rotateX(Math.PI / 2);
  const deckRim = new THREE.Mesh(deckRimGeo, steelMat);
  deckRim.position.y = 0.136;
  turntableGroup.add(deckRim);

  // 24-tooth Main Spur Gear keyed onto rotating central hub
  const mainGearGeo = trackGeo(createSpurGearGeo(0.148, 24, 0.048, 0.054));
  const mainGear = new THREE.Mesh(mainGearGeo, steelMat);
  mainGear.position.y = 0.905;
  configureShadow(mainGear);
  turntableGroup.add(mainGear);

  const gearHubCollarGeo = trackGeo(new THREE.CylinderGeometry(0.078, 0.092, 0.05, 24));
  const gearHubCollar = new THREE.Mesh(gearHubCollarGeo, graphiteMat);
  gearHubCollar.position.y = 0.858;
  configureShadow(gearHubCollar);
  turntableGroup.add(gearHubCollar);

  // Five Radial PVC Collection Bins (conceptual 72° sectors, seated rigidly at binBaseY)
  const binGeos = createRadialSectorBinGeos(0.165, 0.79, 0.66, 0.495);
  trackGeo(binGeos.wallGeo);
  trackGeo(binGeos.floorGeo);
  trackGeo(binGeos.rimGeo);

  const binGroups: THREE.Group[] = [];
  const binBodyMats: THREE.MeshStandardMaterial[] = [];
  const binRimMats: THREE.MeshStandardMaterial[] = [];
  const pickableBins: THREE.Object3D[] = [];

  const binBaseY = 0.142;

  CAROUSEL_BINS.forEach((bin, idx) => {
    const angle = (idx * Math.PI * 2) / 5;
    const binGroup = new THREE.Group();
    binGroup.position.y = binBaseY;
    binGroup.rotation.y = angle;
    binGroup.userData.carouselBinIndex = idx;

    const bodyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x222834,
        metalness: 0.08,
        roughness: 0.5,
        envMapIntensity: 0.75,
      }),
    );

    const rimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: bin.rimHex,
        metalness: 0.2,
        roughness: 0.38,
        envMapIntensity: 0.9,
      }),
    );

    const wallMesh = new THREE.Mesh(binGeos.wallGeo, bodyMat);
    wallMesh.position.y = 0.018;
    wallMesh.userData.carouselBinIndex = idx;
    configureShadow(wallMesh);

    const floorMesh = new THREE.Mesh(binGeos.floorGeo, bodyMat);
    floorMesh.userData.carouselBinIndex = idx;
    configureShadow(floorMesh);

    const rimMesh = new THREE.Mesh(binGeos.rimGeo, rimMat);
    rimMesh.position.y = 0.642;
    rimMesh.userData.carouselBinIndex = idx;
    configureShadow(rimMesh, false, true);

    binGroup.add(wallMesh, floorMesh, rimMesh);
    turntableGroup.add(binGroup);

    binGroups.push(binGroup);
    binBodyMats.push(bodyMat);
    binRimMats.push(rimMat);
    pickableBins.push(binGroup);
  });

  // ---------------------------------------------------------------------------
  // 5. CONTACT SHADOW & SHADOW CATCHER
  // ---------------------------------------------------------------------------
  const contactPlaneGeo = trackGeo(new THREE.PlaneGeometry(3.8, 3.8));
  contactPlaneGeo.rotateX(-Math.PI / 2);
  const contactShadowPlane = new THREE.Mesh(contactPlaneGeo, contactShadowMat);
  contactShadowPlane.position.y = 0.002;
  root.add(contactShadowPlane);

  if (enableShadows) {
    const catcherGeo = trackGeo(new THREE.PlaneGeometry(5.5, 5.5));
    catcherGeo.rotateX(-Math.PI / 2);
    const catcherMat = trackMat(
      new THREE.ShadowMaterial({
        color: 0x020306,
        opacity: 0.42,
      }),
    );
    const catcher = new THREE.Mesh(catcherGeo, catcherMat);
    catcher.position.y = 0.001;
    catcher.receiveShadow = true;
    root.add(catcher);
  }

  const setCarouselAngle = (angleRad: number) => {
    turntableGroup.rotation.y = angleRad;
    // Pinion (12 teeth) meshes with main spur gear (24 teeth) at -2:1 ratio
    pinionGear.rotation.y = Math.PI / 12 - angleRad * 2;
  };

  let lastSelectedIdx: number | null = -1;

  const setSelectedBin = (binIndex: number | null) => {
    if (lastSelectedIdx === binIndex) return;
    lastSelectedIdx = binIndex;

    for (let i = 0; i < 5; i += 1) {
      const isSelected = binIndex === i;
      const isDimmed = binIndex !== null && binIndex !== i;

      // Rigid attachment on rotating turntable deck (zero vertical shift or deformation)
      binGroups[i].position.y = binBaseY;

      const bodyMat = binBodyMats[i];
      const rimMat = binRimMats[i];

      bodyMat.envMapIntensity = isSelected ? 1.18 : isDimmed ? 0.45 : 0.75;
      bodyMat.emissive.copy(isSelected ? _highlightEmissive : _zeroEmissive);
      bodyMat.emissiveIntensity = isSelected ? 0.28 : 0;

      rimMat.envMapIntensity = isSelected ? 1.4 : isDimmed ? 0.45 : 0.9;
      rimMat.emissive.setHex(CAROUSEL_BINS[i].rimHex);
      rimMat.emissiveIntensity = isSelected ? 0.65 : isDimmed ? 0.02 : 0.14;
    }
  };

  const setAlignmentState = (aligned: boolean) => {
    indexMarkerMat.emissiveIntensity = aligned ? 1.55 : 0.65;
    releaseZoneMat.opacity = aligned ? 0.56 : 0.22;
    alignmentBeamMat.opacity = aligned ? 0.46 : 0.14;
  };

  const getBinLabelAnchors = (out: THREE.Vector3[]) => {
    turntableGroup.updateMatrixWorld();
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5;
      _anchorScratch.set(Math.cos(a) * 0.69, 0.83, -Math.sin(a) * 0.69);
      out[i].copy(_anchorScratch).applyMatrix4(turntableGroup.matrixWorld);
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root,
    pickableBins,
    setCarouselAngle,
    setSelectedBin,
    setAlignmentState,
    getBinLabelAnchors,
    dispose,
  };
}
