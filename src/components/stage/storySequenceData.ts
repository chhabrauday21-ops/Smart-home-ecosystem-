import type { FocusPresetSpec } from './CoreX1Canvas';
import type { Ws01aGroupId } from './ws01aHierarchy';

export interface StoryChapterSpec {
  id: string;
  number: number;
  indexLabel: string;
  focusLabel: string;
  title: string;
  description: string;
  technicalNote: string;
  highlightGroup: Ws01aGroupId | null;
  cameraPreset: FocusPresetSpec;
  categories?: readonly string[];
}

export const STORY_SEQUENCE_CHAPTERS: readonly StoryChapterSpec[] = [
  {
    id: 'story-01-machine-reveal',
    number: 1,
    indexLabel: 'SECTION 01',
    focusLabel: 'Complete Hexagonal Machine',
    title: 'Vertical Six-Sided Industrial Architecture',
    description:
      'Standing 1490 mm tall on a 700 mm nominal hexagonal frame (measurement convention unspecified), the WS-01A system integrates extruded aluminium corner uprights with clear acrylic enclosure walls.',
    technicalNote: 'Full assembly overview · Extruded aluminium + transparent acrylic perimeter.',
    highlightGroup: null,
    cameraPreset: {
      targetY: 1.1,
      distanceScale: 1.0,
      polarRad: 1.22,
    },
  },
  {
    id: 'story-02-waste-input',
    number: 2,
    indexLabel: 'SECTION 02',
    focusLabel: 'Upper Circular Waste Input',
    title: 'Single-Entry Circular Drop Port & Funnel',
    description:
      'Incoming waste enters through a circular opening at the top deck, where a contoured funnel assembly guides individual items cleanly down along the enclosure axis.',
    technicalNote: 'Group 02 highlighted · Upper circular port & funnel assembly.',
    highlightGroup: 'waste_input',
    cameraPreset: {
      targetY: 1.92,
      distanceScale: 0.78,
      polarRad: 1.02,
    },
  },
  {
    id: 'story-03-sensor-hub',
    number: 3,
    indexLabel: 'SECTION 03',
    focusLabel: 'Fixed Integrated Sensor Hub',
    title: 'Stationary Multi-Sensor Inspection Zone',
    description:
      'Rigidly anchored inside the upper hexagonal bay beneath the funnel, the fixed hub combines an AI vision camera, capacitive moisture probes, an inductive metal detector coil, and high-intensity LED illumination.',
    technicalNote: 'Group 03 highlighted · Camera, moisture probes, inductive coil & LED array.',
    highlightGroup: 'inspection',
    cameraPreset: {
      targetY: 1.54,
      distanceScale: 0.76,
      polarRad: 1.22,
    },
  },
  {
    id: 'story-04-holding-release',
    number: 4,
    indexLabel: 'SECTION 04',
    focusLabel: 'Holding & Release Mechanism',
    title: 'Servo-Controlled Holding Trapdoor',
    description:
      'Directly below the sensor hub, a servo-controlled trapdoor stabilizes each waste item stationary during inspection and pivots open only once the carousel finishes alignment.',
    technicalNote: 'Group 04 highlighted · Mid-chamber servo holding & release gate.',
    highlightGroup: 'holding',
    cameraPreset: {
      targetY: 1.18,
      distanceScale: 0.78,
      polarRad: 1.28,
    },
  },
  {
    id: 'story-05-carousel',
    number: 5,
    indexLabel: 'SECTION 05',
    focusLabel: 'Five-Bin Collection Carousel',
    title: '360° Radial Compartment Indexing',
    description:
      'Inside the lower bay, a circular rotating platform supports five separate PVC collection bins arranged radially so each classified waste stream receives its dedicated compartment.',
    technicalNote: 'Group 05 highlighted · Five radial PVC bins on 360° rotating deck.',
    highlightGroup: 'collection',
    cameraPreset: {
      targetY: 0.56,
      distanceScale: 0.82,
      polarRad: 1.16,
    },
  },
  {
    id: 'story-06-shaft-motor',
    number: 6,
    indexLabel: 'SECTION 06',
    focusLabel: 'Central Shaft & Motor Assembly',
    title: 'Stepper Motor, Drive Gears & Central Axis',
    description:
      'A stepper motor coupled through a meshing drive gear assembly turns the central vertical shaft, positioning the targeted collection bin squarely beneath the trapdoor release axis.',
    technicalNote: 'Group 05 drive focus · Central vertical shaft, drive gear & stepper motor.',
    highlightGroup: 'collection',
    cameraPreset: {
      targetY: 0.84,
      distanceScale: 0.68,
      polarRad: 1.3,
    },
  },
  {
    id: 'story-07-complete-categories',
    number: 7,
    indexLabel: 'SECTION 07',
    focusLabel: 'Complete Machine & Five Categories',
    title: 'End-to-End Five-Stream Segregation System',
    description:
      'Combining physical sensing, external laptop-based AI classification, and indexed mechanical routing, WS-01A separates incoming discrete waste into five dedicated collection categories.',
    technicalNote: 'Complete WS-01A assembly · Five established collection streams.',
    highlightGroup: null,
    cameraPreset: {
      targetY: 1.1,
      distanceScale: 1.04,
      polarRad: 1.2,
    },
    categories: ['Plastic', 'Dry Waste', 'Wet Organic', 'Metallic', 'Non-Metallic'],
  },
] as const;
