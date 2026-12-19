export type DevelopmentStatus =
  | 'CONFIRMED BLUEPRINT'
  | 'PROPOSED WORK'
  | 'UNRESOLVED DECISION'
  | 'VALIDATION REQUIRED';

export interface DevelopmentStageSpec {
  id: string;
  number: number;
  code: string;
  title: string;
  status: DevelopmentStatus;
  summary: string;
  keyTopics: readonly string[];
  deliverables: readonly string[];
  gateCriterion: string;
}

export interface KeyEngineeringDecision {
  id: string;
  topic: string;
  stageNumber: number;
  status: 'UNRESOLVED' | 'PROPOSED' | 'REQUIRED';
  summary: string;
}

export const DEVELOPMENT_STAGES: readonly DevelopmentStageSpec[] = [
  {
    id: 'established-blueprint',
    number: 1,
    code: 'STAGE 01',
    title: 'Verified CAD STL mechanical baseline',
    status: 'CONFIRMED BLUEPRINT',
    summary:
      'The supplied 24 binary STL files (DWG WS-01A, Autowaste Solutions Inc.) establish the verified mechanical geometry: 450.00 × 250.00 × 216.51 mm hexagonal frame (mm, Z-up), 18 × Ø10 mm corner rods, 12 × 6.50 mm panels, Ø184 mm rotating platform with four 84° sector bins (Bin 1–Bin 4), Ø16 mm central shaft, top-mounted compound gear train, Hopper.stl, _trapdoor.stl, link_bar.stl, and 3 mm hinge pin.',
    keyTopics: [
      '450.00 mm (Z) × 250.00 mm (X) × 216.51 mm (Y) STL envelope',
      'Four identical bin_x4.stl sector bins (84° span, 255 mm tall)',
      'Top-mounted gear_tray.stl with pinion, compound gears A & B, Ø39 mm flange',
      'Upper Hopper.stl, hinged _trapdoor.stl, link_bar.stl, and hinge_pin 3mm.stl',
    ],
    deliverables: [
      'Verified 24-file STL assembly manifest (50 placed instances)',
      'Confirmed boundary between verified mesh geometry and absent electronics',
    ],
    gateCriterion: 'Mesh geometry verified from binary STLs; not manufacturing tolerances.',
  },
  {
    id: 'proposed-improvements',
    number: 2,
    code: 'STAGE 02',
    title: 'Proposed engineering improvements',
    status: 'PROPOSED WORK',
    summary:
      'Conceptual additions proposed to transition the mechanical STL prototype toward automated operation. None of these items exist in the supplied CAD files yet.',
    keyTopics: [
      'Selecting drive motor & controller architecture to power motor_pinion.stl (Ø4 mm bore)',
      'Designing carousel homing to establish a repeatable Bin 1 zero reference',
      'Confirming four-bin indexing targets (configurable 90° nominal assumption)',
      'Specifying trapdoor servo mount, horn geometry, and linkage retention',
    ],
    deliverables: [
      'Proposed embedded control topology (hardware not specified)',
      'Proposed homing & four-bin indexing specification',
    ],
    gateCriterion: 'Requires engineering review before schematic capture or hardware procurement.',
  },
  {
    id: 'unresolved-mechanical',
    number: 3,
    code: 'STAGE 03',
    title: 'Unresolved mechanical specifications',
    status: 'UNRESOLVED DECISION',
    summary:
      'Mechanical parameters omitted from the binary STL files must be confirmed before fabrication, bin molding, or drive-train sizing can begin.',
    keyTopics: [
      'Confirming exact gear tooth counts, module, and transmission ratio',
      'Selecting actual construction materials for frame, rods, panels, bins, and gears',
      'Verifying manufacturing tolerances, fasteners, bearings, and pivot_pin.stl role',
      'Measuring/confirming individual bin volumetric capacity (Bin 1–Bin 4)',
    ],
    deliverables: [
      'Toleranced manufacturing drawings & bill of materials (BOM)',
      'Drive torque budget & tooth-profile inspection report',
    ],
    gateCriterion: 'Not specified in supplied CAD files; to be confirmed.',
  },
  {
    id: 'unresolved-electronics',
    number: 4,
    code: 'STAGE 04',
    title: 'Unresolved electronics specifications',
    status: 'UNRESOLVED DECISION',
    summary:
      'No motor, servo, sensor, microcontroller, wiring harness, or power supply files exist in the supplied STL repository.',
    keyTopics: [
      'Motor model, voltage, torque, RPM, and power rating (not specified)',
      'Trapdoor servo model and mounting bracket (not specified)',
      'Conceptual sensor models (camera, moisture probe, metal sensor — not in STL)',
      'Power distribution, fusing, microcontroller, and cabling architecture',
    ],
    deliverables: [
      'Bill of electronic components and wiring harness schematic',
      'Power supply distribution & electrical interface document',
    ],
    gateCriterion: 'Not specified in supplied CAD files; no hardware selected.',
  },
  {
    id: 'ai-requirements',
    number: 5,
    code: 'STAGE 05',
    title: 'Classification & waste-category requirements',
    status: 'VALIDATION REQUIRED',
    summary:
      'All four bins are currently labelled generically (Bin 1–Bin 4). No AI camera, dataset, or classification software exists in the supplied CAD files.',
    keyTopics: [
      'Confirming final mutually exclusive waste categories for Bin 1–Bin 4',
      'Evaluating whether optical/moisture/metal sensing hardware is added later',
      'Establishing dataset & offline benchmarking criteria if AI software is pursued',
      'Defining fallback handling for mixed or unrecognized items',
    ],
    deliverables: [
      'Confirmed four-bin taxonomy specification',
      'Verification protocol (required before making any sorting accuracy claims)',
    ],
    gateCriterion: 'No AI model or sensor accuracy claims are currently verified.',
  },
  {
    id: 'safety-considerations',
    number: 6,
    code: 'STAGE 06',
    title: 'Safety considerations',
    status: 'VALIDATION REQUIRED',
    summary:
      'Rotating carousel bins, exposed top gears, and hinged trapdoor movement require physical guards and hardware interlocks before powered prototype testing.',
    keyTopics: [
      'Enclosure interlocks on panel_bottom_DOOR_x3.stl access openings',
      'Rigid internal shrouding over the top-mounted compound gear train',
      'Hardware interlock blocking trapdoor opening while carousel moves',
      'Independent hardwired emergency stop cutting actuator power (not software-only)',
    ],
    deliverables: [
      'Hardware/software interlock state table & failure-mode checklist',
      'Physical guarding & lockout guidelines',
    ],
    gateCriterion: 'No physical safety systems exist in the supplied CAD files.',
  },
  {
    id: 'testing-validation',
    number: 7,
    code: 'STAGE 07',
    title: 'Testing and validation requirements',
    status: 'VALIDATION REQUIRED',
    summary:
      'Physical prototype testing is required before reporting any sorting speed, accuracy, load capacity, or endurance specification.',
    keyTopics: [
      'Carousel homing repeatability and 4-bin alignment drift tests',
      'Top gear train mesh clearance, backlash, and torque validation',
      'Trapdoor hinge_pin 3mm.stl & link_bar.stl endurance cycling',
      'Sorting accuracy and cycle-time benchmarking (not yet measured)',
    ],
    deliverables: [
      'Bench subsystem test reports & prototype trial metrics',
      'Commissioning sign-off package (not yet initiated)',
    ],
    gateCriterion: 'Physical prototype performance is unverified; zero empirical claims made.',
  },
] as const;

export const KEY_ENGINEERING_DECISIONS: readonly KeyEngineeringDecision[] = [
  {
    id: 'dec-gear-ratio',
    topic: 'Confirming gear tooth counts & transmission ratio',
    stageNumber: 3,
    status: 'UNRESOLVED',
    summary: 'Inspect motor_pinion, compound_gear_A, compound_gear_B, and center_rod_3_gear tooth profiles.',
  },
  {
    id: 'dec-materials',
    topic: 'Specifying construction materials & tolerances',
    stageNumber: 3,
    status: 'UNRESOLVED',
    summary: 'STLs define mesh geometry only; frame, rod, panel, gear, and bin materials are TBD.',
  },
  {
    id: 'dec-four-bin',
    topic: 'Confirming four-bin indexing & waste categories',
    stageNumber: 2,
    status: 'PROPOSED',
    summary: 'Verify 90° target positions and assign final categories for Bin 1–Bin 4.',
  },
  {
    id: 'dec-homing',
    topic: 'Designing carousel homing reference',
    stageNumber: 2,
    status: 'PROPOSED',
    summary: 'Add zero-reference indexing sensor so power-on position is deterministic.',
  },
  {
    id: 'dec-pivot-pin',
    topic: 'Identifying pivot_pin.stl mechanical role',
    stageNumber: 3,
    status: 'UNRESOLVED',
    summary: 'Confirm mating bearing/retainer for pivot_pin.stl beneath platform.stl center.',
  },
  {
    id: 'dec-motor-servo',
    topic: 'Selecting drive motor & trapdoor servo',
    stageNumber: 4,
    status: 'UNRESOLVED',
    summary: 'Define motor voltage, torque, RPM, power (Ø4 mm pinion bore) and servo specs.',
  },
  {
    id: 'dec-sensors',
    topic: 'Selecting sensors & electronics architecture',
    stageNumber: 4,
    status: 'UNRESOLVED',
    summary: 'No cameras, moisture probes, metal coils, MCU, wiring, or power supply in repo.',
  },
  {
    id: 'dec-interlocks',
    topic: 'Developing physical safety interlocks',
    stageNumber: 6,
    status: 'REQUIRED',
    summary: 'Enforce door guarding, gear shrouding, and hardwired emergency power cut-off.',
  },
  {
    id: 'dec-testing',
    topic: 'Establishing sorting speed & accuracy benchmarks',
    stageNumber: 7,
    status: 'REQUIRED',
    summary: 'Physical testing required before publishing any performance specifications.',
  },
] as const;
