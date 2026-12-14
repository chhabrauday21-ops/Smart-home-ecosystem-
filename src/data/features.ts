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
    kicker: '03 · ENGINEERING DESIGN · PHYSICAL ENCLOSURE',
    title: 'Hexagonal Aluminium & Acrylic Enclosure',
    summary:
      'Six-sided vertical frame built from aluminium extrusions and transparent acrylic panels, standing 1490 mm tall with a 700 mm hexagonal width reference and a circular upper waste input.',
    specs: [
      { label: 'Overall Height (Confirmed)', value: '1490 mm' },
      { label: 'Hexagonal Width (Ref. Unspecified)', value: '700 mm' },
      { label: 'Structural Frame', value: 'Aluminium' },
      { label: 'Perimeter Glazing', value: 'Clear Acrylic' },
    ],
    details: [
      'Physical structure: Six-sided vertical enclosure topped by a circular upper waste input funnel.',
      'Dimension note: 700 mm hexagonal width measurement convention (across flats vs. across corners) is unspecified on DWG WS-01A.',
      'Clear acrylic panels allow visual inspection of internal sensing, trapdoor holding, and carousel rotation.',
    ],
  },
  enclave: {
    id: 'enclave',
    kicker: '04 · AI DETECTION SYSTEM · HARDWARE & SOFTWARE',
    title: 'Tri-Modal Sensor Hub & Laptop AI',
    summary:
      'Fixed integrated sensor hub unites optical vision, capacitive moisture detection, and inductive metal detection, feeding sensor inputs to laptop-based AI classification software.',
    specs: [
      { label: 'Optical Input', value: 'Computer Vision' },
      { label: 'Moisture Input', value: 'Capacitive' },
      { label: 'Metal Input', value: 'Inductive' },
      { label: 'Classification Host', value: 'Laptop Software' },
    ],
    details: [
      'Physical sensing hardware: Fixed integrated sensor hub mounted above the holding chamber.',
      'Software layer: Laptop-based AI classification evaluates captured inputs against the five waste streams.',
      'Sensor models, camera specs, and inference latency benchmarks are pending prototype selection.',
    ],
  },
  attestation: {
    id: 'attestation',
    kicker: '06 · AUTOMATED CAROUSEL MECHANISM · CONTROL & ACTUATION',
    title: 'Servo Trapdoor & Stepper-Driven Carousel',
    summary:
      'A servo-controlled holding trapdoor stabilizes items during scanning, while a stepper motor and drive gear assembly rotate the five-bin carousel around a central shaft.',
    specs: [
      { label: 'Holding Gate', value: 'Servo Trapdoor' },
      { label: 'Carousel Drive', value: 'Stepper + Gear' },
      { label: 'Axis Structure', value: 'Central Shaft' },
      { label: 'Index Span', value: '5 Bins (360°)' },
    ],
    details: [
      'Control actuation: Servo motor holds or releases the trapdoor plate beneath the sensor hub.',
      'Rotary indexing: Stepper motor and drive gear rotate the five-bin platform around the central vertical shaft.',
      'Development status: Hinge mechanics, motor torque sizing, and controller firmware remain proposed concepts.',
    ],
  },
  photonic: {
    id: 'photonic',
    kicker: '07 · WORKING PROCESS · FIVE-STAGE SEQUENCE',
    title: 'Sequential Drop, Scan, Classify & Index Cycle',
    summary:
      'Each item enters the circular upper input, pauses on the closed trapdoor under the sensor hub, is classified on the laptop, and drops when the target bin aligns.',
    specs: [
      { label: 'Stage 1–2', value: 'Drop & Scan' },
      { label: 'Stage 3', value: 'AI Classify' },
      { label: 'Stage 4', value: 'Rotate Carousel' },
      { label: 'Stage 5', value: 'Open & Release' },
    ],
    details: [
      'Physical step: Incoming waste drops through the circular upper port onto the closed holding trapdoor.',
      'Software & control step: Fixed sensor hub captures vision, moisture, and metal data for laptop AI classification.',
      'Mechanical actuation step: Stepper motor rotates the carousel to the assigned bin before the servo trapdoor opens.',
    ],
  },
  observability: {
    id: 'observability',
    kicker: '08 · SYSTEM ARCHITECTURE · DOMAIN BOUNDARIES',
    title: 'Physical, Control & Software Layers',
    summary:
      'Clean functional separation across structural mechanics, electro-mechanical actuation, and external laptop AI decision logic.',
    specs: [
      { label: 'Layer 1', value: 'Physical Frame' },
      { label: 'Layer 2', value: 'Sensor & Control' },
      { label: 'Layer 3', value: 'Laptop Software' },
      { label: 'Output Streams', value: '5 Categories' },
    ],
    details: [
      'Physical components: Hexagonal aluminium frame, acrylic panels, top input, central shaft, and five-bin carousel.',
      'Control systems: Fixed sensor hub hardware, servo-controlled trapdoor actuator, and stepper gear drive.',
      'Software system: Laptop-based AI classification model and bin-selection command logic (proposed development scope).',
    ],
  },
};

export const INFO_SHEETS: Record<InfoSheetId, InfoSheetDetail> = {
  pricing: {
    id: 'pricing',
    kicker: '09 · TECHNICAL SPECIFICATIONS · DWG WS-01A',
    title: 'Confirmed Specifications vs. Pending Parameters',
    summary:
      'Auditable engineering baseline distinguishing established WS-01A geometry and subsystems from unbenchmarked parameters.',
    specs: [
      { label: 'Overall Height (Confirmed)', value: '1490 mm' },
      { label: 'Hex Width (Ref. Unspecified)', value: '700 mm' },
      { label: 'Enclosure Materials', value: 'Alu + Acrylic' },
      { label: 'Collection Bins', value: '5 Categories' },
    ],
    paragraphs: [
      'Confirmed physical baseline: Six-sided vertical hexagonal frame, aluminium extrusions, transparent acrylic panels, circular upper waste input, central shaft, and five-bin rotating carousel.',
      'Confirmed control & sensing concepts: Fixed integrated sensor hub (computer vision, capacitive moisture detection, inductive metal detection), servo-controlled holding trapdoor, stepper motor and drive gear assembly, and laptop-based AI classification.',
      'Unspecified / pending engineering validation: Exact across-flats vs. across-corners 700 mm convention, motor torque, power requirements, throughput rate, and classification accuracy.',
    ],
  },
  docs: {
    id: 'docs',
    kicker: '12 · PROJECT INFORMATION · DWG NO: WS-01A',
    title: 'Autowaste Solutions Inc. — System Blueprint Overview',
    summary:
      'Reference summary for Drawing WS-01A covering the Hexagonal Waste Separator System architecture, working loop, and development boundary.',
    specs: [
      { label: 'Drawing Number', value: 'WS-01A' },
      { label: 'Organisation', value: 'Autowaste' },
      { label: 'Enclosure Form', value: '6-Sided Hex' },
      { label: 'Target Streams', value: '5 Categories' },
    ],
    paragraphs: [
      'Physical & mechanical scope: Vertical hexagonal enclosure (1490 mm overall height; 700 mm hexagonal width with unspecified convention), circular upper waste input, central shaft, stepper drive gear, and five-bin carousel.',
      'Sensing & software scope: Fixed integrated sensor hub feeding vision, capacitive moisture, and inductive metal data to laptop-based AI classification software (proposed engineering development scope).',
    ],
  },
  privacy: {
    id: 'privacy',
    kicker: '10 · ENGINEERING DEVELOPMENT · PROPOSAL SCOPE',
    title: 'Confirmed Architecture vs. Proposed Development',
    summary:
      'Distinguishes established WS-01A mechanical/sensing architecture from future engineering validation tasks.',
    specs: [
      { label: 'Established', value: 'WS-01A Layout' },
      { label: 'Proposed', value: 'Bench Validation' },
    ],
    paragraphs: [
      'Future development proposals—including laptop-to-actuator control interfaces, dataset training for the five categories, motor torque validation, and gate hinge detailing—are not claimed as field-proven capabilities.',
    ],
  },
  terms: {
    id: 'terms',
    kicker: '11 · SAFETY AND LIMITATIONS · ENGINEERING BOUNDARIES',
    title: 'Operational Constraints & Safety Considerations',
    summary:
      'Structural containment, unverified certification status, and system dependencies for WS-01A.',
    specs: [
      { label: 'Perimeter Guard', value: 'Acrylic Panels' },
      { label: 'Certifications', value: 'None Claimed' },
    ],
    paragraphs: [
      'Transparent acrylic perimeter panels isolate moving actuation parts (holding trapdoor and rotating carousel). The system requires an external laptop for AI classification and has no claimed regulatory certifications, load-cell weight limits, or hazardous-waste handling ratings.',
    ],
  },
  soc2: {
    id: 'soc2',
    kicker: '03 · MATERIALS & CONTAINMENT · WS-01A',
    title: 'Enclosure Materials & Structural Visibility',
    summary:
      'Aluminium extrusion framing and clear acrylic perimeter panels balance rigidity with full visual monitoring.',
    specs: [
      { label: 'Frame Structure', value: 'Aluminium' },
      { label: 'Side Panels', value: 'Clear Acrylic' },
    ],
    paragraphs: [
      'Extruded aluminium vertical and hexagonal cross-members support the top hopper and internal sensor hub while transparent acrylic panels enclose the actuation bay.',
    ],
  },
  status: {
    id: 'status',
    kicker: '05 · FIVE-CATEGORY WASTE SEGREGATION',
    title: 'Target Collection Streams (5-Bin Carousel)',
    summary:
      'Incoming waste is routed into five distinct bins mounted on the 360-degree rotating carousel.',
    specs: [
      { label: 'Total Categories', value: '5 Streams' },
      { label: 'Carousel Indexing', value: '72° / Bin' },
    ],
    paragraphs: [
      '1. Plastic · 2. Dry Waste · 3. Wet Organic · 4. Metallic · 5. Non-Metallic. Carousel positioning aligns the classified bin beneath the servo-controlled holding trapdoor.',
    ],
  },
};
