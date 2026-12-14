import * as THREE from 'three';

/**
 * Shared dimensional constants for the AEROVEX AP-01 conceptual vertical tower.
 * Units are normalized studio meters (total height ~2.28, grounded flush at y = 0).
 */
export const AP01_DIM = {
  footHeight: 0.022,
  basePlateY: 0.022,
  basePlateHeight: 0.044,
  baseGlowY: 0.068,
  baseGlowHeight: 0.016,
  baseCollarY: 0.084,
  baseCollarHeight: 0.044,

  towerW: 0.84,
  towerD: 0.58,
  cornerRadius: 0.165,

  lowerShellY: 0.128,
  lowerShellHeight: 0.98,
  seamGap: 0.018,

  upperShellY: 1.126,
  upperShellHeight: 1.03,

  topCapY: 2.156,
  topCapHeight: 0.124,

  // Total height = 2.280
  totalHeight: 2.28,

  // Front vertical outlet grille (upper section)
  frontOutletCenterY: 1.69,
  frontOutletW: 0.44,
  frontOutletH: 0.62,

  // Front smoked glass display panel (below outlet grille)
  displayCenterY: 1.26,
  displayW: 0.42,
  displayH: 0.21,

  // Side intake grille openings
  sideIntakeCenterY: 0.62,
  sideIntakeD: 0.22,
  sideIntakeH: 0.72,
} as const;

/**
 * Creates a smooth rectangular-cylindrical ("squircle") 2D profile with generous
 * rounded corners so the vertical tower reads as sculpted industrial hardware,
 * never a sharp rectangular box.
 */
export function createRoundedRectShape(
  width: number,
  depth: number,
  radius: number,
): THREE.Shape {
  const w = width / 2;
  const h = depth / 2;
  const r = Math.min(radius, w * 0.98, h * 0.98);
  // Subtle superellipse tension factor via cubic Bezier tangents for smoother curvature continuity
  const k = 0.5522847498;
  const c = r * k;

  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.bezierCurveTo(w - r + c, -h, w, -h + r - c, w, -h + r);
  shape.lineTo(w, h - r);
  shape.bezierCurveTo(w, h - r + c, w - r + c, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.bezierCurveTo(-w + r - c, h, -w, h - r + c, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.bezierCurveTo(-w, -h + r - c, -w + r - c, -h, -w + r, -h);
  return shape;
}

/**
 * Creates a hollow rounded-rectangle frame path (for recessed grilles, outlet shrouds,
 * top crown collar, and light-guide perimeter bezels).
 */
export function createHollowRoundedRectShape(
  outerW: number,
  outerD: number,
  outerR: number,
  wall: number,
): THREE.Shape {
  const outer = createRoundedRectShape(outerW, outerD, outerR);
  const innerW = Math.max(0.02, outerW - wall * 2);
  const innerD = Math.max(0.02, outerD - wall * 2);
  const innerR = Math.max(0.01, outerR - wall);
  const innerShape = createRoundedRectShape(innerW, innerD, innerR);

  const hole = new THREE.Path(innerShape.getPoints(32).reverse());
  outer.holes.push(hole);
  return outer;
}

/**
 * Extrudes a 2D shape vertically along +Y starting at y = 0 up to y = height,
 * keeping pivot bottom-center aligned with world Y.
 */
export function extrudeVertical(
  shape: THREE.Shape,
  height: number,
  options?: {
    bevelEnabled?: boolean;
    bevelThickness?: number;
    bevelSize?: number;
    bevelSegments?: number;
    curveSegments?: number;
  },
): THREE.BufferGeometry {
  const bevelEnabled = options?.bevelEnabled ?? true;
  const bevelThickness = bevelEnabled ? (options?.bevelThickness ?? 0.016) : 0;
  const bevelSize = bevelEnabled ? (options?.bevelSize ?? 0.014) : 0;
  const depth = Math.max(0.004, height - bevelThickness * 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled,
    bevelThickness,
    bevelSize,
    bevelSegments: options?.bevelSegments ?? 5,
    curveSegments: options?.curveSegments ?? 24,
    steps: 1,
  });

  // Rotate so extrusion depth runs along +Y (shape XY becomes world XZ)
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelThickness, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a vertically aligned star-pleated HEPA-type filter cartridge geometry
 * so exploded / cutaway inspection reveals authentic pleated industrial media.
 */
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
  const holeR = Math.max(0.04, innerR - 0.018);
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const x = Math.cos(a) * holeR;
    const y = Math.sin(a) * holeR;
    if (i === 0) hole.moveTo(x, y);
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

/**
 * Creates a single sleek airfoil-profile vane blade for outlet/intake louvers.
 */
export function createAirfoilBladeGeometry(
  length: number,
  chord: number,
  thickness: number,
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(thickness, chord, thickness * 0.45);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: Math.min(0.002, length * 0.02),
    bevelSize: Math.min(0.0015, thickness * 0.12),
    bevelSegments: 2,
    curveSegments: 6,
  });
  // Center along Z then map height along Y
  geo.translate(0, 0, -length / 2);
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a curved centrifugal blower blade for the internal lower fan assembly.
 */
export function createCurvedImpellerBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0.055, -0.008);
  shape.quadraticCurveTo(0.115, 0.028, 0.17, 0.068);
  shape.lineTo(0.164, 0.078);
  shape.quadraticCurveTo(0.108, 0.04, 0.05, 0.004);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates graceful laminar airflow guide tubes sweeping into the side intake grilles
 * and curving smoothly up out of the front and top outlets.
 */
export function createAirflowCurves(): THREE.CatmullRomCurve3[] {
  const curves: THREE.CatmullRomCurve3[] = [];

  // Side intakes (symmetrical left/right)
  for (const side of [-1, 1]) {
    for (const dy of [-0.22, 0, 0.22]) {
      curves.push(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.88, AP01_DIM.sideIntakeCenterY + dy - 0.08, 0.12),
          new THREE.Vector3(side * 0.68, AP01_DIM.sideIntakeCenterY + dy - 0.02, 0.06),
          new THREE.Vector3(side * 0.48, AP01_DIM.sideIntakeCenterY + dy, 0),
        ]),
      );
    }
  }

  // Front vertical outlet gentle forward-upward sweep
  for (const dx of [-0.14, 0, 0.14]) {
    curves.push(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(dx, AP01_DIM.frontOutletCenterY - 0.05, 0.28),
        new THREE.Vector3(dx * 1.15, AP01_DIM.frontOutletCenterY + 0.1, 0.49),
        new THREE.Vector3(dx * 1.32, AP01_DIM.frontOutletCenterY + 0.38, 0.62),
      ]),
    );
  }

  // Top outlet upward laminar plume
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rx = Math.cos(angle);
    const rz = Math.sin(angle);
    curves.push(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx * 0.14, AP01_DIM.totalHeight + 0.01, rz * 0.1),
        new THREE.Vector3(rx * 0.18, AP01_DIM.totalHeight + 0.24, rz * 0.12),
        new THREE.Vector3(rx * 0.25, AP01_DIM.totalHeight + 0.48, rz * 0.18),
      ]),
    );
  }

  return curves;
}
