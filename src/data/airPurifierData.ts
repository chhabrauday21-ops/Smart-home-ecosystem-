export const AEROVEX_DISCLAIMER =
  'CONCEPT MODEL — SAMPLE SPECIFICATIONS — NOT VALIDATED';

export const AEROVEX_IDENTITY = {
  productName: 'AEROVEX AP-01',
  shortName: 'AEROVEX',
  modelNumber: 'AP-01',
  productType: 'Smart Air Purifier — Concept Model',
  shortType: 'Smart Air Purifier',
  brand: 'Autowaste Solutions Inc.',
  designCategory: 'Conceptual Indoor Air Purification System',
  positioning:
    'A futuristic air purification concept designed for modern indoor environments.',
  controlInterface: 'Conceptual Digital Control Panel',
  operatingModesLabel: 'Auto, Sleep, Manual',
  display: 'Conceptual Digital Status Display',
} as const;

export interface AerovexHighlight {
  label: string;
  value: string;
  note: string;
}

export const AEROVEX_HERO_HIGHLIGHTS: ReadonlyArray<AerovexHighlight> = [
  {
    label: 'Suggested coverage',
    value: '300 sq. ft.',
    note: 'Sample placeholder',
  },
  {
    label: 'Suggested airflow',
    value: '200 m³/h',
    note: 'Sample placeholder',
  },
  {
    label: 'Filtration stages',
    value: '3-Stage Concept',
    note: 'Not validated',
  },
];

export interface AerovexFeatureCard {
  index: string;
  title: string;
  category: string;
  description: string;
  icon: 'layers' | 'sliders' | 'wind' | 'shield';
}

export const AEROVEX_FEATURE_CARDS: ReadonlyArray<AerovexFeatureCard> = [
  {
    index: '01',
    title: 'Conceptual 3-Stage Filtration',
    category: 'Air Treatment Concept',
    description:
      'Envisions a stacked cylindrical sequence pairing a Pre-filter, a HEPA-type filter, and an Activated Carbon filter inside a single serviceable drum.',
    icon: 'layers',
  },
  {
    index: '02',
    title: 'Conceptual Digital Control Panel',
    category: 'Interaction Concept',
    description:
      'A flush dark glass crown houses touch-oriented controls and a Conceptual Digital Status Display for selecting Auto, Sleep, or Manual operation.',
    icon: 'sliders',
  },
  {
    index: '03',
    title: 'Balanced Indoor Coverage',
    category: 'Airflow Concept',
    description:
      'Framed around a suggested room coverage of 300 sq. ft. and suggested airflow of 200 m³/h for modern bedrooms, studios, and compact workspaces.',
    icon: 'wind',
  },
  {
    index: '04',
    title: 'Precision Cylindrical Enclosure',
    category: 'Industrial Design Concept',
    description:
      'Finished in matte deep black and graphite grey with a micro-perforated lower intake grille and electric-blue cyan perimeter illumination.',
    icon: 'shield',
  },
];

export interface AerovexFiltrationStage {
  stage: string;
  name: string;
  role: string;
  note: string;
}

export const AEROVEX_FILTRATION_STAGES: ReadonlyArray<AerovexFiltrationStage> = [
  {
    stage: '01',
    name: 'Pre-filter',
    role: 'Outer mesh layer conceptualized to capture larger airborne debris before air enters deeper media.',
    note: 'Conceptual stage',
  },
  {
    stage: '02',
    name: 'HEPA-type filter',
    role: 'Pleated cylindrical stage conceptualized to target finer indoor suspended particles.',
    note: 'Conceptual stage',
  },
  {
    stage: '03',
    name: 'Activated Carbon filter',
    role: 'Inner porous carbon layer conceptualized to help address common household odors and vapors.',
    note: 'Conceptual stage',
  },
];

export type AerovexOperatingModeId = 'auto' | 'sleep' | 'manual';

export interface AerovexOperatingMode {
  id: AerovexOperatingModeId;
  label: string;
  summary: string;
  fanBehavior: string;
  defaultFanLevel: 1 | 2 | 3;
}

export const AEROVEX_OPERATING_MODES: ReadonlyArray<AerovexOperatingMode> = [
  {
    id: 'auto',
    label: 'Auto',
    summary: 'Conceptual adaptive profile intended to balance circulation automatically.',
    fanBehavior: 'Dynamic concept profile',
    defaultFanLevel: 2,
  },
  {
    id: 'sleep',
    label: 'Sleep',
    summary: 'Conceptual low-profile mode intended for quiet overnight indoor environments.',
    fanBehavior: 'Low-speed concept profile',
    defaultFanLevel: 1,
  },
  {
    id: 'manual',
    label: 'Manual',
    summary: 'Conceptual direct control allowing selection across three fan speed levels.',
    fanBehavior: 'User-selected level',
    defaultFanLevel: 3,
  },
];

export const AEROVEX_FAN_LEVELS: ReadonlyArray<{ level: 1 | 2 | 3; label: string }> = [
  { level: 1, label: 'Level 1' },
  { level: 2, label: 'Level 2' },
  { level: 3, label: 'Level 3' },
];

export interface AerovexProcessStep {
  step: string;
  title: string;
  description: string;
}

export const AEROVEX_WORKING_PROCESS: ReadonlyArray<AerovexProcessStep> = [
  {
    step: '01',
    title: 'Perimeter Intake',
    description:
      'Ambient indoor air is conceptually drawn inward around 360 degrees through the micro-perforated lower graphite grille.',
  },
  {
    step: '02',
    title: 'Three-Stage Filtration',
    description:
      'Incoming air passes sequentially through the conceptual Pre-filter, HEPA-type filter, and Activated Carbon filter.',
  },
  {
    step: '03',
    title: 'Mode-Managed Drive',
    description:
      'A compact internal fan concept regulates circulation across 3 fan speed levels under Auto, Sleep, or Manual mode.',
  },
  {
    step: '04',
    title: 'Upward Clean Air Outlet',
    description:
      'Filtered air is conceptually directed upward through the cyan-lit crown ring to circulate across the room.',
  },
];

export interface AerovexSpecRow {
  parameter: string;
  value: string;
  status: string;
  group: 'identity' | 'performance' | 'controls';
  tabular?: boolean;
}

export const AEROVEX_SPEC_ROWS: ReadonlyArray<AerovexSpecRow> = [
  {
    parameter: 'Product Name',
    value: 'AEROVEX AP-01',
    status: 'Concept identity',
    group: 'identity',
  },
  {
    parameter: 'Model Number',
    value: 'AP-01',
    status: 'Concept identity',
    group: 'identity',
    tabular: true,
  },
  {
    parameter: 'Product Type',
    value: 'Smart Air Purifier',
    status: 'Concept model',
    group: 'identity',
  },
  {
    parameter: 'Design Category',
    value: 'Conceptual Indoor Air Purification System',
    status: 'Concept model',
    group: 'identity',
  },
  {
    parameter: 'Brand',
    value: 'Autowaste Solutions Inc.',
    status: 'Concept branding',
    group: 'identity',
  },
  {
    parameter: 'Suggested Room Coverage',
    value: '300 sq. ft.',
    status: 'Sample · Not validated',
    group: 'performance',
    tabular: true,
  },
  {
    parameter: 'Suggested Airflow',
    value: '200 m³/h',
    status: 'Sample · Not validated',
    group: 'performance',
    tabular: true,
  },
  {
    parameter: 'Conceptual Filtration Stages',
    value: 'Pre-filter, HEPA-type filter, Activated Carbon filter',
    status: 'Sample · Not validated',
    group: 'performance',
  },
  {
    parameter: 'Conceptual Fan Speed Levels',
    value: '3',
    status: 'Sample · Not validated',
    group: 'controls',
    tabular: true,
  },
  {
    parameter: 'Conceptual Operating Modes',
    value: '3 (Auto, Sleep, Manual)',
    status: 'Sample · Not validated',
    group: 'controls',
    tabular: true,
  },
  {
    parameter: 'Control Interface',
    value: 'Conceptual Digital Control Panel',
    status: 'Concept model',
    group: 'controls',
  },
  {
    parameter: 'Display',
    value: 'Conceptual Digital Status Display',
    status: 'Concept model',
    group: 'controls',
  },
];
