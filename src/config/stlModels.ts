export type StlProductKey = 'waste-sorter' | 'air-purifier';

export type StlModelUnit = 'mm' | 'cm' | 'm';

export type StlUpAxis = 'Z' | 'Y';

export type WasteSorterSubsystemId =
  | 'frame'
  | 'rods_panels'
  | 'hopper'
  | 'carousel'
  | 'shaft'
  | 'gearbox'
  | 'linkage'
  | 'unidentified';

export interface WasteSorterSubsystemDef {
  id: WasteSorterSubsystemId;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
}

export const WASTE_SORTER_SUBSYSTEMS: readonly WasteSorterSubsystemDef[] = [
  {
    id: 'frame',
    label: 'Hexagonal Frame & Enclosure',
    shortLabel: 'Frame',
    color: '#6e7c85',
    description:
      'Hexagonal base, connector ring, and upper rim forming the 250.00 × 216.51 × 450.00 mm structural frame tiers.',
  },
  {
    id: 'rods_panels',
    label: 'Structural Rods & Panels',
    shortLabel: 'Rods & Panels',
    color: '#5fa891',
    description:
      '18 × Ø10.00 mm corner rods plus 12 enclosure panels (3 fixed lower, 3 lower door, 6 upper; 6.50 mm thick). Material not specified in CAD geometry.',
  },
  {
    id: 'hopper',
    label: 'Hopper & Trapdoor',
    shortLabel: 'Hopper',
    color: '#73b3a2',
    description:
      'Upper input hopper and hinged trapdoor. Servo actuator and mounts are not included in the current CAD assembly.',
  },
  {
    id: 'carousel',
    label: 'Carousel Platform & Four Bins',
    shortLabel: 'Carousel & Bins',
    color: '#46b980',
    description:
      'Circular Ø184.00 mm platform carrying 4 identical 84°-span sector bins (255.00 mm tall): labelled Bin 1–Bin 4 (waste categories to be confirmed).',
  },
  {
    id: 'shaft',
    label: 'Central Shaft Assembly',
    shortLabel: 'Shaft',
    color: '#95a5b2',
    description:
      'Three-part Ø16.00 mm central vertical shaft stack (Lower, Middle, and Upper segments, with a Ø39.00 mm integral gear flange on the upper segment).',
  },
  {
    id: 'gearbox',
    label: 'Top-Mounted Gear Train',
    shortLabel: 'Gearbox',
    color: '#c9a66b',
    description:
      'Top-mounted gear tray with motor pinion (Ø14 mm, Ø4 mm bore), compound gear A (Ø20/29 mm), and compound gear B (Ø21/36.25 mm) driving the upper shaft gear flange. Motor not included in the CAD assembly.',
  },
  {
    id: 'linkage',
    label: 'Linkage & Hinge Components',
    shortLabel: 'Linkage & Hinge',
    color: '#cbd5dc',
    description:
      'Tilted trapdoor link bar (~29° X-tilt) and 3.00 × 49.00 mm hinge pin (re-aligned from off-origin CAD export).',
  },
  {
    id: 'unidentified',
    label: 'Unidentified Part',
    shortLabel: 'Unidentified',
    color: '#b07e6c',
    description:
      'Lower pivot pin (18.00 × 15.59 × 18.35 mm) located beneath platform center (Z = 6.15–24.50 mm). Exact mechanical role and mating hardware are unconfirmed.',
  },
] as const;

export interface StlMaterialConfig {
  color: string;
  metalness?: number;
  roughness?: number;
  opacity?: number;
  transparent?: boolean;
  doubleSide?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
}

/** 3x3 row-major rotation matrix in original CAD coordinates. */
export type Mat3Tuple = readonly [
  number, number, number,
  number, number, number,
  number, number, number,
];

export interface StlPartConfig {
  /** Stable identifier for selection, highlighting, and inspection. */
  id: string;
  /** Logical component group key (e.g. 'bin_x4') so all instances share info/selection. */
  groupId?: string;
  /** Subsystem classification for filtering and color-coding. */
  subsystem?: WasteSorterSubsystemId;
  /** Display label shown in component lists. */
  label: string;
  /** Relative filename inside public/models/ (exact original filename). */
  file: string;
  /** Toggle individual parts without deleting their entry. */
  enabled?: boolean;
  /** Source CAD units used to convert geometry into Three.js meters. */
  unit?: StlModelUnit;
  /** Source CAD vertical axis ('Z' rotates -90 deg on X to match Three.js Y-up). */
  upAxis?: StlUpAxis;
  /** Center this part's geometry around the local origin. Defaults to false. */
  center?: boolean;
  /** Position offset in original CAD Z-up units (mm when unit='mm'). */
  cadPosition?: readonly [number, number, number];
  /** Exact 3x3 rotation matrix in original CAD Z-up space. */
  cadRotationMatrix?: Mat3Tuple;
  /** Additional Euler rotation offset in degrees [x, y, z] in Three.js space (legacy). */
  rotationDeg?: readonly [number, number, number];
  /** Position offset in Three.js Y-up scene units (legacy). */
  position?: readonly [number, number, number];
  /** Uniform scale multiplier applied after unit conversion. */
  scale?: number;
  /** Offset [x, y, z] in original CAD Z-up units (mm) applied when exploded view is at 100%. */
  cadExplodedOffset?: readonly [number, number, number];
  /** Offset [x, y, z] in Three.js Y-up scene units (legacy). */
  explodedOffset?: readonly [number, number, number];
  /** Verified dimensions text derived strictly from STL bounding box / mesh. */
  verifiedDims?: string;
  /** Honest engineering status label. */
  status?: 'VERIFIED CAD' | 'UNIDENTIFIED ROLE' | 'COMBINED ASSEMBLY';
  /** Verified notes strictly supported by STL geometry. */
  notes?: string;
  /** Explicit unknown / missing engineering details not included in the STL repository. */
  unknownNotes?: string;
  /** Physically based material styling for this STL part. */
  material: StlMaterialConfig;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export interface StlProductModelConfig {
  product: StlProductKey;
  /** Keep false until the original engineering STL files exist in public/models/. */
  enabled: boolean;
  /** Shared default unit for parts in this product assembly. */
  defaultUnit: StlModelUnit;
  /** Shared default CAD up-axis for parts in this product assembly. */
  defaultUpAxis: StlUpAxis;
  /** Optional target max dimension (in scene units) to uniformly normalize the entire loaded assembly. */
  targetMaxDimension?: number;
  /** Ground the complete loaded assembly so its bounding-box min.y rests flush on y = 0. */
  restOnFloor?: boolean;
  /** Optional combined reference assembly STL filename inside public/models/. */
  assemblyPreviewFile?: string;
  /** Ordered list of original STL parts/instances to load from public/models/. */
  parts: StlPartConfig[];
}

export const STL_MODELS_BASE_URL = '/models';

/** Exact verified repository metadata (no invented specs). */
export const WASTE_SORTER_VERIFIED_FACTS = {
  repoUrl: 'https://github.com/chhabrauday21-ops/waste-bin-3d-model-files',
  commitSha: '9e82d56',
  fileCount: 24,
  individualFileCount: 23,
  instanceCount: 50,
  units: 'mm',
  upAxis: 'Z',
  widthXmm: 250.0,
  widthYmm: 216.51,
  heightZmm: 450.0,
  platformDiameterMm: 184.0,
  binCount: 4,
  binSpanDeg: 84.0,
  binHeightMm: 255.0,
  shaftDiameterMm: 16.0,
  rodDiameterMm: 10.0,
  panelThicknessMm: 6.5,
  hingePinDimsMm: '3.00 × 49.00 × 3.00',
  assemblyPreviewTris: 28032,
  singleInstancesTrisSum: 27960,
  unexplainedTrisDelta: 72,
  motorPinionOdMm: 14.0,
  motorPinionBoreMm: 4.0,
  compoundGearAOdMm: '20.00 / 29.00',
  compoundGearBOdMm: '21.00 / 36.25',
  compoundGearBoreMm: 8.8,
  centerShaftGearFlangeOdMm: 39.0,
} as const;

const DEG = Math.PI / 180;

function rotZ(deg: number): Mat3Tuple {
  const r = deg * DEG;
  const c = Number(Math.cos(r).toFixed(6));
  const s = Number(Math.sin(r).toFixed(6));
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

const IDENTITY: Mat3Tuple = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const FLIP_X_180: Mat3Tuple = [1, 0, 0, 0, -1, 0, 0, 0, -1];
// link_bar.stl verified exact tilt: rotX(-29 deg)
const LINK_BAR_ROT: Mat3Tuple = [1, 0, 0, 0, 0.87462, 0.48481, 0, -0.48481, 0.87462];
// hinge_pin 3mm.stl verified transform mapping off-origin (342.7, 9.8, -354.0) to X[-24.5,24.5], Y[-35.8,-32.8], Z[318.2,321.2]
const HINGE_PIN_ROT: Mat3Tuple = [0, 1, 0, 0, 0, 1, 1, 0, 0];

// Panel matrices matched directly from assembly_preview.stl (score = 1.000)
const PANEL_POS_0: Mat3Tuple = [1, 0, 0, 0, 0, -1, 0, 1, 0];
const PANEL_POS_60: Mat3Tuple = [0.5, 0, 0.866025, 0.866025, 0, -0.5, 0, 1, 0];
const PANEL_POS_NEG60: Mat3Tuple = [0.5, 0, -0.866025, -0.866025, 0, -0.5, 0, 1, 0];
const PANEL_POS_120: Mat3Tuple = [-0.5, 0, 0.866025, 0.866025, 0, 0.5, 0, 1, 0];
const PANEL_POS_NEG120: Mat3Tuple = [-0.5, 0, -0.866025, -0.866025, 0, 0.5, 0, 1, 0];
const PANEL_POS_180: Mat3Tuple = [-1, 0, 0, 0, 0, 1, 0, 1, 0];

const HEX_CORNERS: ReadonlyArray<{ deg: number; x: number; y: number }> = [
  { deg: 0, x: 115.0, y: 0.0 },
  { deg: 60, x: 57.5, y: 99.593 },
  { deg: 120, x: -57.5, y: 99.593 },
  { deg: 180, x: -115.0, y: 0.0 },
  { deg: -120, x: -57.5, y: -99.593 },
  { deg: -60, x: 57.5, y: -99.593 },
];

const ALL_PANEL_FLATS: ReadonlyArray<{ key: string; x: number; y: number; m: Mat3Tuple; nx: number; ny: number }> = [
  { key: '0', x: 0.0, y: 103.25, m: PANEL_POS_0, nx: 0, ny: 1 },
  { key: '60', x: -89.42, y: 51.625, m: PANEL_POS_60, nx: -0.866, ny: 0.5 },
  { key: '120', x: -89.42, y: -51.625, m: PANEL_POS_120, nx: -0.866, ny: -0.5 },
  { key: '180', x: 0.0, y: -103.25, m: PANEL_POS_180, nx: 0, ny: -1 },
  { key: '240', x: 89.42, y: -51.625, m: PANEL_POS_NEG120, nx: 0.866, ny: -0.5 },
  { key: '300', x: 89.42, y: 51.625, m: PANEL_POS_NEG60, nx: 0.866, ny: 0.5 },
];

const WASTE_SORTER_PARTS: StlPartConfig[] = [
  // 1. Hexagonal Frame & Structural Tiers
  {
    id: 'base',
    groupId: 'base',
    subsystem: 'frame',
    label: 'Hexagonal Base',
    file: 'base.stl',
    cadPosition: [0, 0, 0],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, 0, -90],
    verifiedDims: '250.00 × 216.51 × 39.70 mm',
    status: 'VERIFIED CAD',
    notes: 'Lower hexagonal structural frame member resting at Z = 0.',
    unknownNotes: 'Material, print/machining tolerances, and rubber feet/floor pads are not specified in the CAD documentation.',
    material: { color: '#1e2533', metalness: 0.48, roughness: 0.48 },
  },
  {
    id: 'connector_ring',
    groupId: 'connector_ring',
    subsystem: 'frame',
    label: 'Connector Ring',
    file: 'connector_ring.stl',
    cadPosition: [0, 0, 252.0],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, 0, 95],
    verifiedDims: '250.00 × 216.51 × 87.70 mm',
    status: 'VERIFIED CAD',
    notes: 'Mid-tier hexagonal structural ring joining the lower and upper bays (Z = 252.00–339.70 mm).',
    unknownNotes: 'Material, sensor/wiring mount details, and fastener specs are not specified in the CAD documentation.',
    material: { color: '#242c3b', metalness: 0.5, roughness: 0.44 },
  },
  {
    id: 'rim_with_gearbox_and_hopper_hooks',
    groupId: 'rim',
    subsystem: 'frame',
    label: 'Upper Rim (Gearbox & Hopper Hooks)',
    file: 'rim_with_gearbox_and_hopper_hooks.stl',
    cadPosition: [0, 0, 450.0],
    cadRotationMatrix: FLIP_X_180,
    cadExplodedOffset: [0, 0, 260],
    verifiedDims: '250.00 × 216.51 × 39.70 mm',
    status: 'VERIFIED CAD',
    notes: 'Top hexagonal rim positioned at Z = 410.30–450.00 mm (inverted 180° around X in the reference assembly).',
    unknownNotes: 'Material, lid/cover geometry, and mounting hardware specs are not specified in the CAD documentation.',
    material: { color: '#1e2533', metalness: 0.52, roughness: 0.42 },
  },

  // 2. Structural Corner Rods (18 instances across 3 tiers)
  ...HEX_CORNERS.map((c, idx): StlPartConfig => ({
    id: `rod_bottom_A_${idx}`,
    groupId: 'rod_bottom_A_x6',
    subsystem: 'rods_panels',
    label: `Lower Rod A (${idx + 1}/6)`,
    file: 'rod_bottom_A_x6.stl',
    cadPosition: [c.x, c.y, 16.0],
    cadRotationMatrix: rotZ(c.deg),
    cadExplodedOffset: [c.x * 0.55, c.y * 0.55, -25],
    verifiedDims: 'Ø10.00 × 154.00 mm (×6)',
    status: 'VERIFIED CAD',
    notes: 'Six identical Ø10 mm lower corner rods positioned at 60° intervals on radius 115 mm (Z = 16.00–170.00 mm).',
    unknownNotes: 'Rod material, surface finish, and fastener/thread specs are not specified in the CAD documentation.',
    material: { color: '#2c3646', metalness: 0.72, roughness: 0.3 },
  })),
  ...HEX_CORNERS.map((c, idx): StlPartConfig => ({
    id: `rod_bottom_B_${idx}`,
    groupId: 'rod_bottom_B_x6',
    subsystem: 'rods_panels',
    label: `Lower Rod B (${idx + 1}/6)`,
    file: 'rod_bottom_B_x6.stl',
    cadPosition: [c.x, c.y, 158.0],
    cadRotationMatrix: rotZ(c.deg),
    cadExplodedOffset: [c.x * 0.55, c.y * 0.55, 35],
    verifiedDims: 'Ø10.00 × 142.00 mm (×6)',
    status: 'VERIFIED CAD',
    notes: 'Six identical Ø10 mm mid-lower corner rods spanning up to the connector ring (Z = 158.00–300.00 mm).',
    unknownNotes: 'Rod material, coupling hardware, and tolerances are not specified in the CAD documentation.',
    material: { color: '#26303f', metalness: 0.7, roughness: 0.32 },
  })),
  ...HEX_CORNERS.map((c, idx): StlPartConfig => ({
    id: `rod_top_${idx}`,
    groupId: 'rod_top_x6',
    subsystem: 'rods_panels',
    label: `Upper Rod (${idx + 1}/6)`,
    file: 'rod_top_x6.stl',
    cadPosition: [c.x, c.y, 316.0],
    cadRotationMatrix: rotZ(c.deg),
    cadExplodedOffset: [c.x * 0.55, c.y * 0.55, 175],
    verifiedDims: 'Ø10.00 × 126.00 mm (×6)',
    status: 'VERIFIED CAD',
    notes: 'Six identical Ø10 mm upper corner rods linking the connector ring to the upper rim (Z = 316.00–442.00 mm).',
    unknownNotes: 'Rod material and thread/fastener specifications are not specified in the CAD documentation.',
    material: { color: '#2c3646', metalness: 0.72, roughness: 0.3 },
  })),

  // 3. Enclosure Panels (3 fixed lower + 3 door lower + 6 upper)
  ...[ALL_PANEL_FLATS[2], ALL_PANEL_FLATS[3], ALL_PANEL_FLATS[4]].map((f, idx): StlPartConfig => ({
    id: `panel_bottom_FIXED_${idx}`,
    groupId: 'panel_bottom_FIXED_x3',
    subsystem: 'rods_panels',
    label: `Lower Fixed Panel (${idx + 1}/3)`,
    file: 'panel_bottom_FIXED_x3.stl',
    cadPosition: [f.x, f.y, 6.0],
    cadRotationMatrix: f.m,
    cadExplodedOffset: [f.nx * 115, f.ny * 115, 0],
    verifiedDims: '101.20 × 294.00 × 6.50 mm (×3)',
    status: 'VERIFIED CAD',
    notes: 'Three fixed lower hexagonal face panels seated at Z = 6.00–300.00 mm.',
    unknownNotes: 'Panel material (e.g., acrylic, polycarbonate, or sheet stock) and mounting fasteners are not specified.',
    material: {
      color: '#141921',
      metalness: 0.08,
      roughness: 0.6,
      opacity: 1,
      transparent: false,
      doubleSide: true,
    },
    castShadow: true,
  })),
  ...[ALL_PANEL_FLATS[5], ALL_PANEL_FLATS[0], ALL_PANEL_FLATS[1]].map((f, idx): StlPartConfig => ({
    id: `panel_bottom_DOOR_${idx}`,
    groupId: 'panel_bottom_DOOR_x3',
    subsystem: 'rods_panels',
    label: `Lower Door Panel (${idx + 1}/3)`,
    file: 'panel_bottom_DOOR_x3.stl',
    cadPosition: [f.x, f.y, 6.0],
    cadRotationMatrix: f.m,
    cadExplodedOffset: [f.nx * 145, f.ny * 145, 0],
    verifiedDims: '101.20 × 294.00 × 6.50 mm (×3)',
    status: 'VERIFIED CAD',
    notes: 'Three lower door panels facing the opposite three hex sides for bin access.',
    unknownNotes: 'Panel material, hinge hardware, and latch mechanism are not included in the CAD documentation.',
    material: {
      color: '#181e28',
      metalness: 0.1,
      roughness: 0.56,
      opacity: 1,
      transparent: false,
      doubleSide: true,
    },
    castShadow: true,
  })),
  ...ALL_PANEL_FLATS.map((f, idx): StlPartConfig => ({
    id: `panel_top_${idx}`,
    groupId: 'panel_top_x6',
    subsystem: 'rods_panels',
    label: `Upper Panel (${idx + 1}/6)`,
    file: 'panel_top_x6.stl',
    cadPosition: [f.x, f.y, 306.0],
    cadRotationMatrix: f.m,
    cadExplodedOffset: [f.nx * 125, f.ny * 125, 165],
    verifiedDims: '101.20 × 136.00 × 6.50 mm (×6)',
    status: 'VERIFIED CAD',
    notes: 'Six upper enclosure panels framing the hopper and upper drive bay (Z = 306.00–442.00 mm).',
    unknownNotes: 'Panel material and sensor/camera cutouts or mounts are not specified in the CAD documentation.',
    material: {
      color: '#191f2a',
      metalness: 0.12,
      roughness: 0.52,
      opacity: 1,
      transparent: false,
      doubleSide: true,
    },
    castShadow: true,
  })),

  // 4. Carousel Platform & Four Sector Bins (84° span each)
  {
    id: 'platform',
    groupId: 'platform',
    subsystem: 'carousel',
    label: 'Circular Rotating Platform',
    file: 'platform.stl',
    cadPosition: [0, 0, 16.4],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, 0, -45],
    verifiedDims: 'Ø184.00 × 24.60 mm',
    status: 'VERIFIED CAD',
    notes: 'Circular base plate inside the lower bay supporting the four sector bins (Z = 16.40–41.00 mm).',
    unknownNotes: 'Material, bearing support, and bin-retention mechanism details are not specified in the CAD documentation.',
    material: { color: '#39464d', metalness: 0.42, roughness: 0.5 },
  },
  ...[
    { deg: 0, name: 'Bin 1', color: '#3b8c66' },
    { deg: 90, name: 'Bin 2', color: '#9c8b63' },
    { deg: 180, name: 'Bin 3', color: '#458396' },
    { deg: 270, name: 'Bin 4', color: '#647078' },
  ].map(({ deg, name, color }, idx): StlPartConfig => {
    const r = deg * DEG;
    const ox = Math.cos(r) * 78;
    const oy = Math.sin(r) * 78;
    return {
      id: `bin_${idx + 1}`,
      groupId: 'bin_x4',
      subsystem: 'carousel',
      label: name,
      file: 'bin_x4.stl',
      cadPosition: [0, 0, 23.0],
      cadRotationMatrix: rotZ(deg),
      cadExplodedOffset: [ox, oy, 18],
      verifiedDims: '53.91 × 104.38 × 255.00 mm · 84.00° span (×4)',
      status: 'VERIFIED CAD',
      notes: `Instance ${idx + 1} of 4 identical sector bins (radial 26.27–79.39 mm, 84° angular span). Generic label: ${name}.`,
      unknownNotes: 'Waste category assignment, bin volumetric capacity, bin material, and fill-level sensors are not specified in the supplied CAD geometry (to be confirmed).',
      material: { color, metalness: 0.14, roughness: 0.52 },
    };
  }),

  // 5. Central Shaft Assembly (Ø16 mm)
  {
    id: 'center_rod_1',
    groupId: 'center_rod_1',
    subsystem: 'shaft',
    label: 'Central Shaft Segment 1',
    file: 'center_rod_1.stl',
    cadPosition: [0, 0, 25.0],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, 0, -10],
    verifiedDims: 'Ø16.00 × 161.00 mm',
    status: 'VERIFIED CAD',
    notes: 'Lower central vertical shaft section (Z = 25.00–186.00 mm).',
    unknownNotes: 'Shaft material, bearing/bushing type, and joint coupling specs are not specified in the CAD documentation.',
    material: { color: '#adb8c2', metalness: 0.8, roughness: 0.24 },
  },
  {
    id: 'center_rod_2',
    groupId: 'center_rod_2',
    subsystem: 'shaft',
    label: 'Central Shaft Segment 2',
    file: 'center_rod_2.stl',
    cadPosition: [0, 0, 174.0],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, 0, 50],
    verifiedDims: 'Ø16.00 × 145.00 mm',
    status: 'VERIFIED CAD',
    notes: 'Middle central vertical shaft section (Z = 174.00–319.00 mm).',
    unknownNotes: 'Shaft material and segment retention hardware are not specified in the CAD documentation.',
    material: { color: '#9aa7b2', metalness: 0.8, roughness: 0.25 },
  },
  {
    id: 'center_rod_3_gear',
    groupId: 'center_rod_3_gear',
    subsystem: 'shaft',
    label: 'Central Shaft Segment 3 + Driven Gear',
    file: 'center_rod_3_gear.stl',
    cadPosition: [0, 0, 440.0],
    cadRotationMatrix: FLIP_X_180,
    cadExplodedOffset: [0, 0, 130],
    verifiedDims: 'Ø16.00 shaft · Ø39.00 gear flange × 133.00 mm',
    status: 'VERIFIED CAD',
    notes: 'Upper central shaft section carrying the Ø39.00 mm integral driven gear flange (Z = 383.50–391.50 mm) meshing with Compound Gear B.',
    unknownNotes: 'Exact gear tooth count, module, pressure angle, and material are unverified.',
    material: { color: '#d0ab6b', metalness: 0.72, roughness: 0.28 },
  },

  // 6. Top-Mounted Compound Gear Train (Z = 373–412.5 mm)
  {
    id: 'gear_tray',
    groupId: 'gear_tray',
    subsystem: 'gearbox',
    label: 'Top Gearbox Tray',
    file: 'gear_tray.stl',
    cadPosition: [0, 0, 373.0],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, 0, 165],
    verifiedDims: '76.90 × 78.90 × 64.70 mm',
    status: 'VERIFIED CAD',
    notes: 'Upper mounting tray supporting the top-mounted compound gear train (Z = 373.00–437.70 mm).',
    unknownNotes: 'Material, motor mounting bolts, and drive motor model are not included in the CAD documentation.',
    material: { color: '#58646e', metalness: 0.52, roughness: 0.44 },
  },
  {
    id: 'compound_gear_B',
    groupId: 'compound_gear_B',
    subsystem: 'gearbox',
    label: 'Compound Gear B',
    file: 'compound_gear_B.stl',
    cadPosition: [-13.5, 23.38, 383.5],
    cadRotationMatrix: rotZ(45),
    cadExplodedOffset: [-30, 45, 210],
    verifiedDims: 'Ø21.00 / Ø36.25 × 18.50 mm · bore Ø8.80 mm',
    status: 'VERIFIED CAD',
    notes: 'Intermediate dual-stage gear meshing between Compound Gear A and the upper central shaft driven gear.',
    unknownNotes: 'Exact tooth counts, reduction ratio, axle pin/bearing, and material are unverified.',
    material: { color: '#c4985a', metalness: 0.74, roughness: 0.28 },
  },
  {
    id: 'compound_gear_A',
    groupId: 'compound_gear_A',
    subsystem: 'gearbox',
    label: 'Compound Gear A',
    file: 'compound_gear_A.stl',
    cadPosition: [-11.13, 48.9, 394.0],
    cadRotationMatrix: rotZ(-108.8),
    cadExplodedOffset: [-25, 95, 245],
    verifiedDims: 'Ø20.00 / Ø29.00 × 18.50 mm · bore Ø8.80 mm',
    status: 'VERIFIED CAD',
    notes: 'Upper reduction dual-stage gear driven by the Motor Pinion Gear and meshing with Compound Gear B.',
    unknownNotes: 'Exact tooth counts, reduction ratio, axle pin/bearing, and material are unverified.',
    material: { color: '#d7b57d', metalness: 0.74, roughness: 0.26 },
  },
  {
    id: 'motor_pinion',
    groupId: 'motor_pinion',
    subsystem: 'gearbox',
    label: 'Motor Pinion Gear',
    file: 'motor_pinion.stl',
    cadPosition: [-30.0, 44.0, 404.5],
    cadRotationMatrix: rotZ(-8.0),
    cadExplodedOffset: [-75, 95, 285],
    verifiedDims: 'Ø14.00 × 8.00 mm · bore Ø4.00 mm',
    status: 'VERIFIED CAD',
    notes: 'Input pinion gear at the top gear train (Z = 404.50–412.50 mm) with Ø4.00 mm bore.',
    unknownNotes: 'Motor model, torque, voltage, RPM, tooth count, and material are not specified in the CAD documentation.',
    material: { color: '#46b980', metalness: 0.65, roughness: 0.28 },
  },

  // 7. Hopper & Trapdoor
  {
    id: 'Hopper',
    groupId: 'Hopper',
    subsystem: 'hopper',
    label: 'Upper Input Hopper',
    file: 'Hopper.stl',
    cadPosition: [0, 0, 315.5],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, -110, 225],
    verifiedDims: '143.58 × 70.54 × 126.50 mm',
    status: 'VERIFIED CAD',
    notes: 'Upper intake hopper chute positioned at Z = 315.50–442.00 mm.',
    unknownNotes: 'Material, coating, and any sensor/camera mounts are not specified in the CAD documentation.',
    material: { color: '#589c8a', metalness: 0.25, roughness: 0.44 },
  },
  {
    id: '_trapdoor',
    groupId: '_trapdoor',
    subsystem: 'hopper',
    label: 'Hinged Trapdoor',
    file: '_trapdoor.stl',
    cadPosition: [0, 0, 301.47],
    cadRotationMatrix: IDENTITY,
    cadExplodedOffset: [0, -115, 110],
    verifiedDims: '82.45 × 50.38 × 22.23 mm',
    status: 'VERIFIED CAD',
    notes: 'Hinged trapdoor positioned beneath the upper input hopper (Z = 301.47–323.70 mm).',
    unknownNotes: 'Servo/actuator model, torque rating, open angle limit, and material are not included in the CAD documentation.',
    material: { color: '#6fc3a7', metalness: 0.28, roughness: 0.4 },
  },

  // 8. Linkage & Hinge Components
  {
    id: 'link_bar',
    groupId: 'link_bar',
    subsystem: 'linkage',
    label: 'Trapdoor Link Bar',
    file: 'link_bar.stl',
    cadPosition: [-9.3, -14.14, 311.28],
    cadRotationMatrix: LINK_BAR_ROT,
    cadExplodedOffset: [-55, -90, 145],
    verifiedDims: '3.00 × 6.00 × 32.40 mm',
    status: 'VERIFIED CAD',
    notes: 'Linkage arm tilted at ~29° X-rotation in the reference assembly connecting the trapdoor zone.',
    unknownNotes: 'Linkage material, pin retention hardware, and mating servo horn are not included in the CAD documentation.',
    material: { color: '#cbd5dc', metalness: 0.78, roughness: 0.28 },
  },
  {
    id: 'hinge_pin',
    groupId: 'hinge_pin 3mm',
    subsystem: 'linkage',
    label: 'Hinge Pin (3 mm)',
    file: 'hinge_pin 3mm.stl',
    cadPosition: [-34.3, 318.2, -24.5],
    cadRotationMatrix: HINGE_PIN_ROT,
    cadExplodedOffset: [0, -155, 155],
    verifiedDims: '3.00 × 49.00 × 3.00 mm',
    status: 'VERIFIED CAD',
    notes: 'Original CAD export was offset from origin at (342.70, 9.80, -354.00); aligned precisely to the reference assembly at X = [-24.5, 24.5], Y = [-35.8, -32.8], Z = [318.2, 321.2] mm.',
    unknownNotes: 'Pin alloy/material and retention clips/caps are not specified in the CAD documentation.',
    material: { color: '#dce4ea', metalness: 0.85, roughness: 0.22 },
  },

  // 9. Unidentified Role Component
  {
    id: 'pivot_pin',
    groupId: 'pivot_pin',
    subsystem: 'unidentified',
    label: 'Pivot Pin (Unidentified Role)',
    file: 'pivot_pin.stl',
    cadPosition: [0, 0, 24.5],
    cadRotationMatrix: FLIP_X_180,
    cadExplodedOffset: [0, 0, -115],
    verifiedDims: '18.00 × 15.59 × 18.35 mm',
    status: 'UNIDENTIFIED ROLE',
    notes: 'Located at the center beneath the circular rotating platform (Z = 6.15–24.50 mm) in the reference assembly.',
    unknownNotes: 'Exact functional role, bearing/bushing mating, load path, and material are unidentified in the CAD documentation.',
    material: { color: '#c4836e', metalness: 0.55, roughness: 0.38 },
  },
];

/**
 * Central configurable manifest for original engineering STL assemblies.
 * waste-sorter is enabled using the 24 original binary STL files committed
 * under public/models/ (1 assembly_preview.stl + 23 individual part files).
 */
export const STL_MODEL_MANIFEST: Record<StlProductKey, StlProductModelConfig> = {
  'waste-sorter': {
    product: 'waste-sorter',
    enabled: true,
    defaultUnit: 'mm',
    defaultUpAxis: 'Z',
    targetMaxDimension: 2.25,
    restOnFloor: true,
    assemblyPreviewFile: 'assembly_preview.stl',
    parts: WASTE_SORTER_PARTS,
  },
  'air-purifier': {
    product: 'air-purifier',
    enabled: false,
    defaultUnit: 'mm',
    defaultUpAxis: 'Z',
    restOnFloor: true,
    parts: [],
  },
};

// Allows leading underscores (e.g. _trapdoor.stl) and spaces (e.g. hinge_pin 3mm.stl)
// while strictly blocking path traversal, backslashes, query strings, remote URLs, and non-STL files.
const VALID_STL_FILENAME = /^[a-zA-Z0-9_][a-zA-Z0-9._ /-]*\.stl$/i;

/**
 * Resolves a manifest filename into a safe, properly URL-encoded same-origin URL under /models/.
 */
export function resolveStlModelUrl(file: string): string {
  const trimmed = file.trim().replace(/^\/+/, '');
  if (
    !trimmed ||
    trimmed.includes('..') ||
    trimmed.includes('\\') ||
    trimmed.includes('://') ||
    !VALID_STL_FILENAME.test(trimmed)
  ) {
    throw new Error(
      `Invalid STL model path "${file}". Place .stl files under public/models/ and use a relative filename.`,
    );
  }
  const encoded = trimmed
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${STL_MODELS_BASE_URL}/${encoded}`;
}

export function getUnitScale(unit: StlModelUnit): number {
  switch (unit) {
    case 'mm':
      return 0.001;
    case 'cm':
      return 0.01;
    case 'm':
    default:
      return 1;
  }
}

export function hasConfiguredStlModels(product: StlProductKey): boolean {
  const config = STL_MODEL_MANIFEST[product];
  return (
    config.enabled &&
    config.parts.some((part) => part.enabled !== false && Boolean(part.file.trim()))
  );
}
