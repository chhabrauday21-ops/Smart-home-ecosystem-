export interface OperatingStepSpec {
  stepNumber: number;
  indexLabel: string;
  title: string;
  description: string;
  activeComponent: string;
  flowSummary: string;
  highlightIds: readonly (
    | 'input'
    | 'hub'
    | 'sensors'
    | 'laptop'
    | 'drive'
    | 'trapdoor'
    | 'bin'
  )[];
}

export const OPERATING_CYCLE_STEPS: readonly OperatingStepSpec[] = [
  {
    stepNumber: 1,
    indexLabel: 'STEP 01',
    title: 'WASTE DROP',
    description: 'Waste enters through the upper circular input port.',
    activeComponent: 'Upper circular input port & funnel assembly',
    flowSummary: 'Material flow: Discrete item enters upper port and guides down funnel.',
    highlightIds: ['input'],
  },
  {
    stepNumber: 2,
    indexLabel: 'STEP 02',
    title: 'HOLD AND SCAN',
    description:
      'The servo-controlled holding gate retains the waste while the fixed sensor hub collects image and sensor information.',
    activeComponent: 'Servo-controlled holding gate & fixed sensor hub',
    flowSummary: 'Material stabilized on closed gate; chamber illuminated for acquisition.',
    highlightIds: ['trapdoor', 'hub'],
  },
  {
    stepNumber: 3,
    indexLabel: 'STEP 03',
    title: 'SENSOR DATA PROCESSING',
    description:
      'The camera, moisture probes and inductive detector provide their respective observations.',
    activeComponent: 'AI Vision Camera, capacitive moisture probes & inductive detector',
    flowSummary: 'Signal flow: Optical, moisture, and metal observations transmitted to laptop.',
    highlightIds: ['hub', 'sensors'],
  },
  {
    stepNumber: 4,
    indexLabel: 'STEP 04',
    title: 'AI CLASSIFICATION',
    description:
      'The laptop-based AI system evaluates the available information and selects a waste category.',
    activeComponent: 'Laptop-based AI classification system',
    flowSummary: 'Control decision: Multimodal inputs evaluated to assign target bin index.',
    highlightIds: ['laptop'],
  },
  {
    stepNumber: 5,
    indexLabel: 'STEP 05',
    title: 'CAROUSEL POSITIONING',
    description:
      'The stepper motor and drive gear assembly position the appropriate collection compartment beneath the release mechanism.',
    activeComponent: 'Stepper motor, drive gear assembly & rotating carousel platform',
    flowSummary: 'Mechanical actuation: 360-degree carousel indexes target compartment.',
    highlightIds: ['drive', 'bin'],
  },
  {
    stepNumber: 6,
    indexLabel: 'STEP 06',
    title: 'CONTROLLED RELEASE',
    description:
      'After the position is verified and release conditions are satisfied, the servo-controlled gate opens.',
    activeComponent: 'Servo actuator & holding trapdoor gate',
    flowSummary: 'Release interlock satisfied: Holding gate pivots open downward.',
    highlightIds: ['trapdoor'],
  },
  {
    stepNumber: 7,
    indexLabel: 'STEP 07',
    title: 'WASTE COLLECTION',
    description: 'The waste enters the selected collection bin.',
    activeComponent: 'Aligned PVC collection compartment',
    flowSummary: 'Material flow: Item drops cleanly into the indexed collection bin.',
    highlightIds: ['bin'],
  },
] as const;
