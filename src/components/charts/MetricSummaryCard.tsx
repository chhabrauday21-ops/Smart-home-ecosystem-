import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STRATA_EASE_ENTER } from '../../utils/motion';
import { AnimatedStatValue } from '../ui/MotionPrimitives';

interface MetricSummaryCardProps {
  label: string;
  mobileLabel: string;
  badgeText: string;
  badgeVariant: 'success' | 'primary';
  value: string;
  unit: string;
  subtitle: string;
  isLoading?: boolean;
  fullWidthOnMobile?: boolean;
  statDelayMs?: number;
}

export const MetricSummaryCard: React.FC<MetricSummaryCardProps> = ({
  label,
  mobileLabel,
  badgeText,
  badgeVariant,
  value,
  unit,
  subtitle,
  isLoading = false,
  fullWidthOnMobile = false,
  statDelayMs = 0,
}) => {
  const hasRevealedRef = useRef(false);
  const badgeColor =
    badgeVariant === 'success'
      ? 'text-success bg-success/10 border-success/25'
      : 'text-primary bg-primary/10 border-primary/25';

  return (
    <article
      className={`${
        fullWidthOnMobile ? 'col-span-2 md:col-span-1' : ''
      } h-full min-w-0 rounded-md bg-elevated-surface border border-white/[0.08] p-unit-4 md:p-unit-5 lg:p-unit-6 flex flex-col justify-between gap-unit-2 md:gap-unit-3 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.65)]`}
    >
      <div className="flex items-center justify-between gap-1.5 sm:gap-unit-2 min-w-0">
        <span className="font-mono text-[11px] sm:text-label-sm uppercase text-secondary-text truncate">
          <span className="md:hidden">{mobileLabel}</span>
          <span className="hidden md:inline">{label}</span>
        </span>
        <span
          className={`font-mono text-[11px] sm:text-label-sm border px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 transition-colors duration-state-change ${badgeColor}`}
        >
          {badgeText}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {isLoading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="h-9 md:h-10 w-24 md:w-28 rounded-xs bg-surface-container-high animate-pulse"
          />
        ) : (
          <motion.div
            key={`${value}-${unit}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: STRATA_EASE_ENTER }}
            className="flex items-baseline gap-1 md:gap-unit-2 min-w-0"
          >
            <AnimatedStatValue
              value={value}
              delayMs={statDelayMs}
              skipAnimation={hasRevealedRef.current}
              onFirstReveal={() => {
                hasRevealedRef.current = true;
              }}
              className="font-headline text-title-lg min-[390px]:text-headline-md md:text-display-md text-primary-text tabular-nums"
            />
            <span className="font-mono text-mono-sm text-secondary-text shrink-0">{unit}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <span className="hidden md:block font-body text-body-md text-secondary-text">{subtitle}</span>
    </article>
  );
};
