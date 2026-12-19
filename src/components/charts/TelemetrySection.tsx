import React, { useEffect, useRef, useState } from 'react';
import { TELEMETRY_RANGES } from '../../data/telemetry';
import { InfoSheetId, TimeRangeKey } from '../../types/strata';
import { Button } from '../ui/Button';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import { EngineeringDevelopmentSection } from '../development/EngineeringDevelopmentSection';
import { SafetyLimitationsSection } from '../safety/SafetyLimitationsSection';
import { TechnicalSpecificationsSection } from '../specs/TechnicalSpecificationsSection';
import { BandwidthBarChart } from './BandwidthBarChart';
import { LatencyLineChart } from './LatencyLineChart';
import { MemoryRingChart } from './MemoryRingChart';

interface TelemetrySectionProps {
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

export const TelemetrySection: React.FC<TelemetrySectionProps> = ({
  onOpenSheet,
}) => {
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
      aria-label="Four-bin STL layout, component breakdown, technical specifications, and repository metadata"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-6 md:pt-unit-8 pb-unit-12 md:pb-unit-16 lg:pb-unit-24 space-y-unit-4 md:space-y-unit-6 scroll-mt-16"
    >
      {/* 05 · FIVE-CATEGORY WASTE SEGREGATION + 04 · SENSOR MATRIX */}
      <div id="segregation" className="grid grid-cols-12 gap-unit-4 md:gap-unit-6 scroll-mt-20">
        <RevealBlock delay={0.04} className="col-span-12 lg:col-span-7 flex">
          <BandwidthBarChart />
        </RevealBlock>
        <RevealBlock delay={0.12} className="col-span-12 lg:col-span-5 flex">
          <MemoryRingChart />
        </RevealBlock>
      </div>

      {/* 07 · WORKING PROCESS — PROPOSED CYCLE PROFILE */}
      <div id="cycle-profile" className="scroll-mt-20">
        <RevealBlock delay={0.06}>
          <LatencyLineChart
            selectedRange={selectedRange}
            rangeData={rangeData}
            isLoading={isLoadingRange}
            onSelectRange={handleSelectRange}
          />
        </RevealBlock>
      </div>

      {/* 09 · TECHNICAL SPECIFICATIONS */}
      <TechnicalSpecificationsSection />

      {/* 10 · ENGINEERING DEVELOPMENT */}
      <EngineeringDevelopmentSection onOpenSheet={onOpenSheet} />

      {/* 11 · SAFETY AND LIMITATIONS */}
      <SafetyLimitationsSection onOpenSheet={onOpenSheet} />

      {/* 12 · PROJECT INFORMATION */}
      <RevealBlock delay={0.08}>
        <article
          id="project-info"
          className="rounded-md bg-secondary-background border border-white/[0.08] p-unit-5 sm:p-unit-6 flex flex-col lg:flex-row lg:items-center justify-between gap-unit-5 lg:gap-unit-6 scroll-mt-20"
        >
          <div className="space-y-unit-2 max-w-2xl">
            <span className="font-mono text-label-sm uppercase text-primary block">
              12 · PROJECT INFORMATION · DOCUMENT REGISTRY
            </span>
            <HeadingReveal delay={0.06} yOffset={8}>
              <h3 className="font-headline text-title-lg text-primary-text">
                Original CAD Repository — 24 Binary STL Files
              </h3>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text">
              Verified mechanical record for the Hexagonal Waste Separator System covering exact STL dimensions (450 × 250 × 216.51 mm), four-bin layout (84° arc), and top-mounted compound gear train. Materials, electronics, sensors, and bin categories are unverified.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-unit-3 shrink-0">
            <div className="px-unit-4 py-2.5 rounded-sm bg-primary-background border border-white/[0.08]">
              <span className="font-mono text-label-sm text-secondary-text block">CAD COMMIT</span>
              <span className="font-mono text-title-md text-primary-text">9e82d56</span>
            </div>
            <Button
              variant="secondary"
              onClick={() => onOpenSheet('docs')}
              className="h-11 px-unit-4 text-label-lg border-white/[0.12] hover:!border-primary/45"
            >
              <span>Blueprint summary</span>
            </Button>
          </div>
        </article>
      </RevealBlock>
    </section>
  );
};
