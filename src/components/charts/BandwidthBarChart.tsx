import React, { useState } from 'react';
import { motion } from 'motion/react';
import { REGIONAL_BANDWIDTH } from '../../data/telemetry';
import { clampTooltipPercent } from '../../utils/chartMath';
import {
  STRATA_EASE_ENTER,
  STRATA_VIEWPORT,
  useIsMobileViewport,
} from '../../utils/motion';
import { HeadingReveal } from '../ui/MotionPrimitives';

export const BandwidthBarChart: React.FC = () => {
  const [selectedBinCode, setSelectedBinCode] = useState<string>('BIN-3');
  const isMobile = useIsMobileViewport();

  const selectedIdx = REGIONAL_BANDWIDTH.findIndex((r) => r.code === selectedBinCode);
  const safeIdx = selectedIdx >= 0 ? selectedIdx : 2;
  const activeBin = REGIONAL_BANDWIDTH[safeIdx];
  const barCenterX = 104 + safeIdx * 102;
  const tooltipLeftPercent = clampTooltipPercent((barCenterX / 600) * 100);

  return (
    <section
      aria-label="Five collection categories carousel allocation chart"
      className="w-full rounded-md bg-elevated-surface border border-white/[0.08] p-unit-4 md:p-unit-6 space-y-unit-4 md:space-y-unit-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-unit-4">
        <div className="space-y-unit-1">
          <span className="font-mono text-label-sm uppercase text-primary block">
            <span className="md:hidden">05 · 5-CATEGORY SORTING</span>
            <span className="hidden md:inline">05 · FIVE-CATEGORY WASTE SEGREGATION</span>
          </span>
          <HeadingReveal delay={0.06} yOffset={8}>
            <h2 className="sr-only md:not-sr-only font-headline text-title-lg text-primary-text">
              Target Collection Streams (360° Carousel)
            </h2>
          </HeadingReveal>
        </div>

        <span className="md:hidden font-mono text-mono-sm text-primary-text tabular-nums">
          {activeBin.regionName}: {activeBin.displayPercent}
        </span>

        <div className="hidden md:flex items-center gap-unit-4">
          <div className="inline-flex items-center gap-unit-2">
            <span className="w-2.5 h-2.5 rounded-xs bg-primary" />
            <span className="font-mono text-label-sm text-primary-text">72° Sector</span>
          </div>
          <div className="inline-flex items-center gap-unit-2">
            <span className="w-2.5 h-2.5 rounded-xs bg-surface-container-highest" />
            <span className="font-mono text-label-sm text-secondary-text">100° Ref</span>
          </div>
        </div>
      </header>

      <div className="relative h-44 sm:h-52 md:h-56 w-full">
        <svg
          viewBox="0 0 600 210"
          className="w-full h-full overflow-visible touch-pan-y"
          role="img"
          aria-label="Bar chart showing the five equal 72-degree carousel sectors for Plastic, Dry Waste, Wet Organic, Metallic, and Non-Metallic"
        >
          {/* Gridlines */}
          <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
            <line x1="46" y1="20" x2="588" y2="20" />
            <line x1="46" y1="65" x2="588" y2="65" />
            <line x1="46" y1="110" x2="588" y2="110" />
            <line x1="46" y1="155" x2="588" y2="155" />
          </g>
          <g className="font-mono text-[14px] md:text-[11px]" fill="#9A9DA8">
            <text x="0" y="24">100°</text>
            <text x="6" y="69">75°</text>
            <text x="6" y="114">50°</text>
            <text x="6" y="159">25°</text>
          </g>

          {REGIONAL_BANDWIDTH.map((item, idx) => {
            const x = 82 + idx * 102;
            const centerX = x + 22;
            const trackHeight = 155;
            const activeHeight = Math.round((item.percent / 100) * trackHeight);
            const activeY = 20 + (trackHeight - activeHeight);
            const isSelected = item.code === selectedBinCode;

            return (
              <g
                key={item.code}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${item.regionName}: ${item.displayPercent} carousel sector, primary detection ${item.modality}`}
                className="cursor-pointer focus:outline-none"
                onMouseEnter={() => setSelectedBinCode(item.code)}
                onFocus={() => setSelectedBinCode(item.code)}
                onPointerDown={() => setSelectedBinCode(item.code)}
                onClick={() => setSelectedBinCode(item.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedBinCode(item.code);
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = REGIONAL_BANDWIDTH[(idx + 1) % REGIONAL_BANDWIDTH.length];
                    setSelectedBinCode(next.code);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev =
                      REGIONAL_BANDWIDTH[
                        (idx - 1 + REGIONAL_BANDWIDTH.length) % REGIONAL_BANDWIDTH.length
                      ];
                    setSelectedBinCode(prev.code);
                  }
                }}
              >
                <rect x={x - 10} y="16" width="64" height={trackHeight + 28} fill="transparent" />
                <rect
                  x={x}
                  y="20"
                  width="44"
                  height={trackHeight}
                  rx="4"
                  fill="#262B38"
                  stroke={isSelected ? 'rgba(70,185,128,0.45)' : 'transparent'}
                  strokeWidth="1.5"
                />
                <motion.rect
                  x={x}
                  y={activeY}
                  width="44"
                  height={activeHeight}
                  rx="4"
                  fill={isSelected ? '#6AD19E' : '#46B980'}
                  style={{ transformOrigin: 'bottom', transformBox: 'fill-box' }}
                  initial={{ scaleY: isMobile ? 1 : 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={STRATA_VIEWPORT}
                  transition={{
                    duration: isMobile ? 0.2 : 0.48,
                    delay: isMobile ? 0 : idx * 0.05,
                    ease: STRATA_EASE_ENTER,
                  }}
                  className="transition-colors duration-state-change"
                />
                {!isSelected && (
                  <text
                    x={centerX}
                    y={activeY - 8}
                    textAnchor="middle"
                    fill="#F5F5F7"
                    className="font-mono text-[14px] md:text-[11px]"
                  >
                    {item.displayPercent}
                  </text>
                )}
                <text
                  x={centerX}
                  y="196"
                  textAnchor="middle"
                  fill={isSelected ? '#F5F5F7' : '#9A9DA8'}
                  className="font-mono text-[14px] md:text-[11px]"
                >
                  {item.shortCode}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Desktop Bar Tooltip */}
        <div
          style={{ left: `${tooltipLeftPercent}%` }}
          className="hidden md:flex absolute top-0 -translate-x-1/2 pointer-events-none rounded-sm bg-primary-background/95 border border-white/[0.14] px-unit-3 py-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.85)] items-center gap-unit-3 whitespace-nowrap transition-[left,opacity] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
        >
          <span className="font-mono text-label-sm text-primary">{activeBin.regionName}</span>
          <span className="font-mono text-mono-sm text-primary-text tabular-nums">
            {activeBin.displayPercent} · {activeBin.modality}
          </span>
        </div>
      </div>
    </section>
  );
};
