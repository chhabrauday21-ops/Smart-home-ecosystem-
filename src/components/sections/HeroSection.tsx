import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { WASTE_SORTER_VERIFIED_FACTS } from '../../config/stlModels';
import { STRATA_IMAGES } from '../../data/features';
import { STRATA_EASE_ENTER, useIsMobileViewport } from '../../utils/motion';
import { StlLoadStatus, WasteSorterStlCanvas } from '../stage/WasteSorterStlCanvas';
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
    title: 'Four sector bins (84° span)',
    detail: 'Four identical sector bins on Ø184 mm platform · Bin 1–Bin 4 (categories to be confirmed)',
  },
  {
    index: '02',
    title: '450 × 250 × 216.51 mm',
    detail: 'DWG WS-01A · Autowaste Solutions Inc. · 24 verified 3D CAD meshes (mm, Z-up)',
  },
  {
    index: '03',
    title: 'Top-mounted gear train',
    detail: 'Pinion → Compound A → Compound B → Ø16 mm central shaft · Drive motor unspecified',
  },
] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreSystem,
  onViewEngineeringDesign,
}) => {
  const isMobile = useIsMobileViewport();
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loadStatus, setLoadStatus] = useState<StlLoadStatus | null>(null);

  const handleLoadStatus = useCallback((status: StlLoadStatus) => {
    setLoadStatus(status);
  }, []);

  const stageReady = loadStatus?.phase === 'ready' || loadStatus?.phase === 'partial';
  const loadFailed = loadStatus?.phase === 'error';
  const fallbackActive = webglUnavailable || contextLost || loadFailed;

  const renderMachineVisual = (desktopLayout: boolean) => (
    <div
      className={`relative w-full ${
        desktopLayout
          ? 'h-[440px] md:h-[500px] lg:h-[580px] xl:h-[620px]'
          : 'h-[300px] min-[400px]:h-[340px] sm:h-[380px]'
      }`}
    >
      {/* Controlled emerald studio backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[78%] h-[78%] rounded-full bg-[radial-gradient(circle,rgba(70,185,128,0.14)_0%,rgba(28,36,48,0.22)_44%,transparent_72%)] blur-2xl" />
      </div>

      {/* Live Original STL Assembly */}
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
          <WasteSorterStlCanvas
            viewMode="assembly"
            autoRotate={true}
            allowWheelZoom={false}
            allowPan={false}
            allowSelection={false}
            allowTouchDrag={desktopLayout}
            transparentBackground={true}
            initialAzimuthDeg={38}
            onDraggingChange={desktopLayout ? setDragging : undefined}
            onLoadStatus={handleLoadStatus}
            onWebGLUnavailable={() => setWebglUnavailable(true)}
            onContextLostChange={setContextLost}
          />
        ) : null}

        {fallbackActive ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageRevealFrame className="w-full h-full">
              <ResilientImage
                src={desktopLayout ? STRATA_IMAGES.heroDesktop : STRATA_IMAGES.heroMobile}
                alt="Original Hexagonal Waste Separator System CAD model fallback"
                fetchPriority="high"
                draggable={false}
                className="w-full h-full object-contain object-center opacity-95"
                fallbackLabel="CAD Model · 450 × 250 × 216.51 mm"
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
            className="pointer-events-none absolute inset-0 z-[15] flex flex-col items-center justify-center gap-2"
          >
            <div className="w-7 h-7 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
            {loadStatus && loadStatus.phase === 'loading' ? (
              <span className="font-mono text-[10px] text-secondary-text tabular-nums">
                Loading 3D Model {loadStatus.loadedCount}/{loadStatus.totalCount}
              </span>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Honest CAD Model Attribution */}
      <div className="pointer-events-none absolute bottom-1 inset-x-2 md:inset-x-auto md:bottom-3 md:right-3 z-20 text-center md:text-right">
        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-secondary-text/80 whitespace-nowrap">
          {fallbackActive || !desktopLayout ? (
            '3D CAD Assembly'
          ) : (
            <>
              <span className="lg:hidden">3D CAD Model · Drag to Orbit</span>
              <span className="hidden lg:inline">3D CAD Assembly · Drag to Orbit</span>
            </>
          )}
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_74%_42%,rgba(28,34,46,0.45)_0%,rgba(8,9,13,0)_70%)]"
      />

      {!isMobile ? (
        <div className="relative flex min-h-[min(860px,calc(100svh-3.5rem))] xl:min-h-[min(860px,calc(100svh-4rem))] w-full flex-col justify-between">
          <div className="relative z-10 flex-1 flex items-center">
            <div className="max-w-[1280px] 2xl:max-w-[1360px] w-full mx-auto px-unit-5 lg:px-page-margin py-unit-8 lg:py-unit-10">
              <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-unit-6 lg:gap-unit-10">
                <div className="md:col-span-6 lg:col-span-6 space-y-unit-5 lg:space-y-unit-6">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.04, ease: STRATA_EASE_ENTER }}
                    className="space-y-1.5"
                  >
                    <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
                      NEXA HOME <span className="text-secondary-text">· powered by NEXA ai</span>
                    </p>
                    <p className="font-headline text-title-md text-primary-text tracking-tight">
                      Hexagonal Waste Separator System
                    </p>
                    <p className="font-mono text-label-sm uppercase tracking-wider text-secondary-text">
                      Verified 3D CAD <span className="mx-1">|</span>{' '}
                      {WASTE_SORTER_VERIFIED_FACTS.individualFileCount} Components · {WASTE_SORTER_VERIFIED_FACTS.instanceCount} Instances
                    </p>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.54, delay: 0.1, ease: STRATA_EASE_ENTER }}
                    className="font-display text-display-lg text-primary-text tracking-tight text-balance"
                  >
                    Hexagonal Rotary Separator. Verified CAD Geometry.
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.46, delay: 0.19, ease: STRATA_EASE_ENTER }}
                    className="font-body text-body-lg text-secondary-text max-w-xl leading-relaxed"
                  >
                    Interactive presentation built directly from the verified mechanical CAD assembly: a 450 × 250 × 216.51 mm hexagonal frame housing four 84° sector bins, a Ø16 mm central shaft, a top-mounted compound gear train, and a hinged hopper trapdoor.
                  </motion.p>

                  <div className="flex flex-wrap items-center gap-3 pt-unit-2">
                    <Button variant="primary" onClick={onExploreSystem} className="h-11 px-unit-5 lg:px-unit-6 w-full sm:w-auto justify-center">
                      <span className="text-label-lg">Explore 3D Viewer</span>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </Button>

                    <Button
                      variant="secondary"
                      onClick={onViewEngineeringDesign}
                      className="h-11 px-unit-5 lg:px-unit-6 w-full sm:w-auto justify-center bg-elevated-surface border-white/[0.14] hover:border-white/[0.24]"
                    >
                      <span className="text-label-lg">View CAD Specifications</span>
                    </Button>
                  </div>
                </div>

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

          <div className="relative z-10 border-t border-white/[0.08] bg-secondary-background/95">
            <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-5 lg:px-page-margin py-unit-5 lg:py-unit-6 grid grid-cols-3 gap-unit-6 lg:gap-unit-8">
              {CONFIRMED_HIGHLIGHTS.map((item) => (
                <div key={item.index} className="space-y-1 min-w-0">
                  <span className="font-mono text-label-sm uppercase text-primary block">
                    {item.index} · Verified Geometry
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
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col justify-between border-b border-white/[0.08]">
          <div className="px-unit-4 pt-unit-3 pb-unit-2">{renderMachineVisual(false)}</div>
          <div className="px-unit-4 pt-unit-3 pb-unit-8 flex flex-col gap-unit-5">
            <div className="space-y-unit-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
                NEXA HOME <span className="text-secondary-text">· powered by NEXA ai</span>
              </p>
              <p className="font-headline text-title-md text-primary-text">
                Hexagonal Waste Separator System
              </p>
              <p className="font-mono text-label-sm uppercase text-secondary-text">
                Verified 3D CAD · {WASTE_SORTER_VERIFIED_FACTS.individualFileCount} Components
              </p>
              <h1 className="font-display text-display-lg-mobile text-primary-text tracking-tight text-balance">
                Hexagonal Rotary Separator. Verified CAD Geometry.
              </h1>
              <p className="font-body text-body-md text-secondary-text leading-relaxed">
                450 × 250 × 216.51 mm hexagonal frame housing four 84° sector bins, a Ø16 mm central shaft, a top-mounted compound gear train, and a hinged hopper trapdoor.
              </p>
              <div className="flex flex-col sm:flex-row gap-unit-3 pt-unit-2">
                <Button variant="primary" onClick={onExploreSystem} className="w-full h-12">
                  <span className="text-label-lg">Explore 3D Viewer</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={onViewEngineeringDesign}
                  className="w-full h-12 border-white/[0.14]"
                >
                  <span className="text-label-lg">View CAD Specifications</span>
                </Button>
              </div>
            </div>

            <div className="pt-unit-4 border-t border-white/[0.08] grid grid-cols-1 gap-unit-3">
              {CONFIRMED_HIGHLIGHTS.map((item) => (
                <div key={item.index} className="space-y-0.5 min-w-0">
                  <span className="font-mono text-[11px] uppercase text-primary block">
                    {item.index} · Verified Geometry
                  </span>
                  <p className="font-headline text-title-md text-primary-text">{item.title}</p>
                  <p className="font-body text-body-md text-secondary-text">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
