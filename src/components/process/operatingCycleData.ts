export type WorkingPrincipleStageId =
  | 'input'
  | 'holding'
  | 'selection'
  | 'positioning'
  | 'discharge'
  | 'reset';

export interface WorkingPrincipleStageSpec {
  id: WorkingPrincipleStageId;
  stepNumber: number;
  indexLabel: string;
  title: string;
  shortTitle: string;
  description: string;
  mechanicalSummary: string;
  activeParts: readonly string[];
  /** Representative part IDs in the STL assembly emphasized for this stage. */
  highlightPartIds: readonly string[];
  /** Stage duration in seconds at 1.0x speed when auto-playing. */
  durationSec: number;
  note: string;
}

export const WORKING_PRINCIPLE_STAGES: readonly WorkingPrincipleStageSpec[] = [
  {
    id: 'input',
    stepNumber: 1,
    indexLabel: 'STAGE 01',
    title: 'INPUT',
    shortTitle: 'Input',
    description:
      'A generic sample object enters through the top opening of Hopper.stl (Z = 315.50–442.00 mm) and travels downward along the upper chute toward the closed trapdoor.',
    mechanicalSummary: 'Hopper entry · Trapdoor closed · Carousel stationary',
    activeParts: ['Hopper.stl'],
    highlightPartIds: ['Hopper'],
    durationSec: 2.2,
    note: 'Uses the exact Hopper.stl mesh. No sensors or automated detection hardware are assumed.',
  },
  {
    id: 'holding',
    stepNumber: 2,
    indexLabel: 'STAGE 02',
    title: 'HOLDING',
    shortTitle: 'Holding',
    description:
      'The sample object rests above the closed hinged trapdoor (_trapdoor.stl, Z = 301.47–323.70 mm) supported by link_bar.stl and hinge_pin 3mm.stl while awaiting a destination command.',
    mechanicalSummary: 'Sample held · Trapdoor locked closed · Ready for bin selection',
    activeParts: ['_trapdoor.stl', 'link_bar.stl', 'hinge_pin 3mm.stl'],
    highlightPartIds: ['_trapdoor', 'link_bar', 'hinge_pin'],
    durationSec: 2.0,
    note: 'Physical actuator/servo hardware and mounting brackets are not present in the supplied STL files.',
  },
  {
    id: 'selection',
    stepNumber: 3,
    indexLabel: 'STAGE 03',
    title: 'DESTINATION SELECTION',
    shortTitle: 'Selection',
    description:
      'The operator manually selects one of the four generic destination bins (Bin 1, Bin 2, Bin 3, or Bin 4). Each sector bin spans 84° and is arranged at 90° intervals on platform.stl.',
    mechanicalSummary: 'Manual bin selection · Interlock engaged · Trapdoor stays closed',
    activeParts: ['bin_x4.stl (×4)', 'platform.stl'],
    highlightPartIds: ['bin_1', 'bin_2', 'bin_3', 'bin_4', 'platform'],
    durationSec: 2.2,
    note: 'Generic labels (Bin 1–Bin 4) are used because final waste categories are not defined in the CAD files.',
  },
  {
    id: 'positioning',
    stepNumber: 4,
    indexLabel: 'STAGE 04',
    title: 'CAROUSEL POSITIONING',
    shortTitle: 'Positioning',
    description:
      'Rotation from the top-mounted compound gear train (motor_pinion.stl → compound_gear_A.stl → compound_gear_B.stl) turns center_rod_3_gear.stl, the Ø16 mm central shaft stack, platform.stl, and the four bins until the selected bin aligns beneath Hopper.stl.',
    mechanicalSummary: 'Top gear train rotating · Shaft & carousel indexing · Trapdoor interlocked closed',
    activeParts: [
      'motor_pinion.stl',
      'compound_gear_A.stl',
      'compound_gear_B.stl',
      'center_rod_1.stl / 2 / 3_gear',
      'platform.stl & bin_x4.stl',
    ],
    highlightPartIds: [
      'motor_pinion',
      'compound_gear_A',
      'compound_gear_B',
      'center_rod_3_gear',
      'center_rod_2',
      'center_rod_1',
      'platform',
    ],
    durationSec: 3.0,
    note: 'Gear speeds and directions are illustrative only — motor model, tooth counts, and exact ratio are unverified.',
  },
  {
    id: 'discharge',
    stepNumber: 5,
    indexLabel: 'STAGE 05',
    title: 'DISCHARGE',
    shortTitle: 'Discharge',
    description:
      'Only after the selected bin reaches the drop position (270° under Hopper.stl) does _trapdoor.stl pivot open about hinge_pin 3mm.stl (Y = −34.30, Z = 319.70 mm), releasing the sample object straight down into the aligned bin.',
    mechanicalSummary: 'Trapdoor pivoting open · Linkage tracking · Sample dropping into target bin',
    activeParts: ['_trapdoor.stl', 'link_bar.stl', 'hinge_pin 3mm.stl', 'Target bin_x4.stl'],
    highlightPartIds: ['_trapdoor', 'link_bar', 'hinge_pin'],
    durationSec: 2.6,
    note: 'Interlock logic and opening angle (60° max) are conceptual software simulation rules, not verified hardware limits.',
  },
  {
    id: 'reset',
    stepNumber: 6,
    indexLabel: 'STAGE 06',
    title: 'RESET',
    shortTitle: 'Reset',
    description:
      'Once the sample clears the chute into the destination bin, _trapdoor.stl pivots back closed, link_bar.stl returns to its resting angle, and the simulated assembly stands by for the next cycle.',
    mechanicalSummary: 'Trapdoor closing · Gear train idle · System returned to standby',
    activeParts: ['_trapdoor.stl', 'link_bar.stl', 'Hopper.stl'],
    highlightPartIds: ['_trapdoor', 'link_bar', 'base'],
    durationSec: 2.2,
    note: 'No sensors confirm physical clearance or bin fill level in this conceptual simulation.',
  },
] as const;

/** Backwards-compatible alias kept for any existing imports. */
export const OPERATING_CYCLE_STEPS = WORKING_PRINCIPLE_STAGES;
export type OperatingStepSpec = WorkingPrincipleStageSpec;
