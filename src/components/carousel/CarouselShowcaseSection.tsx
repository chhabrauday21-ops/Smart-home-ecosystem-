import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STRATA_IMAGES } from '../../data/features';
import { STRATA_EASE_ENTER, useIsMobileViewport } from '../../utils/motion';
import { HeadingReveal, ImageRevealFrame, RevealBlock } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';
import {
  type BinPinProjection,
  CarouselCanvas,
  type CarouselCanvasHandle,
} from './CarouselCanvas';
import { CAROUSEL_BINS, CAROUSEL_MECHANICAL_COMPONENTS } from './carouselData';

export const CarouselShowcaseSection: React.FC = () => {
  const canvasRef = useRef<CarouselCanvasHandle | null>(null);
  const angleTextRef = useRef<HTMLSpanElement | null>(null);
  const pinElsRef = useRef<Array<HTMLButtonElement | null>>([null, null, null, null, null]);
  const isMobile = useIsMobileViewport();

  const [selectedBinIndex, setSelectedBinIndex] = useState<number | null>(0);
  const [demoRotating, setDemoRotating] = useState(false);
  const [stepVersion, setStepVersion] = useState(0);
  const [aligned, setAligned] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [ready, setReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    if (ready || webglUnavailable) return;
    const timeoutId = window.setTimeout(() => {
      setWebglUnavailable(true);
      setReady(true);
    }, 5000);
    return () => window.clearTimeout(timeoutId);
  }, [ready, webglUnavailable]);

  const fallbackActive = webglUnavailable || contextLost;
  const showPins = !fallbackActive && ready;
  const showPinsRef = useRef(showPins);
  showPinsRef.current = showPins;

  useEffect(() => {
    if (!showPins) {
      for (const el of pinElsRef.current) {
        if (el) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    }
  }, [showPins]);

  const handleProjectBins = useCallback((pins: BinPinProjection[]) => {
    if (!showPinsRef.current) return;
    for (let i = 0; i < 5; i += 1) {
      const el = pinElsRef.current[i];
      if (!el) continue;
      const pin = pins[i];
      if (!pin || !pin.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      el.style.transform = `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    }
  }, []);

  const handleCarouselAngleChange = useCallback((angleDeg: number) => {
    if (angleTextRef.current) {
      angleTextRef.current.textContent = `${String(angleDeg).padStart(3, '0')}°`;
    }
  }, []);

  const handleSelectBin = useCallback((binIndex: number | null) => {
    if (binIndex === null) {
      setSelectedBinIndex(null);
      return;
    }
    setDemoRotating(false);
    setSelectedBinIndex(binIndex);
  }, []);

  const handleToggleDemo = useCallback(() => {
    setDemoRotating((prev) => {
      const next = !prev;
      if (next) {
        setSelectedBinIndex(null);
      }
      return next;
    });
  }, []);

  const handleStepNextBin = useCallback(() => {
    setDemoRotating(false);
    setSelectedBinIndex((prev) => (prev === null ? 0 : (prev + 1) % 5));
    setStepVersion((v) => v + 1);
  }, []);

  const handleResetView = useCallback(() => {
    setDemoRotating(false);
    setSelectedBinIndex(0);
    canvasRef.current?.resetView();
  }, []);

  const activeBin = selectedBinIndex !== null ? CAROUSEL_BINS[selectedBinIndex] : null;

  return (
    <section
      id="carousel-showcase"
      aria-label="Five-bin collection carousel mechanical presentation"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Header Row */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                06 · COLLECTION MECHANISM · FIVE-BIN CAROUSEL
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  360-Degree Radial Collection Carousel
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Dedicated mechanical assembly pairing five radial PVC collection bins on a circular rotating platform with a central vertical shaft, stepper motor, and toothed drive gear assembly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-unit-2 shrink-0">
              <button
                type="button"
                disabled={fallbackActive}
                aria-pressed={demoRotating}
                onClick={handleToggleDemo}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md border font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  demoRotating
                    ? 'bg-primary text-primary-background border-primary font-medium'
                    : 'bg-elevated-surface text-primary-text border-white/[0.12] hover:border-primary/50'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {demoRotating ? 'pause_circle' : 'rotate_right'}
                </span>
                <span>{demoRotating ? 'Pause 360° Demo' : '360° Rotation Demo'}</span>
              </button>

              <button
                type="button"
                disabled={fallbackActive}
                onClick={handleStepNextBin}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-md border border-white/[0.12] bg-elevated-surface text-primary-text hover:border-primary/50 font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  skip_next
                </span>
                <span>Index +72°</span>
              </button>

              <button
                type="button"
                disabled={fallbackActive}
                onClick={handleResetView}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-md border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text hover:border-white/[0.24] font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  restart_alt
                </span>
                <span>Reset</span>
              </button>
            </div>
          </header>

          {/* Main 12-Column Layout: 3D Carousel Viewport + Compartment & Drive Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
            {/* Left: Interactive 3D Mechanical Carousel Viewport */}
            <div className="lg:col-span-7 flex flex-col">
              <div
                className={`relative w-full h-[clamp(290px,50svh,400px)] sm:h-[440px] lg:h-[520px] rounded-lg bg-primary-background border border-white/[0.08] overflow-hidden select-none ${
                  fallbackActive ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {!webglUnavailable ? (
                  <CarouselCanvas
                    ref={canvasRef}
                    selectedBinIndex={selectedBinIndex}
                    demoRotating={demoRotating}
                    stepVersion={stepVersion}
                    onSelectBin={handleSelectBin}
                    onProjectBins={handleProjectBins}
                    onCarouselAngleChange={handleCarouselAngleChange}
                    onAlignmentChange={setAligned}
                    onDraggingChange={setDragging}
                    onReady={() => setReady(true)}
                    onWebGLUnavailable={() => {
                      setWebglUnavailable(true);
                      setReady(true);
                    }}
                    onContextLostChange={setContextLost}
                  />
                ) : null}

                {fallbackActive ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-primary-background">
                    <ImageRevealFrame className="w-full h-full">
                      <ResilientImage
                        src={STRATA_IMAGES.core3dStage}
                        alt="WS-01A five-bin radial collection carousel assembly"
                        draggable={false}
                        className="w-full h-full object-contain object-center opacity-90"
                        fallbackLabel="WS-01A // 5-BIN CAROUSEL"
                      />
                    </ImageRevealFrame>
                  </div>
                ) : null}

                {/* 3D Projected Category Labels on Radial Bins */}
                <div
                  aria-hidden={!showPins}
                  className={`pointer-events-none absolute inset-0 z-[18] transition-opacity duration-200 ${
                    showPins ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {CAROUSEL_BINS.map((bin, idx) => {
                    const isSelected = selectedBinIndex === idx;
                    return (
                      <button
                        key={bin.id}
                        ref={(el) => {
                          pinElsRef.current[idx] = el;
                        }}
                        type="button"
                        tabIndex={showPins ? 0 : -1}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectBin(idx);
                        }}
                        style={{ opacity: 0, pointerEvents: 'none' }}
                        aria-pressed={isSelected}
                        aria-label={`Select compartment ${bin.index}: ${bin.label}`}
                        className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-[11px] whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                          isSelected
                            ? 'bg-primary text-primary-background border-primary font-medium'
                            : 'bg-secondary-background/95 text-primary-text border-white/[0.16] hover:border-primary/60'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: isSelected ? '#08090D' : bin.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">{bin.index}</span>
                        <span className={isSelected ? 'inline' : 'hidden sm:inline'}>
                          {bin.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Loading Overlay */}
                <AnimatePresence>
                  {!ready && !fallbackActive ? (
                    <motion.div
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.24, ease: STRATA_EASE_ENTER }}
                      className="pointer-events-none absolute inset-0 z-15 flex flex-col items-center justify-center gap-unit-3 bg-primary-background"
                    >
                      <div className="w-7 h-7 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
                      <span className="font-mono text-label-sm uppercase text-secondary-text">
                        Loading carousel stage
                      </span>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                {/* Top-Left Angle, Selected Category & Release Alignment Readout */}
                <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex flex-wrap items-center gap-3 px-3 py-2 rounded-md bg-secondary-background/95 border border-white/[0.08] max-w-[calc(100%-1.5rem)]">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-secondary-text uppercase">
                      Carousel Angle
                    </span>
                    <span
                      ref={angleTextRef}
                      className="font-mono text-title-md text-primary-text tabular-nums"
                    >
                      000°
                    </span>
                  </div>
                  <div className="w-px h-7 bg-white/[0.08]" />
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] text-secondary-text uppercase">
                      {activeBin ? `${activeBin.label} · Pos ${activeBin.index}` : 'Release Point'}
                    </span>
                    <span
                      className={`font-mono text-label-sm ${
                        demoRotating
                          ? 'text-secondary-text'
                          : activeBin && aligned
                            ? 'text-primary'
                            : 'text-primary-text'
                      }`}
                    >
                      {demoRotating
                        ? 'Continuous rotation'
                        : activeBin
                          ? aligned
                            ? 'Aligned beneath chute'
                            : 'Indexing to chute…'
                          : 'Select a category'}
                    </span>
                  </div>
                </div>

                {/* Bottom-Left Subtle Interaction Hint */}
                <div className="pointer-events-none absolute bottom-3 left-3 z-20 px-2.5 py-1.5 rounded-md bg-secondary-background/95 border border-white/[0.08]">
                  <span className="font-mono text-[11px] text-secondary-text">
                    {isMobile
                      ? 'Drag to orbit · Tap bin'
                      : 'Drag to orbit · Scroll to zoom · Click any compartment'}
                  </span>
                </div>

                {/* Bottom-Right Zoom Controls */}
                <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 p-1 rounded-md bg-elevated-surface/95 border border-white/[0.08]">
                  <button
                    type="button"
                    disabled={fallbackActive}
                    onClick={() => canvasRef.current?.zoomIn()}
                    aria-label="Zoom in carousel view"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-sm text-secondary-text hover:text-primary-text hover:bg-white/[0.07] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      add
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={fallbackActive}
                    onClick={() => canvasRef.current?.zoomOut()}
                    aria-label="Zoom out carousel view"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-sm text-secondary-text hover:text-primary-text hover:bg-white/[0.07] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      remove
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Compartment Selector + Active Bin Readout + Established Drive Parts */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-unit-4">
              {/* 5 Category Compartment Selector */}
              <div className="space-y-unit-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    Five Radial PVC Compartments
                  </span>
                  <span className="font-mono text-label-sm text-secondary-text tabular-nums">
                    5 × 72° = 360°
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
                        className={`w-full text-left px-3.5 py-2.5 rounded-md border flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                          isSelected
                            ? 'bg-primary/[0.09] border-primary/60'
                            : 'bg-elevated-surface/65 border-white/[0.08] hover:border-white/[0.2]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: bin.swatchHex }}
                            aria-hidden="true"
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

              {/* Active Compartment & Release Alignment Readout */}
              <div className="p-unit-4 rounded-md bg-elevated-surface border border-white/[0.08] space-y-2">
                {activeBin ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-label-sm text-primary">
                        {activeBin.index} · {activeBin.label}
                      </span>
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 rounded border tabular-nums ${
                          aligned
                            ? 'bg-primary/15 text-primary border-primary/40'
                            : 'bg-primary-background text-secondary-text border-white/[0.12]'
                        }`}
                      >
                        {aligned ? `Aligned · ${activeBin.positionLabel}` : `Indexing → ${activeBin.angleDeg}°`}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-primary-text">
                      {activeBin.description}
                    </p>
                    <p className="font-mono text-label-sm text-secondary-text">
                      Sorting trigger: {activeBin.detectionCue}
                    </p>
                  </>
                ) : (
                  <>
                    <span className="font-mono text-label-sm text-primary block">
                      {demoRotating ? '360° Continuous Carousel Demonstration' : 'All Compartments'}
                    </span>
                    <p className="font-body text-body-md text-secondary-text">
                      {demoRotating
                        ? 'Stepper pinion and main spur gear rotate the circular platform and five PVC bins smoothly beneath the stationary release chute.'
                        : 'Select any waste category above or click a PVC compartment in 3D to index it cleanly beneath the stationary release point.'}
                    </p>
                  </>
                )}
              </div>

              {/* Stationary vs Rotating Mechanical Subassembly List */}
              <div className="p-unit-4 rounded-md bg-primary-background border border-white/[0.08] space-y-2.5">
                <span className="font-mono text-label-sm uppercase text-secondary-text block">
                  Mechanical Motion Architecture
                </span>
                <dl className="divide-y divide-white/[0.06] text-body-md">
                  {CAROUSEL_MECHANICAL_COMPONENTS.map((part) => (
                    <div key={part.name} className="py-2 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="font-body text-primary-text font-medium">{part.name}</dt>
                        <span
                          className={`font-mono text-[10px] uppercase px-1.5 py-0.5 rounded border shrink-0 ${
                            part.motionRole === 'Rotating'
                              ? 'text-primary border-primary/35 bg-primary/10'
                              : 'text-secondary-text border-white/[0.12] bg-elevated-surface'
                          }`}
                        >
                          {part.motionRole}
                        </span>
                      </div>
                      <dd className="font-mono text-[11px] text-secondary-text leading-relaxed">
                        {part.role}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="pt-2 border-t border-white/[0.06] font-mono text-[11px] text-secondary-text leading-relaxed">
                  Conceptual 72° equal spacing shown for indexing demonstration only. Actual indexing accuracy, motor speed, and homing calibration remain subject to final CAD and controller specification; this animation does not represent verified motor performance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
