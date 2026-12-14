import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STRATA_IMAGES } from '../../data/features';
import { STRATA_EASE_ENTER, useIsMobileViewport } from '../../utils/motion';
import { CoreX1Canvas } from '../stage/CoreX1Canvas';
import { Button } from '../ui/Button';
import { ImageRevealFrame } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';

interface HeroSectionProps {
  onExploreSystem: () => void;
  onViewEngineeringDesign: () => void;
}

const CONFIRMED_HIGHLIGHTS = [
  {
    index: '01',
    title: 'Five collection categories',
    detail: 'Plastic · Dry Waste · Wet Organic · Metallic · Non-Metallic',
  },
  {
    index: '02',
    title: 'AI-assisted classification',
    detail: 'Computer vision · Capacitive moisture · Inductive metal',
  },
  {
    index: '03',
    title: '360-degree rotating carousel',
    detail: 'Stepper motor & drive gear · Servo holding trapdoor',
  },
] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreSystem,
  onViewEngineeringDesign,
}) => {
  const isMobile = useIsMobileViewport();
  const [stageReady, setStageReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (stageReady || webglUnavailable) return;
    const timeoutId = window.setTimeout(() => {
      setWebglUnavailable(true);
      setStageReady(true);
    }, 4500);
    return () => window.clearTimeout(timeoutId);
  }, [stageReady, webglUnavailable]);

  const handleReady = useCallback(() => {
    setStageReady(true);
  }, []);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglUnavailable(true);
    setStageReady(true);
  }, []);

  const handleContextLostChange = useCallback((lost: boolean) => {
    setContextLost(lost);
  }, []);

  const fallbackActive = webglUnavailable || contextLost;

  const renderMachineVisual = (desktopLayout: boolean) => (
    <div
      className={`relative w-full ${
        desktopLayout
          ? 'h-[440px] md:h-[500px] lg:h-[580px] xl:h-[620px]'
          : 'h-[300px] min-[400px]:h-[340px] sm:h-[380px]'
      }`}
    >
      {/* Controlled atmospheric studio backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[78%] h-[78%] rounded-full bg-[radial-gradient(circle,rgba(70,185,128,0.16)_0%,rgba(28,36,48,0.28)_44%,transparent_72%)] blur-2xl" />
        <div className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-[66%] h-12 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(70,185,128,0.18)_0%,rgba(8,9,13,0)_72%)] blur-xl" />
      </div>

      {/* Live 3D Assembly or Static Conceptual Render Fallback */}
      <div
        className={`relative z-10 w-full h-full ${
          !desktopLayout || fallbackActive
            ? ''
            : dragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
        }`}
      >
        {!webglUnavailable ? (
          <CoreX1Canvas
            initialAngleDeg={38}
            enableScrollEffects={false}
            transparentBackground={true}
            allowWheelZoom={false}
            allowTouchDrag={desktopLayout}
            onDraggingChange={desktopLayout ? setDragging : undefined}
            onReady={handleReady}
            onWebGLUnavailable={handleWebGLUnavailable}
            onContextLostChange={handleContextLostChange}
          />
        ) : null}

        {fallbackActive ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageRevealFrame className="w-full h-full">
              <ResilientImage
                src={desktopLayout ? STRATA_IMAGES.heroDesktop : STRATA_IMAGES.heroMobile}
                alt="Conceptual 3D model of the WS-01A Hexagonal Waste Separator System showing metallic aluminium extrusions, transparent acrylic panels, integrated sensor hub, and five-bin rotating carousel"
                fetchPriority="high"
                draggable={false}
                className="w-full h-full object-contain object-center opacity-95"
                fallbackLabel="DWG WS-01A // 3D CONCEPT"
              />
            </ImageRevealFrame>
            <div className="stage-vignette pointer-events-none absolute inset-0" />
          </div>
        ) : null}
      </div>

      {/* Initializing overlay */}
      <AnimatePresence>
        {!stageReady && !fallbackActive ? (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: STRATA_EASE_ENTER }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center"
          >
            <div className="w-7 h-7 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Transparent Conceptual Model Attribution */}
      <div className="pointer-events-none absolute bottom-2 right-2 md:bottom-4 md:right-4 z-20 text-right">
        <span className="font-mono text-[11px] uppercase tracking-wider text-secondary-text/80">
          {fallbackActive || !desktopLayout
            ? 'Conceptual 3D Model · DWG WS-01A'
            : 'Conceptual 3D Model · DWG WS-01A · Drag to Orbit'}
        </span>
      </div>
    </div>
  );

  return (
    <section
      id="hero"
      aria-label="Hexagonal Waste Separator System product introduction"
      className="relative w-full overflow-hidden bg-primary-background"
    >
      {/* Subtle studio graphite ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_74%_42%,rgba(28,34,46,0.45)_0%,rgba(8,9,13,0)_70%)]"
      />

      {!isMobile ? (
        /* Tablet (768px+), Laptop, & Desktop Hero */
        <div className="relative flex min-h-[min(860px,calc(100svh-3.5rem))] xl:min-h-[min(860px,calc(100svh-4rem))] w-full flex-col justify-between">
          <div className="relative z-10 flex-1 flex items-center">
            <div className="max-w-[1280px] 2xl:max-w-[1360px] w-full mx-auto px-unit-5 lg:px-page-margin py-unit-8 lg:py-unit-10">
              <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-unit-6 lg:gap-unit-10">
                {/* Left Column: Industrial Product Identity, Headline, Description, CTAs */}
                <div className="md:col-span-6 lg:col-span-6 space-y-unit-5 lg:space-y-unit-6">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.04, ease: STRATA_EASE_ENTER }}
                    className="space-y-1.5"
                  >
                    <p className="font-headline text-title-md text-primary-text tracking-tight">
                      Hexagonal Waste Separator System
                    </p>
                    <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                      WS-01A <span className="text-secondary-text mx-1">|</span>{' '}
                      <span className="text-secondary-text">Autowaste Solutions Inc.</span>
                    </p>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.54, delay: 0.1, ease: STRATA_EASE_ENTER }}
                    className="font-display text-display-lg text-primary-text tracking-tight text-balance"
                  >
                    Intelligent Waste Segregation. Engineered to Automate.
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.46, delay: 0.19, ease: STRATA_EASE_ENTER }}
                    className="font-body text-body-lg text-secondary-text max-w-xl leading-relaxed"
                  >
                    An AI-powered waste segregation system combining computer vision, intelligent sensing and automated mechanical sorting.
                  </motion.p>

                  <div className="flex flex-wrap items-center gap-unit-4 pt-unit-2">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.38, delay: 0.27, ease: STRATA_EASE_ENTER }}
                    >
                      <Button
                        variant="primary"
                        onClick={onExploreSystem}
                        className="h-11 px-unit-6"
                      >
                        <span className="text-label-lg">Explore the System</span>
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
                        onClick={onViewEngineeringDesign}
                        className="h-11 px-unit-6 bg-elevated-surface/80 backdrop-blur-md border-white/[0.14] hover:border-white/[0.24]"
                      >
                        <span className="text-label-lg">View Engineering Design</span>
                      </Button>
                    </motion.div>
                  </div>
                </div>

                {/* Right Column: Prominent 3D WS-01A Machine Representation */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.72, delay: 0.08, ease: STRATA_EASE_ENTER }}
                  className="md:col-span-6 lg:col-span-6"
                >
                  {renderMachineVisual(true)}
                </motion.div>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Hairline Strip: Three Confirmed Design Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.38, ease: STRATA_EASE_ENTER }}
            className="relative z-10 border-t border-white/[0.08] bg-secondary-background/60 backdrop-blur-md"
          >
            <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-5 lg:px-page-margin py-unit-5 lg:py-unit-6 grid grid-cols-3 gap-unit-6 lg:gap-unit-8">
              {CONFIRMED_HIGHLIGHTS.map((item) => (
                <div key={item.index} className="space-y-1 min-w-0">
                  <span className="font-mono text-label-sm uppercase text-primary block">
                    {item.index} · Confirmed Design
                  </span>
                  <p className="font-headline text-title-md lg:text-title-lg text-primary-text">
                    {item.title}
                  </p>
                  <p className="font-body text-body-md text-secondary-text">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      ) : (
        /* Smartphone Hero (Android & iPhone) */
        <div className="relative z-10 flex flex-col justify-between border-b border-white/[0.08]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.34, ease: STRATA_EASE_ENTER }}
            className="px-unit-4 pt-unit-3"
          >
            {renderMachineVisual(false)}
          </motion.div>

          <div className="px-unit-4 pt-unit-3 pb-unit-8 flex flex-col justify-between gap-unit-6">
            <div className="space-y-unit-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.24, delay: 0.02, ease: STRATA_EASE_ENTER }}
                className="space-y-1"
              >
                <p className="font-headline text-title-md text-primary-text">
                  Hexagonal Waste Separator System
                </p>
                <p className="font-mono text-label-sm uppercase text-primary">
                  WS-01A <span className="text-secondary-text mx-1">|</span>{' '}
                  <span className="text-secondary-text">Autowaste Solutions Inc.</span>
                </p>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.06, ease: STRATA_EASE_ENTER }}
                className="font-display text-display-lg-mobile text-primary-text tracking-tight text-balance"
              >
                Intelligent Waste Segregation. Engineered to Automate.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.12, ease: STRATA_EASE_ENTER }}
                className="font-body text-body-md text-secondary-text leading-relaxed"
              >
                An AI-powered waste segregation system combining computer vision, intelligent sensing and automated mechanical sorting.
              </motion.p>

              <div className="flex flex-col sm:flex-row gap-unit-3 pt-unit-2">
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: 0.17, ease: STRATA_EASE_ENTER }}
                  className="w-full sm:flex-1"
                >
                  <Button variant="primary" onClick={onExploreSystem} className="w-full h-12">
                    <span className="text-label-lg">Explore the System</span>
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
                    onClick={onViewEngineeringDesign}
                    className="w-full h-12 border-white/[0.14]"
                  >
                    <span className="text-label-lg">View Engineering Design</span>
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Mobile Confirmed Design Highlights Strip */}
            <div className="pt-unit-4 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
              {CONFIRMED_HIGHLIGHTS.map((item) => (
                <div key={item.index} className="space-y-0.5 min-w-0">
                  <span className="font-mono text-[11px] uppercase text-primary block">
                    {item.index} · Confirmed
                  </span>
                  <p className="font-headline text-title-md text-primary-text">
                    {item.title}
                  </p>
                  <p className="font-body text-body-md text-secondary-text">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
