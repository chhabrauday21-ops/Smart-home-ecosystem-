import React, { useEffect, useRef, useState } from 'react';
import { TELEMETRY_RANGES } from '../../data/telemetry';
import { TimeRangeKey } from '../../types/strata';
import { RevealBlock } from '../ui/MotionPrimitives';
import { BandwidthBarChart } from './BandwidthBarChart';
import { LatencyLineChart } from './LatencyLineChart';
import { MemoryRingChart } from './MemoryRingChart';
import { MetricSummaryCard } from './MetricSummaryCard';

export const TelemetrySection: React.FC = () => {
  const [selectedRange, setSelectedRange] = useState<TimeRangeKey>('CYCLE');
  const [isLoadingRange, setIsLoadingRange] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSelectRange = (nextRange: TimeRangeKey) => {
    if (nextRange === selectedRange) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setIsLoadingRange(true);
    setSelectedRange(nextRange);
    timerRef.current = window.setTimeout(() => {
      setIsLoadingRange(false);
    }, 160);
  };

  const rangeData = TELEMETRY_RANGES[selectedRange];

  return (
    <section
      id="telemetry"
      aria-label="WS-01A specifications, operating sequence, and five collection categories"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-6 md:pt-unit-8 pb-unit-12 md:pb-unit-16 lg:pb-unit-24 space-y-unit-4 md:space-y-unit-6 scroll-mt-16"
    >
      {/* 1. Confirmed Specification Summary Cards */}
      <div aria-label="Confirmed specification summary" className="grid grid-cols-2 md:grid-cols-3 gap-unit-3 md:gap-unit-6">
        <RevealBlock delay={0} className="min-w-0">
          <MetricSummaryCard
            label="ENCLOSURE HEIGHT"
            mobileLabel="HEIGHT"
            badgeText={rangeData.summary.p99Delta}
            badgeVariant="success"
            value={rangeData.summary.p99Latency}
            unit="mm"
            subtitle={rangeData.summary.p99Subtitle}
            isLoading={isLoadingRange}
            statDelayMs={60}
          />
        </RevealBlock>

        <RevealBlock delay={0.07} className="min-w-0">
          <MetricSummaryCard
            label="HEXAGONAL WIDTH"
            mobileLabel="HEX WIDTH"
            badgeText={rangeData.summary.throughputDelta}
            badgeVariant="primary"
            value={rangeData.summary.throughput}
            unit="mm"
            subtitle={rangeData.summary.throughputSubtitle}
            isLoading={isLoadingRange}
            statDelayMs={130}
          />
        </RevealBlock>

        <RevealBlock delay={0.14} className="col-span-2 md:col-span-1 min-w-0">
          <MetricSummaryCard
            label="COLLECTION STREAMS"
            mobileLabel="CATEGORIES"
            badgeText={rangeData.summary.attestationRate}
            badgeVariant="success"
            value={rangeData.summary.attestations}
            unit="bins"
            subtitle={rangeData.summary.attestationSubtitle}
            isLoading={isLoadingRange}
            statDelayMs={200}
          />
        </RevealBlock>
      </div>

      {/* 2. Proposed Operating Cycle Concept Profile */}
      <RevealBlock delay={0.06}>
        <LatencyLineChart
          selectedRange={selectedRange}
          rangeData={rangeData}
          isLoading={isLoadingRange}
          onSelectRange={handleSelectRange}
        />
      </RevealBlock>

      {/* 3. Five Collection Categories + 4. Three-Modal Sensor Hub */}
      <div className="grid grid-cols-12 gap-unit-4 md:gap-unit-6">
        <RevealBlock delay={0.04} className="col-span-12 lg:col-span-7 flex">
          <BandwidthBarChart />
        </RevealBlock>
        <RevealBlock delay={0.12} className="col-span-12 lg:col-span-5 flex">
          <MemoryRingChart />
        </RevealBlock>
      </div>
    </section>
  );
};
