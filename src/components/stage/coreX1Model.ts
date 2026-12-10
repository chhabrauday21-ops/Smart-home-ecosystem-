import * as THREE from 'three';

export interface CoreX1ModelResult {
  root: THREE.Group;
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
    grad.addColorStop(0, 'rgba(2, 3, 6, 0.88)');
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

export function buildCoreX1Model(
  maxAnisotropy: number,
  enableShadows: boolean,
): CoreX1ModelResult {
  const root = new THREE.Group();
  root.name = 'CoreX1Root';

  const moduleGroup = new THREE.Group();
  moduleGroup.name = 'CoreX1Module';
  root.add(moduleGroup);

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
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const brushedMap = trackTex(createBrushedMetalTexture(maxAnisotropy));
  const shadowTex = trackTex(createContactShadowTexture());

  // Materials: Aluminium extrusions, graphite housings, steel shaft, transparent acrylic, restrained green LED
  const aluminumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7b8391,
      metalness: 0.86,
      roughness: 0.28,
      roughnessMap: brushedMap,
      bumpMap: brushedMap,
      bumpScale: 0.003,
      envMapIntensity: 1.15,
    }),
  );

  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa4acb9,
      metalness: 0.92,
      roughness: 0.22,
      roughnessMap: brushedMap,
      envMapIntensity: 1.2,
    }),
  );

  const graphiteMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x161922,
      metalness: 0.28,
      roughness: 0.48,
      clearcoat: 0.25,
      clearcoatRoughness: 0.38,
      envMapIntensity: 0.85,
    }),
  );

  const charcoalPvcMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e232d,
      metalness: 0.14,
      roughness: 0.62,
      envMapIntensity: 0.65,
    }),
  );

  const rubberFootMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0a0c10,
      metalness: 0.05,
      roughness: 0.88,
    }),
  );

  const acrylicPanelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8ea3b0,
      metalness: 0.05,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.1,
    }),
  );

  const copperCoilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb87344,
      metalness: 0.85,
      roughness: 0.28,
      envMapIntensity: 1.0,
    }),
  );

  const greenOpticalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x46b980,
      emissive: new THREE.Color(0x46b980),
      emissiveIntensity: 1.25,
      metalness: 0.2,
      roughness: 0.25,
    }),
  );

  const configureShadow = (obj: THREE.Object3D, cast = true, receive = true) => {
    if (!enableShadows) return;
    obj.castShadow = cast;
    obj.receiveShadow = receive;
  };

  // Proportions matching WS-01A (Overall height 1490 mm : hex width 700 mm ≈ 2.13:1)
  const hexRadius = 0.54;
  const baseY = 0.04;
  const midY = 0.94;
  const topDeckY = 1.98;
  const postHeight = topDeckY - baseY;
  const postCenterY = (topDeckY + baseY) / 2;

  const corners: Array<[number, number]> = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    corners.push([Math.cos(angle) * hexRadius, Math.sin(angle) * hexRadius]);
  }

  const dummy = new THREE.Object3D();

  // 1. Leveling Feet & 6 Vertical Aluminium Extrusion Columns
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.038, 0.04, 16));
  const footInst = new THREE.InstancedMesh(footGeo, rubberFootMat, 6);

  const postGeo = trackGeo(new THREE.BoxGeometry(0.042, postHeight, 0.042));
  const postInst = new THREE.InstancedMesh(postGeo, aluminumMat, 6);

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
  configureShadow(footInst);
  configureShadow(postInst);
  moduleGroup.add(footInst, postInst);

  // 2. Hexagonal Horizontal Extrusion Rings (Bottom, Mid, Upper) & Transparent Acrylic Panels
  const sideLen = hexRadius; // regular hexagon side length equals circumradius
  const beamGeo = trackGeo(new THREE.BoxGeometry(sideLen, 0.038, 0.038));
  const beamInst = new THREE.InstancedMesh(beamGeo, aluminumMat, 18);

  const upperPanelHeight = topDeckY - midY - 0.045;
  const lowerPanelHeight = midY - baseY - 0.045;
  const panelWidth = sideLen - 0.046;
  const upperPanelGeo = trackGeo(new THREE.PlaneGeometry(panelWidth, upperPanelHeight));
  const lowerPanelGeo = trackGeo(new THREE.PlaneGeometry(panelWidth, lowerPanelHeight));

  let beamIdx = 0;
  const ringLevels = [baseY + 0.02, midY, topDeckY - 0.02];

  for (let side = 0; side < 6; side += 1) {
    const [x1, z1] = corners[side];
    const [x2, z2] = corners[(side + 1) % 6];
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    const beamAngle = -Math.atan2(z2 - z1, x2 - x1);

    for (const levelY of ringLevels) {
      dummy.position.set(mx, levelY, mz);
      dummy.rotation.set(0, beamAngle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      beamInst.setMatrixAt(beamIdx, dummy.matrix);
      beamIdx += 1;
    }

    const upperPanel = new THREE.Mesh(upperPanelGeo, acrylicPanelMat);
    upperPanel.position.set(mx, (topDeckY + midY) / 2, mz);
    upperPanel.rotation.y = beamAngle;
    upperPanel.renderOrder = 3;

    const lowerPanel = new THREE.Mesh(lowerPanelGeo, acrylicPanelMat);
    lowerPanel.position.set(mx, (midY + baseY) / 2, mz);
    lowerPanel.rotation.y = beamAngle;
    lowerPanel.renderOrder = 3;

    moduleGroup.add(upperPanel, lowerPanel);
  }
  beamInst.instanceMatrix.needsUpdate = true;
  configureShadow(beamInst);
  moduleGroup.add(beamInst);

  // Dark Hexagonal Base Deck Plate
  const baseHexGeo = trackGeo(new THREE.CylinderGeometry(hexRadius - 0.02, hexRadius - 0.02, 0.03, 6));
  const baseHex = new THREE.Mesh(baseHexGeo, graphiteMat);
  baseHex.position.y = baseY + 0.015;
  configureShadow(baseHex);
  moduleGroup.add(baseHex);

  // Upper Hexagonal Top Deck Ring (cutout center for waste input hopper)
  const topRingGeo = trackGeo(new THREE.RingGeometry(0.16, hexRadius - 0.02, 6));
  topRingGeo.rotateX(-Math.PI / 2);
  const topRing = new THREE.Mesh(topRingGeo, graphiteMat);
  topRing.position.y = topDeckY;
  moduleGroup.add(topRing);

  // 3. Circular Upper Waste Input Hopper
  const hopperOuterGeo = trackGeo(new THREE.CylinderGeometry(0.39, 0.15, 0.3, 36, 1, true));
  const hopperOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6f7785,
      metalness: 0.85,
      roughness: 0.3,
      roughnessMap: brushedMap,
      side: THREE.DoubleSide,
      envMapIntensity: 1.15,
    }),
  );
  const hopperMesh = new THREE.Mesh(hopperOuterGeo, hopperOuterMat);
  hopperMesh.position.y = topDeckY + 0.15;
  configureShadow(hopperMesh);
  moduleGroup.add(hopperMesh);

  const hopperLipGeo = trackGeo(new THREE.TorusGeometry(0.39, 0.016, 14, 48));
  hopperLipGeo.rotateX(Math.PI / 2);
  const hopperLip = new THREE.Mesh(hopperLipGeo, steelMat);
  hopperLip.position.y = topDeckY + 0.3;
  configureShadow(hopperLip);
  moduleGroup.add(hopperLip);

  const throatSleeveGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 28, 1, true));
  const throatSleeve = new THREE.Mesh(throatSleeveGeo, graphiteMat);
  throatSleeve.position.y = topDeckY - 0.05;
  moduleGroup.add(throatSleeve);

  // 4. Fixed Integrated Sensor Hub (Vision Camera + Capacitive Moisture Probes + Inductive Coil + Green LED Ring)
  const sensorHubGroup = new THREE.Group();
  sensorHubGroup.position.y = 1.66;

  // Radial support struts linking fixed sensor hub to frame
  const strutGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.024, hexRadius - 0.18));
  for (let s = 0; s < 3; s += 1) {
    const strut = new THREE.Mesh(strutGeo, aluminumMat);
    const a = (s * Math.PI * 2) / 3;
    strut.position.set(Math.sin(a) * 0.28, 0.06, Math.cos(a) * 0.28);
    strut.rotation.y = a;
    configureShadow(strut);
    sensorHubGroup.add(strut);
  }

  const hubHousingGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 32));
  const hubHousing = new THREE.Mesh(hubHousingGeo, graphiteMat);
  configureShadow(hubHousing);
  sensorHubGroup.add(hubHousing);

  // Restrained Green Optical LED Ring
  const ledRingGeo = trackGeo(new THREE.TorusGeometry(0.215, 0.011, 12, 40));
  ledRingGeo.rotateX(Math.PI / 2);
  const ledRing = new THREE.Mesh(ledRingGeo, greenOpticalMat);
  ledRing.position.y = -0.058;
  sensorHubGroup.add(ledRing);

  // Inductive Metal Detector Coil Ring
  const coilGeo = trackGeo(new THREE.TorusGeometry(0.165, 0.012, 12, 36));
  coilGeo.rotateX(Math.PI / 2);
  const coilMesh = new THREE.Mesh(coilGeo, copperCoilMat);
  coilMesh.position.y = -0.062;
  sensorHubGroup.add(coilMesh);

  // AI Vision Camera Module (side-mounted downward-facing lens)
  const camBodyGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.042, 0.06, 20));
  const camBody = new THREE.Mesh(camBodyGeo, steelMat);
  camBody.position.set(0.08, -0.07, 0);
  sensorHubGroup.add(camBody);

  const camLensGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 18));
  const camLens = new THREE.Mesh(camLensGeo, greenOpticalMat);
  camLens.position.set(0.08, -0.098, 0);
  sensorHubGroup.add(camLens);

  // Capacitive Moisture Probes (twin stainless electrode pins)
  const probeGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.055, 10));
  const probeA = new THREE.Mesh(probeGeo, steelMat);
  probeA.position.set(-0.08, -0.075, 0.025);
  const probeB = new THREE.Mesh(probeGeo, steelMat);
  probeB.position.set(-0.08, -0.075, -0.025);
  sensorHubGroup.add(probeA, probeB);

  moduleGroup.add(sensorHubGroup);

  // 5. Servo-Controlled Holding Trapdoor Plate & Side Servo Bracket
  const trapdoorPlateGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.022, 32));
  const trapdoorPlate = new THREE.Mesh(trapdoorPlateGeo, steelMat);
  trapdoorPlate.position.y = 1.18;
  configureShadow(trapdoorPlate);
  moduleGroup.add(trapdoorPlate);

  const servoBoxGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.065, 0.075));
  const servoBox = new THREE.Mesh(servoBoxGeo, graphiteMat);
  servoBox.position.set(-0.34, 1.18, 0);
  configureShadow(servoBox);
  moduleGroup.add(servoBox);

  const servoArmGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.018, 0.028));
  const servoArm = new THREE.Mesh(servoArmGeo, aluminumMat);
  servoArm.position.set(-0.26, 1.18, 0);
  moduleGroup.add(servoArm);

  // 6. Central Shaft & Stepper Motor / Drive Gear Assembly
  const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 1.04, 24));
  const centralShaft = new THREE.Mesh(shaftGeo, steelMat);
  centralShaft.position.y = 0.65;
  configureShadow(centralShaft);
  moduleGroup.add(centralShaft);

  // Stepper Motor Housing & Drive Gear Mesh
  const stepperBodyGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.11, 0.11));
  const stepperBody = new THREE.Mesh(stepperBodyGeo, graphiteMat);
  stepperBody.position.set(0.13, 0.85, 0);
  configureShadow(stepperBody);
  moduleGroup.add(stepperBody);

  const mainGearGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.034, 20));
  const mainGear = new THREE.Mesh(mainGearGeo, steelMat);
  mainGear.position.set(0, 0.82, 0);
  configureShadow(mainGear);
  moduleGroup.add(mainGear);

  const pinionGearGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.034, 14));
  const pinionGear = new THREE.Mesh(pinionGearGeo, copperCoilMat);
  pinionGear.position.set(0.125, 0.82, 0);
  configureShadow(pinionGear);
  moduleGroup.add(pinionGear);

  // 7. 360° Rotating Carousel Platform & 5 Radial Collection Bins
  const carouselDeckGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.026, 36));
  const carouselDeck = new THREE.Mesh(carouselDeckGeo, aluminumMat);
  carouselDeck.position.y = 0.145;
  configureShadow(carouselDeck);
  moduleGroup.add(carouselDeck);

  // 5 Tapered PVC Bins (Plastic, Dry Waste, Wet Organic, Metallic, Non-Metallic)
  const binAccentColors = [
    0x648ca8, // 1. Plastic (muted slate blue)
    0x8b93a0, // 2. Dry Waste (metallic silver-gray)
    0x46b980, // 3. Wet Organic (restrained sustainability green)
    0xb8864c, // 4. Metallic (warm bronze/steel)
    0x5a6270, // 5. Non-Metallic (graphite slate)
  ];

  const binBodyGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.088, 0.54, 10));
  const binRimGeo = trackGeo(new THREE.TorusGeometry(0.12, 0.01, 10, 20));
  binRimGeo.rotateX(Math.PI / 2);

  for (let b = 0; b < 5; b += 1) {
    const binAngle = (b * Math.PI * 2) / 5 + Math.PI / 10;
    const binRadius = 0.275;
    const bx = Math.cos(binAngle) * binRadius;
    const bz = Math.sin(binAngle) * binRadius;

    const binBody = new THREE.Mesh(binBodyGeo, charcoalPvcMat);
    binBody.position.set(bx, 0.43, bz);
    configureShadow(binBody);
    moduleGroup.add(binBody);

    const rimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: binAccentColors[b],
        metalness: 0.35,
        roughness: 0.42,
      }),
    );
    const binRim = new THREE.Mesh(binRimGeo, rimMat);
    binRim.position.set(bx, 0.70, bz);
    moduleGroup.add(binRim);
  }

  // 8. Grounded Contact Shadow & Floor Receiver
  const contactPlaneGeo = trackGeo(new THREE.PlaneGeometry(3.4, 3.4));
  contactPlaneGeo.rotateX(-Math.PI / 2);
  const contactPlaneMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  const contactShadowPlane = new THREE.Mesh(contactPlaneGeo, contactPlaneMat);
  contactShadowPlane.position.y = 0.002;
  root.add(contactShadowPlane);

  if (enableShadows) {
    const shadowCatcherGeo = trackGeo(new THREE.PlaneGeometry(6, 6));
    shadowCatcherGeo.rotateX(-Math.PI / 2);
    const shadowCatcherMat = trackMat(
      new THREE.ShadowMaterial({
        color: 0x020306,
        opacity: 0.42,
      }),
    );
    const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, shadowCatcherMat);
    shadowCatcher.position.y = 0.001;
    shadowCatcher.receiveShadow = true;
    root.add(shadowCatcher);
  }

  const setOpticalAccentIntensity = (intensity: number) => {
    greenOpticalMat.emissiveIntensity = intensity;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { root, setOpticalAccentIntensity, dispose };
}
