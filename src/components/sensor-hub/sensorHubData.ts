export type SensorId = 'camera' | 'moisture' | 'metal_coil' | 'led_array';

export interface SensorComponentSpec {
  id: SensorId;
  index: string;
  name: string;
  shortLabel: string;
  purpose: string;
  chamberPosition: string;
  chamberZoneTag: string;
  signalRole: string;
  calloutCoords: {
    labelX: number;
    labelY: number;
    align: 'start' | 'end';
  };
}

export const SENSOR_HUB_COMPONENTS: readonly SensorComponentSpec[] = [
  {
    id: 'camera',
    index: '01',
    name: 'AI Vision Camera',
    shortLabel: 'AI VISION CAMERA',
    purpose: 'Captures incoming waste images for visual classification.',
    chamberPosition:
      'Mounted on the fixed upper sensor hub and angled downward through the central bore toward the holding trapdoor.',
    chamberZoneTag: 'Upper Hub · Angled Optical Axis',
    signalRole:
      'Streams captured visual frames of the held waste item to the external laptop-based AI classification software.',
    calloutCoords: {
      labelX: 668,
      labelY: 264,
      align: 'start',
    },
  },
  {
    id: 'moisture',
    index: '02',
    name: 'Capacitive Moisture Probes',
    shortLabel: 'CAPACITIVE MOISTURE PROBES',
    purpose: 'Detect moisture characteristics to support material identification.',
    chamberPosition:
      'Fixed twin electrode assembly mounted on the inner lower face of the stationary sensor hub facing the holding zone.',
    chamberZoneTag: 'Hub Inner Rim · Lower Sensing Face',
    signalRole:
      'Supplies capacitive moisture response to help separate wet organic items from dry waste fractions.',
    calloutCoords: {
      labelX: 152,
      labelY: 336,
      align: 'end',
    },
  },
  {
    id: 'metal_coil',
    index: '03',
    name: 'Inductive Metal Detector Coil',
    shortLabel: 'INDUCTIVE METAL DETECTOR COIL',
    purpose: 'Detects metallic materials.',
    chamberPosition:
      'Coaxial dual-turn inductive winding recessed along the inner annular bore wall of the fixed sensor hub.',
    chamberZoneTag: 'Annular Bore Wall · Coaxial Ring',
    signalRole:
      'Registers inductive coil response when metallic materials pass through or rest beneath the sensor aperture.',
    calloutCoords: {
      labelX: 668,
      labelY: 132,
      align: 'start',
    },
  },
  {
    id: 'led_array',
    index: '04',
    name: 'High-Intensity LED Array',
    shortLabel: 'HIGH-INTENSITY LED ARRAY',
    purpose: 'Illuminates the inspection chamber for image capture.',
    chamberPosition:
      'Circular emitter ring seated on the underside perimeter of the fixed sensor hub directly above the trapdoor surface.',
    chamberZoneTag: 'Hub Underside · Perimeter Ring',
    signalRole:
      'Provides consistent illumination inside the enclosed inspection chamber so the AI vision camera captures clear imagery.',
    calloutCoords: {
      labelX: 152,
      labelY: 176,
      align: 'end',
    },
  },
] as const;

export const SENSOR_HUB_MAP: Record<SensorId, SensorComponentSpec> = {
  camera: SENSOR_HUB_COMPONENTS[0],
  moisture: SENSOR_HUB_COMPONENTS[1],
  metal_coil: SENSOR_HUB_COMPONENTS[2],
  led_array: SENSOR_HUB_COMPONENTS[3],
};
