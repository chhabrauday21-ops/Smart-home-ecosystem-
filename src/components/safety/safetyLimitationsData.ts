export type SafetyDomainId = 'mechanical' | 'electrical' | 'control' | 'ai';

export interface SafetyConsiderationItem {
  id: string;
  code: string;
  topic: string;
  hazardLevel: 'HIGH CAUTION' | 'ENGINEERING REQUIREMENT' | 'OPERATIONAL LIMITATION';
  hazardDescription: string;
  requiredPrecaution: string;
  implementationStatus: 'Requirement only — not yet implemented or verified';
}

export interface SafetyDomainSpec {
  id: SafetyDomainId;
  code: string;
  title: string;
  subtitle: string;
  accentHex: string;
  items: readonly SafetyConsiderationItem[];
}

export const SAFETY_DOMAINS: readonly SafetyDomainSpec[] = [
  {
    id: 'mechanical',
    code: 'DOMAIN 01 · MECHANICAL',
    title: 'Mechanical Hazards & Structural Requirements',
    subtitle:
      'Rotating assemblies, pinch zones, structural stability, and enclosure guarding considerations for the 450 × 250 × 216.51 mm WS-01A assembly.',
    accentHex: '#E5A93C',
    items: [
      {
        id: 'mech-carousel',
        code: 'M-01',
        topic: 'Rotating carousel hazards',
        hazardLevel: 'HIGH CAUTION',
        hazardDescription:
          'Unexpected or commanded carousel motion inside the base creates shear and pinch points between the four moving sector bins (bin_x4.stl) and stationary corner rods.',
        requiredPrecaution:
          'Require continuous perimeter guarding during operation, controlled indexing acceleration, and lockout verification prior to bin removal.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'mech-trapdoor',
        code: 'M-02',
        topic: 'Trapdoor movement',
        hazardLevel: 'HIGH CAUTION',
        hazardDescription:
          'Rapid servo actuation of the holding and release gate introduces pinch/crush risks if fingers or rigid tools enter the inspection chamber.',
        requiredPrecaution:
          'Enclose the drop path above the trapdoor, bound servo closing torque/speed, and verify chamber clearance before gate closure.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'mech-gears',
        code: 'M-03',
        topic: 'Moving gears and shafts',
        hazardLevel: 'HIGH CAUTION',
        hazardDescription:
          'Exposed mesh points on the drive gear assembly, stepper pinion, and rotating central vertical shaft present entanglement hazards.',
        requiredPrecaution:
          'Design rigid internal shrouds covering gear teeth and couplings in addition to outer enclosure panels (panel material not specified in CAD files).',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'mech-stability',
        code: 'M-04',
        topic: 'Structural stability',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Within the 450 mm Z height and 250 × 216.51 mm hexagonal footprint, uneven bin loading or off-center base support can introduce tipping moments.',
        requiredPrecaution:
          'Verify centre-of-gravity envelope under asymmetric bin weights and confirm mounting/levelling provisions for the final physical build.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'mech-access',
        code: 'M-05',
        topic: 'Access to moving components',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Enclosure side panels (material not specified in supplied CAD files) must prevent unauthorized or accidental reach-in while internal mechanisms remain energized.',
        requiredPrecaution:
          'Specify tool-fastened panels or interlocked service doors that inhibit actuator energization whenever enclosure access panels are opened.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
    ],
  },
  {
    id: 'electrical',
    code: 'DOMAIN 02 · ELECTRICAL',
    title: 'Electrical Safety & Actuation Power Requirements',
    subtitle:
      'Power separation, fault protection, routing hygiene, and driver compatibility remain unengineered in Drawing WS-01A.',
    accentHex: '#E5A93C',
    items: [
      {
        id: 'elec-power',
        code: 'E-01',
        topic: 'Power distribution',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Drawing WS-01A does not specify voltage rails, supply budgeting, or distribution between stepper, servo, LED illumination, and logic electronics.',
        requiredPrecaution:
          'Architect dedicated, properly rated power buses separating high-current actuator loads from low-voltage sensor and control rails.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'elec-isolation',
        code: 'E-02',
        topic: 'Electrical isolation',
        hazardLevel: 'HIGH CAUTION',
        hazardDescription:
          'If metallic structural members or fasteners are selected for fabrication (materials not specified in CAD files), they could become energized if insulation fails without proper isolation and earthing.',
        requiredPrecaution:
          'Ensure galvanic isolation from mains power via certified extra-low-voltage supplies, insulated standoffs, and protective chassis bonding.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'elec-protection',
        code: 'E-03',
        topic: 'Appropriate protection',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Stalled stepper or servo actuators, wiring shorts, or moisture contamination inside wet-waste zones risk thermal damage or electrical faults.',
        requiredPrecaution:
          'Include overcurrent fusing, reverse-polarity protection, flyback suppression, and moisture-resistant encapsulation near wet inspection zones.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'elec-cables',
        code: 'E-04',
        topic: 'Cable management',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Loose harnesses routed near the rotating carousel shaft, drive gears, or pivoting trapdoor can suffer abrasion, pinching, or disconnection.',
        requiredPrecaution:
          'Route stationary hub and actuator cables along dedicated fixed channels with strain relief away from all moving parts.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'elec-compat',
        code: 'E-05',
        topic: 'Motor and actuator compatibility',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Incompatible voltage/current ratings between controller outputs, stepper motor driver stages, and trapdoor servos will cause erratic motion or overheating.',
        requiredPrecaution:
          'Verify matched driver current limits, logic-level compatibility, and sustained stall-torque margins before hardware integration.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
    ],
  },
  {
    id: 'control',
    code: 'DOMAIN 03 · CONTROL',
    title: 'Control Safeguards & Fault Handling Requirements',
    subtitle:
      'Supervisory state constraints, emergency cut-off, and fault recovery considerations for the proposed controller layer.',
    accentHex: '#7CC4FA',
    items: [
      {
        id: 'ctrl-estop',
        code: 'C-01',
        topic: 'Emergency stopping',
        hazardLevel: 'HIGH CAUTION',
        hazardDescription:
          'Software-only pause commands cannot guarantee immediate de-energization during mechanical jamming, electrical overheating, or operator hazard.',
        requiredPrecaution:
          'Implement an independent, hardwired emergency stop path removing actuator drive power directly without relying on laptop software response.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ctrl-pos',
        code: 'C-02',
        topic: 'Position verification',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Open-loop stepper step counting without homing or feedback can drift on missed steps, dropping waste into the wrong bin or onto bin dividers.',
        requiredPrecaution:
          'Add deterministic carousel homing and bin-alignment verification before authorizing any trapdoor release command.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ctrl-interlock',
        code: 'C-03',
        topic: 'Safety interlocks',
        hazardLevel: 'HIGH CAUTION',
        hazardDescription:
          'Uninterlocked access doors or asynchronous gate/carousel triggers could actuate hardware during servicing or mid-rotation.',
        requiredPrecaution:
          'Enforce hardware/state interlocks tying enclosure closure, verified bin alignment, and trapdoor actuation strictly in sequence.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ctrl-sensor-fail',
        code: 'C-04',
        topic: 'Sensor failure handling',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Disconnected camera feeds, saturated moisture probes, or unresponsive inductive coils would silently corrupt sorting decisions if unchecked.',
        requiredPrecaution:
          'Perform pre-cycle sensor plausibility and heartbeat checks, halting release and flagging an operator fault on missing sensor data.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ctrl-comm-loss',
        code: 'C-05',
        topic: 'Communication loss',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Because AI classification runs on an external laptop, cable disconnection, host sleep, or software hang breaks the control loop mid-cycle.',
        requiredPrecaution:
          'Configure controller watchdog timeouts so communication loss places the trapdoor and carousel into a safe stationary hold state.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ctrl-recovery',
        code: 'C-06',
        topic: 'Fault recovery',
        hazardLevel: 'ENGINEERING REQUIREMENT',
        hazardDescription:
          'Resuming blindly after power loss, jam detection, or an emergency stop risks double-dropping items or colliding with unhomed bins.',
        requiredPrecaution:
          'Require explicit operator fault clearing, chamber inspection, and automated carousel re-homing before restarting normal cycles.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
    ],
  },
  {
    id: 'ai',
    code: 'DOMAIN 04 · AI LIMITATIONS',
    title: 'AI Classification Boundaries & Uncertainty Handling',
    subtitle:
      'Known limitations of vision and multi-sensor inference requiring fallback handling rather than blind automated actuation.',
    accentHex: '#B8C2D1',
    items: [
      {
        id: 'ai-uncertain',
        code: 'A-01',
        topic: 'Uncertain classification',
        hazardLevel: 'OPERATIONAL LIMITATION',
        hazardDescription:
          'Low model confidence caused by occluded angles, glare on wet surfaces, or conflicting probe/camera readings undermines deterministic bin selection.',
        requiredPrecaution:
          'Define explicit confidence thresholds and an operator-review or conservative fallback routing policy rather than forcing arbitrary guesses.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ai-incorrect',
        code: 'A-02',
        topic: 'Incorrect predictions',
        hazardLevel: 'OPERATIONAL LIMITATION',
        hazardDescription:
          'Visual similarity between soiled plastics, painted metals, and dry paper can misroute waste and contaminate recovered collection bins.',
        requiredPrecaution:
          'Cross-validate visual predictions against physical capacitive moisture and inductive metal signals and benchmark false-assignment rates offline.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ai-mixed',
        code: 'A-03',
        topic: 'Mixed-material waste',
        hazardLevel: 'OPERATIONAL LIMITATION',
        hazardDescription:
          'Composite items (foil-lined packaging, wet cardboard, liquid-filled containers) would trigger overlapping signals across the four sector bins (Bin 1–Bin 4) once waste categories are defined.',
        requiredPrecaution:
          'Establish strict priority taxonomy rules (e.g., inductive metal override or moisture threshold precedence) before training production models.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
      {
        id: 'ai-unfamiliar',
        code: 'A-04',
        topic: 'Unfamiliar objects',
        hazardLevel: 'OPERATIONAL LIMITATION',
        hazardDescription:
          'Out-of-distribution waste items, oversized debris, or non-target objects outside training examples can produce high-confidence misclassifications.',
        requiredPrecaution:
          'Restrict intake to single discrete items matching port bounds and implement out-of-distribution rejection handling in software.',
        implementationStatus: 'Requirement only — not yet implemented or verified',
      },
    ],
  },
] as const;
