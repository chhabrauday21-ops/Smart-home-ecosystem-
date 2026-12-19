import React, { useCallback, useState } from 'react';
import { WASTE_SORTER_VERIFIED_FACTS, WasteSorterSubsystemId } from '../../config/stlModels';
import { STRATA_IMAGES } from '../../data/features';
import { HeadingReveal, ImageRevealFrame, RevealBlock } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';
import { WasteSorterStlCanvas } from '../stage/WasteSorterStlCanvas';
import { CAROUSEL_BINS, CAROUSEL_MECHANICAL_COMPONENTS } from './carouselData';

const CAROUSEL_SUBSYSTEMS: readonly WasteSorterSubsystemId[] = [
  'carousel',
  'shaft',
  'gearbox',
  'unidentified',
];

export const CarouselShowcaseSection: React.FC = () => {
  const [selectedBinIndex, setSelectedBinIndex] = useState<number>(0);
  const [carouselRotationDeg, setCarouselRotationDeg] = useState<number>(0);
  const [showGearbox, setShowGearbox] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const visibleSubsystems = React.useMemo<Partial<Record<WasteSorterSubsystemId, boolean>>>(
    () => ({
      carousel: true,
      shaft: true,
      gearbox: showGearbox,
      unidentified: true,
    }),
    [showGearbox],
  );

  const handleSelectBin = useCallback((idx: number) => {
    setSelectedBinIndex(idx);
    setCarouselRotationDeg(idx * 90);
  }, []);

  const handleStepNext = useCallback(() => {
    setSelectedBinIndex((prev) => {
      const next = (prev + 1) % 4;
      setCarouselRotationDeg((deg) => deg + 90);
      return next;
    });
  }, []);

  const activeBin = CAROUSEL_BINS[selectedBinIndex] ?? CAROUSEL_BINS[0];

  return (
    <section
      id="carousel-showcase"
      aria-label="Four-bin collection carousel and top-mounted gear train"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                06 · COLLECTION CAROUSEL &amp; TOP GEAR TRAIN · 4 × bin_x4.stl
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Four-Sector Carousel &amp; Top-Mounted Compound Gear Drive
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Isolated view of the real STL drivetrain: four identical sector bins (84° span each) on the Ø{WASTE_SORTER_VERIFIED_FACTS.platformDiameterMm} mm platform, driven via the Ø{WASTE_SORTER_VERIFIED_FACTS.shaftDiameterMm} mm central shaft from the <strong className="text-primary-text font-medium">top-mounted</strong> compound gear train.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-unit-2 shrink-0">
              <button
                type="button"
                aria-pressed={showGearbox}
                onClick={() => setShowGearbox((v) => !v)}
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-md border font-mono text-label-sm transition-colors whitespace-nowrap ${
                  showGearbox
                    ? 'bg-primary/15 text-primary border-primary/50'
                    : 'bg-elevated-surface text-secondary-text border-white/[0.12] hover:text-primary-text'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  settings
                </span>
                <span>{showGearbox ? 'Top Gearbox On' : 'Top Gearbox Off'}</span>
              </button>

              <button
                type="button"
                onClick={handleStepNext}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-white/[0.12] bg-elevated-surface text-primary-text hover:border-primary/50 font-mono text-label-sm transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  skip_next
                </span>
                <span>Index +90°</span>
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col">
              <div className="relative w-full h-[clamp(300px,52svh,420px)] sm:h-[460px] lg:h-[520px] rounded-lg bg-primary-background border border-white/[0.08] overflow-hidden">
                {!webglUnavailable ? (
                  <WasteSorterStlCanvas
                    viewMode="components"
                    onlySubsystems={CAROUSEL_SUBSYSTEMS}
                    visibleSubsystems={visibleSubsystems}
                    selectedPartId={`bin_${selectedBinIndex + 1}`}
                    carouselRotationDeg={carouselRotationDeg}
                    allowWheelZoom={true}
                    allowPan={true}
                    allowSelection={false}
                    initialAzimuthDeg={45}
                    onWebGLUnavailable={() => setWebglUnavailable(true)}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImageRevealFrame className="w-full h-full">
                      <ResilientImage
                        src={STRATA_IMAGES.core3dStage}
                        alt="Four-bin carousel STL fallback preview"
                        draggable={false}
                        className="w-full h-full object-contain opacity-85"
                        fallbackLabel="4-BIN CAROUSEL // STL"
                      />
                    </ImageRevealFrame>
                  </div>
                )}

                <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-3 px-3 py-2 rounded-md bg-secondary-background/95 border border-white/[0.08]">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-secondary-text uppercase">
                      Index Angle
                    </span>
                    <span className="font-mono text-title-md text-primary-text tabular-nums">
                      {String(((Math.round(carouselRotationDeg) % 360) + 360) % 360).padStart(3, '0')}°
                    </span>
                  </div>
                  <div className="w-px h-7 bg-white/[0.08]" />
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-secondary-text uppercase">
                      Active Sector
                    </span>
                    <span className="font-mono text-label-sm text-primary">
                      {activeBin.label} · {activeBin.spanDeg}° span
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-unit-4">
              <div className="space-y-unit-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    Four Sector Bins (bin_x4.stl)
                  </span>
                  <span className="font-mono text-label-sm text-secondary-text tabular-nums">
                    4 × 90° layout · 84° arc
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {CAROUSEL_BINS.map((bin, idx) => {
                    const isSelected = selectedBinIndex === idx;
                    return (
                      <button
                        key={bin.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectBin(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-md border flex items-center justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'bg-primary/[0.09] border-primary/60'
                            : 'bg-elevated-surface/65 border-white/[0.08] hover:border-white/[0.2]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: bin.swatchHex }}
                          />
                          <span className="font-mono text-label-sm text-secondary-text tabular-nums shrink-0">
                            {bin.index}
                          </span>
                          <span className="font-headline text-title-md text-primary-text truncate">
                            {bin.label}
                          </span>
                        </div>
                        <span className="font-mono text-label-sm text-secondary-text tabular-nums whitespace-nowrap shrink-0">
                          {bin.angleDeg}°
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-unit-4 rounded-md bg-elevated-surface border border-white/[0.08] space-y-2">
                <span className="font-mono text-label-sm text-primary block">
                  {activeBin.index} · {activeBin.label}
                </span>
                <p className="font-body text-body-md text-primary-text">{activeBin.description}</p>
                <p className="font-mono text-[11px] text-secondary-text">
                  {activeBin.geometryNote}
                </p>
              </div>

              <div className="p-unit-4 rounded-md bg-primary-background border border-white/[0.08] space-y-2">
                <span className="font-mono text-label-sm uppercase text-secondary-text block">
                  Verified Drive Architecture (STL)
                </span>
                <dl className="divide-y divide-white/[0.06] text-body-md">
                  {CAROUSEL_MECHANICAL_COMPONENTS.map((part) => (
                    <div key={part.name} className="py-2 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="font-body text-primary-text font-medium text-[13px]">
                          {part.name}
                        </dt>
                        <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded border text-primary border-primary/35 bg-primary/10 shrink-0">
                          {part.location}
                        </span>
                      </div>
                      <dd className="font-mono text-[11px] text-secondary-text leading-relaxed">
                        {part.role}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
