import {
  FeatureSpecDetail,
  FeatureSpecId,
  InfoSheetDetail,
  InfoSheetId,
} from '../types/strata';

export const STRATA_IMAGES = {
  heroDesktop: '/src/assets/images/hero_hex_separator_1796888046183.jpg',
  heroMobile: '/src/assets/images/hero_hex_separator_1796888046183.jpg',
  fiberOptics: '/src/assets/images/sensor_hub_macro_1796888046516.jpg',
  core3dStage: '/src/assets/images/hero_hex_separator_1796888046183.jpg',
} as const;

export const FEATURE_SPECS: Record<FeatureSpecId, FeatureSpecDetail> = {
  orchestration: {
    id: 'orchestration',
    kicker: '01 · CONFIRMED ARCHITECTURE · ENCLOSURE',
    title: 'Vertical Hexagonal Enclosure',
    summary:
      'Six-sided vertical frame built from aluminium extrusions and transparent acrylic panels, standing 1490 mm tall with a 700 mm hexagonal width reference and a circular upper waste input.',
    specs: [
      { label: 'Overall Height (Confirmed)', value: '1490 mm' },
      { label: 'Hexagonal Width (Ref. Unspecified)', value: '700 mm' },
      { label: 'Frame Material (Confirmed)', value: 'Aluminium' },
      { label: 'Side Glazing (Confirmed)', value: 'Clear Acrylic' },
    ],
    details: [
      'Confirmed geometry: Six-sided vertical enclosure with a circular upper waste input port.',
      'Drawing note: 700 mm hexagonal width measurement convention (across flats vs. across corners) is unspecified on DWG WS-01A.',
      'Transparent acrylic panels provide full visual inspection of the holding trapdoor, central shaft, and rotating five-bin carousel.',
    ],
  },
  enclave: {
    id: 'enclave',
    kicker: '02 · CONFIRMED SUBSYSTEM · SENSING',
    title: 'Fixed Integrated Sensor Hub',
    summary:
      'Stationary upper inspection ring uniting computer vision, capacitive moisture detection, and inductive metal detection above the holding chamber.',
    specs: [
      { label: 'Optical Sensing', value: 'AI Vision' },
      { label: 'Moisture Sensing', value: 'Capacitive' },
      { label: 'Metal Sensing', value: 'Inductive' },
      { label: 'Mounting State', value: 'Fixed Hub' },
    ],
    details: [
      'Confirmed concept: Combines optical imaging with dielectric moisture and electromagnetic metal sensing before release.',
      'Downward-facing arrangement inspects waste while stabilized on the servo-controlled holding trapdoor.',
      'Component part numbers, controller microarchitectures, and sampling rates are pending detailed BOM selection.',
    ],
  },
  attestation: {
    id: 'attestation',
    kicker: '03 · CONFIRMED MECHANISM · ACTUATION',
    title: 'Servo Trapdoor & Stepper Carousel',
    summary:
      'A servo-controlled holding trapdoor retains incoming items during sensing, while a stepper motor and drive gear assembly rotate the five-bin carousel around a central shaft.',
    specs: [
      { label: 'Holding Gate', value: 'Servo Trapdoor' },
      { label: 'Carousel Drive', value: 'Stepper + Gear' },
      { label: 'Axis Structure', value: 'Central Shaft' },
      { label: 'Collection Bays', value: '5 Bins (360°)' },
    ],
    details: [
      'Confirmed mechanism: Servo-controlled trapdoor holds waste stationary beneath the fixed sensor hub.',
      'Stepper motor and drive gear assembly index the five-bin rotating carousel around the central shaft.',
      'Proposed engineering concept: Hinge geometry, motor torque sizing, and gate actuation clearances remain to be finalized in CAD.',
    ],
  },
  photonic: {
    id: 'photonic',
    kicker: '04 · PROPOSED PIPELINE · AI CLASSIFICATION',
    title: 'Laptop-Based AI Classification',
    summary:
      'Sensor streams from computer vision, capacitive moisture probes, and inductive metal detection feed a laptop-based AI model to assign each item to one of five categories.',
    specs: [
      { label: 'Compute Host', value: 'External Laptop' },
      { label: 'Input Modalities', value: '3 Sensor Streams' },
      { label: 'Output Classes', value: '5 Categories' },
      { label: 'Validation Stage', value: 'Concept / Proto' },
    ],
    details: [
      'Proposed engineering workflow: Laptop processes camera frames alongside moisture and metal signals.',
      'Assigns target bin index across Plastic, Dry Waste, Wet Organic, Metallic, or Non-Metallic.',
      'Classification accuracy metrics and inference latency figures are intentionally omitted until physical bench testing.',
    ],
  },
  observability: {
    id: 'observability',
    kicker: '05 · SYSTEM WORKFLOW · DWG WS-01A',
    title: 'Five-Stage Automated Segregation Cycle',
    summary:
      'Incoming waste enters the circular upper port, pauses on the holding trapdoor for multi-modal scanning, is classified via laptop AI, and drops into the indexed carousel bin.',
    specs: [
      { label: 'Drawing Number', value: 'WS-01A' },
      { label: 'Organisation', value: 'Autowaste' },
      { label: 'Collection Bins', value: '5 Categories' },
      { label: 'Cycle Sequence', value: '5 Stages' },
    ],
    details: [
      'Stage 1–2: Waste drop through circular upper input onto the closed servo-controlled holding trapdoor for multi-sensor capture.',
      'Stage 3–4: Laptop-based AI classification selects the category and signals the stepper motor and drive gear to align the carousel.',
      'Stage 5: Holding trapdoor opens to deposit the item into the aligned bin before returning to closed state.',
    ],
  },
};

export const INFO_SHEETS: Record<InfoSheetId, InfoSheetDetail> = {
  pricing: {
    id: 'pricing',
    kicker: 'DWG WS-01A · CONFIRMED SPECIFICATIONS',
    title: 'Hexagonal Waste Separator Technical Baseline',
    summary:
      'Verified architectural dimensions, enclosure materials, and subsystem scope for the WS-01A engineering design by Autowaste Solutions Inc.',
    specs: [
      { label: 'Overall Height (Confirmed)', value: '1490 mm' },
      { label: 'Hexagonal Width (Ref. Unspecified)', value: '700 mm' },
      { label: 'Frame & Panels', value: 'Alu + Acrylic' },
      { label: 'Collection Capacity', value: '5-Bin Carousel' },
    ],
    paragraphs: [
      'Confirmed enclosure: Six-sided vertical hexagonal frame utilizing aluminium extrusions, transparent acrylic panels, and a circular upper waste input.',
      'Confirmed subsystems: Fixed integrated sensor hub (computer vision, capacitive moisture detection, inductive metal detection), servo-controlled holding trapdoor, central shaft, stepper motor with drive gear assembly, and five-bin rotating carousel.',
      'Note on accuracy: Detailed motor torque ratings, power draw, throughput capacity, and regulatory certifications are not yet established and are omitted.',
    ],
  },
  docs: {
    id: 'docs',
    kicker: 'DRAWING NO: WS-01A · STRUCTURAL OVERVIEW',
    title: 'Autowaste Solutions Inc. — System Blueprint',
    summary:
      'End-to-end mechanical and classification layout distinguishing confirmed WS-01A geometry from proposed system engineering concepts.',
    specs: [
      { label: 'Drawing Number', value: 'WS-01A' },
      { label: 'Structure', value: '6-Sided Hex' },
      { label: 'AI Compute', value: 'Laptop-Based' },
      { label: 'Categories', value: '5 Streams' },
    ],
    paragraphs: [
      '1. Confirmed Hardware Architecture: Vertical hexagonal enclosure (1490 mm height; 700 mm width with measurement convention unspecified), circular top input, fixed integrated sensor hub, central shaft, stepper gear drive, and 5-bin carousel.',
      '2. Proposed Engineering Concepts: Trapdoor hinge mechanics, laptop-to-actuator control link, and multi-modal AI fusion thresholds remain conceptual engineering definitions prior to hardware commissioning.',
    ],
  },
  privacy: {
    id: 'privacy',
    kicker: 'ENGINEERING SCOPE · CONFIRMED VS. CONCEPT',
    title: 'Laptop-Based AI Classification Pipeline',
    summary:
      'Proposed local workstation classification architecture using vision, capacitive moisture, and inductive metal inputs without unverified cloud claims.',
    specs: [
      { label: 'Processing Node', value: 'Laptop Host' },
      { label: 'Sensor Inputs', value: 'Vision + M/M' },
    ],
    paragraphs: [
      'Proposed concept: Camera images and binary/analog moisture and metal readings are evaluated locally on a connected laptop to determine the target bin among the five categories.',
    ],
  },
  terms: {
    id: 'terms',
    kicker: 'DOCUMENTATION INTEGRITY · SPECIFICATION POLICY',
    title: 'Confirmed vs. Proposed Engineering Notice',
    summary:
      'All public product materials strictly separate established WS-01A architectural facts from unbenchmarked operational concepts.',
    specs: [
      { label: 'Confirmed Specs', value: 'DWG WS-01A' },
      { label: 'Benchmarks', value: 'Pending Test' },
    ],
    paragraphs: [
      'Dimensions (1490 mm overall height; 700 mm hexagonal width with unspecified convention), material classes, and the five waste categories are confirmed. Throughput speeds, accuracy scores, and certifications are not claimed.',
    ],
  },
  soc2: {
    id: 'soc2',
    kicker: 'MECHANICAL & MATERIALS · WS-01A',
    title: 'Enclosure Materials & Inspection Access',
    summary:
      'Six-sided structural framing combines extruded aluminium members with clear acrylic panels for safe mechanical visibility.',
    specs: [
      { label: 'Primary Frame', value: 'Aluminium' },
      { label: 'Viewing Panels', value: 'Clear Acrylic' },
    ],
    paragraphs: [
      'Transparent acrylic perimeter panels isolate moving actuation components—the servo trapdoor and stepper-driven five-bin carousel—while maintaining continuous visual observation.',
    ],
  },
  status: {
    id: 'status',
    kicker: 'TAXONOMY · FIVE COLLECTION STREAMS',
    title: 'Target Waste Segregation Categories',
    summary:
      'Incoming waste is routed via the rotating five-bin carousel into five dedicated collection streams.',
    specs: [
      { label: 'Total Categories', value: '5 Streams' },
      { label: 'Carousel Motion', value: '360° Indexing' },
    ],
    paragraphs: [
      '1. Plastic · 2. Dry Waste · 3. Wet Organic · 4. Metallic · 5. Non-Metallic. Each stream corresponds to one radial bin positioned on the central-shaft carousel.',
    ],
  },
};
