import React from 'react';
import { motion } from 'motion/react';
import { STRATA_IMAGES } from '../../data/features';
import { FeatureSpecId } from '../../types/strata';
import {
  STRATA_EASE_ENTER,
  STRATA_VIEWPORT,
  useIsMobileViewport,
} from '../../utils/motion';
import {
  AnimatedStatValue,
  HeadingReveal,
  ImageRevealFrame,
} from '../ui/MotionPrimitives';
import { Button } from '../ui/Button';
import { ResilientImage } from '../ui/ResilientImage';

interface FeatureBentoSectionProps {
  onInspectSpec: (specId: FeatureSpecId) => void;
  onExploreTopology: () => void;
}

export const FeatureBentoSection: React.FC<FeatureBentoSectionProps> = ({
  onInspectSpec,
  onExploreTopology,
}) => {
  const isMobile = useIsMobileViewport();
  const cardInitialY = isMobile ? 0 : 16;
  const cardDuration = isMobile ? 0.24 : 0.46;
  const staggerStep = isMobile ? 0.04 : 0.07;

  return (
    <section
      id="architecture"
      aria-label="WS-01A mechanical and sensing architecture"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-10 md:pt-unit-12 lg:pt-unit-16 pb-unit-6 md:pb-unit-8 lg:pb-unit-12 scroll-mt-16"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-unit-4 md:gap-unit-5 lg:gap-unit-6">
        {/* 1. LARGE HIGHLIGHTED FEATURE CARD (full width on tablet, 2-col span on desktop) */}
        <motion.article
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 0, ease: STRATA_EASE_ENTER }}
          whileTap={{ scale: 0.992 }}
          onClick={onExploreTopology}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onExploreTopology();
            }
          }}
          className="group relative md:col-span-2 lg:col-span-2 rounded-md bg-elevated-surface border border-white/[0.1] p-unit-5 sm:p-unit-6 lg:p-unit-8 overflow-hidden transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_18px_44px_-12px_rgba(0,0,0,0.8),0_0_24px_-10px_rgba(70,185,128,0.2)] flex flex-col justify-between gap-unit-6 md:gap-unit-8 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-primary/[0.08] blur-[80px] transition-opacity duration-surface-enter group-hover:opacity-100 opacity-75" />

          <div className="relative z-10 flex items-start justify-between gap-unit-4">
            <div className="space-y-unit-2">
              <div className="inline-flex items-center gap-unit-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="font-mono text-label-sm uppercase text-primary">
                  01 · CONFIRMED ARCHITECTURE · ENCLOSURE
                </span>
              </div>
              <HeadingReveal delay={staggerStep * 0 + 0.05} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Vertical Hexagonal Enclosure
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text max-w-lg">
                Six-sided aluminium extrusion structure fitted with transparent acrylic panels and a circular upper waste input, measuring 1490 mm tall with a 700 mm hexagonal width reference.
              </p>
            </div>

            {/* Minimal Animated Stream Indicator */}
            <div
              className="hidden sm:flex items-end gap-1 h-10 px-unit-3 py-2 rounded-sm bg-primary-background border border-white/[0.06] shrink-0"
              aria-hidden="true"
            >
              <span className="signal-bar w-1 h-3 rounded-xs bg-primary/50" style={{ animationDelay: '0ms' }} />
              <span className="signal-bar w-1 h-5 rounded-xs bg-primary/75" style={{ animationDelay: '200ms' }} />
              <span className="signal-bar w-1 h-6 rounded-xs bg-primary" style={{ animationDelay: '400ms' }} />
              <span className="signal-bar w-1 h-4 rounded-xs bg-primary/80" style={{ animationDelay: '600ms' }} />
              <span className="signal-bar w-1 h-6 rounded-xs bg-primary" style={{ animationDelay: '800ms' }} />
            </div>
          </div>

          <footer className="relative z-10 pt-unit-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-unit-4">
            <div className="flex items-baseline gap-unit-3">
              <AnimatedStatValue
                value="1490 mm"
                delayMs={120}
                className="font-headline text-title-lg text-primary-text tabular-nums"
              />
              <span className="font-mono text-label-sm text-secondary-text">
                OVERALL HEIGHT · 6-SIDED FRAME
              </span>
            </div>
            <span className="inline-flex items-center gap-unit-2 font-body text-label-lg text-primary transition-transform duration-state-change ease-state-change group-hover:translate-x-1">
              <span>Inspect categories</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </span>
          </footer>
        </motion.article>

        {/* 2. STANDARD FEATURE CARD */}
        <motion.article
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 1, ease: STRATA_EASE_ENTER }}
          whileTap={{ scale: 0.992 }}
          onClick={() => onInspectSpec('enclave')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('enclave');
            }
          }}
          className="group rounded-md bg-elevated-surface border border-white/[0.08] p-unit-5 sm:p-unit-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:-translate-y-1 hover:border-white/[0.22] hover:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75)] flex flex-col justify-between gap-unit-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <div className="space-y-unit-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm uppercase text-secondary-text">
                02 · SENSOR HUB
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-secondary-text group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-110 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
                aria-hidden="true"
              >
                arrow_outward
              </span>
            </div>
            <HeadingReveal delay={staggerStep * 1 + 0.05} yOffset={8}>
              <h3 className="font-headline text-title-lg text-primary-text">
                Fixed Integrated Sensor Hub
              </h3>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text">
              Stationary multi-modal scanning ring combining computer vision, capacitive moisture detection, and inductive metal detection.
            </p>
          </div>
          <div className="pt-unit-3 border-t border-white/[0.06] flex items-center justify-between">
            <span className="font-mono text-mono-sm text-secondary-text">VISION · MOISTURE · METAL</span>
            <span className="font-mono text-label-sm text-primary">CONFIRMED</span>
          </div>
        </motion.article>

        {/* 3. ICON-BASED CARD */}
        <motion.article
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 2, ease: STRATA_EASE_ENTER }}
          whileTap={{ scale: 0.992 }}
          onClick={() => onInspectSpec('attestation')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('attestation');
            }
          }}
          className="group rounded-md bg-elevated-surface border border-white/[0.08] p-unit-5 sm:p-unit-6 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:-translate-y-1 hover:border-primary/45 hover:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75),0_0_20px_-10px_rgba(70,185,128,0.2)] flex flex-col justify-between gap-unit-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <div className="space-y-unit-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-sm bg-primary-background border border-white/[0.08] flex items-center justify-center text-secondary-text group-hover:text-primary group-hover:border-primary/45 group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_18px_-6px_rgba(70,185,128,0.28)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]">
                <span
                  className="material-symbols-outlined text-[20px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:-rotate-6"
                  aria-hidden="true"
                >
                  precision_manufacturing
                </span>
              </div>
              <span className="font-mono text-label-sm uppercase text-secondary-text">
                03 · ACTUATION
              </span>
            </div>
            <div className="space-y-unit-2">
              <HeadingReveal delay={staggerStep * 2 + 0.05} yOffset={8}>
                <h3 className="font-headline text-title-lg text-primary-text">
                  Trapdoor &amp; Stepper Carousel
                </h3>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Servo-controlled holding trapdoor retains waste for scanning before a stepper motor and drive gear index the five-bin carousel.
              </p>
            </div>
          </div>
          <span className="font-mono text-label-sm text-secondary-text group-hover:text-primary-text transition-colors duration-state-change">
            CENTRAL SHAFT · SERVO + STEPPER
          </span>
        </motion.article>

        {/* 4. IMAGE-BASED CARD (full width on tablet, 2-col span on desktop) */}
        <motion.article
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 3, ease: STRATA_EASE_ENTER }}
          whileTap={{ scale: 0.992 }}
          onClick={() => onInspectSpec('photonic')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('photonic');
            }
          }}
          className="group md:col-span-2 lg:col-span-2 rounded-md bg-elevated-surface border border-white/[0.08] overflow-hidden transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:-translate-y-1 hover:border-white/[0.22] hover:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75)] grid grid-cols-1 sm:grid-cols-12 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          <div className="sm:col-span-5 relative aspect-[16/9] sm:aspect-auto sm:min-h-[220px] sm:h-auto overflow-hidden bg-primary-background">
            <ImageRevealFrame delay={0.1} className="w-full h-full">
              <ResilientImage
                src={STRATA_IMAGES.fiberOptics}
                alt="Close-up view of fixed integrated sensor hub with vision lens, capacitive probes, and inductive metal coil"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none group-hover:scale-[1.045]"
                fallbackLabel="SENSOR HUB // WS-01A"
              />
            </ImageRevealFrame>
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-transparent via-transparent to-elevated-surface" />
          </div>
          <div className="sm:col-span-7 p-unit-5 sm:p-unit-6 flex flex-col justify-between gap-unit-4">
            <div className="space-y-unit-2">
              <span className="font-mono text-label-sm uppercase text-primary block">
                04 · PROPOSED PIPELINE · AI CLASSIFICATION
              </span>
              <HeadingReveal delay={staggerStep * 3 + 0.05} yOffset={8}>
                <h3 className="font-headline text-title-lg text-primary-text">
                  Laptop-Based AI Classification
                </h3>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Proposed classification host evaluates vision frames alongside moisture and metal signals to route waste into Plastic, Dry Waste, Wet Organic, Metallic, or Non-Metallic bins.
              </p>
            </div>
            <div className="flex items-center justify-between pt-unit-3 border-t border-white/[0.06]">
              <span className="font-mono text-mono-sm text-secondary-text">5 COLLECTION STREAMS</span>
              <span
                className="material-symbols-outlined text-[18px] text-secondary-text group-hover:text-primary group-hover:translate-x-1 transition-all duration-state-change ease-state-change"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </div>
          </div>
        </motion.article>

        {/* 5. HORIZONTAL INFORMATION CARD (Full grid width across tablet & desktop) */}
        <motion.article
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 3.5, ease: STRATA_EASE_ENTER }}
          className="group md:col-span-2 lg:col-span-3 rounded-md bg-secondary-background border border-white/[0.08] p-unit-5 sm:p-unit-6 transition-[transform,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none hover:-translate-y-0.5 hover:border-white/[0.2] hover:bg-elevated-surface/85 hover:shadow-[0_14px_36px_-12px_rgba(0,0,0,0.7)] flex flex-col lg:flex-row lg:items-center justify-between gap-unit-5 lg:gap-unit-6"
        >
          <div className="space-y-unit-2 max-w-xl">
            <span className="font-mono text-label-sm uppercase text-primary block">
              05 · SYSTEM WORKFLOW · DWG WS-01A
            </span>
            <HeadingReveal delay={0.12} yOffset={8}>
              <h3 className="font-headline text-title-lg text-primary-text">
                Five-Stage Automated Segregation Cycle
              </h3>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text">
              Circular upper drop, holding trapdoor stabilization, tri-modal sensor scan, laptop AI classification, and stepper-indexed carousel release.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-unit-3 sm:gap-unit-4">
            <div className="px-unit-4 py-2.5 rounded-sm bg-primary-background border border-white/[0.08] transition-colors duration-200 group-hover:border-primary/25">
              <span className="font-mono text-label-sm text-secondary-text block">SENSOR MODES</span>
              <AnimatedStatValue
                value="3 Modes"
                delayMs={140}
                className="font-headline text-title-md text-primary-text tabular-nums"
              />
            </div>
            <div className="px-unit-4 py-2.5 rounded-sm bg-primary-background border border-white/[0.08] transition-colors duration-200 group-hover:border-primary/25">
              <span className="font-mono text-label-sm text-secondary-text block">CAROUSEL BINS</span>
              <AnimatedStatValue
                value="5 Streams"
                delayMs={200}
                className="font-headline text-title-md text-primary-text tabular-nums"
              />
            </div>
            <Button
              variant="secondary"
              onClick={() => onInspectSpec('observability')}
              className="col-span-2 sm:col-span-1 h-12 sm:h-11 px-unit-4 text-label-lg border-white/[0.12] group-hover:border-primary/45 hover:!bg-primary hover:!text-on-primary hover:!border-primary"
            >
              <span>View spec</span>
              <span
                className="material-symbols-outlined text-[16px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-0.5"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Button>
          </div>
        </motion.article>
      </div>
    </section>
  );
};
