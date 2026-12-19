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
      aria-label="Verified CAD overview, enclosure, top gear train, hopper linkage, and verification boundaries"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-10 md:pt-unit-12 lg:pt-unit-16 pb-unit-6 md:pb-unit-8 lg:pb-unit-12 scroll-mt-16"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-unit-4 md:gap-unit-5 lg:gap-unit-6">
        {/* 02 · ABOUT THE VERIFIED STL MODEL */}
        <motion.article
          id="about"
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: 0, ease: STRATA_EASE_ENTER }}
          className="group md:col-span-2 lg:col-span-3 rounded-md bg-secondary-background border border-white/[0.08] p-unit-5 sm:p-unit-6 flex flex-col lg:flex-row lg:items-center justify-between gap-unit-5 lg:gap-unit-6 scroll-mt-20"
        >
          <div className="space-y-unit-2 max-w-2xl">
            <span className="font-mono text-label-sm uppercase text-primary block">
              02 · VERIFIED CAD BASELINE · ORIGINAL STL REPOSITORY
            </span>
            <HeadingReveal delay={0.04} yOffset={8}>
              <h2 className="font-headline text-headline-md text-primary-text">
                Hexagonal Rotary Separator — Mechanical Source of Truth
              </h2>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text">
              Built strictly from the 24 binary STL files in <span className="font-mono text-primary-text">chhabrauday21-ops/waste-bin-3d-model-files</span> (commit 9e82d56). Mechanical dimensions, four-bin layout, and top-mounted gear train are verified directly from geometry; materials, electronics, sensors, and bin categories are not defined in the repository.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-unit-3 shrink-0">
            <div className="px-unit-4 py-2.5 rounded-sm bg-primary-background border border-white/[0.08]">
              <span className="font-mono text-label-sm text-secondary-text block">SECTOR BINS</span>
              <span className="font-headline text-title-md text-primary-text">4 × 84° Arc</span>
            </div>
            <div className="px-unit-4 py-2.5 rounded-sm bg-primary-background border border-white/[0.08]">
              <span className="font-mono text-label-sm text-secondary-text block">GEARBOX</span>
              <span className="font-headline text-title-md text-primary-text">Top-Mounted</span>
            </div>
            <Button
              variant="secondary"
              onClick={onExploreTopology}
              className="h-11 px-unit-4 text-label-lg border-white/[0.12] hover:!border-primary/45"
            >
              <span>View Specifications</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
          </div>
        </motion.article>

        {/* 03 · ENCLOSURE STRUCTURE */}
        <motion.article
          id="engineering-design"
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: 0, ease: STRATA_EASE_ENTER }}
          onClick={() => onInspectSpec('orchestration')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('orchestration');
            }
          }}
          className="group relative md:col-span-2 lg:col-span-2 rounded-md bg-elevated-surface border border-white/[0.1] p-unit-5 sm:p-unit-6 lg:p-unit-8 overflow-hidden hover:-translate-y-0.5 hover:border-primary/50 transition-all flex flex-col justify-between gap-unit-6 cursor-pointer scroll-mt-20"
        >
          <div className="space-y-unit-2">
            <span className="font-mono text-label-sm uppercase text-primary block">
              03 · HEXAGONAL FRAME &amp; ENCLOSURE PANELS
            </span>
            <HeadingReveal delay={0.05} yOffset={8}>
              <h2 className="font-headline text-headline-md text-primary-text">
                450 × 250 × 216.51 mm Regular Hexagonal Frame
              </h2>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text max-w-lg">
              Three structural tiers (<span className="font-mono text-primary-text">base</span>, <span className="font-mono text-primary-text">connector_ring</span>, upper rim), 18 Ø10 mm corner rods, and 12 enclosure panels (6.50 mm thick). Frame and panel materials are not specified in the STL repository.
            </p>
          </div>

          <footer className="pt-unit-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-unit-4">
            <div className="flex items-baseline gap-unit-3">
              <AnimatedStatValue
                value="450 mm"
                delayMs={120}
                className="font-headline text-title-lg text-primary-text tabular-nums"
              />
              <span className="font-mono text-label-sm text-secondary-text">
                Z HEIGHT · 250 × 216.51 mm (mm, Z-UP)
              </span>
            </div>
            <span className="inline-flex items-center gap-unit-2 font-body text-label-lg text-primary">
              <span>Inspect enclosure spec</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </span>
          </footer>
        </motion.article>

        {/* 04 · ELECTRONICS & SENSORS ABSENT */}
        <motion.article
          id="ai-detection"
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep, ease: STRATA_EASE_ENTER }}
          onClick={() => onInspectSpec('enclave')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('enclave');
            }
          }}
          className="group rounded-md bg-elevated-surface border border-white/[0.08] p-unit-5 sm:p-unit-6 hover:-translate-y-0.5 hover:border-white/[0.22] transition-all flex flex-col justify-between gap-unit-6 cursor-pointer scroll-mt-20"
        >
          <div className="space-y-unit-3">
            <span className="font-mono text-label-sm uppercase text-secondary-text block">
              04 · SENSING &amp; ELECTRONICS STATUS
            </span>
            <h3 className="font-headline text-title-lg text-primary-text">
              Not Included in STL Assembly
            </h3>
            <p className="font-body text-body-md text-secondary-text">
              The repository contains mechanical STL meshes only. Cameras, moisture probes, metal detector coils, motors, servos, controllers, and wiring are unverified or absent.
            </p>
          </div>
          <div className="pt-unit-3 border-t border-white/[0.06] flex items-center justify-between">
            <span className="font-mono text-mono-sm text-secondary-text">MECHANICAL CAD ONLY</span>
            <span className="font-mono text-label-sm text-primary">UNVERIFIED</span>
          </div>
        </motion.article>

        {/* 05 · TOP-MOUNTED GEARBOX */}
        <motion.article
          id="carousel"
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 2, ease: STRATA_EASE_ENTER }}
          onClick={() => onInspectSpec('attestation')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('attestation');
            }
          }}
          className="group rounded-md bg-elevated-surface border border-white/[0.08] p-unit-5 sm:p-unit-6 hover:-translate-y-0.5 hover:border-primary/45 transition-all flex flex-col justify-between gap-unit-6 cursor-pointer scroll-mt-20"
        >
          <div className="space-y-unit-2">
            <span className="font-mono text-label-sm uppercase text-secondary-text block">
              06 · TOP-MOUNTED DRIVE TRAIN
            </span>
            <h3 className="font-headline text-title-lg text-primary-text">
              Compound Gear Train &amp; 4 Bins
            </h3>
            <p className="font-body text-body-md text-secondary-text">
              Positioned at Z = 373–412.5 mm inside <span className="font-mono text-primary-text">gear_tray.stl</span>, driving the Ø16 mm central shaft and Ø184 mm platform with four 84° sector bins.
            </p>
          </div>
          <span className="font-mono text-label-sm text-secondary-text">
            PINION Ø14 → COMP A → COMP B → SHAFT
          </span>
        </motion.article>

        {/* 07 · HOPPER & TRAPDOOR */}
        <motion.article
          id="working-process"
          initial={{ opacity: 0, y: cardInitialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={STRATA_VIEWPORT}
          transition={{ duration: cardDuration, delay: staggerStep * 3, ease: STRATA_EASE_ENTER }}
          onClick={() => onInspectSpec('photonic')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onInspectSpec('photonic');
            }
          }}
          className="group md:col-span-2 lg:col-span-2 rounded-md bg-elevated-surface border border-white/[0.08] overflow-hidden hover:-translate-y-0.5 hover:border-white/[0.22] transition-all grid grid-cols-1 sm:grid-cols-12 cursor-pointer scroll-mt-20"
        >
          <div className="sm:col-span-5 relative aspect-[16/9] sm:aspect-auto sm:min-h-[200px] overflow-hidden bg-primary-background">
            <ImageRevealFrame delay={0.1} className="w-full h-full">
              <ResilientImage
                src={STRATA_IMAGES.fiberOptics}
                alt="Upper hopper and trapdoor context preview"
                loading="lazy"
                className="w-full h-full object-cover opacity-80"
                fallbackLabel="HOPPER // TRAPDOOR"
              />
            </ImageRevealFrame>
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-transparent via-transparent to-elevated-surface" />
          </div>
          <div className="sm:col-span-7 p-unit-5 sm:p-unit-6 flex flex-col justify-between gap-unit-4">
            <div className="space-y-unit-2">
              <span className="font-mono text-label-sm uppercase text-primary block">
                07 · HOPPER &amp; TRAPDOOR LINKAGE
              </span>
              <h3 className="font-headline text-title-lg text-primary-text">
                Hopper, Hinged Trapdoor, Link Bar &amp; 3 mm Pin
              </h3>
              <p className="font-body text-body-md text-secondary-text">
                Includes <span className="font-mono text-primary-text">Hopper.stl</span>, <span className="font-mono text-primary-text">_trapdoor.stl</span>, tilted <span className="font-mono text-primary-text">link_bar.stl</span> (~29°), and <span className="font-mono text-primary-text">hinge_pin 3mm.stl</span> (3 × 49 mm). Servo model and mounts are not included in the CAD files.
              </p>
            </div>
            <span className="font-mono text-mono-sm text-secondary-text pt-unit-3 border-t border-white/[0.06]">
              ALIGNED DIRECTLY TO assembly_preview.stl
            </span>
          </div>
        </motion.article>
      </div>
    </section>
  );
};
