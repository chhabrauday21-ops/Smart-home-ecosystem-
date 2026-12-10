import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { STRATA_IMAGES } from '../../data/features';
import { formatAngleDegrees } from '../../utils/angle';
import { STRATA_EASE_ENTER, STRATA_VIEWPORT, useIsMobileViewport } from '../../utils/motion';
import { HeadingReveal, ImageRevealFrame, RevealBlock } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';
import { CoreX1Canvas, type CoreX1CanvasHandle } from './CoreX1Canvas';

const INITIAL_ORBIT_ANGLE = 42;

export const ObjectStageSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<CoreX1CanvasHandle | null>(null);
  const isMobile = useIsMobileViewport();
  const lastAngleRef = useRef(INITIAL_ORBIT_ANGLE);
  const needleAngleRef = useRef(INITIAL_ORBIT_ANGLE);
  const needleRef = useRef<HTMLDivElement | null>(null);
  const angleTextRef = useRef<HTMLSpanElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [controlActive, setControlActive] = useState(false);
  const controlPulseTimerRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const triggerControlFeedback = useCallback(() => {
    setControlActive(true);
    if (controlPulseTimerRef.current !== null) {
      window.clearTimeout(controlPulseTimerRef.current);
    }
    controlPulseTimerRef.current = window.setTimeout(() => {
      setControlActive(false);
      controlPulseTimerRef.current = null;
    }, 240);
  }, []);

  useEffect(() => {
    return () => {
      if (controlPulseTimerRef.current !== null) {
        window.clearTimeout(controlPulseTimerRef.current);
      }
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (isMobile) return;
    canvasRef.current?.setScrollProgress(latest);
  });

  useEffect(() => {
    if (!isMobile && ready) {
      canvasRef.current?.setScrollProgress(scrollYProgress.get());
    }
  }, [isMobile, ready, scrollYProgress]);

  useEffect(() => {
    if (ready || webglUnavailable) return;
    const timeoutId = window.setTimeout(() => {
      setWebglUnavailable(true);
      setReady(true);
    }, 5000);
    return () => window.clearTimeout(timeoutId);
  }, [ready, webglUnavailable]);

  const handleAngleChange = useCallback((deg: number) => {
    const prev = lastAngleRef.current;
    const delta = ((deg - prev + 540) % 360) - 180;
    lastAngleRef.current = deg;
    if (delta !== 0) {
      needleAngleRef.current += delta;
      if (needleRef.current) {
        needleRef.current.style.transform = `translateX(50%) rotate(${needleAngleRef.current}deg)`;
      }
    }
    if (angleTextRef.current) {
      angleTextRef.current.textContent = formatAngleDegrees(deg);
    }
  }, []);

  const handleDraggingChange = useCallback((isDragging: boolean) => {
    setDragging(isDragging);
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglUnavailable(true);
    setReady(true);
  }, []);

  const handleContextLostChange = useCallback((lost: boolean) => {
    setContextLost(lost);
  }, []);

  const fallbackActive = webglUnavailable || contextLost;
  const stageInteracting = !fallbackActive && (dragging || controlActive);

  return (
    <section
      ref={sectionRef}
      id="platform"
      aria-label="Interactive 3D object presentation"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={14}>
        <div
          id="object-stage"
          role="region"
          aria-roledescription="3D interactive viewport"
          aria-label="WS-01A Hexagonal Waste Separator 3D viewport"
          aria-describedby="object-stage-instructions"
          tabIndex={0}
          onKeyDown={(e) => {
            if (fallbackActive) return;
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              triggerControlFeedback();
              canvasRef.current?.rotateBy(-12);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              triggerControlFeedback();
              canvasRef.current?.rotateBy(12);
            } else if (e.key === '+' || e.key === '=') {
              e.preventDefault();
              triggerControlFeedback();
              canvasRef.current?.zoomIn();
            } else if (e.key === '-') {
              e.preventDefault();
              triggerControlFeedback();
              canvasRef.current?.zoomOut();
            } else if (e.key === '0') {
              e.preventDefault();
              triggerControlFeedback();
              canvasRef.current?.resetView();
            }
          }}
          className={`relative w-full h-[400px] min-[400px]:h-[440px] sm:h-[480px] md:h-[540px] lg:h-[600px] xl:h-[660px] 2xl:h-[680px] overflow-hidden rounded-lg bg-primary-background border select-none transition-[border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
            stageInteracting
              ? 'border-primary/45 shadow-[0_0_32px_-12px_rgba(70,185,128,0.26)]'
              : 'border-white/[0.08]'
          } ${
            fallbackActive ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <p id="object-stage-instructions" className="sr-only">
            Use Left and Right arrow keys to rotate the WS-01A Hexagonal Waste Separator assembly, plus and minus keys to zoom, and 0 to reset view.
          </p>
          {/* 3D WebGL Stage or Graceful Fallback */}
          <div className="relative z-10 w-full h-full">
            {!webglUnavailable ? (
              <CoreX1Canvas
                ref={canvasRef}
                initialAngleDeg={INITIAL_ORBIT_ANGLE}
                enableScrollEffects={!isMobile}
                onAngleChange={handleAngleChange}
                onDraggingChange={handleDraggingChange}
                onReady={handleReady}
                onWebGLUnavailable={handleWebGLUnavailable}
                onContextLostChange={handleContextLostChange}
              />
            ) : null}

            {fallbackActive ? (
              <div className="absolute inset-0 flex items-center justify-center bg-primary-background">
                <ImageRevealFrame className="w-full h-full">
                  <ResilientImage
                    src={STRATA_IMAGES.core3dStage}
                    alt="WS-01A Hexagonal Waste Separator System aluminium frame and transparent acrylic enclosure"
                    draggable={false}
                    className="w-full h-full object-contain md:object-cover object-center opacity-95"
                    fallbackLabel="DWG NO // WS-01A"
                  />
                </ImageRevealFrame>
                <div className="stage-vignette-mobile md:hidden absolute inset-0" />
                <div className="stage-vignette hidden md:block absolute inset-0" />
              </div>
            ) : null}
          </div>

          {/* Subtle Loading Overlay before First WebGL Frame */}
          <AnimatePresence>
            {!ready && !fallbackActive ? (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: STRATA_EASE_ENTER }}
                aria-live="polite"
                className="pointer-events-none absolute inset-0 z-15 flex flex-col items-center justify-center gap-unit-3 bg-primary-background"
              >
                <div className="w-8 h-8 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
                <span className="font-mono text-label-sm uppercase text-secondary-text">
                  Initializing 3D stage
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Top-Left: Object Information Label */}
          <motion.div
            initial={{ opacity: 0, y: isMobile ? 0 : 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={STRATA_VIEWPORT}
            transition={{ duration: isMobile ? 0.24 : 0.42, delay: isMobile ? 0.02 : 0.08, ease: STRATA_EASE_ENTER }}
            className="absolute top-3 left-3 md:top-unit-6 md:left-unit-6 z-20 pointer-events-none max-w-[calc(100%-8.5rem)] md:max-w-none"
          >
            <div className="inline-flex flex-col gap-0.5 md:gap-unit-1 px-unit-3 py-2 md:px-unit-4 md:py-unit-3 rounded-md bg-secondary-background/90 border border-white/[0.08]">
              <div className="flex items-center gap-unit-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                <span className="font-mono text-label-sm uppercase text-primary truncate">
                  <span className="md:hidden">WS-01A</span>
                  <span className="hidden md:inline">DWG NO · WS-01A</span>
                </span>
              </div>
              <HeadingReveal delay={0.12} yOffset={6}>
                <h2 className="font-headline text-title-md text-primary-text truncate">
                  <span className="md:hidden">Hex Waste Separator</span>
                  <span className="hidden md:inline">Hexagonal Waste Separator</span>
                </h2>
              </HeadingReveal>
              <span className="hidden md:inline font-mono text-mono-sm text-secondary-text">
                1490 mm H × 700 mm W (Ref. Unspecified) · 5-Bin Carousel
              </span>
            </div>
          </motion.div>

          {/* Top-Right: Interaction Hint */}
          <motion.div
            initial={{ opacity: 0, y: isMobile ? 0 : 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={STRATA_VIEWPORT}
            transition={{ duration: isMobile ? 0.24 : 0.42, delay: isMobile ? 0.04 : 0.14, ease: STRATA_EASE_ENTER }}
            className="absolute top-3 right-3 md:top-unit-6 md:right-unit-6 z-20 pointer-events-none"
          >
            <div
              className={`inline-flex items-center gap-1.5 md:gap-unit-2 px-2.5 sm:px-unit-3 py-1.5 md:py-2 rounded-full bg-elevated-surface/90 border transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                stageInteracting
                  ? 'border-primary/45 shadow-[0_0_16px_-4px_rgba(70,185,128,0.28)]'
                  : 'border-white/[0.08]'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[14px] md:text-[16px] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  stageInteracting ? 'text-primary scale-110' : 'text-secondary-text'
                }`}
                aria-hidden="true"
              >
                {fallbackActive ? 'image' : '3d_rotation'}
              </span>
              <span className="font-mono text-label-sm text-secondary-text whitespace-nowrap">
                {contextLost ? (
                  <span>Restoring WebGL</span>
                ) : webglUnavailable ? (
                  <>
                    <span className="md:hidden">Static</span>
                    <span className="hidden md:inline">Static preview · WebGL unavailable</span>
                  </>
                ) : (
                  <>
                    <span className="md:hidden">Drag · Pinch</span>
                    <span className="hidden md:inline">Drag to orbit · Scroll to zoom</span>
                  </>
                )}
              </span>
            </div>
          </motion.div>

          {/* Bottom-Left: Minimal Rotation Indicator */}
          <motion.div
            initial={{ opacity: 0, y: isMobile ? 0 : 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={STRATA_VIEWPORT}
            transition={{ duration: isMobile ? 0.24 : 0.42, delay: isMobile ? 0.06 : 0.18, ease: STRATA_EASE_ENTER }}
            className="absolute bottom-3 left-3 md:bottom-unit-6 md:left-unit-6 z-20 pointer-events-none"
          >
            <div
              className={`inline-flex items-center gap-unit-2 md:gap-unit-3 px-unit-3 py-2 rounded-md bg-secondary-background/90 border transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                stageInteracting ? 'border-primary/40' : 'border-white/[0.08]'
              }`}
            >
              <div
                className={`relative w-6 h-6 md:w-7 md:h-7 rounded-full border flex items-center justify-center transition-colors duration-150 ${
                  stageInteracting ? 'border-primary/60 bg-primary/10' : 'border-white/[0.14]'
                }`}
              >
                <div
                  ref={needleRef}
                  className={`w-3 md:w-3.5 h-0.5 bg-primary rounded-full origin-left ${
                    stageInteracting ? 'shadow-[0_0_8px_rgba(70,185,128,0.75)]' : ''
                  }`}
                  style={{ transform: `translateX(50%) rotate(${INITIAL_ORBIT_ANGLE}deg)` }}
                />
              </div>
              <div className="flex flex-col">
                <span className="hidden md:block font-mono text-label-sm text-secondary-text">
                  ORBIT Y
                </span>
                <span
                  ref={angleTextRef}
                  className="font-mono text-mono-sm text-primary-text tabular-nums"
                >
                  {formatAngleDegrees(INITIAL_ORBIT_ANGLE)}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Bottom-Right: Supporting Touch & Desktop Controls */}
          <motion.div
            initial={{ opacity: 0, y: isMobile ? 0 : 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={STRATA_VIEWPORT}
            transition={{ duration: isMobile ? 0.24 : 0.42, delay: isMobile ? 0.08 : 0.22, ease: STRATA_EASE_ENTER }}
            className="absolute bottom-3 right-3 md:bottom-unit-6 md:right-unit-6 z-20"
          >
            <div
              className={`inline-flex items-center gap-1 p-1 rounded-md bg-elevated-surface/90 border transition-colors duration-150 ${
                controlActive ? 'border-primary/40' : 'border-white/[0.08]'
              }`}
            >
              <button
                type="button"
                disabled={fallbackActive}
                onClick={() => {
                  triggerControlFeedback();
                  canvasRef.current?.zoomIn();
                }}
                aria-label="Zoom in"
                className="group/ctrl inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-sm border border-transparent text-secondary-text hover:-translate-y-[1px] hover:scale-[1.04] hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12] active:translate-y-0 active:scale-[0.91] active:bg-primary/20 active:text-primary active:border-primary/40 disabled:opacity-40 disabled:pointer-events-none transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  className="material-symbols-outlined text-[20px] md:text-[18px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/ctrl:scale-110"
                  aria-hidden="true"
                >
                  add
                </span>
              </button>
              <button
                type="button"
                disabled={fallbackActive}
                onClick={() => {
                  triggerControlFeedback();
                  canvasRef.current?.zoomOut();
                }}
                aria-label="Zoom out"
                className="group/ctrl inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-sm border border-transparent text-secondary-text hover:-translate-y-[1px] hover:scale-[1.04] hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12] active:translate-y-0 active:scale-[0.91] active:bg-primary/20 active:text-primary active:border-primary/40 disabled:opacity-40 disabled:pointer-events-none transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  className="material-symbols-outlined text-[20px] md:text-[18px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/ctrl:scale-110"
                  aria-hidden="true"
                >
                  remove
                </span>
              </button>
              <div className="hidden md:block w-px h-5 bg-white/[0.08] mx-unit-1" />
              <button
                type="button"
                disabled={fallbackActive}
                onClick={() => {
                  triggerControlFeedback();
                  canvasRef.current?.resetView();
                }}
                aria-label="Reset camera view"
                className="group/rst inline-flex items-center justify-center gap-unit-2 w-11 h-11 md:w-auto md:h-9 md:px-unit-3 rounded-sm border border-transparent text-secondary-text hover:-translate-y-[1px] hover:scale-[1.03] hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12] active:translate-y-0 active:scale-[0.94] active:bg-primary/20 active:text-primary active:border-primary/40 disabled:opacity-40 disabled:pointer-events-none transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  className="material-symbols-outlined text-[20px] md:text-[16px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/rst:-rotate-45 group-active/rst:-rotate-180"
                  aria-hidden="true"
                >
                  restart_alt
                </span>
                <span className="hidden md:inline font-mono text-label-sm">RESET</span>
              </button>
            </div>
          </motion.div>
        </div>
      </RevealBlock>
    </section>
  );
};
