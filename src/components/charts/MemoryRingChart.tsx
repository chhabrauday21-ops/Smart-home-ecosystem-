import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { MEMORY_BREAKDOWN } from '../../data/telemetry';
import { MemorySegmentKey } from '../../types/strata';
import {
  STRATA_EASE_ENTER,
  STRATA_VIEWPORT,
  useIsMobileViewport,
} from '../../utils/motion';
import { AnimatedStatValue, HeadingReveal } from '../ui/MotionPrimitives';

export const MemoryRingChart: React.FC = () => {
  const [hoveredSegment, setHoveredSegment] = useState<MemorySegmentKey | null>(null);
  const hasRevealedCenterRef = useRef(false);
  const isMobile = useIsMobileViewport();

  const centerPercent =
    hoveredSegment === 'compute'
      ? 'OPTICAL'
      : hoveredSegment === 'buffer'
        ? 'DIELECTRIC'
        : hoveredSegment === 'headroom'
          ? 'INDUCTIVE'
          : '3 MODES';

  const centerLabel =
    hoveredSegment === 'compute'
      ? 'AI VISION'
      : hoveredSegment === 'buffer'
        ? 'MOISTURE'
        : hoveredSegment === 'headroom'
          ? 'METAL COIL'
          : 'SENSOR HUB';

  return (
    <section
      aria-label="Multi-modal integrated sensor hub visualization"
      className="w-full rounded-md bg-elevated-surface border border-white/[0.08] p-unit-4 md:p-unit-6 grid grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-1 gap-x-unit-4 gap-y-unit-1 lg:gap-unit-5 items-center lg:items-stretch"
    >
      <header className="col-start-2 row-start-1 lg:col-start-1 lg:row-start-1 space-y-unit-1 min-w-0">
        <span className="font-mono text-label-sm uppercase text-primary block">
          <span className="md:hidden">SENSOR HUB</span>
          <span className="hidden md:inline">FIXED HUB · MULTI-MODAL SENSING</span>
        </span>
        <HeadingReveal delay={0.06} yOffset={8}>
          <h2 className="sr-only md:not-sr-only font-headline text-title-lg text-primary-text">
            Three-Modality Detection Suite
          </h2>
        </HeadingReveal>
      </header>

      <div className="col-start-1 row-start-1 row-span-2 lg:row-span-1 lg:row-start-2 flex items-center justify-center lg:py-unit-2 shrink-0">
        <div className="relative w-20 h-20 min-[390px]:w-24 min-[390px]:h-24 md:w-36 md:h-36 lg:w-44 lg:h-44 flex items-center justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full -rotate-90"
            role="img"
            aria-label="Fixed integrated sensor hub with computer vision, capacitive moisture detection, and inductive metal detection"
          >
            {/* Track / Inductive Metal */}
            <circle
              cx="90"
              cy="90"
              r="72"
              fill="none"
              stroke="#262B38"
              strokeWidth={hoveredSegment === 'headroom' ? '15' : '12'}
              className="transition-all duration-state-change"
            />
            {/* Secondary Arc / Capacitive Moisture */}
            <motion.circle
              cx="90"
              cy="90"
              r="72"
              fill="none"
              stroke="#8B93A0"
              strokeWidth={hoveredSegment === 'buffer' ? '15' : '12'}
              strokeDasharray="452.4"
              initial={{ strokeDashoffset: isMobile ? 150.8 : 452.4 }}
              whileInView={{ strokeDashoffset: 150.8 }}
              viewport={STRATA_VIEWPORT}
              transition={{ duration: 0.65, delay: 0.08, ease: STRATA_EASE_ENTER }}
              strokeLinecap="round"
              opacity={hoveredSegment === 'buffer' ? 0.95 : hoveredSegment ? 0.3 : 0.72}
              className="transition-[stroke-width,opacity] duration-state-change"
            />
            {/* Primary Arc / Computer Vision */}
            <motion.circle
              cx="90"
              cy="90"
              r="72"
              fill="none"
              stroke="#46B980"
              strokeWidth={hoveredSegment === 'compute' ? '15' : '12'}
              strokeDasharray="452.4"
              initial={{ strokeDashoffset: isMobile ? 301.6 : 452.4 }}
              whileInView={{ strokeDashoffset: 301.6 }}
              viewport={STRATA_VIEWPORT}
              transition={{ duration: 0.62, ease: STRATA_EASE_ENTER }}
              strokeLinecap="round"
              opacity={hoveredSegment && hoveredSegment !== 'compute' ? 0.4 : 1}
              className="transition-[stroke-width,opacity] duration-state-change"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <AnimatedStatValue
              value={centerPercent}
              durationMs={660}
              skipAnimation={hoveredSegment !== null || hasRevealedCenterRef.current}
              onFirstReveal={() => {
                hasRevealedCenterRef.current = true;
              }}
              className="font-headline text-title-md md:text-title-lg lg:text-headline-md text-primary-text tabular-nums"
            />
            <span className="hidden md:block font-mono text-label-sm text-secondary-text">
              {centerLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Legend Breakdown */}
      <div className="col-start-2 row-start-2 lg:col-start-1 lg:row-start-3 min-w-0 space-y-unit-1 sm:space-y-unit-2 lg:pt-unit-4 lg:border-t lg:border-white/[0.06]">
        {MEMORY_BREAKDOWN.map((seg) => {
          const isSelected = hoveredSegment === seg.key;
          return (
            <button
              key={seg.key}
              type="button"
              aria-pressed={isSelected}
              onMouseEnter={() => setHoveredSegment(seg.key)}
              onMouseLeave={() => setHoveredSegment(null)}
              onFocus={() => setHoveredSegment(seg.key)}
              onBlur={() => setHoveredSegment(null)}
              onClick={() => setHoveredSegment((prev) => (prev === seg.key ? null : seg.key))}
              className={`w-full min-h-[40px] lg:min-h-0 flex items-center justify-between gap-unit-2 rounded-xs px-2 py-1.5 lg:px-1.5 lg:py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                seg.key === 'headroom' ? 'hidden md:flex' : 'flex'
              } ${isSelected ? 'bg-white/[0.07] ring-1 ring-primary/35' : 'hover:bg-white/[0.04]'}`}
            >
              <span className="inline-flex items-center gap-unit-2 font-body text-body-md text-secondary-text truncate">
                <span className={`hidden md:inline-block w-2.5 h-2.5 rounded-full shrink-0 ${seg.colorClass}`} />
                <span className="md:hidden">{seg.shortLabel}</span>
                <span className="hidden md:inline">{seg.label}</span>
              </span>
              <span
                className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                  seg.key === 'headroom' ? 'text-secondary-text' : 'text-primary-text'
                }`}
              >
                <span className="md:hidden">{seg.percentText}</span>
                <span className="hidden md:inline">{seg.capacityText}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
