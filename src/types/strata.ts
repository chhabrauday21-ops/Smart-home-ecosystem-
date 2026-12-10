export type NavSectionId = 'architecture' | 'platform' | 'telemetry' | 'pricing' | 'docs';

export type ScrollSectionId = 'architecture' | 'platform' | 'telemetry';

export interface NavItem {
  id: NavSectionId;
  label: string;
  href: string;
}

export type FeatureSpecId =
  | 'orchestration'
  | 'enclave'
  | 'attestation'
  | 'photonic'
  | 'observability';

export type InfoSheetId =
  | 'pricing'
  | 'docs'
  | 'privacy'
  | 'terms'
  | 'soc2'
  | 'status';

export interface SpecMetric {
  label: string;
  value: string;
}

export interface FeatureSpecDetail {
  id: FeatureSpecId;
  kicker: string;
  title: string;
  summary: string;
  specs: SpecMetric[];
  details: string[];
}

export interface InfoSheetDetail {
  id: InfoSheetId;
  kicker: string;
  title: string;
  summary: string;
  specs: SpecMetric[];
  paragraphs: string[];
}

export type TimeRangeKey = 'CYCLE' | 'VISION' | 'MOISTURE' | 'METAL';

export interface TelemetryPoint {
  time: string;
  latencyMs: number;
  x: number;
  y: number;
}

export interface TelemetryRangeData {
  range: TimeRangeKey;
  summary: {
    p99Latency: string;
    p99Delta: string;
    p99Subtitle: string;
    throughput: string;
    throughputDelta: string;
    throughputSubtitle: string;
    attestations: string;
    attestationRate: string;
    attestationSubtitle: string;
  };
  defaultIndex: number;
  xLabels: string[];
  points: TelemetryPoint[];
}

export interface RegionalBandwidthItem {
  code: string;
  shortCode: string;
  regionName: string;
  percent: number;
  displayPercent: string;
  gbps: number;
  modality: string;
  sectorLabel: string;
}

export type MemorySegmentKey = 'compute' | 'buffer' | 'headroom';

export interface MemorySegment {
  key: MemorySegmentKey;
  label: string;
  shortLabel: string;
  percentText: string;
  capacityText: string;
  colorClass: string;
}
