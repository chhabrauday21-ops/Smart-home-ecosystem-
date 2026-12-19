export type SpecCategoryId =
  | 'all'
  | 'structural'
  | 'collection'
  | 'detection'
  | 'control'
  | 'material-legend'
  | 'unresolved';

export interface BlueprintSpecRow {
  parameter: string;
  value: string;
  status: 'CONFIRMED' | 'PARTIAL' | 'UNRESOLVED';
  notes: string;
}

export interface MaterialLegendEntry {
  code: string;
  material: string;
  subsystemRole: string;
  swatchHex: string;
  swatchBorderHex: string;
  blueprintNote: string;
}

export const DOCUMENT_HEADER_METADATA = [
  { label: 'PROJECT', value: 'Hexagonal Waste Separator System' },
  { label: 'DRAWING / ORG', value: 'WS-01A · Autowaste Solutions Inc.' },
  { label: 'CAD SOURCE', value: '24 Binary STL Files · mm · Z-up' },
] as const;

export const SUMMARY_SPEC_CARDS = [
  {
    kicker: 'OVERALL HEIGHT (Z)',
    value: '450',
    unit: 'mm',
    detail: 'Verified from assembly_preview.stl bounding box (Z = 0.00–450.00 mm). Mesh dimension, not tolerance.',
    status: 'VERIFIED STL',
  },
  {
    kicker: 'HEX ENVELOPE (X × Y)',
    value: '250×216.51',
    unit: 'mm',
    detail: 'Across-corners X = 250.00 mm; across-flats Y = 216.51 mm (mm, Z-up).',
    status: 'VERIFIED STL',
  },
  {
    kicker: 'SECTOR BIN COUNT',
    value: '4',
    unit: 'bins · 84° arc',
    detail: 'Four identical bin_x4.stl bins (255 mm tall) on Ø184 mm platform. Labels: Bin 1–Bin 4.',
    status: 'VERIFIED STL',
  },
  {
    kicker: 'GEARBOX POSITION',
    value: 'Top',
    unit: 'Z=373–412.5 mm',
    detail: 'Top-mounted compound gear train driving Ø16 mm central shaft. Motor not in STL repo.',
    status: 'VERIFIED STL',
  },
] as const;

export const STRUCTURAL_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Overall height (Z)',
    value: '450.00 mm',
    status: 'CONFIRMED',
    notes: 'Measured directly from assembly_preview.stl (CAD mesh dimension, not tolerance).',
  },
  {
    parameter: 'Hexagonal width (X / Y)',
    value: '250.00 × 216.51 mm',
    status: 'CONFIRMED',
    notes: 'Regular hexagon geometry (250 × √3 / 2 = 216.506 mm).',
  },
  {
    parameter: 'Base / Connector Ring / Rim',
    value: '39.70 / 87.70 / 39.70 mm H',
    status: 'CONFIRMED',
    notes: 'base.stl, connector_ring.stl, rim_with_gearbox_and_hopper_hooks.stl.',
  },
  {
    parameter: 'Structural corner rods (×18)',
    value: 'Ø10.00 mm nominal',
    status: 'CONFIRMED',
    notes: '6× rod_bottom_A_x6.stl, 6× rod_bottom_B_x6.stl, 6× rod_top_x6.stl.',
  },
  {
    parameter: 'Lower panels (3 fixed + 3 door)',
    value: '101.20 × 294.00 × 6.50 mm',
    status: 'CONFIRMED',
    notes: 'panel_bottom_FIXED_x3.stl and panel_bottom_DOOR_x3.stl.',
  },
  {
    parameter: 'Upper panels (×6)',
    value: '101.20 × 136.00 × 6.50 mm',
    status: 'CONFIRMED',
    notes: 'panel_top_x6.stl framing the upper hopper/gearbox bay.',
  },
  {
    parameter: 'Actual construction materials',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'Viewport colors/translucency are visual distinctions only.',
  },
];

export const COLLECTION_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Sector bin count',
    value: '4 bins (bin_x4.stl)',
    status: 'CONFIRMED',
    notes: 'Arranged at 90° intervals; replaces earlier incorrect 5-bin / 72° claim.',
  },
  {
    parameter: 'Bin dimensions & arc span',
    value: '53.91 × 104.38 × 255.00 mm · 84.00°',
    status: 'CONFIRMED',
    notes: 'Radial span 26.27–79.39 mm inside the lower chamber.',
  },
  {
    parameter: 'Circular platform',
    value: 'Ø184.00 × 24.60 mm',
    status: 'CONFIRMED',
    notes: 'platform.stl seated at Z = 16.40–41.00 mm.',
  },
  {
    parameter: 'Central vertical shaft stack',
    value: 'Ø16.00 mm nominal (3 segments)',
    status: 'CONFIRMED',
    notes: 'center_rod_1.stl (161 mm), center_rod_2.stl (145 mm), center_rod_3_gear.stl (133 mm).',
  },
  {
    parameter: 'Waste category labels & bin capacity',
    value: 'To be confirmed (Bin 1–Bin 4)',
    status: 'UNRESOLVED',
    notes: 'Generic labels Bin 1–Bin 4 used until actual waste categories and bin capacities are confirmed.',
  },
];

export const DETECTION_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Motor pinion gear',
    value: 'Ø14.00 × 8.00 mm · bore Ø4.00 mm',
    status: 'CONFIRMED',
    notes: 'motor_pinion.stl at top-mounted gearbox (Z = 404.50–412.50 mm).',
  },
  {
    parameter: 'Compound gear A',
    value: 'Ø20.00 / Ø29.00 × 18.50 mm · bore Ø8.80',
    status: 'CONFIRMED',
    notes: 'compound_gear_A.stl mounted on gear_tray.stl.',
  },
  {
    parameter: 'Compound gear B',
    value: 'Ø21.00 / Ø36.25 × 18.50 mm · bore Ø8.80',
    status: 'CONFIRMED',
    notes: 'compound_gear_B.stl meshing into center_rod_3_gear.stl flange (Ø39.00 mm).',
  },
  {
    parameter: 'Gear tooth counts & exact transmission ratio',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'To be confirmed via dedicated tooth-profile inspection.',
  },
  {
    parameter: 'Sensor models, AI camera & AI software',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'No camera, moisture probe, metal detector coil, or AI classification files exist in the STL repo.',
  },
];

export const CONTROL_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Upper hopper',
    value: '143.58 × 70.54 × 126.50 mm',
    status: 'CONFIRMED',
    notes: 'Hopper.stl seated at Z = 315.50–442.00 mm.',
  },
  {
    parameter: 'Hinged trapdoor',
    value: '82.45 × 50.38 × 22.23 mm',
    status: 'CONFIRMED',
    notes: '_trapdoor.stl seated at Z = 301.47–323.70 mm.',
  },
  {
    parameter: 'Link bar & hinge pin',
    value: '3×6×32.4 mm & Ø3.00×49.00 mm',
    status: 'CONFIRMED',
    notes: 'link_bar.stl (~29° tilt) and hinge_pin 3mm.stl (re-aligned from off-origin export).',
  },
  {
    parameter: 'pivot_pin.stl',
    value: '18.00 × 15.59 × 18.35 mm',
    status: 'PARTIAL',
    notes: 'Located at Z = 6.15–24.50 mm beneath platform center. Functional role not confirmed.',
  },
  {
    parameter: 'Motor, servo, electronics, wiring & power',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'No motor/servo specs, microcontroller, wiring, power supply, or physical safety systems included.',
  },
];

export const MATERIAL_LEGEND: readonly MaterialLegendEntry[] = [
  {
    code: 'VIS-01',
    material: 'Structural frame & rods',
    subsystemRole: 'Visual distinction only (material not specified)',
    swatchHex: '#536069',
    swatchBorderHex: '#8f9aa3',
    blueprintNote: 'Not specified in supplied CAD files',
  },
  {
    code: 'VIS-02',
    material: 'Enclosure panels (6.50 mm)',
    subsystemRole: 'Translucent tint for internal CAD inspection',
    swatchHex: 'rgba(136, 201, 180, 0.28)',
    swatchBorderHex: '#88c9b4',
    blueprintNote: 'Not specified in supplied CAD files',
  },
  {
    code: 'VIS-03',
    material: 'Four sector bins (bin_x4.stl)',
    subsystemRole: 'Bin 1, Bin 2, Bin 3, Bin 4 (categories to be confirmed)',
    swatchHex: '#2d6d57',
    swatchBorderHex: '#46b980',
    blueprintNote: 'Bin material & capacity not specified in supplied CAD files',
  },
  {
    code: 'VIS-04',
    material: 'Top gear train & driven flange',
    subsystemRole: 'Warm metallic tint distinguishing gear stages',
    swatchHex: '#c4985a',
    swatchBorderHex: '#d7b57d',
    blueprintNote: 'Gear material, tooth counts & exact ratio to be confirmed',
  },
  {
    code: 'VIS-05',
    material: 'Hopper & trapdoor linkage',
    subsystemRole: 'Teal/silver tones highlighting upper drop assembly',
    swatchHex: '#589c8a',
    swatchBorderHex: '#6fc3a7',
    blueprintNote: 'Servo actuator & mounting hardware not in STL repo',
  },
  {
    code: 'VIS-06',
    material: 'pivot_pin.stl (Unidentified)',
    subsystemRole: 'Flagged separately — exact role not confirmed',
    swatchHex: '#c4836e',
    swatchBorderHex: '#e6b3a0',
    blueprintNote: 'To be confirmed',
  },
];

export const UNRESOLVED_BLUEPRINT_ITEMS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Actual motor model, voltage, torque, RPM & power',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'Only the Ø4.00 mm bore on motor_pinion.stl is verified from geometry.',
  },
  {
    parameter: 'Gear tooth counts & exact transmission ratio',
    value: 'To be confirmed',
    status: 'UNRESOLVED',
    notes: 'Gear diameters measured from STL meshes only; tooth profiles require inspection.',
  },
  {
    parameter: 'Servo model & actuation specifications',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'No servo body, horn, mounting bracket, or torque spec in the STL repo.',
  },
  {
    parameter: 'Sensor models, AI camera & classification software',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'No camera, moisture probes, metal sensor, or AI software included.',
  },
  {
    parameter: 'Electronics, microcontroller, wiring & power supply',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'No schematics, PCB, harness, controller, or power rails provided.',
  },
  {
    parameter: 'Actual construction materials & tolerances',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'Binary STLs store geometry only; displayed dimensions are mesh bounds.',
  },
  {
    parameter: 'Waste categories & individual bin capacity',
    value: 'To be confirmed (Bin 1–Bin 4)',
    status: 'UNRESOLVED',
    notes: 'All four bin_x4.stl instances are geometrically identical.',
  },
  {
    parameter: 'Sorting speed, accuracy & physical safety systems',
    value: 'Not specified in supplied CAD files',
    status: 'UNRESOLVED',
    notes: 'No physical prototype test metrics or certified interlocks exist.',
  },
  {
    parameter: 'pivot_pin.stl exact mechanical role',
    value: 'To be confirmed',
    status: 'UNRESOLVED',
    notes: 'Position verified at Z = 6.15–24.50 mm beneath platform.stl center.',
  },
  {
    parameter: 'assembly_preview.stl triangle delta',
    value: '+72 unexplained triangles',
    status: 'UNRESOLVED',
    notes: '28,032 preview tris vs. 27,960 summed single-instance tris.',
  },
];
