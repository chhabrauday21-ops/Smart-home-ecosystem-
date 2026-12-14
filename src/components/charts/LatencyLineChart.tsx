import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { TIME_RANGE_KEYS } from '../../data/telemetry';
import { TelemetryRangeData, TimeRangeKey } from '../../types/strata';
import {
  buildSmoothPath,
  clampTooltipPercent,
  findClosestPointIndex,
} from '../../utils/chartMath';
import {
  STRATA_EASE_ENTER,
  STRATA_TRANSITION_LAYOUT,
  STRATA_VIEWPORT,
  useIsMobileViewport,
} from '../../utils/motion';
import { HeadingReveal } from '../ui/MotionPrimitives';

interface LatencyLineChartProps {
  selectedRange: TimeRangeKey;
  rangeData: TelemetryRangeData;
  isLoading: boolean;
  onSelectRange: (range: TimeRangeKey) => void;
}

export const LatencyLineChart: React.FC<LatencyLineChartProps> = ({
  selectedRange,
  rangeData,
  isLoading,
  onSelectRange,
}) => {
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const isMobile = useIsMobileViewport();

  const activePointIdx = hoveredPointIdx ?? rangeData.defaultIndex;
  const activePoint = rangeData.points[activePointIdx] ?? rangeData.points[0];

  const strokePath = useMemo(() => {
    return buildSmoothPath(rangeData.points);
  }, [rangeData.points]);

  const areaPath = useMemo(() => `${strokePath} L 1060 214 L 48 214 Z`, [strokePath]);

  const handleRangeClick = (key: TimeRangeKey) => {
    setHoveredPointIdx(null);
    onSelectRange(key);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 1080;
    setHoveredPointIdx(findClosestPointIndex(rangeData.points, relX));
  };

  const tooltipLeftPercent = clampTooltipPercent((activePoint.x / 1080) * 100);

  return (
    <section
      aria-label="Proposed operating workflow sequence concept chart"
      className="rounded-md bg-elevated-surface border border-white/[0.08] p-unit-4 md:p-unit-6 space-y-unit-4 md:space-y-unit-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-unit-3 md:gap-unit-4">
        <div className="space-y-unit-1">
          <span className="font-mono text-label-sm uppercase text-primary block">
            <span className="md:hidden">07 · PROPOSED CYCLE</span>
            <span className="hidden md:inline">07 · WORKING PROCESS · PROPOSED CYCLE PROFILE</span>
          </span>
          <HeadingReveal delay={0.06} yOffset={8}>
            <h2 className="sr-only md:not-sr-only font-headline text-headline-md text-primary-text">
              Proposed Segregation Sequence (Not Benchmarked)
            </h2>
          </HeadingReveal>
        </div>

        <div className="flex flex-wrap items-center justify-between md:justify-end gap-unit-4 md:gap-unit-6 w-full md:w-auto">
          {/* Chart Legend */}
          <div className="flex items-center gap-unit-4">
            <div className="inline-flex items-center gap-unit-2">
              <span className="w-3 h-0.5 rounded-full bg-primary" />
              <span className="font-mono text-label-sm text-primary-text">
                <span className="md:hidden">Activity</span>
                <span className="hidden md:inline">Concept Stage Load (%)</span>
              </span>
            </div>
            <div className="inline-flex items-center gap-unit-2">
              <span className="w-3 h-0.5 border-t border-dashed border-secondary-text" />
              <span className="font-mono text-label-sm text-secondary-text">
                <span className="md:hidden">Trigger (75%)</span>
                <span className="hidden md:inline">Classification Threshold (Concept)</span>
              </span>
            </div>
          </div>

          {/* Operating Mode Selector */}
          <div
            role="tablist"
            aria-label="Operating modality view"
            className="inline-flex items-center p-1 rounded-sm bg-primary-background border border-white/[0.08]"
          >
            {TIME_RANGE_KEYS.map((key) => {
              const isSelected = selectedRange === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleRangeClick(key)}
                  className={`relative min-h-[36px] md:min-h-0 px-2.5 md:px-unit-3 py-1 rounded-xs font-mono text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 active:scale-[0.97] whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'text-primary-text'
                      : 'text-secondary-text hover:text-primary-text'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="strata-range-tab-pill"
                      transition={STRATA_TRANSITION_LAYOUT}
                      className="absolute inset-0 rounded-xs bg-elevated-surface border border-white/[0.1] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{key}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Line Chart Canvas */}
      <div className="relative w-full overflow-x-auto md:overflow-visible pb-1 md:pb-0">
        <div className="relative h-48 sm:h-52 md:h-64 min-w-[560px] md:min-w-0 w-full">
          {isLoading ? (
            <div
              aria-label="Loading workflow profile"
              className="w-full h-full rounded-sm bg-secondary-background/60 border border-white/[0.06] animate-pulse"
            />
          ) : (
            <>
              <span className="sr-only" aria-live="polite">
                {`${activePoint.time}: ${activePoint.latencyMs.toFixed(0)} percent illustrative stage index`}
              </span>
              <svg
                viewBox="0 0 1080 240"
                tabIndex={0}
                className="w-full h-full overflow-visible cursor-crosshair touch-pan-y rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                role="img"
                aria-label={`Illustrative sequence profile for ${selectedRange} mode. Use Left and Right arrow keys to inspect stages.`}
                onKeyDown={(e) => {
                  const maxIdx = rangeData.points.length - 1;
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setHoveredPointIdx(Math.min(maxIdx, activePointIdx + 1));
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setHoveredPointIdx(Math.max(0, activePointIdx - 1));
                  } else if (e.key === 'Home') {
                    e.preventDefault();
                    setHoveredPointIdx(0);
                  } else if (e.key === 'End') {
                    e.preventDefault();
                    setHoveredPointIdx(maxIdx);
                  }
                }}
                onPointerDown={handlePointerMove}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => setHoveredPointIdx(null)}
              >
                <defs>
                  <linearGradient id="area-emerald" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#46B980" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#46B980" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Muted Horizontal Gridlines + Y-Axis Data Labels */}
                <g className="font-mono text-[13px] md:text-[11px]" fill="#9A9DA8">
                  <line x1="48" y1="24" x2="1060" y2="24" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                  <text x="0" y="28">100%</text>

                  <line x1="48" y1="74" x2="1060" y2="74" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                  <text x="6" y="78">75%</text>

                  <line x1="48" y1="124" x2="1060" y2="124" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                  <text x="6" y="128">50%</text>

                  <line x1="48" y1="174" x2="1060" y2="174" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                  <text x="6" y="178">25%</text>

                  <line x1="48" y1="214" x2="1060" y2="214" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                  <text x="12" y="218">0%</text>
                </g>

                {/* Secondary Reference Line */}
                <line
                  x1="48"
                  y1="74"
                  x2="1060"
                  y2="74"
                  stroke="#9A9DA8"
                  strokeWidth="1.5"
                  strokeDasharray="5 5"
                  opacity="0.55"
                />

                {/* Primary Series Area Fill & Stroke */}
                <motion.path
                  key={`area-${selectedRange}`}
                  d={areaPath}
                  fill="url(#area-emerald)"
                  initial={{ opacity: isMobile ? 1 : 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={STRATA_VIEWPORT}
                  transition={{ duration: 0.45, delay: 0.1, ease: STRATA_EASE_ENTER }}
                />
                <motion.path
                  key={`stroke-${selectedRange}`}
                  d={strokePath}
                  fill="none"
                  stroke="#46B980"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: isMobile ? 1 : 0, opacity: isMobile ? 1 : 0.4 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={STRATA_VIEWPORT}
                  transition={{ duration: 0.58, ease: STRATA_EASE_ENTER }}
                />

                {/* Interactive Hit Targets */}
                {rangeData.points.map((pt, idx) => (
                  <circle
                    key={pt.time}
                    cx={pt.x}
                    cy={pt.y}
                    r={18}
                    fill="transparent"
                    onClick={() => setHoveredPointIdx(idx)}
                  />
                ))}

                {/* Active Data Point Vertical Guide + Node */}
                <line
                  x1={activePoint.x}
                  y1="24"
                  x2={activePoint.x}
                  y2="214"
                  stroke="rgba(70,185,128,0.35)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <circle cx={activePoint.x} cy={activePoint.y} r="6" fill="#46B980" opacity="0.25" />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="4"
                  fill="#46B980"
                  stroke="#08090D"
                  strokeWidth="2"
                />

                <text
                  x={activePoint.x}
                  y={activePoint.y - 14}
                  textAnchor="middle"
                  fill="#F5F5F7"
                  className="font-mono text-[13px] md:text-[11px]"
                >
                  {activePoint.latencyMs.toFixed(0)}%
                </text>

                {/* X-Axis Stage Labels */}
                <g className="font-mono text-[13px] md:text-[11px]" fill="#9A9DA8" textAnchor="middle">
                  {rangeData.points.map((pt, idx) => {
                    const isActiveLabel = idx === activePointIdx;
                    const xPos = idx === 0 ? 68 : idx === rangeData.points.length - 1 ? 1044 : pt.x;
                    return (
                      <text
                        key={pt.time}
                        x={xPos}
                        y="236"
                        fill={isActiveLabel ? '#F5F5F7' : '#9A9DA8'}
                      >
                        {rangeData.xLabels[idx]}
                      </text>
                    );
                  })}
                </g>
              </svg>

              {/* Floating Tooltip */}
              <div
                style={{ left: `${tooltipLeftPercent}%` }}
                className="absolute top-1 md:top-4 -translate-x-1/2 pointer-events-none rounded-sm bg-primary-background/95 border border-white/[0.14] px-unit-3 py-1.5 md:py-2 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.85)] space-y-1 transition-[left,opacity] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                <span className="font-mono text-label-sm text-secondary-text block">
                  {activePoint.time}
                </span>
                <div className="flex items-center justify-between gap-unit-4">
                  <span className="inline-flex items-center gap-1.5 font-body text-body-md text-primary-text">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Illustrative Load
                  </span>
                  <span className="font-mono text-mono-sm text-primary-text tabular-nums">
                    {activePoint.latencyMs.toFixed(0)}%
                  </span>
                </div>
                <div className="hidden sm:flex items-center justify-between gap-unit-4">
                  <span className="inline-flex items-center gap-1.5 font-body text-body-md text-secondary-text">
                    <span className="w-2 h-2 rounded-full bg-secondary-text" />
                    Status
                  </span>
                  <span className="font-mono text-mono-sm text-secondary-text">
                    Proposed Concept
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
