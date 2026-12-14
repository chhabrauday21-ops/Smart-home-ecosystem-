import * as THREE from 'three';
import type { AerovexOperatingModeId } from '../../../data/airPurifierData';
import {
  AP01_DIM,
  createAirflowCurves,
  createAirfoilBladeGeometry,
  createCurvedImpellerBladeGeometry,
  createHollowRoundedRectShape,
  createPleatedCylinderGeometry,
  createRoundedRectShape,
  extrudeVertical,
} from './aerovexGeometry';
import {
  AerovexMaterialSet,
  createAerovexMaterials,
} from './aerovexMaterials';

export interface AerovexModelHandle {
  root: THREE.Group;
  materials: AerovexMaterialSet;
  setMode: (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => void;
  setExploded: (amount: number) => void;
  setAirflowVisible: (visible: boolean) => void;
  spinImpeller: (deltaSec: number, active: boolean) => void;
  dispose: () => void;
}

function trackGeo<T extends THREE.BufferGeometry>(
  list: THREE.BufferGeometry[],
  geo: T,
): T {
  list.push(geo);
  return geo;
}

function createBeveledFrameBox(
  geos: THREE.BufferGeometry[],
  outerW: number,
  outerH: number,
  cornerR: number,
  wallThickness: number,
  depth: number,
): THREE.BufferGeometry {
  const shape = createHollowRoundedRectShape(outerW, outerH, cornerR, wallThickness);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 3,
    curveSegments: 16,
    steps: 1,
  });
  geo.computeVertexNormals();
  return trackGeo(geos, geo);
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

/**
 * Builds the complete modular procedural AEROVEX AP-01 Smart Air Purifier concept tower.
 * Pivoted at bottom-center (0, 0, 0) so concealed support feet rest flush on y = 0.
 */
export function buildAerovexModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): AerovexModelHandle {
  const materials = createAerovexMaterials(maxAnisotropy, isSoftwareGl);
  const geos: THREE.BufferGeometry[] = [];
  const root = new THREE.Group();
  root.name = 'AEROVEX_AP01_ConceptRoot';

  let currentFanLevel: 1 | 2 | 3 = 2;
  let currentMode: AerovexOperatingModeId = 'auto';

  // ------------------------------------------------------------------
  // 1. BASE & CONCEALED SUPPORT STRUCTURE (flush at y = 0)
  // ------------------------------------------------------------------
  const baseGroup = new THREE.Group();
  baseGroup.name = 'AP01_BaseAndSupports';

  // 4 recessed elastomer support feet
  const footGeo = trackGeo(geos, new THREE.CylinderGeometry(0.056, 0.064, AP01_DIM.footHeight, 20));
  const footPositions: Array<[number, number]> = [
    [-0.24, -0.14],
    [0.24, -0.14],
    [-0.24, 0.14],
    [0.24, 0.14],
  ];
  for (const [fx, fz] of footPositions) {
    const foot = new THREE.Mesh(footGeo, materials.rubberBase);
    foot.position.set(fx, AP01_DIM.footHeight / 2, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    baseGroup.add(foot);
  }

  // Concealed weighted matte plinth (slightly inset for floating architectural shadow line)
  const plinthShape = createRoundedRectShape(0.75, 0.49, 0.148);
  const plinthGeo = trackGeo(
    geos,
    extrudeVertical(plinthShape, AP01_DIM.basePlateHeight, {
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    }),
  );
  const plinthMesh = new THREE.Mesh(plinthGeo, materials.graphiteMetal);
  plinthMesh.position.y = AP01_DIM.basePlateY;
  baseGroup.add(plinthMesh);

  // Subtle recessed electric-blue under-glow light guide strip
  const baseGlowCoreShape = createHollowRoundedRectShape(0.768, 0.508, 0.152, 0.02);
  const baseGlowCoreGeo = trackGeo(
    geos,
    extrudeVertical(baseGlowCoreShape, AP01_DIM.baseGlowHeight, {
      bevelEnabled: false,
      curveSegments: 22,
    }),
  );
  const baseGlowCore = new THREE.Mesh(baseGlowCoreGeo, materials.blueGlowCore);
  baseGlowCore.position.y = AP01_DIM.baseGlowY;
  baseGlowCore.castShadow = false;
  baseGroup.add(baseGlowCore);

  // Frosted blue diffuser sleeve shielding the base LED strip
  const baseDiffuserShape = createHollowRoundedRectShape(0.782, 0.522, 0.155, 0.008);
  const baseDiffuserGeo = trackGeo(
    geos,
    extrudeVertical(baseDiffuserShape, AP01_DIM.baseGlowHeight + 0.004, {
      bevelEnabled: false,
      curveSegments: 22,
    }),
  );
  const baseDiffuser = new THREE.Mesh(baseDiffuserGeo, materials.blueDiffuser);
  baseDiffuser.position.y = AP01_DIM.baseGlowY - 0.002;
  baseDiffuser.renderOrder = 2;
  baseDiffuser.castShadow = false;
  baseGroup.add(baseDiffuser);

  // Machined beveled base collar transitioning cleanly into matte lower tower body
  const collarShape = createRoundedRectShape(0.822, 0.562, 0.162);
  const collarGeo = trackGeo(
    geos,
    extrudeVertical(collarShape, AP01_DIM.baseCollarHeight, {
      bevelThickness: 0.011,
      bevelSize: 0.012,
      bevelSegments: 4,
    }),
  );
  const collarMesh = new THREE.Mesh(collarGeo, materials.darkTrim);
  collarMesh.position.y = AP01_DIM.baseCollarY;
  baseGroup.add(collarMesh);

  enableShadows(baseGroup, true, true);
  baseGlowCore.castShadow = false;
  baseDiffuser.castShadow = false;
  root.add(baseGroup);

  // ------------------------------------------------------------------
  // 2. LOWER BODY SHELL (uninterrupted matte-black beveled tower)
  // ------------------------------------------------------------------
  const lowerShellGroup = new THREE.Group();
  lowerShellGroup.name = 'AP01_LowerBodyShell';

  const bodyShape = createRoundedRectShape(
    AP01_DIM.towerW,
    AP01_DIM.towerD,
    AP01_DIM.cornerRadius,
  );
  const lowerShellGeo = trackGeo(
    geos,
    extrudeVertical(bodyShape, AP01_DIM.lowerShellHeight, {
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 5,
      curveSegments: 28,
    }),
  );
  const lowerShellMesh = new THREE.Mesh(lowerShellGeo, materials.matteBody);
  lowerShellMesh.position.y = AP01_DIM.lowerShellY;
  lowerShellGroup.add(lowerShellMesh);

  // Subtle laser-etched AEROVEX AP-01 lower front wordmark
  const wordmarkGeo = trackGeo(geos, new THREE.PlaneGeometry(0.32, 0.08));
  const wordmarkMesh = new THREE.Mesh(wordmarkGeo, materials.frontWordmarkPlate);
  wordmarkMesh.position.set(0, 0.34, AP01_DIM.towerD / 2 + 0.002);
  lowerShellGroup.add(wordmarkMesh);

  // Architectural recessed mid-seam shadow collar between lower & upper housing
  const seamCoreShape = createRoundedRectShape(
    AP01_DIM.towerW - 0.036,
    AP01_DIM.towerD - 0.036,
    AP01_DIM.cornerRadius - 0.01,
  );
  const seamCoreGeo = trackGeo(
    geos,
    extrudeVertical(seamCoreShape, AP01_DIM.seamGap + 0.016, {
      bevelEnabled: false,
      curveSegments: 24,
    }),
  );
  const seamCoreMesh = new THREE.Mesh(seamCoreGeo, materials.cavityDark);
  seamCoreMesh.position.y = AP01_DIM.lowerShellY + AP01_DIM.lowerShellHeight - 0.008;
  lowerShellGroup.add(seamCoreMesh);

  // Fine hairline cyan accent band nestled cleanly inside the mid-seam shadow gap
  const seamAccentShape = createHollowRoundedRectShape(
    AP01_DIM.towerW - 0.018,
    AP01_DIM.towerD - 0.018,
    AP01_DIM.cornerRadius - 0.005,
    0.01,
  );
  const seamAccentGeo = trackGeo(
    geos,
    extrudeVertical(seamAccentShape, 0.006, {
      bevelEnabled: false,
      curveSegments: 24,
    }),
  );
  const seamAccentMesh = new THREE.Mesh(seamAccentGeo, materials.cyanAccentLine);
  seamAccentMesh.position.y = AP01_DIM.lowerShellY + AP01_DIM.lowerShellHeight + 0.006;
  seamAccentMesh.castShadow = false;
  lowerShellGroup.add(seamAccentMesh);

  enableShadows(lowerShellGroup, true, true);
  seamAccentMesh.castShadow = false;
  root.add(lowerShellGroup);

  // ------------------------------------------------------------------
  // 3. LEFT & RIGHT SIDE INTAKE VENTILATION GRILLES (Instanced 3D louvers)
  // ------------------------------------------------------------------
  const leftIntakeGroup = new THREE.Group();
  leftIntakeGroup.name = 'AP01_LeftIntakeGrille';
  const rightIntakeGroup = new THREE.Group();
  rightIntakeGroup.name = 'AP01_RightIntakeGrille';

  const intakeFrameGeo = createBeveledFrameBox(
    geos,
    AP01_DIM.sideIntakeD + 0.026,
    AP01_DIM.sideIntakeH + 0.026,
    0.028,
    0.015,
    0.016,
  );
  const intakeBackplateGeo = trackGeo(
    geos,
    new THREE.PlaneGeometry(AP01_DIM.sideIntakeD, AP01_DIM.sideIntakeH),
  );
  const intakeRibGeo = trackGeo(
    geos,
    new THREE.BoxGeometry(0.01, AP01_DIM.sideIntakeH - 0.012, 0.01),
  );

  // Precision angled louver blades rendered efficiently via InstancedMesh
  const slatCount = 26;
  const intakeSlatGeo = trackGeo(
    geos,
    createAirfoilBladeGeometry(AP01_DIM.sideIntakeD - 0.014, 0.02, 0.0055),
  );
  // Orient blade along local Z-axis horizontally across the intake opening
  intakeSlatGeo.rotateZ(Math.PI / 2);

  const dummy = new THREE.Object3D();

  for (const [side, group] of [
    [-1, leftIntakeGroup],
    [1, rightIntakeGroup],
  ] as Array<[number, THREE.Group]>) {
    const sideHolder = new THREE.Group();
    sideHolder.position.set(
      side * (AP01_DIM.towerW / 2 - 0.002),
      AP01_DIM.sideIntakeCenterY,
      0,
    );
    sideHolder.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;

    // Dark recessed acoustic cavity
    const backplate = new THREE.Mesh(intakeBackplateGeo, materials.cavityDark);
    backplate.position.z = 0.003;
    sideHolder.add(backplate);

    // Beveled dark metallic structural perimeter bezel
    const frame = new THREE.Mesh(intakeFrameGeo, materials.graphiteMetal);
    frame.position.z = 0.002;
    sideHolder.add(frame);

    // 2 fine vertical structural stiffening ribs behind the outer slats
    for (const rx of [-0.048, 0.048]) {
      const rib = new THREE.Mesh(intakeRibGeo, materials.darkTrim);
      rib.position.set(rx, 0, 0.009);
      sideHolder.add(rib);
    }

    // Instanced angled louver slats
    const slats = new THREE.InstancedMesh(intakeSlatGeo, materials.darkTrim, slatCount);
    slats.castShadow = true;
    slats.receiveShadow = true;
    const spanH = AP01_DIM.sideIntakeH - 0.048;
    for (let i = 0; i < slatCount; i++) {
      const t = i / (slatCount - 1);
      const y = -spanH / 2 + t * spanH;
      dummy.position.set(0, y, 0.013);
      dummy.rotation.set(0.32, 0, 0); // angled downward to shield internal cavity
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      slats.setMatrixAt(i, dummy.matrix);
    }
    slats.instanceMatrix.needsUpdate = true;
    slats.computeBoundingSphere();
    sideHolder.add(slats);

    // Subtle vertical electric-blue micro light slit recessed along inner rear edge
    const edgeSlitGeo = trackGeo(geos, new THREE.BoxGeometry(0.0035, AP01_DIM.sideIntakeH - 0.14, 0.004));
    const edgeSlit = new THREE.Mesh(edgeSlitGeo, materials.cyanAccentLine);
    edgeSlit.position.set(
      side === 1 ? -(AP01_DIM.sideIntakeD / 2 - 0.003) : AP01_DIM.sideIntakeD / 2 - 0.003,
      0,
      0.012,
    );
    edgeSlit.castShadow = false;
    sideHolder.add(edgeSlit);

    group.add(sideHolder);
    enableShadows(group, true, true);
    edgeSlit.castShadow = false;
    root.add(group);
  }

  // ------------------------------------------------------------------
  // 4. INTERNAL CONCEPTUAL 3-STAGE FILTER CORE & CENTRIFUGAL IMPELLER
  //    (Hidden cleanly inside shell at exploded = 0; revealed on explode)
  // ------------------------------------------------------------------
  const internalGroup = new THREE.Group();
  internalGroup.name = 'AP01_InternalConceptualCore';
  internalGroup.visible = false; // toggled visible immediately when exploded > 0.005

  // Lower fan shroud + rotating radial impeller
  const impellerGroup = new THREE.Group();
  impellerGroup.name = 'AP01_CentrifugalImpeller';
  impellerGroup.position.y = 0.24;

  const hubGeo = trackGeo(geos, new THREE.CylinderGeometry(0.06, 0.068, 0.14, 24));
  const hub = new THREE.Mesh(hubGeo, materials.darkTrim);
  hub.position.y = 0.07;
  impellerGroup.add(hub);

  const shroudRingGeo = trackGeo(geos, new THREE.TorusGeometry(0.18, 0.012, 12, 32));
  const shroudRing = new THREE.Mesh(shroudRingGeo, materials.graphiteMetal);
  shroudRing.rotation.x = Math.PI / 2;
  shroudRing.position.y = 0.13;
  impellerGroup.add(shroudRing);

  const bladeCount = 11;
  const bladeGeo = trackGeo(geos, createCurvedImpellerBladeGeometry());
  const blades = new THREE.InstancedMesh(bladeGeo, materials.impellerMetal, bladeCount);
  for (let i = 0; i < bladeCount; i++) {
    dummy.position.set(0, 0.01, 0);
    dummy.rotation.set(0, (i / bladeCount) * Math.PI * 2, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    blades.setMatrixAt(i, dummy.matrix);
  }
  blades.instanceMatrix.needsUpdate = true;
  blades.computeBoundingSphere();
  impellerGroup.add(blades);
  internalGroup.add(impellerGroup);

  // Stage 03: Activated Carbon core cylinder (inner)
  const carbonGroup = new THREE.Group();
  carbonGroup.name = 'AP01_Stage03_ActivatedCarbon';
  carbonGroup.position.y = 0.44;
  const carbonCylGeo = trackGeo(geos, new THREE.CylinderGeometry(0.135, 0.135, 0.56, 32));
  const carbonCyl = new THREE.Mesh(carbonCylGeo, materials.carbonCore);
  carbonCyl.position.y = 0.28;
  carbonGroup.add(carbonCyl);

  const capRingGeo = trackGeo(geos, new THREE.CylinderGeometry(0.145, 0.145, 0.025, 32));
  const carbonBotCap = new THREE.Mesh(capRingGeo, materials.darkTrim);
  carbonBotCap.position.y = 0.0125;
  const carbonTopCap = new THREE.Mesh(capRingGeo, materials.darkTrim);
  carbonTopCap.position.y = 0.56 - 0.0125;
  carbonGroup.add(carbonBotCap, carbonTopCap);
  internalGroup.add(carbonGroup);

  // Stage 02: Real star-pleated HEPA-type filter cartridge
  const hepaGroup = new THREE.Group();
  hepaGroup.name = 'AP01_Stage02_PleatedHEPA';
  hepaGroup.position.y = 0.44;
  const hepaGeo = trackGeo(geos, createPleatedCylinderGeometry(0.16, 0.195, 0.52, 42));
  const hepaMesh = new THREE.Mesh(hepaGeo, materials.hepaMedia);
  hepaMesh.position.y = 0.02;
  hepaGroup.add(hepaMesh);

  const hepaCapGeo = trackGeo(geos, new THREE.CylinderGeometry(0.2, 0.2, 0.026, 36));
  const hepaBotCap = new THREE.Mesh(hepaCapGeo, materials.graphiteMetal);
  hepaBotCap.position.y = 0.013;
  const hepaTopCap = new THREE.Mesh(hepaCapGeo, materials.graphiteMetal);
  hepaTopCap.position.y = 0.55;
  hepaGroup.add(hepaBotCap, hepaTopCap);
  internalGroup.add(hepaGroup);

  // Stage 01: Outer Pre-filter mesh sleeve
  const preFilterGroup = new THREE.Group();
  preFilterGroup.name = 'AP01_Stage01_PreFilter';
  preFilterGroup.position.y = 0.44;
  const preMeshGeo = trackGeo(geos, new THREE.CylinderGeometry(0.218, 0.218, 0.56, 36, 1, true));
  const preMesh = new THREE.Mesh(preMeshGeo, materials.preFilterMesh);
  preMesh.position.y = 0.28;
  preFilterGroup.add(preMesh);

  const preRingGeo = trackGeo(geos, new THREE.TorusGeometry(0.218, 0.012, 10, 36));
  const preBotRing = new THREE.Mesh(preRingGeo, materials.darkTrim);
  preBotRing.rotation.x = Math.PI / 2;
  preBotRing.position.y = 0.012;
  const preTopRing = new THREE.Mesh(preRingGeo, materials.darkTrim);
  preTopRing.rotation.x = Math.PI / 2;
  preTopRing.position.y = 0.548;
  preFilterGroup.add(preBotRing, preTopRing);
  internalGroup.add(preFilterGroup);

  enableShadows(internalGroup, true, true);
  root.add(internalGroup);

  // ------------------------------------------------------------------
  // 5. UPPER BODY SHELL + FRONT OUTLET + FRONT DISPLAY (translates +Y on explode)
  // ------------------------------------------------------------------
  const upperAssemblyGroup = new THREE.Group();
  upperAssemblyGroup.name = 'AP01_UpperAssembly';

  const upperShellGeo = trackGeo(
    geos,
    extrudeVertical(bodyShape, AP01_DIM.upperShellHeight, {
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 5,
      curveSegments: 28,
    }),
  );
  const upperShellMesh = new THREE.Mesh(upperShellGeo, materials.matteBodyUpper);
  upperShellMesh.position.y = AP01_DIM.upperShellY;
  upperAssemblyGroup.add(upperShellMesh);

  // Subtle vertical shoulder accent grooves flanking the front face
  const shoulderTrimGeo = trackGeo(geos, new THREE.BoxGeometry(0.008, 0.88, 0.008));
  for (const sx of [-0.258, 0.258]) {
    const trim = new THREE.Mesh(shoulderTrimGeo, materials.darkTrim);
    trim.position.set(sx, AP01_DIM.upperShellY + 0.515, AP01_DIM.towerD / 2 - 0.001);
    upperAssemblyGroup.add(trim);
  }

  // ------------------------------------------------------------------
  // 6. FRONT VERTICAL AIR OUTLET GRILLE (upper front section)
  // ------------------------------------------------------------------
  const frontOutletGroup = new THREE.Group();
  frontOutletGroup.name = 'AP01_FrontVerticalOutlet';
  frontOutletGroup.position.set(0, AP01_DIM.frontOutletCenterY, AP01_DIM.towerD / 2 - 0.002);

  // Deep acoustic cavity backing
  const outletBackGeo = trackGeo(
    geos,
    new THREE.PlaneGeometry(AP01_DIM.frontOutletW - 0.01, AP01_DIM.frontOutletH - 0.01),
  );
  const outletBack = new THREE.Mesh(outletBackGeo, materials.cavityDark);
  outletBack.position.z = 0.004;
  frontOutletGroup.add(outletBack);

  // Beveled dark graphite perimeter bezel
  const outletFrameGeo = createBeveledFrameBox(
    geos,
    AP01_DIM.frontOutletW + 0.028,
    AP01_DIM.frontOutletH + 0.028,
    0.044,
    0.02,
    0.018,
  );
  const outletFrame = new THREE.Mesh(outletFrameGeo, materials.graphiteMetal);
  outletFrame.position.z = 0.002;
  frontOutletGroup.add(outletFrame);

  // Inner subtle electric-blue perimeter light guide strip glowing softly inside the outlet recess
  const outletLightGeo = createBeveledFrameBox(
    geos,
    AP01_DIM.frontOutletW - 0.004,
    AP01_DIM.frontOutletH - 0.004,
    0.032,
    0.0045,
    0.005,
  );
  const outletLight = new THREE.Mesh(outletLightGeo, materials.blueGlowCore);
  outletLight.position.z = 0.006;
  outletLight.castShadow = false;
  frontOutletGroup.add(outletLight);

  // 19 precision vertical airfoil outlet vanes via InstancedMesh
  const vaneCount = 19;
  const vaneGeo = trackGeo(
    geos,
    createAirfoilBladeGeometry(AP01_DIM.frontOutletH - 0.028, 0.02, 0.006),
  );
  const vanes = new THREE.InstancedMesh(vaneGeo, materials.darkTrim, vaneCount);
  vanes.castShadow = true;
  vanes.receiveShadow = true;
  const vaneSpanW = AP01_DIM.frontOutletW - 0.056;
  for (let i = 0; i < vaneCount; i++) {
    const t = i / (vaneCount - 1);
    const vx = -vaneSpanW / 2 + t * vaneSpanW;
    dummy.position.set(vx, 0, 0.014);
    dummy.rotation.set(0, 0.14 * ((t - 0.5) * 2), 0); // subtle outward aerodynamic fan splay
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    vanes.setMatrixAt(i, dummy.matrix);
  }
  vanes.instanceMatrix.needsUpdate = true;
  vanes.computeBoundingSphere();
  frontOutletGroup.add(vanes);

  // Two subtle horizontal cross-baffle tie bars behind vanes
  const crossBarGeo = trackGeo(
    geos,
    new THREE.BoxGeometry(AP01_DIM.frontOutletW - 0.02, 0.009, 0.008),
  );
  for (const cy of [-0.14, 0.14]) {
    const bar = new THREE.Mesh(crossBarGeo, materials.graphiteMetal);
    bar.position.set(0, cy, 0.009);
    frontOutletGroup.add(bar);
  }

  upperAssemblyGroup.add(frontOutletGroup);

  // ------------------------------------------------------------------
  // 7. FRONT DIGITAL DISPLAY PANEL & STATUS LIGHTING
  // ------------------------------------------------------------------
  const displayGroup = new THREE.Group();
  displayGroup.name = 'AP01_FrontDigitalDisplay';
  displayGroup.position.set(0, AP01_DIM.displayCenterY, AP01_DIM.towerD / 2 - 0.001);

  // Machined outer bezel ring
  const dispFrameGeo = createBeveledFrameBox(
    geos,
    AP01_DIM.displayW + 0.024,
    AP01_DIM.displayH + 0.024,
    0.03,
    0.014,
    0.012,
  );
  const dispFrame = new THREE.Mesh(dispFrameGeo, materials.graphiteMetal);
  dispFrame.position.z = 0.001;
  displayGroup.add(dispFrame);

  // Recessed dark screen backplate with live dynamic CanvasTexture
  const screenGeo = trackGeo(
    geos,
    new THREE.PlaneGeometry(AP01_DIM.displayW - 0.008, AP01_DIM.displayH - 0.008),
  );
  const screenMesh = new THREE.Mesh(screenGeo, materials.displayScreen);
  screenMesh.position.z = 0.008;
  screenMesh.castShadow = false;
  displayGroup.add(screenMesh);

  // Flush optical smoked glass cover lens
  const glassGeo = trackGeo(
    geos,
    new THREE.PlaneGeometry(AP01_DIM.displayW, AP01_DIM.displayH),
  );
  const glassMesh = new THREE.Mesh(glassGeo, materials.smokedGlass);
  glassMesh.position.z = 0.014;
  glassMesh.renderOrder = 4;
  glassMesh.castShadow = false;
  displayGroup.add(glassMesh);

  // Subtle horizontal electric-blue status light bar beneath the display bezel
  const statusBarGeo = trackGeo(geos, new THREE.BoxGeometry(0.18, 0.007, 0.006));
  const statusBar = new THREE.Mesh(statusBarGeo, materials.blueGlowCore);
  statusBar.position.set(0, -(AP01_DIM.displayH / 2 + 0.028), 0.008);
  statusBar.castShadow = false;
  displayGroup.add(statusBar);

  upperAssemblyGroup.add(displayGroup);

  // ------------------------------------------------------------------
  // 8. REAR SERVICE PANEL & POWER RECESS (full 360° industrial fidelity)
  // ------------------------------------------------------------------
  const rearGroup = new THREE.Group();
  rearGroup.name = 'AP01_RearServicePanel';

  // Magnetic rear filter-door hairline outline
  const rearSeamGeo = createBeveledFrameBox(geos, 0.44, 0.78, 0.04, 0.008, 0.004);
  const rearSeam = new THREE.Mesh(rearSeamGeo, materials.darkTrim);
  rearSeam.position.set(0, 0.62, -(AP01_DIM.towerD / 2 + 0.001));
  rearSeam.rotation.y = Math.PI;
  lowerShellGroup.add(rearSeam);

  // Rear concept spec plate
  const specPlateGeo = trackGeo(geos, new THREE.PlaneGeometry(0.32, 0.2));
  const specPlate = new THREE.Mesh(specPlateGeo, materials.rearSpecPlate);
  specPlate.position.set(0, 0.52, -(AP01_DIM.towerD / 2 + 0.004));
  specPlate.rotation.y = Math.PI;
  lowerShellGroup.add(specPlate);

  // Recessed rear handle grip pocket near upper rear edge
  const handleFrameGeo = createBeveledFrameBox(geos, 0.24, 0.065, 0.024, 0.012, 0.009);
  const handleFrame = new THREE.Mesh(handleFrameGeo, materials.graphiteMetal);
  handleFrame.position.set(0, 1.94, -(AP01_DIM.towerD / 2));
  handleFrame.rotation.y = Math.PI;
  rearGroup.add(handleFrame);

  const handleCavityGeo = trackGeo(geos, new THREE.PlaneGeometry(0.21, 0.045));
  const handleCavity = new THREE.Mesh(handleCavityGeo, materials.cavityDark);
  handleCavity.position.set(0, 1.94, -(AP01_DIM.towerD / 2 + 0.003));
  handleCavity.rotation.y = Math.PI;
  rearGroup.add(handleCavity);

  // Lower rear power inlet recess
  const powerRecessGeo = trackGeo(geos, new THREE.BoxGeometry(0.08, 0.055, 0.012));
  const powerRecess = new THREE.Mesh(powerRecessGeo, materials.cavityDark);
  powerRecess.position.set(0, 0.19, -(AP01_DIM.towerD / 2 + 0.001));
  lowerShellGroup.add(powerRecess);

  upperAssemblyGroup.add(rearGroup);
  enableShadows(upperAssemblyGroup, true, true);
  outletLight.castShadow = false;
  screenMesh.castShadow = false;
  glassMesh.castShadow = false;
  statusBar.castShadow = false;
  root.add(upperAssemblyGroup);

  // ------------------------------------------------------------------
  // 9. TOP AIR OUTLET ASSEMBLY (translates higher +Y on explode)
  // ------------------------------------------------------------------
  const topOutletGroup = new THREE.Group();
  topOutletGroup.name = 'AP01_TopOutletAssembly';

  // Sculpted outer graphite beveled rim ring leaving deep center outlet cavity
  const topOuterShape = createHollowRoundedRectShape(
    AP01_DIM.towerW - 0.004,
    AP01_DIM.towerD - 0.004,
    AP01_DIM.cornerRadius,
    0.095,
  );
  const topOuterGeo = trackGeo(
    geos,
    extrudeVertical(topOuterShape, AP01_DIM.topCapHeight, {
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 5,
      curveSegments: 28,
    }),
  );
  const topOuterMesh = new THREE.Mesh(topOuterGeo, materials.graphiteMetal);
  topOuterMesh.position.y = AP01_DIM.topCapY;
  topOutletGroup.add(topOuterMesh);

  // Dark inner acoustic chamber floor beneath top outlet vanes
  const topChamberShape = createRoundedRectShape(
    AP01_DIM.towerW - 0.18,
    AP01_DIM.towerD - 0.18,
    AP01_DIM.cornerRadius - 0.075,
  );
  const topChamberGeo = trackGeo(
    geos,
    extrudeVertical(topChamberShape, 0.024, { bevelEnabled: false, curveSegments: 24 }),
  );
  const topChamberFloor = new THREE.Mesh(topChamberGeo, materials.cavityDark);
  topChamberFloor.position.y = AP01_DIM.topCapY + 0.022;
  topOutletGroup.add(topChamberFloor);

  // Recessed electric-blue illuminated crown perimeter ring
  const crownGlowShape = createHollowRoundedRectShape(
    AP01_DIM.towerW - 0.185,
    AP01_DIM.towerD - 0.185,
    AP01_DIM.cornerRadius - 0.072,
    0.016,
  );
  const crownGlowGeo = trackGeo(
    geos,
    extrudeVertical(crownGlowShape, 0.02, { bevelEnabled: false, curveSegments: 26 }),
  );
  const crownGlowMesh = new THREE.Mesh(crownGlowGeo, materials.blueGlowCore);
  crownGlowMesh.position.y = AP01_DIM.topCapY + 0.088;
  crownGlowMesh.castShadow = false;
  topOutletGroup.add(crownGlowMesh);

  // Frosted acrylic diffuser ring capping the crown light guide
  const crownDiffuserShape = createHollowRoundedRectShape(
    AP01_DIM.towerW - 0.17,
    AP01_DIM.towerD - 0.17,
    AP01_DIM.cornerRadius - 0.068,
    0.026,
  );
  const crownDiffuserGeo = trackGeo(
    geos,
    extrudeVertical(crownDiffuserShape, 0.012, {
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 26,
    }),
  );
  const crownDiffuserMesh = new THREE.Mesh(crownDiffuserGeo, materials.blueDiffuser);
  crownDiffuserMesh.position.y = AP01_DIM.topCapY + 0.104;
  crownDiffuserMesh.renderOrder = 3;
  crownDiffuserMesh.castShadow = false;
  topOutletGroup.add(crownDiffuserMesh);

  // Precision parallel top outlet airfoil louvers (InstancedMesh)
  const topSlatCount = 17;
  const topSlatGeo = trackGeo(
    geos,
    createAirfoilBladeGeometry(AP01_DIM.towerD - 0.21, 0.026, 0.006),
  );
  topSlatGeo.rotateX(Math.PI / 2); // span across Z depth
  const topSlats = new THREE.InstancedMesh(topSlatGeo, materials.darkTrim, topSlatCount);
  topSlats.castShadow = true;
  topSlats.receiveShadow = true;
  const topSpanX = AP01_DIM.towerW - 0.28;
  for (let i = 0; i < topSlatCount; i++) {
    const t = i / (topSlatCount - 1);
    const tx = -topSpanX / 2 + t * topSpanX;
    // Slight arc taper matching the inner rounded corner width
    const edgeFactor = Math.abs(t - 0.5) * 2;
    const lenScale = 1 - Math.pow(edgeFactor, 3.2) * 0.22;
    dummy.position.set(tx, AP01_DIM.topCapY + 0.072, 0);
    dummy.rotation.set(0, 0, -0.18);
    dummy.scale.set(1, 1, lenScale);
    dummy.updateMatrix();
    topSlats.setMatrixAt(i, dummy.matrix);
  }
  topSlats.instanceMatrix.needsUpdate = true;
  topSlats.computeBoundingSphere();
  topOutletGroup.add(topSlats);

  // Sleek central crown bar bridging the top outlet assembly
  const centerBridgeShape = createRoundedRectShape(0.24, 0.075, 0.032);
  const centerBridgeGeo = trackGeo(
    geos,
    extrudeVertical(centerBridgeShape, 0.022, {
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 16,
    }),
  );
  const centerBridge = new THREE.Mesh(centerBridgeGeo, materials.matteBodyUpper);
  centerBridge.position.y = AP01_DIM.topCapY + 0.088;
  topOutletGroup.add(centerBridge);

  // Subtle cyan center hairline power-indicator slit on crown bridge
  const crownLineGeo = trackGeo(geos, new THREE.BoxGeometry(0.11, 0.004, 0.006));
  const crownLine = new THREE.Mesh(crownLineGeo, materials.cyanAccentLine);
  crownLine.position.y = AP01_DIM.topCapY + 0.111;
  crownLine.castShadow = false;
  topOutletGroup.add(crownLine);

  enableShadows(topOutletGroup, true, true);
  crownGlowMesh.castShadow = false;
  crownDiffuserMesh.castShadow = false;
  crownLine.castShadow = false;
  root.add(topOutletGroup);

  // ------------------------------------------------------------------
  // 10. OPTIONAL LAMINAR AIRFLOW GUIDE RIBBONS
  // ------------------------------------------------------------------
  const airflowGroup = new THREE.Group();
  airflowGroup.name = 'AP01_AirflowGuides';
  airflowGroup.visible = false;

  const curves = createAirflowCurves();
  for (const curve of curves) {
    const tubeGeo = trackGeo(geos, new THREE.TubeGeometry(curve, 28, 0.0055, 6, false));
    const ribbon = new THREE.Mesh(tubeGeo, materials.airflowRibbon);
    ribbon.castShadow = false;
    ribbon.receiveShadow = false;
    airflowGroup.add(ribbon);
  }
  root.add(airflowGroup);

  // Apply initial state
  materials.updateDisplay(currentMode, currentFanLevel);
  materials.updateLightingState(currentMode, currentFanLevel);

  const setMode = (mode: AerovexOperatingModeId, fanLevel: 1 | 2 | 3) => {
    currentMode = mode;
    currentFanLevel = fanLevel;
    materials.updateDisplay(mode, fanLevel);
    materials.updateLightingState(mode, fanLevel);
  };

  const setExploded = (amount: number) => {
    const e = THREE.MathUtils.clamp(amount, 0, 1);

    // Reveal internal 3-stage filter stack and gently shift parts without overlap
    internalGroup.visible = e > 0.008;

    upperAssemblyGroup.position.y = e * 0.82;
    topOutletGroup.position.y = e * 1.12;

    leftIntakeGroup.position.x = -e * 0.46;
    rightIntakeGroup.position.x = e * 0.46;

    // Fan out the conceptual 3-stage filter stack cleanly so every layer reads clearly
    impellerGroup.position.y = 0.24 + e * 0.08;
    carbonGroup.position.y = 0.44 + e * 0.14;
    carbonGroup.position.x = -e * 0.02;

    hepaGroup.position.y = 0.44 + e * 0.42;
    hepaGroup.position.x = e * 0.28;

    preFilterGroup.position.y = 0.44 + e * 0.24;
    preFilterGroup.position.x = -e * 0.36;
  };

  const setAirflowVisible = (visible: boolean) => {
    airflowGroup.visible = visible;
  };

  const spinImpeller = (deltaSec: number, active: boolean) => {
    if (!active || !internalGroup.visible) return;
    const speedRad =
      currentMode === 'sleep'
        ? 1.4
        : currentMode === 'auto'
          ? 2.8
          : 1.8 + currentFanLevel * 1.4;
    impellerGroup.rotation.y += deltaSec * speedRad;
  };

  const dispose = () => {
    for (const g of geos) g.dispose();
    materials.dispose();
  };

  return {
    root,
    materials,
    setMode,
    setExploded,
    setAirflowVisible,
    spinImpeller,
    dispose,
  };
}
