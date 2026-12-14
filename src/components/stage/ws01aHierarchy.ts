export type Ws01aGroupId =
  | 'enclosure'
  | 'waste_input'
  | 'inspection'
  | 'holding'
  | 'collection';

export interface Ws01aGroupDefinition {
  id: Ws01aGroupId;
  index: string;
  name: string;
  shortLabel: string;
  components: readonly string[];
  assemblyNote: string;
  accuracyNote: string;
}

export const WS01A_GROUPS: readonly Ws01aGroupDefinition[] = [
  {
    id: 'enclosure',
    index: '01',
    name: 'Structural enclosure',
    shortLabel: 'Structural enclosure',
    components: ['Aluminium extrusion frame', 'Transparent acrylic panels'],
    assemblyNote:
      'Six-sided vertical hexagonal frame anchoring the upper inspection zone and housing the lower rotating collection bay.',
    accuracyNote:
      'Overall height 1490 mm; hexagonal width 700 mm (measurement convention unspecified). Extrusion profile and panel thickness are conceptual.',
  },
  {
    id: 'waste_input',
    index: '02',
    name: 'Waste input',
    shortLabel: 'Waste input',
    components: ['Upper circular input opening', 'Funnel assembly'],
    assemblyNote:
      'Top-mounted circular port and downward-tapering funnel directing incoming items toward the fixed sensor chamber.',
    accuracyNote:
      'Conceptual geometry — exact upper collar, funnel taper angle, and throat dimensions are unavailable.',
  },
  {
    id: 'inspection',
    index: '03',
    name: 'Inspection system',
    shortLabel: 'Inspection system',
    components: [
      'Fixed sensor hub',
      'Camera',
      'Moisture probes',
      'Metal detector coil',
      'LED array',
    ],
    assemblyNote:
      'Stationary ring assembly suspended inside the upper frame beneath the funnel to capture vision, moisture, and metal signatures.',
    accuracyNote:
      'Conceptual geometry — exact sensor hub, probe spacing, coil turns, and camera module dimensions are unavailable.',
  },
  {
    id: 'holding',
    index: '04',
    name: 'Holding mechanism',
    shortLabel: 'Holding mechanism',
    components: ['Servo-controlled trapdoor'],
    assemblyNote:
      'Mid-chamber holding gate positioned directly below the sensor hub to stabilize each item during classification before bin release.',
    accuracyNote:
      'Conceptual geometry — exact trapdoor plate, hinge linkage, and servo actuator dimensions are unavailable.',
  },
  {
    id: 'collection',
    index: '05',
    name: 'Collection mechanism',
    shortLabel: 'Collection mechanism',
    components: [
      'Five collection bins',
      'Rotating platform',
      'Central shaft',
      'Stepper motor',
      'Drive gear assembly',
    ],
    assemblyNote:
      '360-degree rotating carousel carrying five radial bins around the central vertical shaft, indexed by the stepper motor and gear drive.',
    accuracyNote:
      'Five categories confirmed (Plastic, Dry Waste, Wet Organic, Metallic, Non-Metallic). Bin, shaft, motor, and gear dimensions are conceptual.',
  },
] as const;

export const WS01A_GROUP_MAP: Record<Ws01aGroupId, Ws01aGroupDefinition> = {
  enclosure: WS01A_GROUPS[0],
  waste_input: WS01A_GROUPS[1],
  inspection: WS01A_GROUPS[2],
  holding: WS01A_GROUPS[3],
  collection: WS01A_GROUPS[4],
};
