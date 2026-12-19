export type SubsystemId = 'detection' | 'ai-processing' | 'machine-control' | 'mechanical';

export type FlowTypeId = 'sensor-info' | 'classification-data' | 'control-commands' | 'mechanical-actions';

export interface ArchitectureComponentSpec {
  id: string;
  subsystemId: SubsystemId;
  code: string;
  name: string;
  architectureStatus: 'CONFIRMED BASELINE' | 'PROPOSED ENGINEERING ARCHITECTURE';
  roleSummary: string;
  logicalInputs: string;
  logicalOutputs: string;
  boundaryNote: string;
}

export interface SubsystemSpec {
  id: SubsystemId;
  letter: 'A' | 'B' | 'C' | 'D';
  name: string;
  shortTitle: string;
  domainClassification: string;
  architectureStatus: 'CONFIRMED BASELINE' | 'PROPOSED ENGINEERING ARCHITECTURE';
  summary: string;
  components: readonly ArchitectureComponentSpec[];
}

export interface FlowTypeSpec {
  id: FlowTypeId;
  label: string;
  lineStyleName: string;
  stroke: string;
  dashArray?: string;
  description: string;
}

export interface ArchitectureFlowLink {
  id: string;
  flowType: FlowTypeId;
  fromComponentId: string;
  toComponentId: string;
  fromSubsystem: SubsystemId;
  toSubsystem: SubsystemId;
  label: string;
  proposedInterface: boolean;
}

export const FLOW_TYPE_SPECS: readonly FlowTypeSpec[] = [
  {
    id: 'sensor-info',
    label: 'Sensor Information',
    lineStyleName: 'Solid Green Line',
    stroke: '#46B980',
    description: 'Logical optical, moisture, and inductive metal observations originating from the fixed hub.',
  },
  {
    id: 'classification-data',
    label: 'Classification Data',
    lineStyleName: 'Long-Dashed Ice Blue',
    stroke: '#7CC4FA',
    dashArray: '9 5',
    description: 'Evaluated waste category decisions transmitted between the laptop AI system and control logic.',
  },
  {
    id: 'control-commands',
    label: 'Control Commands',
    lineStyleName: 'Short-Dashed Amber',
    stroke: '#E5A93C',
    dashArray: '4 4',
    description: 'Logical actuation instructions coordinating illumination, stepper indexing, and trapdoor release.',
  },
  {
    id: 'mechanical-actions',
    label: 'Mechanical Actions',
    lineStyleName: 'Dash-Dot Steel Line',
    stroke: '#B8C2D1',
    dashArray: '10 3 2 3',
    description: 'Physical torque transfer, shaft rotation, bin alignment, and holding trapdoor motion.',
  },
] as const;

export const FLOW_TYPE_MAP: Record<FlowTypeId, FlowTypeSpec> = {
  'sensor-info': FLOW_TYPE_SPECS[0],
  'classification-data': FLOW_TYPE_SPECS[1],
  'control-commands': FLOW_TYPE_SPECS[2],
  'mechanical-actions': FLOW_TYPE_SPECS[3],
};

export const ARCHITECTURE_SUBSYSTEMS: readonly SubsystemSpec[] = [
  {
    id: 'detection',
    letter: 'A',
    name: 'DETECTION SUBSYSTEM',
    shortTitle: 'Detection',
    domainClassification: 'Physical Sensing Hardware · Fixed Sensor Hub',
    architectureStatus: 'CONFIRMED BASELINE',
    summary:
      'Stationary sensing suite mounted inside the upper hexagonal chamber to capture visual frames, dielectric moisture characteristics, and metallic presence.',
    components: [
      {
        id: 'det-camera',
        subsystemId: 'detection',
        code: 'A1',
        name: 'AI vision camera',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Captures incoming waste imagery within the illuminated inspection zone.',
        logicalInputs: 'Controlled LED chamber illumination and incoming item presence.',
        logicalOutputs: 'Raw visual frame information routed for laptop-based image processing.',
        boundaryNote: 'Camera interface type and cable routing are not fixed in Drawing WS-01A.',
      },
      {
        id: 'det-moisture',
        subsystemId: 'detection',
        code: 'A2',
        name: 'Capacitive moisture probes',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Detects moisture characteristics to assist distinction between dry and wet organic material.',
        logicalInputs: 'Dielectric response of the held waste item.',
        logicalOutputs: 'Moisture observation information for sensor processing.',
        boundaryNote: 'Signal conditioning hardware and electrical pinouts remain unspecified.',
      },
      {
        id: 'det-metal',
        subsystemId: 'detection',
        code: 'A3',
        name: 'Inductive metal detector',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Detects metallic waste items via electromagnetic field disturbance.',
        logicalInputs: 'Proximity of metallic content on the holding gate.',
        logicalOutputs: 'Metal detection state passed to logical acquisition and processing.',
        boundaryNote: 'Exact coil excitation parameters and electrical wiring are not specified.',
      },
      {
        id: 'det-led',
        subsystemId: 'detection',
        code: 'A4',
        name: 'LED illumination',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'High-intensity LED array providing repeatable inspection lighting inside the enclosure.',
        logicalInputs: 'Proposed illumination timing command during hold-and-scan state.',
        logicalOutputs: 'Consistent chamber illumination supporting camera image capture.',
        boundaryNote: 'Electrical driver and brightness control links are not defined in the blueprint.',
      },
    ],
  },
  {
    id: 'ai-processing',
    letter: 'B',
    name: 'AI PROCESSING SUBSYSTEM',
    shortTitle: 'AI Processing',
    domainClassification: 'External Software Host · Laptop System',
    architectureStatus: 'CONFIRMED BASELINE',
    summary:
      'Laptop-based software domain responsible for evaluating incoming optical frames and auxiliary sensor observations to assign one of five waste categories.',
    components: [
      {
        id: 'ai-image',
        subsystemId: 'ai-processing',
        code: 'B1',
        name: 'Laptop-based image processing',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Prepares and extracts visual features from incoming camera frames.',
        logicalInputs: 'Optical image stream from the AI vision camera.',
        logicalOutputs: 'Visual feature representation passed to waste classification logic.',
        boundaryNote: 'Host OS, vision library stack, and runtime link are unspecified.',
      },
      {
        id: 'ai-sensor-proc',
        subsystemId: 'ai-processing',
        code: 'B2',
        name: 'Sensor information processing',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Aggregates moisture and inductive metal observations alongside visual data.',
        logicalInputs: 'Logical moisture and metal observations relayed via acquisition.',
        logicalOutputs: 'Normalized non-visual sensor indicators for classification.',
        boundaryNote: 'Logical data framing and transport protocol have not yet been selected.',
      },
      {
        id: 'ai-classify',
        subsystemId: 'ai-processing',
        code: 'B3',
        name: 'Waste classification (TBD)',
        architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
        roleSummary:
          'Conceptual stage evaluating inputs to select among Bin 1, Bin 2, Bin 3, or Bin 4 once waste categories are confirmed.',
        logicalInputs: 'Conceptual sensor indicators (not present in supplied STL files).',
        logicalOutputs: 'Selected target bin (Bin 1–Bin 4).',
        boundaryNote: 'No AI camera, dataset, or classification software exists in the supplied CAD repository.',
      },
      {
        id: 'ai-result',
        subsystemId: 'ai-processing',
        code: 'B4',
        name: 'Classification result generation',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Packages the selected category into a logical sorting target for downstream execution.',
        logicalInputs: 'Final classification decision from the waste classification stage.',
        logicalOutputs: 'Classification result dispatched to machine control logic (proposed link).',
        boundaryNote: 'Host-to-controller message format is not confirmed in Drawing WS-01A.',
      },
    ],
  },
  {
    id: 'machine-control',
    letter: 'C',
    name: 'MACHINE CONTROL SUBSYSTEM',
    shortTitle: 'Machine Control',
    domainClassification: 'PROPOSED ENGINEERING ARCHITECTURE · Unconfirmed Controller',
    architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
    summary:
      'Proposed embedded coordination layer introduced to bridge sensing, laptop classification outputs, and mechanical actuation. Controller hardware and communication interfaces are not confirmed in the original WS-01A blueprint.',
    components: [
      {
        id: 'ctrl-mcu',
        subsystemId: 'machine-control',
        code: 'C1',
        name: 'Proposed microcontroller/controller',
        architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
        roleSummary:
          'Proposed supervisory control unit coordinating sensor acquisition, host communication, and actuator timing.',
        logicalInputs: 'Classification result data from the laptop AI system (interface unconfirmed).',
        logicalOutputs: 'Synchronized commands to carousel positioning, gate control, and state logic.',
        boundaryNote:
          'PROPOSED ENGINEERING ARCHITECTURE: Specific microcontroller family, clock, and host bus are not selected.',
      },
      {
        id: 'ctrl-acq',
        subsystemId: 'machine-control',
        code: 'C2',
        name: 'Sensor acquisition',
        architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
        roleSummary:
          'Proposed logical acquisition function gathering capacitive moisture and inductive metal observations.',
        logicalInputs: 'Logical states from capacitive moisture probes and inductive metal detector.',
        logicalOutputs: 'Structured sensor observations forwarded to laptop sensor processing.',
        boundaryNote:
          'PROPOSED ENGINEERING ARCHITECTURE: Electrical signal conditioning and communication protocol remain unselected.',
      },
      {
        id: 'ctrl-carousel',
        subsystemId: 'machine-control',
        code: 'C3',
        name: 'Carousel positioning commands',
        architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
        roleSummary:
          'Proposed command generator translating the target waste category into stepper indexing steps.',
        logicalInputs: 'Target bin assignment from classification result and current machine state.',
        logicalOutputs: 'Logical positioning commands directed to the stepper motor.',
        boundaryNote:
          'PROPOSED ENGINEERING ARCHITECTURE: Step-driver signaling and homing feedback remain unspecified.',
      },
      {
        id: 'ctrl-gate',
        subsystemId: 'machine-control',
        code: 'C4',
        name: 'Gate control',
        architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
        roleSummary:
          'Proposed actuation command stage controlling holding trapdoor open/close states after alignment.',
        logicalInputs: 'Positioning completion state and machine-state release interlock.',
        logicalOutputs: 'Logical open/hold commands to the servo-controlled trapdoor.',
        boundaryNote:
          'PROPOSED ENGINEERING ARCHITECTURE: Servo control signal timing and power supply are unconfirmed.',
      },
      {
        id: 'ctrl-state',
        subsystemId: 'machine-control',
        code: 'C5',
        name: 'Machine-state management',
        architectureStatus: 'PROPOSED ENGINEERING ARCHITECTURE',
        roleSummary:
          'Proposed logical state sequence enforcing hold-before-scan, scan-before-index, and index-before-release order.',
        logicalInputs: 'Acquisition status, classification result readiness, and cycle progression.',
        logicalOutputs: 'State gating permissions for LED illumination, carousel commands, and trapdoor release.',
        boundaryNote:
          'PROPOSED ENGINEERING ARCHITECTURE: Supervisory state logic only; communication links are not confirmed.',
      },
    ],
  },
  {
    id: 'mechanical',
    letter: 'D',
    name: 'MECHANICAL SUBSYSTEM',
    shortTitle: 'Mechanical',
    domainClassification: 'Physical Actuation & Collection Mechanism',
    architectureStatus: 'CONFIRMED BASELINE',
    summary:
      'Top-mounted compound gear train (motor_pinion.stl → compound_gear_A.stl → compound_gear_B.stl → center_rod_3_gear.stl) driving the Ø16 mm central shaft, Ø184 mm platform, four 84° sector bins (Bin 1–Bin 4), and hinged trapdoor.',
    components: [
      {
        id: 'mech-stepper',
        subsystemId: 'mechanical',
        code: 'D1',
        name: 'Stepper motor',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Provides discrete rotational actuation to index the collection carousel.',
        logicalInputs: 'Carousel positioning commands from proposed machine control.',
        logicalOutputs: 'Mechanical rotational torque applied to the drive gear assembly.',
        boundaryNote: 'Motor frame size, step angle, and driver electronics are unspecified in WS-01A.',
      },
      {
        id: 'mech-gear',
        subsystemId: 'mechanical',
        code: 'D2',
        name: 'Drive gear assembly',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Transfers stepper rotation to the central vertical shaft with mechanical engagement.',
        logicalInputs: 'Rotational drive from the stepper motor.',
        logicalOutputs: 'Coupled torque delivered to the central vertical shaft.',
        boundaryNote: 'Exact gear ratio and tooth profile are not fixed in the blueprint.',
      },
      {
        id: 'mech-shaft',
        subsystemId: 'mechanical',
        code: 'D3',
        name: 'Central shaft (Ø16 mm nominal)',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary: 'Three-part vertical shaft (center_rod_1, center_rod_2, center_rod_3_gear with Ø39 mm flange).',
        logicalInputs: 'Mechanical rotation from top-mounted compound gear train.',
        logicalOutputs: 'Rotational indexing motion of the four-bin carousel.',
        boundaryNote: 'Shaft material, bearings, and coupling retention are not specified in supplied CAD files.',
      },
      {
        id: 'mech-carousel',
        subsystemId: 'mechanical',
        code: 'D4',
        name: 'Four-bin carousel (bin_x4.stl ×4)',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary:
          'Circular Ø184 mm platform (platform.stl) supporting four identical 84° sector bins (53.91 × 104.38 × 255 mm): Bin 1, Bin 2, Bin 3, Bin 4.',
        logicalInputs: 'Central shaft rotation aligning the selected bin beneath Hopper.stl.',
        logicalOutputs: 'Targeted physical receipt of dropped items upon trapdoor opening.',
        boundaryNote: 'Waste categories, bin material, and volumetric capacity are to be confirmed.',
      },
      {
        id: 'mech-trapdoor',
        subsystemId: 'mechanical',
        code: 'D5',
        name: 'Servo-controlled trapdoor',
        architectureStatus: 'CONFIRMED BASELINE',
        roleSummary:
          'Retains incoming waste in the inspection zone during sensing and pivots open for controlled release.',
        logicalInputs: 'Gate control open/close commands from proposed control logic.',
        logicalOutputs: 'Controlled physical retention and gravity drop into the aligned bin.',
        boundaryNote: 'Servo torque rating and mechanical linkage tolerances are unspecified.',
      },
    ],
  },
] as const;

export const ARCHITECTURE_COMPONENT_MAP: Record<string, ArchitectureComponentSpec> =
  Object.fromEntries(
    ARCHITECTURE_SUBSYSTEMS.flatMap((sub) => sub.components.map((comp) => [comp.id, comp])),
  );

export const ARCHITECTURE_SUBSYSTEM_MAP: Record<SubsystemId, SubsystemSpec> = {
  detection: ARCHITECTURE_SUBSYSTEMS[0],
  'ai-processing': ARCHITECTURE_SUBSYSTEMS[1],
  'machine-control': ARCHITECTURE_SUBSYSTEMS[2],
  mechanical: ARCHITECTURE_SUBSYSTEMS[3],
};

export const ARCHITECTURE_FLOW_LINKS: readonly ArchitectureFlowLink[] = [
  // Sensor Information flows (Solid Green)
  {
    id: 'link-cam-img',
    flowType: 'sensor-info',
    fromComponentId: 'det-camera',
    toComponentId: 'ai-image',
    fromSubsystem: 'detection',
    toSubsystem: 'ai-processing',
    label: 'Visual frame stream',
    proposedInterface: true,
  },
  {
    id: 'link-moist-acq',
    flowType: 'sensor-info',
    fromComponentId: 'det-moisture',
    toComponentId: 'ctrl-acq',
    fromSubsystem: 'detection',
    toSubsystem: 'machine-control',
    label: 'Moisture probe observation',
    proposedInterface: true,
  },
  {
    id: 'link-metal-acq',
    flowType: 'sensor-info',
    fromComponentId: 'det-metal',
    toComponentId: 'ctrl-acq',
    fromSubsystem: 'detection',
    toSubsystem: 'machine-control',
    label: 'Inductive metal observation',
    proposedInterface: true,
  },
  {
    id: 'link-acq-ai',
    flowType: 'sensor-info',
    fromComponentId: 'ctrl-acq',
    toComponentId: 'ai-sensor-proc',
    fromSubsystem: 'machine-control',
    toSubsystem: 'ai-processing',
    label: 'Relayed sensor observations',
    proposedInterface: true,
  },

  // Classification Data flows (Long-Dashed Ice Blue)
  {
    id: 'link-img-classify',
    flowType: 'classification-data',
    fromComponentId: 'ai-image',
    toComponentId: 'ai-classify',
    fromSubsystem: 'ai-processing',
    toSubsystem: 'ai-processing',
    label: 'Vision features',
    proposedInterface: false,
  },
  {
    id: 'link-sensor-classify',
    flowType: 'classification-data',
    fromComponentId: 'ai-sensor-proc',
    toComponentId: 'ai-classify',
    fromSubsystem: 'ai-processing',
    toSubsystem: 'ai-processing',
    label: 'Processed probe & coil states',
    proposedInterface: false,
  },
  {
    id: 'link-classify-result',
    flowType: 'classification-data',
    fromComponentId: 'ai-classify',
    toComponentId: 'ai-result',
    fromSubsystem: 'ai-processing',
    toSubsystem: 'ai-processing',
    label: 'Selected category',
    proposedInterface: false,
  },
  {
    id: 'link-result-mcu',
    flowType: 'classification-data',
    fromComponentId: 'ai-result',
    toComponentId: 'ctrl-mcu',
    fromSubsystem: 'ai-processing',
    toSubsystem: 'machine-control',
    label: 'Category decision (unconfirmed link)',
    proposedInterface: true,
  },

  // Control Commands flows (Short-Dashed Amber)
  {
    id: 'link-state-led',
    flowType: 'control-commands',
    fromComponentId: 'ctrl-state',
    toComponentId: 'det-led',
    fromSubsystem: 'machine-control',
    toSubsystem: 'detection',
    label: 'Illumination enable command',
    proposedInterface: true,
  },
  {
    id: 'link-mcu-carousel',
    flowType: 'control-commands',
    fromComponentId: 'ctrl-mcu',
    toComponentId: 'ctrl-carousel',
    fromSubsystem: 'machine-control',
    toSubsystem: 'machine-control',
    label: 'Target bin index dispatch',
    proposedInterface: true,
  },
  {
    id: 'link-mcu-state',
    flowType: 'control-commands',
    fromComponentId: 'ctrl-mcu',
    toComponentId: 'ctrl-state',
    fromSubsystem: 'machine-control',
    toSubsystem: 'machine-control',
    label: 'Cycle state coordination',
    proposedInterface: true,
  },
  {
    id: 'link-state-gate',
    flowType: 'control-commands',
    fromComponentId: 'ctrl-state',
    toComponentId: 'ctrl-gate',
    fromSubsystem: 'machine-control',
    toSubsystem: 'machine-control',
    label: 'Release permission signal',
    proposedInterface: true,
  },
  {
    id: 'link-carousel-stepper',
    flowType: 'control-commands',
    fromComponentId: 'ctrl-carousel',
    toComponentId: 'mech-stepper',
    fromSubsystem: 'machine-control',
    toSubsystem: 'mechanical',
    label: 'Carousel positioning commands',
    proposedInterface: true,
  },
  {
    id: 'link-gate-trapdoor',
    flowType: 'control-commands',
    fromComponentId: 'ctrl-gate',
    toComponentId: 'mech-trapdoor',
    fromSubsystem: 'machine-control',
    toSubsystem: 'mechanical',
    label: 'Trapdoor gate commands',
    proposedInterface: true,
  },

  // Mechanical Actions flows (Dash-Dot Steel)
  {
    id: 'link-stepper-gear',
    flowType: 'mechanical-actions',
    fromComponentId: 'mech-stepper',
    toComponentId: 'mech-gear',
    fromSubsystem: 'mechanical',
    toSubsystem: 'mechanical',
    label: 'Motor rotational torque',
    proposedInterface: false,
  },
  {
    id: 'link-gear-shaft',
    flowType: 'mechanical-actions',
    fromComponentId: 'mech-gear',
    toComponentId: 'mech-shaft',
    fromSubsystem: 'mechanical',
    toSubsystem: 'mechanical',
    label: 'Gear-coupled drive',
    proposedInterface: false,
  },
  {
    id: 'link-shaft-carousel',
    flowType: 'mechanical-actions',
    fromComponentId: 'mech-shaft',
    toComponentId: 'mech-carousel',
    fromSubsystem: 'mechanical',
    toSubsystem: 'mechanical',
    label: '360° carousel indexing',
    proposedInterface: false,
  },
  {
    id: 'link-trapdoor-carousel',
    flowType: 'mechanical-actions',
    fromComponentId: 'mech-trapdoor',
    toComponentId: 'mech-carousel',
    fromSubsystem: 'mechanical',
    toSubsystem: 'mechanical',
    label: 'Controlled waste drop',
    proposedInterface: false,
  },
] as const;
