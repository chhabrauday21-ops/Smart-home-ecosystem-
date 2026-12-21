import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { STRATA_EASE_ENTER, STRATA_EASE_EXIT, usePrefersReducedMotion } from '../../utils/motion';

export interface CollapsibleSpecsSectionProps {
  /** Optional eyebrow label displayed above the heading. */
  eyebrow?: string;
  /** Compact heading shown when both collapsed and expanded. */
  title: string;
  /** Optional short single-line summary shown under the heading. */
  summary?: string;
  /** Optional concise count label (e.g. "24 items"). */
  countLabel?: string;
  /** Button label while collapsed. Defaults to "View Specifications". */
  expandLabel?: string;
  /** Button label while expanded. Defaults to "Hide Specifications". */
  collapseLabel?: string;
  /** Optional controlled expanded state. */
  expanded?: boolean;
  /** Optional callback when controlled or uncontrolled state changes. */
  onExpandedChange?: (next: boolean) => void;
  /** Default state for uncontrolled usage. Always false by default. */
  defaultExpanded?: boolean;
  /** Accessible panel heading id override. */
  headingId?: string;
  /** Panel body rendered smoothly when expanded. */
  children: React.ReactNode;
}

export const CollapsibleSpecsSection: React.FC<CollapsibleSpecsSectionProps> = ({
  eyebrow,
  title,
  summary,
  countLabel,
  expandLabel = 'View Specifications',
  collapseLabel = 'Hide Specifications',
  expanded,
  onExpandedChange,
  defaultExpanded = false,
  headingId,
  children,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [internalOpen, setInternalOpen] = useState(defaultExpanded);
  const contentId = useId();
  const autoHeadingId = useId();
  const resolvedHeadingId = headingId ?? autoHeadingId;

  const isControlled = typeof expanded === 'boolean';
  const isOpen = isControlled ? expanded : internalOpen;

  const handleToggle = () => {
    const next = !isOpen;
    if (!isControlled) {
      setInternalOpen(next);
    }
    onExpandedChange?.(next);
  };

  return (
    <div className="relative rounded-lg border border-[var(--ap-hairline)] bg-[rgba(6,11,20,0.68)] transition-colors hover:border-[var(--ap-hairline-strong)] overflow-hidden">
      {/* Subtle top electric-blue hairline accent */}
      <div
        aria-hidden="true"
        className={`h-px w-full transition-opacity duration-300 bg-gradient-to-r from-transparent via-[var(--ap-cyan)]/60 to-transparent ${
          isOpen ? 'opacity-100' : 'opacity-45'
        }`}
      />

      {/* Minimal Header Row */}
      <div className="px-unit-5 sm:px-unit-7 py-unit-4 sm:py-unit-5 flex flex-col sm:flex-row sm:items-center justify-between gap-unit-4">
        <div className="min-w-0 space-y-1">
          {(eyebrow || countLabel) && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px]">
              {eyebrow && (
                <span className="text-[var(--ap-cyan)]/90 uppercase tracking-[0.12em]">
                  {eyebrow}
                </span>
              )}
              {eyebrow && countLabel && (
                <span className="text-white/20" aria-hidden="true">
                  ·
                </span>
              )}
              {countLabel && (
                <span className="text-secondary-text tabular-nums">{countLabel}</span>
              )}
            </div>
          )}
          <h2
            id={resolvedHeadingId}
            className="font-headline text-title-lg sm:text-headline-md text-primary-text tracking-[-0.02em]"
          >
            {title}
          </h2>
          {summary && (
            <p className="font-body text-[13px] sm:text-body-md text-secondary-text max-w-[64ch] leading-relaxed">
              {summary}
            </p>
          )}
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={handleToggle}
          className={`inline-flex items-center justify-center gap-2 self-start sm:self-center h-10 px-unit-4 rounded-sm font-mono text-[11px] sm:text-[12px] tracking-[0.02em] border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
            isOpen
              ? 'border-[var(--ap-cyan)]/65 bg-[var(--ap-electric)]/20 text-white hover:bg-[var(--ap-electric)]/28'
              : 'border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/10 text-[var(--ap-ice)] hover:border-[var(--ap-cyan)]/75 hover:bg-[var(--ap-electric)]/18 hover:text-white'
          }`}
        >
          <span>{isOpen ? collapseLabel : expandLabel}</span>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={`transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[var(--ap-cyan)]' : 'rotate-0 text-[var(--ap-cyan)]/85'
            }`}
          />
        </button>
      </div>

      {/* Smoothly Animated Collapsible Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={contentId}
            role="region"
            aria-labelledby={resolvedHeadingId}
            key="specs-content"
            initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                    height: 'auto',
                    opacity: 1,
                    transition: {
                      height: { duration: 0.3, ease: STRATA_EASE_ENTER },
                      opacity: { duration: 0.22, delay: 0.05, ease: STRATA_EASE_ENTER },
                    },
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    height: 0,
                    opacity: 0,
                    transition: {
                      height: { duration: 0.24, ease: STRATA_EASE_EXIT },
                      opacity: { duration: 0.14, ease: STRATA_EASE_EXIT },
                    },
                  }
            }
            className="overflow-hidden border-t border-[var(--ap-hairline)]"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
