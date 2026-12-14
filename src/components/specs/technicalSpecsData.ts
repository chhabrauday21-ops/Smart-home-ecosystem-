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
  { label: 'DRAWING NUMBER', value: 'WS-01A' },
  { label: 'ORGANISATION', value: 'Autowaste Solutions Inc.' },
] as const;

export const SUMMARY_SPEC_CARDS = [
  {
    kicker: 'OVERALL ENCLOSURE HEIGHT',
    value: '1490',
    unit: 'mm',
    detail: 'Confirmed vertical hexagonal enclosure height (Drawing WS-01A).',
    status: 'CONFIRMED',
  },
  {
    kicker: 'HEXAGONAL WIDTH',
    value: '700',
    unit: 'mm',
    detail: 'Confirmed width value; measurement convention unspecified in blueprint.',
    status: 'CONVENTION UNSPECIFIED',
  },
  {
    kicker: 'HEXAGONAL GEOMETRY',
    value: '60°',
    unit: '6 sides',
    detail: 'Six-sided enclosure with 60-degree side-angle labels shown in original drawing.',
    status: 'CONFIRMED',
  },
  {
    kicker: 'ROTARY COLLECTION',
    value: '5',
    unit: 'bins · 360°',
    detail: 'Five PVC collection bins on a 360-degree central-shaft rotating carousel.',
    status: 'CONFIRMED',
  },
] as const;

export const STRUCTURAL_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Overall height',
    value: '1490 mm',
    status: 'CONFIRMED',
    notes: 'Vertical dimension shown on WS-01A elevation.',
  },
  {
    parameter: 'Hexagonal width',
    value: '700 mm',
    status: 'PARTIAL',
    notes: 'Measurement convention unspecified (across flats vs. across corners not defined).',
  },
  {
    parameter: 'Enclosure geometry',
    value: 'Six-sided enclosure',
    status: 'CONFIRMED',
    notes: 'Vertical regular hexagonal structural profile.',
  },
  {
    parameter: 'Hexagonal angular annotation',
    value: '60-degree side-angle labels',
    status: 'CONFIRMED',
    notes: '60-degree hexagonal side-angle labels shown in the original drawing.',
  },
  {
    parameter: 'Perimeter glazing',
    value: 'Clear acrylic panels',
    status: 'CONFIRMED',
    notes: 'Transparent acrylic side panels enclosing internal mechanisms.',
  },
  {
    parameter: 'Primary frame',
    value: 'Aluminium extrusion frame',
    status: 'CONFIRMED',
    notes: 'Structural corner uprights and horizontal frame rails.',
  },
  {
    parameter: 'Extrusion profile & panel thickness',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Cross-section series and acrylic wall gauge absent from WS-01A.',
  },
];

export const COLLECTION_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Collection capacity count',
    value: 'Five collection bins',
    status: 'CONFIRMED',
    notes: 'Radially arranged compartments for five waste categories.',
  },
  {
    parameter: 'Carousel kinematics',
    value: '360-degree rotating carousel',
    status: 'CONFIRMED',
    notes: 'Circular rotating platform indexing compartments beneath release gate.',
  },
  {
    parameter: 'Rotary support axis',
    value: 'Central vertical shaft',
    status: 'CONFIRMED',
    notes: 'Central axis supporting and rotating the carousel assembly.',
  },
  {
    parameter: 'Actuation drivetrain',
    value: 'Stepper motor and drive gear assembly',
    status: 'CONFIRMED',
    notes: 'Rotary stepper actuation coupled via gear assembly to central shaft.',
  },
  {
    parameter: 'Bin construction material',
    value: 'PVC collection bins',
    status: 'CONFIRMED',
    notes: 'Removable PVC compartments seated on the rotating platform.',
  },
  {
    parameter: 'Individual bin volume & gear ratio',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Compartment litre capacity, bin dimensions, and tooth count absent.',
  },
];

export const DETECTION_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Optical sensing',
    value: 'AI vision camera',
    status: 'CONFIRMED',
    notes: 'Mounted within fixed integrated sensor hub for waste image capture.',
  },
  {
    parameter: 'Moisture sensing',
    value: 'Capacitive moisture probes',
    status: 'CONFIRMED',
    notes: 'Detects dielectric moisture characteristics on incoming waste.',
  },
  {
    parameter: 'Metal sensing',
    value: 'Inductive metal detector coil',
    status: 'CONFIRMED',
    notes: 'Detects metallic waste presence in the inspection chamber.',
  },
  {
    parameter: 'Chamber lighting',
    value: 'High-intensity LED array',
    status: 'CONFIRMED',
    notes: 'Illuminates the inspection zone for consistent vision capture.',
  },
  {
    parameter: 'Sensor models, ranges & ratings',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Part numbers, resolution, probe sensitivity, and coil excitation omitted.',
  },
];

export const CONTROL_SPECS: readonly BlueprintSpecRow[] = [
  {
    parameter: 'Classification compute host',
    value: 'Laptop-based AI classification',
    status: 'CONFIRMED',
    notes: 'External laptop evaluates camera and sensor observations.',
  },
  {
    parameter: 'Holding & drop mechanism',
    value: 'Servo-controlled holding and release gate',
    status: 'CONFIRMED',
    notes: 'Retains waste during scanning and opens after carousel alignment.',
  },
  {
    parameter: 'Embedded controller & interface',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Controller hardware, signal wiring, and data protocol omitted from WS-01A.',
  },
];

export const MATERIAL_LEGEND: readonly MaterialLegendEntry[] = [
  {
    code: 'M-01',
    material: 'Clear acrylic panels',
    subsystemRole: 'Transparent perimeter enclosure glazing',
    swatchHex: 'rgba(155, 178, 191, 0.24)',
    swatchBorderHex: '#9BB2BF',
    blueprintNote: 'Panel thickness not specified in original blueprint',
  },
  {
    code: 'M-02',
    material: 'Aluminium extrusions',
    subsystemRole: 'Six-sided structural vertical & horizontal frame',
    swatchHex: '#8E98A6',
    swatchBorderHex: '#C2CCD9',
    blueprintNote: 'Extrusion alloy & profile series not specified in original blueprint',
  },
  {
    code: 'M-03',
    material: 'PVC bins',
    subsystemRole: 'Five radial collection compartments',
    swatchHex: '#354559',
    swatchBorderHex: '#648CA8',
    blueprintNote: 'Wall gauge & volume not specified in original blueprint',
  },
  {
    code: 'M-04',
    material: 'Stepper motor',
    subsystemRole: 'Carousel rotational drive actuator',
    swatchHex: '#232938',
    swatchBorderHex: '#8D98A6',
    blueprintNote: 'Frame size, holding torque & electrical ratings not specified in original blueprint',
  },
  {
    code: 'M-05',
    material: 'Servos',
    subsystemRole: 'Holding & release trapdoor actuation',
    swatchHex: '#3A3229',
    swatchBorderHex: '#C07A48',
    blueprintNote: 'Torque rating & travel specs not specified in original blueprint',
  },
  {
    code: 'M-06',
    material: 'Sensors',
    subsystemRole: 'AI vision camera, capacitive probes, inductive coil, LED array',
    swatchHex: 'rgba(70, 185, 128, 0.2)',
    swatchBorderHex: '#46B980',
    blueprintNote: 'Component part numbers & voltage rails not specified in original blueprint',
  },
];

export const UNRESOLVED_BLUEPRINT_ITEMS: readonly BlueprintSpecRow[] = [
  {
    parameter: '700 mm hexagonal measurement convention',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Whether 700 mm measures flat-to-flat or corner-to-corner is omitted.',
  },
  {
    parameter: 'Extrusion profile, acrylic gauge & fasteners',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Structural cross-sections and joint hardware not detailed in WS-01A.',
  },
  {
    parameter: 'PVC bin volumetric capacity & dimensions',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Container volume, height, and radial arc dimensions unavailable.',
  },
  {
    parameter: 'Total assembly mass & centre of gravity',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Overall machine weight and floor loading uncalculated in blueprint.',
  },
  {
    parameter: 'Stepper motor, drive gear ratio & servo torque',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Actuator torque ratings, gear tooth count, and speed limits absent.',
  },
  {
    parameter: 'Controller hardware, wiring & electrical power',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Power supply ratings, embedded controller, and data bus unselected.',
  },
  {
    parameter: 'Cycle duration, throughput & classification accuracy',
    value: 'Not specified in original blueprint',
    status: 'UNRESOLVED',
    notes: 'Performance benchmarks require physical prototype validation.',
  },
];
