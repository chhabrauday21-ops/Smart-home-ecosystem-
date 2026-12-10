import React from 'react';
import { motion } from 'motion/react';
import { STRATA_IMAGES } from '../../data/features';
import { STRATA_EASE_ENTER, useIsMobileViewport } from '../../utils/motion';
import { Button } from '../ui/Button';
import { AnimatedStatValue } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';

interface HeroSectionProps {
  onDeployCluster: () => void;
  onReadArchitecture: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onDeployCluster,
  onReadArchitecture,
}) => {
  const isMobile = useIsMobileViewport();

  return (
    <section
      id="hero"
      aria-label="Hexagonal Waste Separator System hero"
      className="relative w-full overflow-hidden bg-primary-background"
    >
      {!isMobile ? (
        /* Tablet (768px+), Laptop, & Desktop Hero */
        <div className="relative flex min-h-[min(860px,calc(100svh-4rem))] w-full flex-col justify-between">
          <motion.div
            initial={{ opacity: 0, scale: 1.045 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.78, ease: STRATA_EASE_ENTER }}
            className="pointer-events-none absolute inset-0 z-0"
          >
            <ResilientImage
              src={STRATA_IMAGES.heroDesktop}
              alt="Autowaste Solutions Inc. WS-01A Hexagonal Waste Separator System in brushed aluminium and clear acrylic panels"
              fetchPriority="high"
              className="h-full w-full object-cover object-[75%_center] lg:object-right opacity-90"
              fallbackLabel="AUTOWASTE // WS-01A"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary-background via-primary-background/92 lg:via-primary-background/85 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-background via-transparent to-primary-background/60" />
            <div className="absolute right-[12%] top-[28%] w-[320px] lg:w-[420px] h-[320px] lg:h-[420px] rounded-full bg-primary/[0.06] blur-[110px]" />
          </motion.div>

          <div className="relative z-10 flex-1 flex items-center">
            <div className="max-w-[1280px] 2xl:max-w-[1360px] w-full mx-auto px-unit-5 lg:px-page-margin py-unit-8 lg:py-unit-12 xl:py-unit-16">
              <div className="max-w-lg lg:max-w-xl space-y-unit-5 lg:space-y-unit-6">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.04, ease: STRATA_EASE_ENTER }}
                  className="inline-flex items-center gap-unit-2 px-unit-3 py-1.5 rounded-full bg-elevated-surface/80 border border-white/[0.1] backdrop-blur-sm"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="font-mono text-label-sm uppercase text-primary-text">
                    AUTOWASTE SOLUTIONS INC. · DWG WS-01A
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.54, delay: 0.1, ease: STRATA_EASE_ENTER }}
                  className="font-display text-display-lg text-primary-text tracking-tight text-balance"
                >
                  Hexagonal Waste Separator System.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.46, delay: 0.19, ease: STRATA_EASE_ENTER }}
                  className="font-body text-body-lg text-secondary-text max-w-md leading-relaxed"
                >
                  An AI-powered automated waste segregation machine combining computer vision, capacitive moisture detection, and inductive metal detection across five collection categories.
                </motion.p>

                <div className="flex flex-wrap items-center gap-unit-4 pt-unit-2">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.27, ease: STRATA_EASE_ENTER }}
                  >
                    <Button
                      variant="primary"
                      onClick={onDeployCluster}
                      className="h-11 px-unit-6"
                    >
                      <span className="text-label-lg">Request dossier</span>
                      <span
                        className="material-symbols-outlined text-[18px] transition-transform duration-state-change ease-state-change group-hover/btn:translate-x-0.5"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Button>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: 0.36, ease: STRATA_EASE_ENTER }}
                  >
                    <Button
                      variant="secondary"
                      onClick={onReadArchitecture}
                      className="h-11 px-unit-6 bg-elevated-surface/80 backdrop-blur-md border-white/[0.14] hover:border-white/[0.24]"
                    >
                      <span className="text-label-lg">Inspect architecture</span>
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Hairline Specification Strip */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.38, ease: STRATA_EASE_ENTER }}
            className="relative z-10 border-t border-white/[0.08] bg-primary-background/65 backdrop-blur-md"
          >
            <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-5 lg:px-page-margin py-unit-5 lg:py-unit-6 grid grid-cols-3 gap-unit-4 lg:gap-unit-8">
              <div className="flex flex-col lg:flex-row lg:items-baseline gap-1 lg:gap-unit-3 min-w-0">
                <AnimatedStatValue
                  value="1490 mm"
                  delayMs={400}
                  className="font-headline text-headline-md text-primary-text tabular-nums"
                />
                <span className="font-mono text-label-sm uppercase text-secondary-text">
                  OVERALL HEIGHT (CONFIRMED)
                </span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-baseline gap-1 lg:gap-unit-3 min-w-0">
                <AnimatedStatValue
                  value="700 mm"
                  delayMs={460}
                  className="font-headline text-headline-md text-primary-text tabular-nums"
                />
                <span className="font-mono text-label-sm uppercase text-secondary-text">
                  HEX WIDTH (REF. UNSPECIFIED)
                </span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-baseline gap-1 lg:gap-unit-3 min-w-0">
                <AnimatedStatValue
                  value="5 Bins"
                  delayMs={520}
                  className="font-headline text-headline-md text-primary-text tabular-nums"
                />
                <span className="font-mono text-label-sm uppercase text-secondary-text">
                  360° ROTATING CAROUSEL
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Smartphone Hero (Android & iPhone — reduced animation complexity) */
        <div className="flex flex-col justify-between border-b border-white/[0.08]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: STRATA_EASE_ENTER }}
            className="relative w-full h-56 min-[400px]:h-64 sm:h-72 shrink-0 overflow-hidden"
          >
            <ResilientImage
              src={STRATA_IMAGES.heroMobile}
              alt="Autowaste Solutions Inc. WS-01A Hexagonal Waste Separator System in brushed aluminium and clear acrylic panels"
              fetchPriority="high"
              className="h-full w-full object-cover object-[72%_25%]"
              fallbackLabel="AUTOWASTE // WS-01A"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-primary-background/60 via-transparent to-primary-background" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-primary-background to-transparent" />
          </motion.div>

          <div className="relative z-10 px-unit-4 pb-unit-8 -mt-6 flex flex-col justify-between gap-unit-6">
            <div className="space-y-unit-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.24, delay: 0.02, ease: STRATA_EASE_ENTER }}
                className="inline-flex items-center gap-unit-2 px-unit-3 py-1 rounded-full bg-elevated-surface/90 border border-white/[0.1]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="font-mono text-label-sm uppercase text-primary-text">
                  AUTOWASTE · DWG WS-01A
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.06, ease: STRATA_EASE_ENTER }}
                className="font-display text-display-lg-mobile text-primary-text tracking-tight text-balance"
              >
                Hexagonal Waste Separator System.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.12, ease: STRATA_EASE_ENTER }}
                className="font-body text-body-md text-secondary-text leading-relaxed"
              >
                AI-powered automated segregation using computer vision, capacitive moisture detection, and inductive metal detection across five collection categories.
              </motion.p>

              <div className="flex flex-col sm:flex-row gap-unit-3 pt-unit-2">
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: 0.17, ease: STRATA_EASE_ENTER }}
                  className="w-full sm:flex-1"
                >
                  <Button variant="primary" onClick={onDeployCluster} className="w-full h-12">
                    <span className="text-label-lg">Request dossier</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </Button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: 0.23, ease: STRATA_EASE_ENTER }}
                  className="w-full sm:flex-1"
                >
                  <Button
                    variant="secondary"
                    onClick={onReadArchitecture}
                    className="w-full h-12 border-white/[0.14]"
                  >
                    <span className="text-label-lg">Inspect architecture</span>
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Compact Smartphone Specification Strip */}
            <div className="pt-unit-4 border-t border-white/[0.08] grid grid-cols-3 gap-unit-2 sm:gap-unit-4">
              <div className="min-w-0">
                <AnimatedStatValue
                  value="1490 mm"
                  delayMs={180}
                  className="font-headline text-title-md text-primary-text block tabular-nums"
                />
                <span className="font-mono text-[11px] sm:text-label-sm text-secondary-text">
                  HEIGHT
                </span>
              </div>
              <div className="min-w-0">
                <AnimatedStatValue
                  value="700 mm"
                  delayMs={220}
                  className="font-headline text-title-md text-primary-text block tabular-nums"
                />
                <span className="font-mono text-[11px] sm:text-label-sm text-secondary-text">
                  HEX WIDTH
                </span>
              </div>
              <div className="min-w-0">
                <AnimatedStatValue
                  value="5 Bins"
                  delayMs={260}
                  className="font-headline text-title-md text-primary-text block tabular-nums"
                />
                <span className="font-mono text-[11px] sm:text-label-sm text-secondary-text">
                  CAROUSEL
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
