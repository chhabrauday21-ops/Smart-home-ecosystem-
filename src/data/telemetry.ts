import {
  MemorySegment,
  RegionalBandwidthItem,
  TelemetryRangeData,
  TimeRangeKey,
} from '../types/strata';

export const TIME_RANGE_KEYS: TimeRangeKey[] = ['CYCLE', 'VISION', 'MOISTURE', 'METAL'];

const VERIFIED_SUMMARY = {
  p99Latency: '450',
  p99Delta: 'VERIFIED STL',
  p99Subtitle: 'Overall height Z (assembly_preview.stl, mm)',
  throughput: '250',
  throughputDelta: '216.51 Y mm',
  throughputSubtitle: 'Regular hexagon envelope (across corners × across flats)',
  attestations: '4',
  attestationRate: '84° BIN ARC',
  attestationSubtitle: 'Bin 1 · Bin 2 · Bin 3 · Bin 4 (bin_x4.stl ×4 · categories TBD)',
};

export const TELEMETRY_RANGES: Record<TimeRangeKey, TelemetryRangeData> = {
  CYCLE: {
    range: 'CYCLE',
    summary: VERIFIED_SUMMARY,
    defaultIndex: 2,
    xLabels: ['Base', 'Plat.', 'Bins', 'Hopper', 'Gearbox', 'Rim'],
    points: [
      { time: 'base.stl (Z 0–39.7 mm)', latencyMs: 40, x: 48, y: 170 },
      { time: 'platform.stl (Z 16.4–41 mm)', latencyMs: 25, x: 250, y: 180 },
      { time: 'bin_x4.stl ×4 (Z 23–278 mm)', latencyMs: 90, x: 452, y: 50 },
      { time: 'Hopper.stl (Z 315.5–442 mm)', latencyMs: 75, x: 654, y: 78 },
      { time: 'gear_tray + gears (Z 373–412.5 mm)', latencyMs: 85, x: 856, y: 60 },
      { time: 'upper rim (Z 410.3–450 mm)', latencyMs: 40, x: 1060, y: 170 },
    ],
  },
  VISION: {
    range: 'VISION',
    summary: { ...VERIFIED_SUMMARY, attestationSubtitle: 'Camera hardware not specified in supplied CAD files' },
    defaultIndex: 2,
    xLabels: ['Base', 'Plat.', 'Bins', 'Hopper', 'Gearbox', 'Rim'],
    points: [
      { time: 'base.stl', latencyMs: 40, x: 48, y: 170 },
      { time: 'platform.stl', latencyMs: 25, x: 250, y: 180 },
      { time: 'bin_x4.stl ×4', latencyMs: 90, x: 452, y: 50 },
      { time: 'Hopper.stl', latencyMs: 75, x: 654, y: 78 },
      { time: 'gear_tray + gears', latencyMs: 85, x: 856, y: 60 },
      { time: 'upper rim', latencyMs: 40, x: 1060, y: 170 },
    ],
  },
  MOISTURE: {
    range: 'MOISTURE',
    summary: { ...VERIFIED_SUMMARY, attestationSubtitle: 'Moisture probes not specified in supplied CAD files' },
    defaultIndex: 2,
    xLabels: ['Base', 'Plat.', 'Bins', 'Hopper', 'Gearbox', 'Rim'],
    points: [
      { time: 'base.stl', latencyMs: 40, x: 48, y: 170 },
      { time: 'platform.stl', latencyMs: 25, x: 250, y: 180 },
      { time: 'bin_x4.stl ×4', latencyMs: 90, x: 452, y: 50 },
      { time: 'Hopper.stl', latencyMs: 75, x: 654, y: 78 },
      { time: 'gear_tray + gears', latencyMs: 85, x: 856, y: 60 },
      { time: 'upper rim', latencyMs: 40, x: 1060, y: 170 },
    ],
  },
  METAL: {
    range: 'METAL',
    summary: { ...VERIFIED_SUMMARY, attestationSubtitle: 'Metal detection coil not specified in supplied CAD files' },
    defaultIndex: 2,
    xLabels: ['Base', 'Plat.', 'Bins', 'Hopper', 'Gearbox', 'Rim'],
    points: [
      { time: 'base.stl', latencyMs: 40, x: 48, y: 170 },
      { time: 'platform.stl', latencyMs: 25, x: 250, y: 180 },
      { time: 'bin_x4.stl ×4', latencyMs: 90, x: 452, y: 50 },
      { time: 'Hopper.stl', latencyMs: 75, x: 654, y: 78 },
      { time: 'gear_tray + gears', latencyMs: 85, x: 856, y: 60 },
      { time: 'upper rim', latencyMs: 40, x: 1060, y: 170 },
    ],
  },
};

export const REGIONAL_BANDWIDTH: RegionalBandwidthItem[] = [
  {
    code: 'BIN-1',
    shortCode: 'B1',
    regionName: 'Bin 1',
    percent: 84,
    displayPercent: '84°',
    gbps: 1,
    modality: 'bin_x4.stl · 0°',
    sectorLabel: 'Bin 1 · 0° pos (84° span · category TBD)',
  },
  {
    code: 'BIN-2',
    shortCode: 'B2',
    regionName: 'Bin 2',
    percent: 84,
    displayPercent: '84°',
    gbps: 2,
    modality: 'bin_x4.stl · 90°',
    sectorLabel: 'Bin 2 · 90° pos (84° span · category TBD)',
  },
  {
    code: 'BIN-3',
    shortCode: 'B3',
    regionName: 'Bin 3',
    percent: 84,
    displayPercent: '84°',
    gbps: 3,
    modality: 'bin_x4.stl · 180°',
    sectorLabel: 'Bin 3 · 180° pos (84° span · category TBD)',
  },
  {
    code: 'BIN-4',
    shortCode: 'B4',
    regionName: 'Bin 4',
    percent: 84,
    displayPercent: '84°',
    gbps: 4,
    modality: 'bin_x4.stl · 270°',
    sectorLabel: 'Bin 4 · 270° pos (84° span · category TBD)',
  },
];

export const MEMORY_BREAKDOWN: MemorySegment[] = [
  {
    key: 'compute',
    label: 'Frame & Panels',
    shortLabel: 'Frame',
    percentText: '33 parts',
    capacityText: 'Base, Ring, Rim, 18 Rods, 12 Panels',
    colorClass: 'bg-primary',
  },
  {
    key: 'buffer',
    label: 'Carousel & Shaft',
    shortLabel: 'Carousel',
    percentText: '8 parts',
    capacityText: 'Platform, 4 Bins, 3 Shaft Segments',
    colorClass: 'bg-secondary',
  },
  {
    key: 'headroom',
    label: 'Gearbox & Hopper',
    shortLabel: 'Top Drive',
    percentText: '9 parts',
    capacityText: 'Gearbox (4), Hopper/Linkage (4), Pivot (1)',
    colorClass: 'bg-surface-container-highest',
  },
];
