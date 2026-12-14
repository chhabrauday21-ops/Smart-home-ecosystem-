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
    title: 'Established blueprint architecture',
    status: 'CONFIRMED BLUEPRINT',
    summary:
      'Drawing WS-01A establishes the foundational mechanical arrangement: a 1490 mm tall vertical hexagonal aluminium and clear acrylic enclosure, circular upper waste drop, stationary tri-modal sensor hub, servo-controlled trapdoor, and central-shaft five-bin rotary carousel.',
    keyTopics: [
      '1490 mm enclosure height & 60° hexagonal side-angle layout',
      'Stationary upper inspection zone above servo holding gate',
      'Five PVC bins indexed on a 360° stepper-driven carousel',
      'External laptop-based AI classification concept',
    ],
    deliverables: [
      'WS-01A general arrangement and material legend baseline',
      'Confirmed division between stationary chamber and rotating base',
    ],
    gateCriterion: 'Baseline frozen as structural reference; no unconfirmed hardware claimed.',
  },
  {
    id: 'proposed-improvements',
    number: 2,
    code: 'STAGE 02',
    title: 'Proposed engineering improvements',
    status: 'PROPOSED WORK',
    summary:
      'Architectural additions proposed to transition WS-01A from a conceptual mechanical layout to an automated prototype. None of these proposed additions represent completed or verified hardware features.',
    keyTopics: [
      'Establishing controller architecture to coordinate sensing and actuation',
      'Designing carousel homing to establish an absolute zero-bin reference',
      'Establishing five-bin positioning logic (72° radial sector targets)',
      'Structured host-to-controller command handshake during cycle execution',
    ],
    deliverables: [
      'Proposed embedded control topology (hardware unselected)',
      'Proposed homing & indexing sequence specification',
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
      'Dimensional and kinematic parameters omitted from Drawing WS-01A must be resolved before structural fabrication, bin molding, or drive train sizing can begin.',
    keyTopics: [
      'Clarifying the 700 mm width convention (flat-to-flat vs. corner-to-corner)',
      'Finalising carousel dimensions, platform diameter, and PVC bin capacities',
      'Establishing five-bin positioning tolerances relative to drop chute',
      'Selecting drive gear ratio, shaft bearings, and trapdoor hinge geometry',
    ],
    deliverables: [
      'Dimensioned hexagonal cross-section manufacturing drawings',
      'Motor torque budget & gear tooth engagement specification',
    ],
    gateCriterion: 'Unresolved: 700 mm measurement basis and bin envelope remain open.',
  },
  {
    id: 'unresolved-electronics',
    number: 4,
    code: 'STAGE 04',
    title: 'Unresolved electronics specifications',
    status: 'UNRESOLVED DECISION',
    summary:
      'Electrical power architecture, embedded processing hardware, and sensor signal conditioning remain open engineering decisions outside the original WS-01A drawing.',
    keyTopics: [
      'Selecting compatible sensors (vision camera, capacitive moisture probes, inductive coil, LED array)',
      'Establishing controller architecture and actuator driver electronics',
      'Defining carousel homing sensor hardware (optical slot, Hall effect, or limit switch)',
      'Specifying power rails, isolation, and laptop communication interface',
    ],
    deliverables: [
      'Bill of electronic components and wiring harness schematic',
      'Power supply distribution & electrical interface document',
    ],
    gateCriterion: 'Unresolved: No microcontroller, sensor model, or bus protocol selected.',
  },
  {
    id: 'ai-requirements',
    number: 5,
    code: 'STAGE 05',
    title: 'AI development requirements',
    status: 'VALIDATION REQUIRED',
    summary:
      'Reliable classification on the external laptop requires unambiguous class definitions and representative multi-modal training data across optical, moisture, and inductive inputs.',
    keyTopics: [
      'Defining mutually exclusive waste categories across Plastic, Dry Waste, Wet Organic, Metallic, and Non-Metallic',
      'Establishing AI dataset and evaluation requirements under controlled LED illumination',
      'Resolving multi-sensor tie-breaking rules (e.g., wet metallic foil or damp cardboard)',
      'Setting out-of-sample confusion-matrix and latency evaluation criteria',
    ],
    deliverables: [
      'Category taxonomy specification eliminating overlapping definitions',
      'Multi-modal dataset collection & offline benchmark protocol',
    ],
    gateCriterion: 'Requires labeled calibration samples gathered inside the actual enclosure.',
  },
  {
    id: 'safety-considerations',
    number: 6,
    code: 'STAGE 06',
    title: 'Safety considerations',
    status: 'VALIDATION REQUIRED',
    summary:
      'Automated trapdoor closure, stepper rotation, and LED/electrical integration introduce pinch, electrical, and jamming hazards requiring deterministic engineering safeguards.',
    keyTopics: [
      'Developing safety interlocks gating trapdoor release on verified carousel alignment',
      'Enclosure access interlocks behind removable transparent acrylic panels',
      'Trapdoor pinch/jam current limiting and power-loss safe hold behavior',
      'Electrical fusing, low-voltage separation, and manual stop accessibility',
    ],
    deliverables: [
      'Hardware/software interlock state table & failure-mode checklist',
      'Acrylic panel guarding & maintenance lockout guidelines',
    ],
    gateCriterion: 'Mandatory before powered continuous-cycle prototype trials.',
  },
  {
    id: 'testing-validation',
    number: 7,
    code: 'STAGE 07',
    title: 'Testing and validation requirements',
    status: 'VALIDATION REQUIRED',
    summary:
      'Integrated physical verification program required to establish actual sorting accuracy, cycle speed, mechanical repeatability, and sensor reliability on a constructed prototype.',
    keyTopics: [
      'Carousel homing repeatability and 360° five-bin positioning drift tests',
      'Capacitive moisture and inductive coil cross-talk and threshold calibration',
      'End-to-end AI classification accuracy evaluation against unseen waste batches',
      'Continuous trapdoor actuation endurance and jam-recovery validation',
    ],
    deliverables: [
      'Bench subsystem test reports & full-system sorting trial metrics',
      'Commissioning sign-off package (not yet initiated)',
    ],
    gateCriterion: 'Physical prototype not yet built or tested; zero empirical claims made.',
  },
] as const;

export const KEY_ENGINEERING_DECISIONS: readonly KeyEngineeringDecision[] = [
  {
    id: 'dec-700mm',
    topic: 'Clarifying the 700 mm width convention',
    stageNumber: 3,
    status: 'UNRESOLVED',
    summary: 'Confirm across-flats vs. across-corners measurement on hexagonal frame.',
  },
  {
    id: 'dec-carousel-dim',
    topic: 'Finalising carousel dimensions',
    stageNumber: 3,
    status: 'UNRESOLVED',
    summary: 'Fix rotating deck diameter, bin wall geometry, and enclosure clearance.',
  },
  {
    id: 'dec-five-bin',
    topic: 'Establishing five-bin positioning',
    stageNumber: 2,
    status: 'PROPOSED',
    summary: 'Validate 72° sector indexing accuracy beneath the drop chute.',
  },
  {
    id: 'dec-homing',
    topic: 'Designing carousel homing',
    stageNumber: 2,
    status: 'PROPOSED',
    summary: 'Add zero-reference indexing sensor so power-on position is deterministic.',
  },
  {
    id: 'dec-categories',
    topic: 'Defining mutually exclusive waste categories',
    stageNumber: 5,
    status: 'REQUIRED',
    summary: 'Resolve overlaps between Dry, Non-Metallic, Plastic, and Wet Organic.',
  },
  {
    id: 'dec-sensors',
    topic: 'Selecting compatible sensors',
    stageNumber: 4,
    status: 'UNRESOLVED',
    summary: 'Match camera FOV, capacitive probes, coil range, and LED output.',
  },
  {
    id: 'dec-controller',
    topic: 'Establishing controller architecture',
    stageNumber: 4,
    status: 'UNRESOLVED',
    summary: 'Select embedded controller, stepper/servo drivers, and host interface.',
  },
  {
    id: 'dec-interlocks',
    topic: 'Developing safety interlocks',
    stageNumber: 6,
    status: 'REQUIRED',
    summary: 'Enforce panel guarding, homing check, and gate-release interlocks.',
  },
  {
    id: 'dec-dataset',
    topic: 'Establishing AI dataset and evaluation requirements',
    stageNumber: 5,
    status: 'REQUIRED',
    summary: 'Define training corpus, lighting baseline, and confusion-matrix metrics.',
  },
] as const;
