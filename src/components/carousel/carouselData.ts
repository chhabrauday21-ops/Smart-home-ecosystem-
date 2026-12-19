export type CarouselBinId = 'bin_01' | 'bin_02' | 'bin_03' | 'bin_04';

export interface CarouselBinDefinition {
  id: CarouselBinId;
  index: string;
  label: string;
  positionLabel: string;
  sectorIndex: number;
  angleDeg: number;
  spanDeg: number;
  swatchHex: string;
  geometryNote: string;
  description: string;
}

export const CAROUSEL_BINS: readonly CarouselBinDefinition[] = [
  {
    id: 'bin_01',
    index: '01',
    label: 'Bin 1',
    positionLabel: 'Bin 1 · 0°',
    sectorIndex: 0,
    angleDeg: 0,
    spanDeg: 84,
    swatchHex: '#46B980',
    geometryNote: 'bin_x4.stl · 53.91 × 104.38 × 255.00 mm · radial 26.27–79.39 mm',
    description:
      'Bin 1 (0° position) — instance 1 of 4 identical 84°-span sector bins (bin_x4.stl) on the Ø184 mm platform. Waste category and bin capacity to be confirmed.',
  },
  {
    id: 'bin_02',
    index: '02',
    label: 'Bin 2',
    positionLabel: 'Bin 2 · 90°',
    sectorIndex: 1,
    angleDeg: 90,
    spanDeg: 84,
    swatchHex: '#B8A472',
    geometryNote: 'bin_x4.stl · 53.91 × 104.38 × 255.00 mm · radial 26.27–79.39 mm',
    description:
      'Bin 2 (90° position) — instance 2 of 4 identical 84°-span sector bins (bin_x4.stl) rotated 90° from Bin 1. Waste category and bin capacity to be confirmed.',
  },
  {
    id: 'bin_03',
    index: '03',
    label: 'Bin 3',
    positionLabel: 'Bin 3 · 180°',
    sectorIndex: 2,
    angleDeg: 180,
    spanDeg: 84,
    swatchHex: '#4EA1B8',
    geometryNote: 'bin_x4.stl · 53.91 × 104.38 × 255.00 mm · radial 26.27–79.39 mm',
    description:
      'Bin 3 (180° position) — instance 3 of 4 identical 84°-span sector bins (bin_x4.stl) rotated 180° from Bin 1. Waste category and bin capacity to be confirmed.',
  },
  {
    id: 'bin_04',
    index: '04',
    label: 'Bin 4',
    positionLabel: 'Bin 4 · 270°',
    sectorIndex: 3,
    angleDeg: 270,
    spanDeg: 84,
    swatchHex: '#7A8690',
    geometryNote: 'bin_x4.stl · 53.91 × 104.38 × 255.00 mm · radial 26.27–79.39 mm',
    description:
      'Bin 4 (270° position) — instance 4 of 4 identical 84°-span sector bins (bin_x4.stl) rotated 270° from Bin 1. Waste category and bin capacity to be confirmed.',
  },
] as const;

export interface CarouselMechanicalComponent {
  name: string;
  location: 'Top' | 'Center' | 'Lower' | 'Unidentified';
  role: string;
}

export const CAROUSEL_MECHANICAL_COMPONENTS: readonly CarouselMechanicalComponent[] = [
  {
    name: 'motor_pinion.stl',
    location: 'Top',
    role: 'Ø14.00 × 8.00 mm pinion (Ø4.00 mm bore) at Z = 404.50–412.50 mm. Motor model and specs not included.',
  },
  {
    name: 'compound_gear_A.stl & B.stl',
    location: 'Top',
    role: 'Dual-stage gears (Ø20/29 mm & Ø21/36.25 mm, Ø8.80 mm bore) inside gear_tray.stl driving the central shaft.',
  },
  {
    name: 'center_rod_1 / 2 / 3_gear',
    location: 'Center',
    role: 'Ø16.00 mm vertical shaft stack with Ø39.00 mm integral gear flange at the upper end.',
  },
  {
    name: 'platform.stl & bin_x4.stl (×4)',
    location: 'Lower',
    role: 'Ø184.00 mm circular deck carrying 4 identical 84°-span bins (255.00 mm tall).',
  },
  {
    name: 'pivot_pin.stl',
    location: 'Unidentified',
    role: '18.00 × 15.59 × 18.35 mm part beneath platform center (Z = 6.15–24.50 mm). Exact role unconfirmed.',
  },
] as const;
