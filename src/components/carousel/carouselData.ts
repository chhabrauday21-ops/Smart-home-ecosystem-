export type CarouselBinId =
  | 'plastic'
  | 'dry_waste'
  | 'wet_organic'
  | 'metallic'
  | 'non_metallic';

export interface CarouselBinDefinition {
  id: CarouselBinId;
  index: string;
  label: string;
  positionLabel: string;
  sectorIndex: number;
  angleDeg: number;
  rimHex: number;
  swatchHex: string;
  detectionCue: string;
  description: string;
}

export const CAROUSEL_BINS: readonly CarouselBinDefinition[] = [
  {
    id: 'plastic',
    index: '01',
    label: 'Plastic',
    positionLabel: 'Position 01 · 0° (Reference)',
    sectorIndex: 0,
    angleDeg: 0,
    rimHex: 0x648ca8,
    swatchHex: '#648CA8',
    detectionCue: 'Computer vision classification',
    description:
      'Radial PVC compartment indexed beneath the release chute for polymer containers, films, and plastic items identified by vision.',
  },
  {
    id: 'dry_waste',
    index: '02',
    label: 'Dry Waste',
    positionLabel: 'Position 02 · 72°',
    sectorIndex: 1,
    angleDeg: 72,
    rimHex: 0x8b93a0,
    swatchHex: '#8B93A0',
    detectionCue: 'Optical vision + low moisture response',
    description:
      'Radial PVC compartment rotated into the release zone for dry paper, cardboard, and low-moisture non-metallic fractions.',
  },
  {
    id: 'wet_organic',
    index: '03',
    label: 'Wet Organic',
    positionLabel: 'Position 03 · 144°',
    sectorIndex: 2,
    angleDeg: 144,
    rimHex: 0x46b980,
    swatchHex: '#46B980',
    detectionCue: 'Capacitive moisture detection',
    description:
      'Radial PVC compartment aligned beneath the stationary holding gate when elevated moisture readings indicate wet organic waste.',
  },
  {
    id: 'metallic',
    index: '04',
    label: 'Metallic',
    positionLabel: 'Position 04 · 216°',
    sectorIndex: 3,
    angleDeg: 216,
    rimHex: 0xb8864c,
    swatchHex: '#B8864C',
    detectionCue: 'Inductive metal detector coil',
    description:
      'Radial PVC compartment positioned beneath the release point when the inductive detector coil identifies metallic items.',
  },
  {
    id: 'non_metallic',
    index: '05',
    label: 'Non-Metallic',
    positionLabel: 'Position 05 · 288°',
    sectorIndex: 4,
    angleDeg: 288,
    rimHex: 0x5a6270,
    swatchHex: '#5A6270',
    detectionCue: 'Zero inductive coil signal',
    description:
      'Radial PVC compartment aligned beneath the chute for inert non-metallic streams exhibiting no inductive coil response.',
  },
] as const;

export interface CarouselMechanicalComponent {
  name: string;
  motionRole: 'Rotating' | 'Stationary';
  role: string;
}

export const CAROUSEL_MECHANICAL_COMPONENTS: readonly CarouselMechanicalComponent[] = [
  {
    name: 'Five PVC collection bins',
    motionRole: 'Rotating',
    role: 'Conceptual 72° equally spaced compartments seated rigidly on the circular rotating platform.',
  },
  {
    name: 'Circular rotating platform',
    motionRole: 'Rotating',
    role: '360-degree turntable deck indexing the active waste compartment beneath the release gate.',
  },
  {
    name: 'Central vertical shaft',
    motionRole: 'Stationary',
    role: 'Conceptual fixed vertical support axle anchoring the bearing collar and upper bridge; exact rotating-shaft coupling remains subject to final CAD.',
  },
  {
    name: 'Stepper motor & drive gear assembly',
    motionRole: 'Stationary',
    role: 'Fixed stepper housing mounting a rotating pinion gear meshed with the rotating central carousel spur gear.',
  },
  {
    name: 'Upper release point & holding gate',
    motionRole: 'Stationary',
    role: 'Fixed drop chute and servo-controlled trapdoor held stationary above the alignment zone.',
  },
] as const;
