export type CarouselBinId =
  | 'plastic'
  | 'dry_waste'
  | 'wet_organic'
  | 'metallic'
  | 'non_metallic';

export type SystemStatusKey =
  | 'ready'
  | 'inspecting'
  | 'classified'
  | 'positioning'
  | 'releasing'
  | 'fault';

export type GateStatusKey = 'closed' | 'opening' | 'open' | 'closing';

export type DashboardTabKey = 'overview' | 'classification' | 'mechanics' | 'log';

export type ActivitySeverity = 'info' | 'active' | 'warning' | 'fault';

export type ActivityLogFilter = 'all' | 'cycle' | 'sensors' | 'fault';

export interface SystemStatusMeta {
  key: SystemStatusKey;
  label: string;
  shortDesc: string;
  icon: string;
}

export const SYSTEM_STATUS_SEQUENCE: readonly SystemStatusMeta[] = [
  {
    key: 'ready',
    label: 'System ready',
    shortDesc: 'Chamber clear, gate closed, awaiting simulated waste input.',
    icon: 'check_circle',
  },
  {
    key: 'inspecting',
    label: 'Inspection in progress',
    shortDesc: 'Simulated LED array active; vision, moisture, and metal probes sampling.',
    icon: 'visibility',
  },
  {
    key: 'classified',
    label: 'Classification complete',
    shortDesc: 'Laptop-based AI evaluation complete; target waste category assigned.',
    icon: 'analytics',
  },
  {
    key: 'positioning',
    label: 'Carousel positioning',
    shortDesc: 'Simulated carousel indexing selected compartment beneath release chute.',
    icon: 'rotate_right',
  },
  {
    key: 'releasing',
    label: 'Release status',
    shortDesc: 'Simulated servo gate cycle releasing item into aligned compartment.',
    icon: 'unfold_more',
  },
  {
    key: 'fault',
    label: 'System fault',
    shortDesc: 'Simulated fault interlock active; gate held closed and cycle halted.',
    icon: 'warning',
  },
] as const;

export interface GateStatusMeta {
  key: GateStatusKey;
  label: string;
  detail: string;
  apertureRatio: number;
}

export const GATE_STATUS_SEQUENCE: readonly GateStatusMeta[] = [
  {
    key: 'closed',
    label: 'Closed',
    detail: 'Holding plate sealed beneath inspection chamber (Simulated)',
    apertureRatio: 0,
  },
  {
    key: 'opening',
    label: 'Opening',
    detail: 'Servo actuator retracting holding plate (Simulated)',
    apertureRatio: 0.55,
  },
  {
    key: 'open',
    label: 'Open',
    detail: 'Release aperture open over aligned bin (Simulated)',
    apertureRatio: 1,
  },
  {
    key: 'closing',
    label: 'Closing',
    detail: 'Servo actuator returning holding plate to closed stop (Simulated)',
    apertureRatio: 0.45,
  },
] as const;

export interface DemoWasteScenario {
  id: CarouselBinId;
  index: string;
  categoryLabel: string;
  compartmentLabel: string;
  conceptualAngleDeg: number;
  swatchHex: string;
  simulatedSpecimenName: string;
  simulatedConfidence: string;
  classificationResult: string;
  cameraReading: string;
  moistureReading: string;
  metalReading: string;
  ledReading: string;
  schematicKind: 'bottle' | 'carton' | 'organic' | 'can' | 'fragment';
}

export const DEMO_WASTE_SCENARIOS: readonly DemoWasteScenario[] = [
  {
    id: 'plastic',
    index: '01',
    categoryLabel: 'Plastic',
    compartmentLabel: 'Compartment 01 · Plastic',
    conceptualAngleDeg: 0,
    swatchHex: '#648CA8',
    simulatedSpecimenName: 'Simulated Sample: Polymer Bottle',
    simulatedConfidence: '94.2%',
    classificationResult:
      'Simulated AI output: Polymer container geometry matched; dry dielectric profile and zero metal response.',
    cameraReading: 'Frame captured · polymer contour matched (Simulated)',
    moistureReading: 'Low moisture reading (Simulated)',
    metalReading: 'No metallic signal (Simulated)',
    ledReading: 'Chamber illuminated (Simulated)',
    schematicKind: 'bottle',
  },
  {
    id: 'dry_waste',
    index: '02',
    categoryLabel: 'Dry Waste',
    compartmentLabel: 'Compartment 02 · Dry Waste',
    conceptualAngleDeg: 72,
    swatchHex: '#8B93A0',
    simulatedSpecimenName: 'Simulated Sample: Dry Paperboard',
    simulatedConfidence: '91.6%',
    classificationResult:
      'Simulated AI output: Fibrous dry packaging identified; capacitive probes confirm low moisture.',
    cameraReading: 'Frame captured · fibrous surface texture (Simulated)',
    moistureReading: 'Dry dielectric signature (Simulated)',
    metalReading: 'No metallic signal (Simulated)',
    ledReading: 'Chamber illuminated (Simulated)',
    schematicKind: 'carton',
  },
  {
    id: 'wet_organic',
    index: '03',
    categoryLabel: 'Wet Organic',
    compartmentLabel: 'Compartment 03 · Wet Organic',
    conceptualAngleDeg: 144,
    swatchHex: '#46B980',
    simulatedSpecimenName: 'Simulated Sample: Organic Residue',
    simulatedConfidence: '93.8%',
    classificationResult:
      'Simulated AI output: Elevated moisture signature detected by capacitive probes paired with organic visual cues.',
    cameraReading: 'Frame captured · organic texture matched (Simulated)',
    moistureReading: 'Elevated moisture detected (Simulated)',
    metalReading: 'No metallic signal (Simulated)',
    ledReading: 'Chamber illuminated (Simulated)',
    schematicKind: 'organic',
  },
  {
    id: 'metallic',
    index: '04',
    categoryLabel: 'Metallic',
    compartmentLabel: 'Compartment 04 · Metallic',
    conceptualAngleDeg: 216,
    swatchHex: '#B8864C',
    simulatedSpecimenName: 'Simulated Sample: Metal Canister',
    simulatedConfidence: '96.4%',
    classificationResult:
      'Simulated AI output: Inductive metal detector coil triggered positive metallic response.',
    cameraReading: 'Frame captured · specular cylindrical form (Simulated)',
    moistureReading: 'Dry surface baseline (Simulated)',
    metalReading: 'Metal detected by coil (Simulated)',
    ledReading: 'Chamber illuminated (Simulated)',
    schematicKind: 'can',
  },
  {
    id: 'non_metallic',
    index: '05',
    categoryLabel: 'Non-Metallic',
    compartmentLabel: 'Compartment 05 · Non-Metallic',
    conceptualAngleDeg: 288,
    swatchHex: '#5A6270',
    simulatedSpecimenName: 'Simulated Sample: Inert Fragment',
    simulatedConfidence: '89.5%',
    classificationResult:
      'Simulated AI output: Zero inductive coil response and low moisture; routed to non-metallic compartment.',
    cameraReading: 'Frame captured · matte solid silhouette (Simulated)',
    moistureReading: 'Low moisture reading (Simulated)',
    metalReading: 'No inductive response (Simulated)',
    ledReading: 'Chamber illuminated (Simulated)',
    schematicKind: 'fragment',
  },
] as const;

export interface ActivityLogEntry {
  id: number;
  timestamp: string;
  category: 'cycle' | 'sensors' | 'fault';
  severity: ActivitySeverity;
  subsystem: string;
  message: string;
}

export const INITIAL_ACTIVITY_LOG: readonly ActivityLogEntry[] = [
  {
    id: 3,
    timestamp: '00:00:02',
    category: 'cycle',
    severity: 'info',
    subsystem: 'Carousel & Gate',
    message:
      'Holding gate set to Closed; conceptual carousel referenced at Compartment 01 · Plastic (0°).',
  },
  {
    id: 2,
    timestamp: '00:00:01',
    category: 'sensors',
    severity: 'info',
    subsystem: 'Sensor Hub',
    message:
      'Camera, moisture probes, inductive coil, and LED array initialized to simulated standby.',
  },
  {
    id: 1,
    timestamp: '00:00:00',
    category: 'cycle',
    severity: 'info',
    subsystem: 'Demo Runtime',
    message:
      'Frontend demonstration initialized in System ready state (Simulated only — no physical hardware connected).',
  },
] as const;
