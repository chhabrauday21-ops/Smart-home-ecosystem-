import type { FocusPresetSpec } from './CoreX1Canvas';
import type { Ws01aGroupId } from './ws01aHierarchy';

export type Ws01aHotspotId =
  | 'waste_input_port'
  | 'ai_vision_camera'
  | 'moisture_probes'
  | 'metal_detector_coil'
  | 'led_array'
  | 'holding_trapdoor'
  | 'five_bin_carousel'
  | 'central_shaft'
  | 'stepper_drive_gear'
  | 'enclosure_frame';

export interface Ws01aHotspotSpec {
  id: Ws01aHotspotId;
  index: string;
  name: string;
  subsystemLabel: string;
  groupId: Ws01aGroupId;
  summary: string;
  confirmedSpec: string;
  cameraPreset: FocusPresetSpec;
}

export const WS01A_HOTSPOTS: readonly Ws01aHotspotSpec[] = [
  {
    id: 'waste_input_port',
    index: '01',
    name: 'Waste input port',
    subsystemLabel: 'Group 02 · Waste Input',
    groupId: 'waste_input',
    summary:
      'Circular upper opening and funnel assembly receiving discrete waste items into the vertical enclosure.',
    confirmedSpec: 'Circular top port; funnel dimensions not specified in original blueprint.',
    cameraPreset: { targetY: 1.94, distanceScale: 0.8, polarRad: 1.04 },
  },
  {
    id: 'ai_vision_camera',
    index: '02',
    name: 'AI vision camera',
    subsystemLabel: 'Group 03 · Fixed Sensor Hub',
    groupId: 'inspection',
    summary:
      'Optical camera mounted inside the fixed sensor hub to capture waste images for laptop-based AI classification.',
    confirmedSpec: 'Stationary optical sensor; model and resolution not specified in blueprint.',
    cameraPreset: { targetY: 1.56, distanceScale: 0.76, polarRad: 1.24 },
  },
  {
    id: 'moisture_probes',
    index: '03',
    name: 'Moisture probes',
    subsystemLabel: 'Group 03 · Fixed Sensor Hub',
    groupId: 'inspection',
    summary:
      'Capacitive moisture probes integrated into the fixed hub to detect dielectric moisture characteristics.',
    confirmedSpec: 'Capacitive sensing pair; electrical sensitivity not specified in blueprint.',
    cameraPreset: { targetY: 1.52, distanceScale: 0.76, polarRad: 1.26 },
  },
  {
    id: 'metal_detector_coil',
    index: '04',
    name: 'Metal detector coil',
    subsystemLabel: 'Group 03 · Fixed Sensor Hub',
    groupId: 'inspection',
    summary:
      'Inductive metal detection coil lining the fixed inspection bore to identify metallic materials.',
    confirmedSpec: 'Inductive coil assembly; detection range and turns not specified in blueprint.',
    cameraPreset: { targetY: 1.58, distanceScale: 0.76, polarRad: 1.22 },
  },
  {
    id: 'led_array',
    index: '05',
    name: 'LED array',
    subsystemLabel: 'Group 03 · Fixed Sensor Hub',
    groupId: 'inspection',
    summary:
      'High-intensity LED illumination ring illuminating the inspection chamber for repeatable image capture.',
    confirmedSpec: 'High-intensity LED illumination; wattage and driver not specified in blueprint.',
    cameraPreset: { targetY: 1.54, distanceScale: 0.78, polarRad: 1.24 },
  },
  {
    id: 'holding_trapdoor',
    index: '06',
    name: 'Holding trapdoor',
    subsystemLabel: 'Group 04 · Holding Mechanism',
    groupId: 'holding',
    summary:
      'Servo-controlled holding and release gate beneath the sensor hub stabilizing waste until carousel alignment.',
    confirmedSpec: 'Servo-actuated gate; actuator torque rating not specified in blueprint.',
    cameraPreset: { targetY: 1.18, distanceScale: 0.78, polarRad: 1.28 },
  },
  {
    id: 'five_bin_carousel',
    index: '07',
    name: 'Five-bin carousel',
    subsystemLabel: 'Group 05 · Collection System',
    groupId: 'collection',
    summary:
      '360-degree rotating circular platform holding five radial PVC bins (Plastic, Dry Waste, Wet Organic, Metallic, Non-Metallic).',
    confirmedSpec: '5 PVC bins on rotating deck; volumetric capacity not specified in blueprint.',
    cameraPreset: { targetY: 0.54, distanceScale: 0.84, polarRad: 1.16 },
  },
  {
    id: 'central_shaft',
    index: '08',
    name: 'Central shaft',
    subsystemLabel: 'Group 05 · Collection System',
    groupId: 'collection',
    summary:
      'Central vertical shaft transmitting rotational drive from the gear assembly to the five-bin carousel.',
    confirmedSpec: 'Vertical rotary axis; shaft diameter and bearings not specified in blueprint.',
    cameraPreset: { targetY: 0.72, distanceScale: 0.72, polarRad: 1.26 },
  },
  {
    id: 'stepper_drive_gear',
    index: '09',
    name: 'Stepper motor and drive gear assembly',
    subsystemLabel: 'Group 05 · Collection System',
    groupId: 'collection',
    summary:
      'Stepper motor coupled with the meshing drive gear assembly to index the selected compartment beneath the chute.',
    confirmedSpec: 'Stepper + gear drive; torque, step angle, and ratio not specified in blueprint.',
    cameraPreset: { targetY: 0.86, distanceScale: 0.68, polarRad: 1.3 },
  },
  {
    id: 'enclosure_frame',
    index: '10',
    name: 'Acrylic enclosure and aluminium frame',
    subsystemLabel: 'Group 01 · Structural Enclosure',
    groupId: 'enclosure',
    summary:
      'Six-sided vertical hexagonal frame built from aluminium extrusions and clear acrylic perimeter panels.',
    confirmedSpec: '1490 mm overall height · 700 mm hex width (measurement convention unspecified).',
    cameraPreset: { targetY: 1.12, distanceScale: 1.0, polarRad: 1.22 },
  },
] as const;

export const WS01A_HOTSPOT_MAP: Record<Ws01aHotspotId, Ws01aHotspotSpec> = Object.fromEntries(
  WS01A_HOTSPOTS.map((h) => [h.id, h]),
) as Record<Ws01aHotspotId, Ws01aHotspotSpec>;
