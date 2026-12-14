import * as THREE from 'three';

/**
 * Chamfered T-slot aluminium extrusion profile centered at XY=(0,0), extruded along +Z then centered.
 */
export function createAluminumExtrusionGeo(
  width: number,
  length: number,
): THREE.ExtrudeGeometry {
  const half = width / 2;
  const grooveHalf = width * 0.16;
  const grooveDepth = width * 0.14;
  const chamfer = width * 0.1;

  const shape = new THREE.Shape();
  shape.moveTo(-half + chamfer, -half);
  shape.lineTo(-grooveHalf, -half);
  shape.lineTo(-grooveHalf, -half + grooveDepth);
  shape.lineTo(grooveHalf, -half + grooveDepth);
  shape.lineTo(grooveHalf, -half);
  shape.lineTo(half - chamfer, -half);
  shape.lineTo(half, -half + chamfer);

  shape.lineTo(half, -grooveHalf);
  shape.lineTo(half - grooveDepth, -grooveHalf);
  shape.lineTo(half - grooveDepth, grooveHalf);
  shape.lineTo(half, grooveHalf);
  shape.lineTo(half, half - chamfer);
  shape.lineTo(half - chamfer, half);

  shape.lineTo(grooveHalf, half);
  shape.lineTo(grooveHalf, half - grooveDepth);
  shape.lineTo(-grooveHalf, half - grooveDepth);
  shape.lineTo(-grooveHalf, half);
  shape.lineTo(-half + chamfer, half);
  shape.lineTo(-half, half - chamfer);

  shape.lineTo(-half, grooveHalf);
  shape.lineTo(-half + grooveDepth, grooveHalf);
  shape.lineTo(-half + grooveDepth, -grooveHalf);
  shape.lineTo(-half, -grooveHalf);
  shape.lineTo(-half, -half + chamfer);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: false,
    steps: 1,
  });
  geo.center();
  return geo;
}

/**
 * Hexagonal structural deck ring (flat-capped hexagon with circular central aperture).
 */
export function createHexDeckWithHoleGeo(
  hexRadius: number,
  holeRadius: number,
  thickness: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    const x = Math.cos(a) * hexRadius;
    const y = Math.sin(a) * hexRadius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  if (holeRadius > 0.01) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 36,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Circular downward-tapering upper funnel-shaped waste input assembly.
 * Top rim sits flush with upper frame; chute tapers down toward the sensor bore.
 */
export function createInputFunnelGeo(
  topRadius: number,
  throatRadius: number,
  funnelHeight: number,
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(throatRadius, 0),
    new THREE.Vector2(throatRadius, 0.06),
    new THREE.Vector2(throatRadius + (topRadius - throatRadius) * 0.26, funnelHeight * 0.34),
    new THREE.Vector2(topRadius - 0.025, funnelHeight * 0.88),
    new THREE.Vector2(topRadius, funnelHeight * 0.96),
    new THREE.Vector2(topRadius, funnelHeight),
    new THREE.Vector2(topRadius - 0.018, funnelHeight),
    new THREE.Vector2(topRadius - 0.04, funnelHeight * 0.9),
    new THREE.Vector2(throatRadius + (topRadius - throatRadius) * 0.24 - 0.014, funnelHeight * 0.34),
    new THREE.Vector2(throatRadius - 0.014, 0.06),
    new THREE.Vector2(throatRadius - 0.014, 0),
  ];

  const geo = new THREE.LatheGeometry(points, 48);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Hollow annular ring housing for the Fixed Integrated Sensor Hub.
 */
export function createHollowRingHousingGeo(
  outerRadius: number,
  innerRadius: number,
  height: number,
): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  outer.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const bore = new THREE.Path();
  bore.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  outer.holes.push(bore);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 40,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Extruded toothed spur gear for stepper motor / carousel drive shaft assembly.
 */
export function createSpurGearGeo(
  pitchRadius: number,
  teeth: number,
  thickness: number,
  boreRadius: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const toothHeight = Math.min(0.015, (Math.PI * pitchRadius) / teeth);
  const outerR = pitchRadius + toothHeight * 0.55;
  const rootR = pitchRadius - toothHeight * 0.45;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.7;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  if (boreRadius > 0.005) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Helper tracing a radial sector wedge centered on angle 0.
 */
function buildSectorPath(
  innerR: number,
  outerR: number,
  halfAngle: number,
  arcSegments = 14,
): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i <= arcSegments; i += 1) {
    const a = -halfAngle + (i / arcSegments) * (halfAngle * 2);
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = arcSegments; i >= 0; i -= 1) {
    const a = -halfAngle + (i / arcSegments) * (halfAngle * 2);
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  shape.closePath();
  return shape;
}

/**
 * Hollow 72-degree radial sector PVC bin walls + solid sector floor + top rim collar.
 */
export function createRadialSectorBinGeos(
  innerR: number,
  outerR: number,
  height: number,
  halfAngle: number,
): {
  wallGeo: THREE.ExtrudeGeometry;
  floorGeo: THREE.ExtrudeGeometry;
  rimGeo: THREE.ExtrudeGeometry;
} {
  const wallThick = 0.013;
  const innerWallAngle = halfAngle * 0.85;

  // Hollow wall extrusion
  const outerShape = buildSectorPath(innerR, outerR, halfAngle);
  const innerHole = buildSectorPath(innerR + wallThick, outerR - wallThick, innerWallAngle);
  outerShape.holes.push(innerHole);

  const wallGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: height - 0.018,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  wallGeo.rotateX(-Math.PI / 2);

  // Solid base floor
  const floorShape = buildSectorPath(innerR, outerR, halfAngle);
  const floorGeo = new THREE.ExtrudeGeometry(floorShape, {
    depth: 0.018,
    bevelEnabled: false,
  });
  floorGeo.rotateX(-Math.PI / 2);

  // Top rim trim band
  const rimOuter = buildSectorPath(innerR - 0.004, outerR + 0.005, halfAngle + 0.012);
  const rimInner = buildSectorPath(innerR + wallThick, outerR - wallThick, innerWallAngle);
  rimOuter.holes.push(rimInner);

  const rimGeo = new THREE.ExtrudeGeometry(rimOuter, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  rimGeo.rotateX(-Math.PI / 2);

  return { wallGeo, floorGeo, rimGeo };
}
