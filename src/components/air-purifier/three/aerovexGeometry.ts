import * as THREE from 'three';

/**
 * Dimensional constants for the AeroSentinel Hexagonal Tabletop Tower Blueprint.
 * Exact scale: 1.000 studio unit = 100.0 mm (0.010 units = 1.0 mm).
 * Grounded flush on y = 0.000; peak height = 2.200 units (220.0 mm).
 *
 * Verified blueprint values:
 *   - Overall height: 220.0 mm (2.200)
 *   - Tower width (corner-to-corner): 65.0 mm (0.650 -> hexRadius = 0.325)
 *   - Heavy Base Mounting Flange: 85.0 mm x 95.0 mm (0.850 x 0.950)
 * All secondary section heights & thicknesses are proportionally estimated
 * from the Isometric Cutaway, Top-Down View, and Cross-Section View.
 */
export const AP01_DIM = {
  // Base Mounting Flange (85mm x 95mm verified footprint, 6.5mm estimated height)
  baseFlangeY: 0.0,
  baseFlangeH: 0.065,
  baseFlangeW: 0.85,
  baseFlangeD: 0.95,

  // Main Hexagonal Enclosure (65mm corner-to-corner width, 56.3mm flat-to-flat depth)
  hexRadius: 0.325,
  wallThickness: 0.028, // ~2.8 mm estimated wall thickness
  hexInnerR: 0.297,
  towerW: 0.65,
  towerD: 0.563,

  // Lower Air Intake Band (5 horizontal slats per face)
  intakeY: 0.065,
  intakeH: 0.27,

  // Internal Updated Stack Sequence (Inlet Fan 1 -> HEPA 1 -> Booster Fan 2 -> HEPA 2)
  fan1Y: 0.355,
  hepa1Y: 0.54,
  fan2Y: 0.835,
  hepa2Y: 1.02,
  fanFrameW: 0.38, // 38 mm square frame (max corner extent 24.96 mm inside 25.40 mm panel inner apothem)
  fanFrameH: 0.14, // 14 mm frame height
  hepaR: 0.245, // 49 mm Ø cylindrical pleated HEPA disc
  hepaH: 0.25, // 25 mm disc height

  // Upper Clean Air Exhaust Band (8 horizontal slats per face)
  exhaustY: 1.31,
  exhaustH: 0.41,

  // Solid Electronics Partition & Top-Level Slim AI Controller Compartment
  partitionY: 1.72,
  partitionH: 0.03,
  controllerY: 1.75,
  controllerH: 0.32,

  // Angled Solar Panel Cap (overhanging 69mm hex rim + wedge pedestal + 5V panel -> 220mm peak)
  topCapY: 2.07,
  topCapRimH: 0.044,
  topCapH: 0.13,
  capOverhangR: 0.345,
  totalHeight: 2.2,

  // Alignment references
  sideIntakeCenterY: 0.2,
  frontOutletCenterY: 1.515,
  displayCenterY: 1.91,
} as const;

/** Regular hexagon 2D shape oriented with vertices at 12 & 6 o'clock (Top-Down View). */
export function createHexagonShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Chamfered 4-lobed diamond/rectangular base mounting flange (85mm x 95mm)
 * with 4 circular bolt holes at 12, 3, 6, 9 o'clock matching Top-Down & Isometric views.
 */
export function createBaseFlangeShape(width: number, depth: number): THREE.Shape {
  const hx = width / 2; // 0.425 (42.5 mm)
  const hz = depth / 2; // 0.475 (47.5 mm)
  const ear = 0.082; // rounded cardinal mounting ears around bolt holes

  const shape = new THREE.Shape();
  shape.moveTo(-ear, hz);
  shape.quadraticCurveTo(0, hz + 0.015, ear, hz);
  shape.lineTo(hx, ear);
  shape.quadraticCurveTo(hx + 0.015, 0, hx, -ear);
  shape.lineTo(ear, -hz);
  shape.quadraticCurveTo(0, -hz - 0.015, -ear, -hz);
  shape.lineTo(-hx, -ear);
  shape.quadraticCurveTo(-hx - 0.015, 0, -hx, ear);
  shape.closePath();

  // Four actual through-cut bolt holes at 12, 3, 6, 9 o'clock
  const holePositions: Array<[number, number]> = [
    [0, hz - 0.072],
    [0, -hz + 0.072],
    [-hx + 0.07, 0],
    [hx - 0.07, 0],
  ];
  const boltR = 0.024; // ~4.8 mm Ø bolt hole
  for (const [bx, by] of holePositions) {
    const hole = new THREE.Path();
    for (let i = 24; i >= 0; i--) {
      const a = (i / 24) * Math.PI * 2;
      const x = bx + Math.cos(a) * boltR;
      const y = by + Math.sin(a) * boltR;
      if (i === 24) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

/** Hollow hexagon 2D ring for structural walls, vent collars, and stepped internal ledges. */
export function createHollowHexagonShape(
  outerRadius: number,
  wallThickness: number,
): THREE.Shape {
  const outer = createHexagonShape(outerRadius);
  const innerRadius = Math.max(0.04, outerRadius - wallThickness);
  const hole = new THREE.Path();
  for (let i = 5; i >= 0; i--) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * innerRadius;
    const y = Math.sin(angle) * innerRadius;
    if (i === 5) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  outer.holes.push(hole);
  return outer;
}

/** Extrudes a 2D shape vertically along +Y starting at y = 0. */
export function extrudeVertical(
  shape: THREE.Shape,
  height: number,
  options?: {
    bevelEnabled?: boolean;
    bevelThickness?: number;
    bevelSize?: number;
    bevelSegments?: number;
  },
): THREE.BufferGeometry {
  const bevelEnabled = options?.bevelEnabled ?? false;
  const bevelThickness = bevelEnabled ? (options?.bevelThickness ?? 0.005) : 0;
  const bevelSize = bevelEnabled ? (options?.bevelSize ?? 0.005) : 0;
  const depth = Math.max(0.004, height - bevelThickness * 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled,
    bevelThickness,
    bevelSize,
    bevelSegments: options?.bevelSegments ?? 2,
    curveSegments: 12,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelThickness, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Wedge pedestal supporting the tilted 5V solar panel frame flush against the top cap deck
 * with zero air gap (matches Cross-Section & Isometric upper profile).
 */
export function createSolarWedgePedestalGeometry(
  widthX: number,
  depthZ: number,
  lowHeight: number,
  highHeight: number,
): THREE.BufferGeometry {
  const hz = depthZ / 2;
  const profile = new THREE.Shape();
  profile.moveTo(-hz, 0);
  profile.lineTo(hz, 0);
  profile.lineTo(hz, lowHeight);
  profile.lineTo(-hz, highHeight);
  profile.closePath();

  const geo = new THREE.ExtrudeGeometry(profile, {
    depth: widthX,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    steps: 1,
  });
  // Extrude runs along +Z (0..widthX); rotate -PI/2 around Y so profile X(-hz..hz) aligns along +Z
  // (highHeight at rear -Z, lowHeight at front +Z) and X spans (-widthX..0).
  geo.rotateY(-Math.PI / 2);
  // Center along X and lift +0.004 in Y so the beveled base rests flush at y = 0.
  geo.translate(widthX / 2, 0.004, 0);
  geo.computeVertexNormals();
  return geo;
}

/** Star-pleated cylindrical H13 HEPA disc matching the blueprint cutaway texture. */
export function createPleatedCylinderGeometry(
  innerR: number,
  outerR: number,
  height: number,
  pleatCount = 44,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const totalPts = pleatCount * 2;
  for (let i = 0; i < totalPts; i++) {
    const a = (i / totalPts) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  const coreR = Math.max(0.045, innerR * 0.42);
  for (let i = 48; i >= 0; i--) {
    const a = (i / 48) * Math.PI * 2;
    const x = Math.cos(a) * coreR;
    const y = Math.sin(a) * coreR;
    if (i === 48) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Square-cornered mounting frame for Inlet Fan 1 & Booster Fan 2 inside the hex cavity. */
export function createAxialFanFrameGeometry(
  size: number,
  boreRadius: number,
  thickness: number,
): THREE.BufferGeometry {
  const h = size / 2;
  const r = 0.038;
  const shape = new THREE.Shape();
  shape.moveTo(-h + r, -h);
  shape.lineTo(h - r, -h);
  shape.quadraticCurveTo(h, -h, h, -h + r);
  shape.lineTo(h, h - r);
  shape.quadraticCurveTo(h, h, h - r, h);
  shape.lineTo(-h + r, h);
  shape.quadraticCurveTo(-h, h, -h, h - r);
  shape.lineTo(-h, -h + r);
  shape.quadraticCurveTo(-h, -h, -h + r, -h);

  const bore = new THREE.Path();
  for (let i = 36; i >= 0; i--) {
    const a = (i / 36) * Math.PI * 2;
    const x = Math.cos(a) * boreRadius;
    const y = Math.sin(a) * boreRadius;
    if (i === 36) bore.moveTo(x, y);
    else bore.lineTo(x, y);
  }
  shape.holes.push(bore);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Single axial fan blade pitched cleanly for upward vertical flow. */
export function createAxialFanBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0.028, -0.011);
  shape.quadraticCurveTo(0.098, -0.022, 0.174, -0.005);
  shape.lineTo(0.17, 0.024);
  shape.quadraticCurveTo(0.094, 0.03, 0.028, 0.012);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.007,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2 + 0.34);
  geo.computeVertexNormals();
  return geo;
}

/** Laminar cross-section airflow guide curves matching the blueprint Updated Stack Sequence. */
export function createAirflowCurves(): THREE.CatmullRomCurve3[] {
  const curves: THREE.CatmullRomCurve3[] = [];
  for (const side of [-1, 1]) {
    curves.push(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.56, 0.2, 0),
        new THREE.Vector3(side * 0.3, 0.2, 0),
        new THREE.Vector3(side * 0.12, 0.31, 0),
        new THREE.Vector3(side * 0.1, 0.68, 0),
        new THREE.Vector3(side * 0.1, 1.16, 0),
        new THREE.Vector3(side * 0.13, 1.5, 0),
        new THREE.Vector3(side * 0.56, 1.515, 0),
      ]),
    );
  }
  return curves;
}
