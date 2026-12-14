import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react';
import { STRATA_IMAGES } from '../../data/features';
import { formatAngleDegrees } from '../../utils/angle';
import { STRATA_EASE_ENTER, STRATA_VIEWPORT, useIsMobileViewport } from '../../utils/motion';
import { HeadingReveal, ImageRevealFrame, RevealBlock } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';
import {
  CoreX1Canvas,
  type CoreX1CanvasHandle,
  type GroupPinMap,
  type HotspotPinMap,
} from './CoreX1Canvas';
import { STORY_SEQUENCE_CHAPTERS } from './storySequenceData';
import { WS01A_GROUPS, WS01A_GROUP_MAP, type Ws01aGroupId } from './ws01aHierarchy';
import {
  WS01A_HOTSPOTS,
  WS01A_HOTSPOT_MAP,
  type Ws01aHotspotId,
} from './ws01aHotspots';

const INITIAL_ORBIT_ANGLE = 42;

export const ObjectStageSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const chapterElsRef = useRef<(HTMLElement | null)[]>([]);
  const canvasRef = useRef<CoreX1CanvasHandle | null>(null);
  const isMobile = useIsMobileViewport();
  const lastAngleRef = useRef(INITIAL_ORBIT_ANGLE);
  const needleAngleRef = useRef(INITIAL_ORBIT_ANGLE);
  const needleRef = useRef<HTMLDivElement | null>(null);
  const angleTextRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const stageViewportRef = useRef<HTMLDivElement | null>(null);
  const infoPanelRef = useRef<HTMLDivElement | null>(null);
  const infoPanelDotRef = useRef<HTMLSpanElement | null>(null);
  const connectorGroupRef = useRef<SVGGElement | null>(null);
  const connectorPolylineRef = useRef<SVGPolylineElement | null>(null);
  const connectorStartDotRef = useRef<SVGCircleElement | null>(null);
  const connectorEndDotRef = useRef<SVGCircleElement | null>(null);
  const panelAnchorRef = useRef<{ x: number; y: number } | null>(null);
  const pinElsRef = useRef<Record<Ws01aGroupId, HTMLButtonElement | null>>({
    enclosure: null,
    waste_input: null,
    inspection: null,
    holding: null,
    collection: null,
  });
  const hotspotElsRef = useRef<Record<Ws01aHotspotId, HTMLButtonElement | null>>({
    waste_input_port: null,
    ai_vision_camera: null,
    moisture_probes: null,
    metal_detector_coil: null,
    led_array: null,
    holding_trapdoor: null,
    five_bin_carousel: null,
    central_shaft: null,
    stepper_drive_gear: null,
    enclosure_frame: null,
  });

  const [dragging, setDragging] = useState(false);
  const [controlActive, setControlActive] = useState(false);
  const controlPulseTimerRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const [exploded, setExploded] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<Ws01aGroupId | null>(null);
  const [hoveredGroup, setHoveredGroup] = useState<Ws01aGroupId | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<Ws01aHotspotId | null>(null);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<Ws01aHotspotId | null>(null);
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [storySyncPaused, setStorySyncPaused] = useState(false);

  const selectedHotspotDef = selectedHotspotId ? WS01A_HOTSPOT_MAP[selectedHotspotId] : null;
  const hoveredHotspotDef = hoveredHotspotId ? WS01A_HOTSPOT_MAP[hoveredHotspotId] : null;
  const activeChapter = STORY_SEQUENCE_CHAPTERS[activeStoryIdx];
  const effectiveStoryGroup = storySyncPaused ? null : activeChapter.highlightGroup;
  const activeGroup =
    hoveredHotspotDef?.groupId ??
    hoveredGroup ??
    selectedHotspotDef?.groupId ??
    selectedGroup ??
    effectiveStoryGroup;
  const activeGroupDef = activeGroup ? WS01A_GROUP_MAP[activeGroup] : null;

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

  // Adapt existing scroll animation pipeline to the 7-section WS-01A storytelling sequence
  const { scrollYProgress } = useScroll({
    target: storyContainerRef,
    offset: ['start 72%', 'end 35%'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isMobile && progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, latest)})`;
    }
    if (isMobile) return;
    canvasRef.current?.setScrollProgress(latest);
  });

  useEffect(() => {
    if (!isMobile && ready) {
      const val = scrollYProgress.get();
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, val)})`;
      }
      canvasRef.current?.setScrollProgress(val);
    }
  }, [isMobile, ready, scrollYProgress]);

  // Mobile fallback progress bar uses discrete active chapter index
  useEffect(() => {
    if (isMobile && progressBarRef.current) {
      const frac = (activeStoryIdx + 1) / STORY_SEQUENCE_CHAPTERS.length;
      progressBarRef.current.style.transform = `scaleX(${frac})`;
    }
  }, [isMobile, activeStoryIdx]);

  // Desktop scroll-driven chapter observer (updates active storytelling focus cleanly while scrolling)
  useEffect(() => {
    if (isMobile) return;
    const nodes = chapterElsRef.current.filter((el): el is HTMLElement => el !== null);
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (storySyncPaused) return;
        let bestIdx = -1;
        let bestRatio = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const idxAttr = entry.target.getAttribute('data-story-index');
            const parsed = idxAttr ? Number.parseInt(idxAttr, 10) : -1;
            if (!Number.isNaN(parsed) && parsed >= 0) {
              bestRatio = entry.intersectionRatio;
              bestIdx = parsed;
            }
          }
        });
        if (bestIdx !== -1) {
          setActiveStoryIdx(bestIdx);
        }
      },
      {
        rootMargin: '-32% 0px -38% 0px',
        threshold: [0.15, 0.45, 0.75],
      },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [isMobile, storySyncPaused]);

  // Synchronize 3D camera preset smoothly whenever the active story chapter advances (and user isn't manually overriding)
  useEffect(() => {
    if (
      !ready ||
      webglUnavailable ||
      contextLost ||
      storySyncPaused ||
      selectedGroup !== null ||
      selectedHotspotId !== null
    ) {
      return;
    }
    canvasRef.current?.setFocusPreset(activeChapter.cameraPreset);
  }, [
    activeChapter,
    ready,
    webglUnavailable,
    contextLost,
    storySyncPaused,
    selectedGroup,
    selectedHotspotId,
  ]);

  // Measure the compact info panel connector anchor whenever selected hotspot changes or viewport resizes
  useEffect(() => {
    const measurePanelAnchor = () => {
      const stageEl = stageViewportRef.current;
      const dotEl = infoPanelDotRef.current;
      const panelEl = infoPanelRef.current;
      if (!stageEl || !panelEl || !selectedHotspotId) {
        panelAnchorRef.current = null;
        return;
      }
      const stageRect = stageEl.getBoundingClientRect();
      if (dotEl) {
        const dotRect = dotEl.getBoundingClientRect();
        panelAnchorRef.current = {
          x: dotRect.left - stageRect.left + dotRect.width * 0.5,
          y: dotRect.top - stageRect.top + dotRect.height * 0.5,
        };
      } else {
        const panelRect = panelEl.getBoundingClientRect();
        panelAnchorRef.current = {
          x: panelRect.left - stageRect.left,
          y: panelRect.top - stageRect.top + 24,
        };
      }
    };

    const rafId = requestAnimationFrame(measurePanelAnchor);
    const stageEl = stageViewportRef.current;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && stageEl
        ? new ResizeObserver(measurePanelAnchor)
        : null;
    if (resizeObserver && stageEl) {
      resizeObserver.observe(stageEl);
    }
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [selectedHotspotId, isMobile]);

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

  const handleSelectGroup = useCallback((groupId: Ws01aGroupId | null) => {
    setSelectedHotspotId(null);
    setHoveredHotspotId(null);
    setSelectedGroup((prev) => {
      if (groupId === null) {
        return null;
      }
      const next = prev === groupId ? null : groupId;
      setStorySyncPaused(next !== null);
      return next;
    });
  }, []);

  const handleSelectHotspot = useCallback(
    (hotspotId: Ws01aHotspotId) => {
      triggerControlFeedback();
      setSelectedGroup(null);
      setHoveredGroup(null);
      setSelectedHotspotId(hotspotId);
      setStorySyncPaused(true);
      setShowHotspots(true);
      canvasRef.current?.setFocusPreset(WS01A_HOTSPOT_MAP[hotspotId].cameraPreset);
    },
    [triggerControlFeedback],
  );

  const handleCanvasPickHotspot = useCallback(
    (hotspotId: Ws01aHotspotId | null) => {
      if (hotspotId === null) {
        setSelectedHotspotId(null);
        setSelectedGroup(null);
        return;
      }
      handleSelectHotspot(hotspotId);
    },
    [handleSelectHotspot],
  );

  const handleCloseHotspotPanel = useCallback(() => {
    triggerControlFeedback();
    setSelectedHotspotId(null);
    setHoveredHotspotId(null);
    setStorySyncPaused(false);
  }, [triggerControlFeedback]);

  const handleResetHotspotSelection = useCallback(() => {
    triggerControlFeedback();
    setSelectedHotspotId(null);
    setHoveredHotspotId(null);
    setSelectedGroup(null);
    setHoveredGroup(null);
    setStorySyncPaused(false);
    canvasRef.current?.resetView();
  }, [triggerControlFeedback]);

  const handleStepHotspot = useCallback(
    (direction: -1 | 1) => {
      const currentIdx = selectedHotspotId
        ? WS01A_HOTSPOTS.findIndex((h) => h.id === selectedHotspotId)
        : 0;
      const safeIdx = currentIdx === -1 ? 0 : currentIdx;
      const nextIdx = (safeIdx + direction + WS01A_HOTSPOTS.length) % WS01A_HOTSPOTS.length;
      handleSelectHotspot(WS01A_HOTSPOTS[nextIdx].id);
    },
    [selectedHotspotId, handleSelectHotspot],
  );

  const handleSelectStoryChapter = useCallback(
    (idx: number) => {
      triggerControlFeedback();
      setSelectedGroup(null);
      setHoveredGroup(null);
      setSelectedHotspotId(null);
      setHoveredHotspotId(null);
      setStorySyncPaused(false);
      setActiveStoryIdx(idx);
      const chapter = STORY_SEQUENCE_CHAPTERS[idx];
      if (chapter) {
        canvasRef.current?.setFocusPreset(chapter.cameraPreset);
      }
    },
    [triggerControlFeedback],
  );

  const handleToggleExploded = useCallback(() => {
    triggerControlFeedback();
    setExploded((prev) => !prev);
  }, [triggerControlFeedback]);

  const handleToggleHotspots = useCallback(() => {
    triggerControlFeedback();
    setShowHotspots((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedHotspotId(null);
        setHoveredHotspotId(null);
      }
      return next;
    });
  }, [triggerControlFeedback]);

  const handleResetAssembly = useCallback(() => {
    triggerControlFeedback();
    setExploded(false);
    setSelectedGroup(null);
    setHoveredGroup(null);
    setSelectedHotspotId(null);
    setHoveredHotspotId(null);
    setStorySyncPaused(false);
    setActiveStoryIdx(0);
    canvasRef.current?.resetView();
  }, [triggerControlFeedback]);

  const fallbackActive = webglUnavailable || contextLost;
  const stageInteracting = !fallbackActive && (dragging || controlActive);
  const showSpatialPins =
    !fallbackActive &&
    ready &&
    selectedHotspotId === null &&
    (selectedGroup !== null || hoveredGroup !== null || (exploded && !showHotspots));
  const showHotspotMarkers = !fallbackActive && ready && showHotspots;

  const showSpatialPinsRef = useRef(showSpatialPins);
  showSpatialPinsRef.current = showSpatialPins;
  const showHotspotMarkersRef = useRef(showHotspotMarkers);
  showHotspotMarkersRef.current = showHotspotMarkers;
  const selectedHotspotIdRef = useRef<Ws01aHotspotId | null>(selectedHotspotId);
  selectedHotspotIdRef.current = selectedHotspotId;

  useEffect(() => {
    if (!showSpatialPins) {
      for (const group of WS01A_GROUPS) {
        const el = pinElsRef.current[group.id];
        if (el) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    }
  }, [showSpatialPins]);

  useEffect(() => {
    if (!showHotspotMarkers) {
      for (const h of WS01A_HOTSPOTS) {
        const el = hotspotElsRef.current[h.id];
        if (el) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    }
    if (!selectedHotspotId || !showHotspotMarkers) {
      if (connectorGroupRef.current) {
        connectorGroupRef.current.style.opacity = '0';
      }
    }
  }, [showHotspotMarkers, selectedHotspotId]);

  const handleProjectGroupPins = useCallback((pins: GroupPinMap) => {
    if (!showSpatialPinsRef.current) return;
    for (const group of WS01A_GROUPS) {
      const el = pinElsRef.current[group.id];
      if (!el) continue;
      const pin = pins[group.id];
      if (!pin.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      el.style.transform = `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    }
  }, []);

  const handleProjectHotspots = useCallback((pins: HotspotPinMap) => {
    if (!showHotspotMarkersRef.current) {
      if (connectorGroupRef.current) {
        connectorGroupRef.current.style.opacity = '0';
      }
      return;
    }

    for (const h of WS01A_HOTSPOTS) {
      const el = hotspotElsRef.current[h.id];
      if (!el) continue;
      const pin = pins[h.id];
      if (!pin.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      el.style.transform = `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    }

    const activeId = selectedHotspotIdRef.current;
    const connGroup = connectorGroupRef.current;
    const polyEl = connectorPolylineRef.current;
    const startDotEl = connectorStartDotRef.current;
    const endDotEl = connectorEndDotRef.current;
    const anchor = panelAnchorRef.current;

    if (!activeId || !connGroup || !polyEl || !startDotEl || !endDotEl || !anchor) {
      if (connGroup) connGroup.style.opacity = '0';
      return;
    }

    const activePin = pins[activeId];
    if (!activePin || !activePin.visible) {
      connGroup.style.opacity = '0';
      return;
    }

    const x1 = activePin.x;
    const y1 = activePin.y;
    const x2 = anchor.x;
    const y2 = anchor.y;
    const points =
      x1 < x2 - 26
        ? `${x1.toFixed(1)},${y1.toFixed(1)} ${(x2 - 22).toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
        : `${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;

    polyEl.setAttribute('points', points);
    startDotEl.setAttribute('cx', x1.toFixed(1));
    startDotEl.setAttribute('cy', y1.toFixed(1));
    endDotEl.setAttribute('cx', x2.toFixed(1));
    endDotEl.setAttribute('cy', y2.toFixed(1));
    connGroup.style.opacity = '1';
  }, []);

  return (
    <section
      ref={sectionRef}
      id="platform"
      aria-label="Scroll-driven 3D storytelling and CAD inspection of WS-01A"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16 space-y-unit-5"
    >
      {/* Top Scroll Storytelling Header + Scroll Progress Bar */}
      <RevealBlock yOffset={10}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 space-y-unit-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4">
            <div className="space-y-unit-1 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                03 · INTERACTIVE 3D &amp; SCROLL STORYTELLING · DWG WS-01A
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Guided Architectural Walkthrough
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Scroll through the seven machine sections alongside the persistent 3D assembly—or drag, zoom, and explode the hardware manually at any point.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-unit-2 shrink-0">
              <span className="font-mono text-label-sm text-primary tabular-nums px-3 py-1.5 rounded-md bg-primary-background border border-white/[0.08]">
                {activeChapter.indexLabel} / 0{STORY_SEQUENCE_CHAPTERS.length} · {activeChapter.focusLabel}
              </span>
              {storySyncPaused ? (
                <button
                  type="button"
                  onClick={() => handleSelectStoryChapter(activeStoryIdx)}
                  className="h-9 px-3 rounded-md border border-primary/50 bg-primary/15 text-primary font-mono text-[11px] whitespace-nowrap shrink-0 hover:bg-primary hover:text-primary-background transition-colors"
                >
                  Resume Scroll Focus
                </button>
              ) : null}
            </div>
          </div>

          {/* Scroll Progress Indicator */}
          <div
            className="h-1.5 w-full rounded-full bg-primary-background border border-white/[0.06] overflow-hidden"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={STORY_SEQUENCE_CHAPTERS.length}
            aria-valuenow={activeChapter.number}
            aria-label="Scroll storytelling sequence progress"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full bg-primary origin-left transition-transform duration-150 ease-out"
              style={{ transform: 'scaleX(0.14)' }}
            />
          </div>
        </div>
      </RevealBlock>

      {/* Main Sticky 3D Stage (Left 7 Cols on Desktop) + 7-Section Scroll Sequence (Right 5 Cols) */}
      <div
        ref={storyContainerRef}
        className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-start"
      >
        {/* Persistent 3D WebGL CAD Stage — sticky on desktop only so mobile scrolling stays unconstrained */}
        <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-unit-3">
          <div
            ref={stageViewportRef}
            id="object-stage"
            role="region"
            aria-roledescription="3D interactive CAD viewport"
            aria-label="WS-01A Hexagonal Waste Separator 3D CAD assembly viewport"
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
              } else if (e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                handleToggleExploded();
              } else if (e.key === 'h' || e.key === 'H') {
                e.preventDefault();
                handleToggleHotspots();
              } else if (e.key === 'Escape' && selectedHotspotId !== null) {
                e.preventDefault();
                handleCloseHotspotPanel();
              } else if (e.key === '0') {
                e.preventDefault();
                handleResetAssembly();
              }
            }}
            onDoubleClick={() => {
              if (fallbackActive) return;
              handleResetAssembly();
            }}
            className={`relative w-full h-[clamp(300px,54svh,420px)] sm:h-[480px] lg:h-[580px] xl:h-[620px] overflow-hidden rounded-lg bg-primary-background border select-none transition-[border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
              stageInteracting
                ? 'border-primary/45 shadow-[0_0_32px_-12px_rgba(70,185,128,0.26)]'
                : 'border-white/[0.08]'
            } ${
              fallbackActive ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <p id="object-stage-instructions" className="sr-only">
              Use Left and Right arrow keys to rotate the WS-01A Hexagonal Waste Separator assembly, plus and minus keys to zoom, E to toggle exploded view, H to toggle hotspots, Escape to close component info, and 0 to reset assembly.
            </p>

            {/* 3D WebGL Stage or Graceful Fallback */}
            <div className="relative z-10 w-full h-full">
              {!webglUnavailable ? (
                <CoreX1Canvas
                  ref={canvasRef}
                  initialAngleDeg={INITIAL_ORBIT_ANGLE}
                  enableScrollEffects={!isMobile}
                  exploded={exploded}
                  highlightedGroup={activeGroup}
                  enablePartSelection={!fallbackActive}
                  onSelectHotspot={handleCanvasPickHotspot}
                  onProjectGroupPins={handleProjectGroupPins}
                  onProjectHotspots={handleProjectHotspots}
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

            {/* Fine SVG Connector Line from Selected 3D Hotspot to Info Panel */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[17] w-full h-full overflow-visible"
            >
              <g
                ref={connectorGroupRef}
                style={{ opacity: 0 }}
                className="transition-opacity duration-150"
              >
                <polyline
                  ref={connectorPolylineRef}
                  fill="none"
                  stroke="#46B980"
                  strokeWidth="1.25"
                  strokeOpacity="0.82"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  ref={connectorStartDotRef}
                  r="3"
                  fill="#08090D"
                  stroke="#46B980"
                  strokeWidth="1.25"
                />
                <circle
                  ref={connectorEndDotRef}
                  r="2.5"
                  fill="#46B980"
                />
              </g>
            </svg>

            {/* 10 Interactive 3D Component Hotspots (Small Pulsing Green Markers) */}
            <div
              aria-hidden={!showHotspotMarkers}
              className={`pointer-events-none absolute inset-0 z-[19] transition-opacity duration-200 ${
                showHotspotMarkers ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {WS01A_HOTSPOTS.map((hotspot) => {
                const isSelected = selectedHotspotId === hotspot.id;
                const isHovered = hoveredHotspotId === hotspot.id;
                const showCalloutTag = isSelected || isHovered;
                return (
                  <button
                    key={hotspot.id}
                    ref={(el) => {
                      hotspotElsRef.current[hotspot.id] = el;
                    }}
                    type="button"
                    tabIndex={showHotspotMarkers ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectHotspot(hotspot.id);
                    }}
                    onMouseEnter={() => setHoveredHotspotId(hotspot.id)}
                    onMouseLeave={() => setHoveredHotspotId((prev) => (prev === hotspot.id ? null : prev))}
                    style={{ opacity: 0, pointerEvents: 'none' }}
                    aria-pressed={isSelected}
                    aria-label={`Hotspot ${hotspot.index}: ${hotspot.name}`}
                    className="group/hs absolute top-0 left-0 w-7 h-7 flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
                  >
                    {/* Subtle Pulsing Outer Halo */}
                    <span
                      aria-hidden="true"
                      className={`absolute rounded-full bg-primary/45 animate-ping motion-reduce:animate-none ${
                        isSelected ? 'w-5 h-5' : 'w-3.5 h-3.5'
                      }`}
                    />
                    {/* Crisp Marker Ring */}
                    <span
                      aria-hidden="true"
                      className={`relative flex items-center justify-center rounded-full border transition-all duration-150 ${
                        isSelected
                          ? 'w-4 h-4 border-primary bg-[#09120E] shadow-[0_0_12px_rgba(70,185,128,0.8)]'
                          : isHovered
                            ? 'w-3.5 h-3.5 border-primary bg-[#0B0F17]'
                            : 'w-3 h-3 border-primary/80 bg-[#090C12]/90 group-hover/hs:border-primary'
                      }`}
                    >
                      <span
                        className={`rounded-full bg-primary transition-transform duration-150 ${
                          isSelected ? 'w-2 h-2 scale-105' : 'w-1.5 h-1.5'
                        }`}
                      />
                    </span>

                    {/* Compact Identifier Label on Hover or Active Selection */}
                    {showCalloutTag ? (
                      <span className="pointer-events-none absolute left-full ml-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0D1017]/95 border border-primary/50 font-mono text-[10px] text-primary-text whitespace-nowrap shadow-[0_6px_16px_rgba(0,0,0,0.65)]">
                        <span className="text-primary tabular-nums">{hotspot.index}</span>
                        <span>{hotspot.name}</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* 3D Projected CAD Component Group Callout Pins */}
            <div
              aria-hidden={!showSpatialPins}
              className={`pointer-events-none absolute inset-0 z-[18] transition-opacity duration-200 ${
                showSpatialPins ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {WS01A_GROUPS.map((group) => {
                const isSelected = activeGroup === group.id;
                return (
                  <button
                    key={group.id}
                    ref={(el) => {
                      pinElsRef.current[group.id] = el;
                    }}
                    type="button"
                    tabIndex={showSpatialPins ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerControlFeedback();
                      handleSelectGroup(group.id);
                    }}
                    onMouseEnter={() => setHoveredGroup(group.id)}
                    onMouseLeave={() => setHoveredGroup(null)}
                    style={{ opacity: 0, pointerEvents: 'none' }}
                    aria-pressed={isSelected}
                    aria-label={`Inspect Group ${group.index}: ${group.name}`}
                    className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-[11px] whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                      isSelected
                        ? 'bg-primary text-primary-background border-primary shadow-[0_6px_18px_-4px_rgba(70,185,128,0.55)] font-medium'
                        : 'bg-secondary-background/95 text-primary-text border-white/[0.16] hover:border-primary/60 hover:text-primary'
                    }`}
                  >
                    <span className="tabular-nums opacity-85">{group.index}</span>
                    <span className={`${isSelected ? 'inline' : 'hidden md:inline'}`}>
                      {group.name}
                    </span>
                  </button>
                );
              })}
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
                    Initializing 3D CAD stage
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Top-Left: Active Story Focus & Machine Header */}
            <div className="absolute top-3 left-3 md:top-unit-4 md:left-unit-4 z-20 pointer-events-none max-w-[calc(100%-8.5rem)] md:max-w-sm">
              <div className="inline-flex flex-col gap-0.5 px-unit-3 py-2 rounded-md bg-secondary-background/95 border border-white/[0.08]">
                <div className="flex items-center gap-2 font-mono text-[11px] text-primary truncate">
                  <span>{activeChapter.indexLabel}</span>
                  <span className="text-secondary-text hidden sm:inline" aria-hidden="true">·</span>
                  <span className="text-secondary-text hidden sm:inline truncate">
                    {exploded ? 'Exploded CAD' : activeChapter.focusLabel}
                  </span>
                </div>
                <p className="font-headline text-title-md text-primary-text truncate">
                  Hexagonal Waste Separator
                </p>
                <span className="hidden md:inline font-mono text-[10px] text-secondary-text tabular-nums truncate">
                  {activeChapter.technicalNote}
                </span>
              </div>
            </div>

            {/* Top-Right: Contextual Interaction Hint */}
            <div className="absolute top-3 right-3 md:top-unit-4 md:right-unit-4 z-20 pointer-events-none">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-elevated-surface/95 border transition-colors duration-150 ${
                  stageInteracting || exploded ? 'border-primary/45' : 'border-white/[0.08]'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[15px] transition-colors duration-150 ${
                    stageInteracting || exploded ? 'text-primary' : 'text-secondary-text'
                  }`}
                  aria-hidden="true"
                >
                  {fallbackActive ? 'image' : exploded ? 'layers' : '3d_rotation'}
                </span>
                <span className="font-mono text-[11px] text-secondary-text whitespace-nowrap">
                  {contextLost
                    ? 'Restoring WebGL'
                    : webglUnavailable
                      ? 'Static preview'
                      : dragging
                        ? 'Orbiting'
                        : activeGroupDef
                          ? activeGroupDef.shortLabel
                          : 'Drag · Click · E'}
                </span>
              </div>
            </div>

            {/* Compact Dark Translucent Component Info Panel (Selected Hotspot) */}
            <AnimatePresence>
              {selectedHotspotDef && !fallbackActive ? (
                <motion.div
                  ref={infoPanelRef}
                  key={selectedHotspotDef.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: STRATA_EASE_ENTER }}
                  role="dialog"
                  aria-label={`${selectedHotspotDef.name} component details`}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute top-14 right-3 md:top-16 md:right-unit-4 z-[24] w-[calc(100%-1.5rem)] max-w-[288px] max-h-[calc(100%-7.5rem)] overflow-y-auto overscroll-contain rounded-md bg-[#0E1119]/92 border border-primary/45 p-3 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.82)]"
                >
                  {/* Terminal dot anchor on panel left edge for SVG fine connector line */}
                  <span
                    ref={infoPanelDotRef}
                    aria-hidden="true"
                    className="hidden sm:block absolute -left-1 top-6 w-2 h-2 rounded-full bg-primary ring-2 ring-[#0E1119]"
                  />

                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-primary tabular-nums">
                      HOTSPOT {selectedHotspotDef.index} / {WS01A_HOTSPOTS.length}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStepHotspot(-1)}
                        aria-label="Previous component hotspot"
                        className="inline-flex items-center justify-center w-8 h-8 sm:w-6 sm:h-6 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text hover:border-primary/40 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          chevron_left
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepHotspot(1)}
                        aria-label="Next component hotspot"
                        className="inline-flex items-center justify-center w-8 h-8 sm:w-6 sm:h-6 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text hover:border-primary/40 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          chevron_right
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCloseHotspotPanel}
                        aria-label="Close component information panel"
                        className="inline-flex items-center justify-center w-8 h-8 sm:w-6 sm:h-6 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text hover:border-white/[0.25] transition-colors"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                  </div>

                  <p className="font-headline text-[14px] leading-snug text-primary-text mb-0.5">
                    {selectedHotspotDef.name}
                  </p>
                  <p className="font-mono text-[10px] text-secondary-text mb-2">
                    {selectedHotspotDef.subsystemLabel}
                  </p>

                  <p className="font-body text-[12px] leading-relaxed text-secondary-text mb-2.5">
                    {selectedHotspotDef.summary}
                  </p>

                  <div className="border-t border-white/[0.08] pt-2 mb-2.5">
                    <p className="font-mono text-[10px] leading-snug text-primary/90">
                      {selectedHotspotDef.confirmedSpec}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleResetHotspotSelection}
                      className="inline-flex items-center gap-1 h-9 sm:h-7 px-3 sm:px-2.5 rounded border border-white/[0.14] bg-white/[0.03] text-secondary-text hover:text-primary-text hover:border-primary/45 font-mono text-[10px] whitespace-nowrap transition-colors"
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        restart_alt
                      </span>
                      <span>Reset selection</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseHotspotPanel}
                      className="inline-flex items-center h-9 sm:h-7 px-3 sm:px-2.5 rounded border border-primary/40 bg-primary/15 text-primary hover:bg-primary hover:text-primary-background font-mono text-[10px] whitespace-nowrap transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Bottom-Left: Minimal Rotation Indicator */}
            <div className="absolute bottom-3 left-3 md:bottom-unit-4 md:left-unit-4 z-20 pointer-events-none">
              <div
                className={`inline-flex items-center gap-1.5 sm:gap-unit-2 px-2 sm:px-unit-3 py-1.5 rounded-md bg-secondary-background/95 border transition-colors duration-150 ${
                  stageInteracting ? 'border-primary/40' : 'border-white/[0.08]'
                }`}
              >
                <div
                  className={`relative w-5 h-5 sm:w-6 sm:h-6 rounded-full border flex items-center justify-center transition-colors duration-150 ${
                    stageInteracting ? 'border-primary/60 bg-primary/10' : 'border-white/[0.14]'
                  }`}
                >
                  <div
                    ref={needleRef}
                    className="w-2.5 sm:w-3 h-0.5 bg-primary rounded-full origin-left"
                    style={{ transform: `translateX(50%) rotate(${INITIAL_ORBIT_ANGLE}deg)` }}
                  />
                </div>
                <span
                  ref={angleTextRef}
                  className="font-mono text-[11px] sm:text-mono-sm text-primary-text tabular-nums"
                >
                  {formatAngleDegrees(INITIAL_ORBIT_ANGLE)}
                </span>
              </div>
            </div>

            {/* Bottom-Right: Compact Stage Toolbar (Explode, Hotspots, Zoom, Reset Assembly) */}
            <div className="absolute bottom-3 right-3 md:bottom-unit-4 md:right-unit-4 z-20">
              <div
                className={`inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-md bg-elevated-surface/95 border transition-colors duration-150 ${
                  controlActive ? 'border-primary/40' : 'border-white/[0.08]'
                }`}
              >
                <button
                  type="button"
                  disabled={fallbackActive}
                  aria-pressed={exploded}
                  onClick={handleToggleExploded}
                  aria-label={exploded ? 'Collapse to assembled view' : 'Expand to exploded view'}
                  className={`inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-sm border font-mono text-[11px] sm:text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    exploded
                      ? 'bg-primary text-primary-background border-primary font-medium'
                      : 'border-transparent text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] sm:text-[17px]" aria-hidden="true">
                    {exploded ? 'compress' : 'layers'}
                  </span>
                  <span>{exploded ? 'Assemble' : 'Explode'}</span>
                </button>

                <button
                  type="button"
                  disabled={fallbackActive}
                  aria-pressed={showHotspots}
                  onClick={handleToggleHotspots}
                  aria-label={showHotspots ? 'Hide 3D component hotspots' : 'Show 3D component hotspots'}
                  className={`inline-flex items-center justify-center gap-1.5 w-8 h-9 sm:w-auto sm:px-2.5 rounded-sm border font-mono text-[11px] sm:text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    showHotspots
                      ? 'bg-primary/15 text-primary border-primary/45'
                      : 'border-transparent text-secondary-text hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    my_location
                  </span>
                  <span className="hidden sm:inline">Hotspots</span>
                </button>

                <div className="w-px h-5 bg-white/[0.08] mx-0.5" />

                <button
                  type="button"
                  disabled={fallbackActive}
                  onClick={() => {
                    triggerControlFeedback();
                    canvasRef.current?.zoomIn();
                  }}
                  aria-label="Zoom in"
                  className="inline-flex items-center justify-center w-8 h-9 sm:w-9 rounded-sm border border-transparent text-secondary-text hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12] disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="material-symbols-outlined text-[17px] sm:text-[18px]" aria-hidden="true">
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
                  className="inline-flex items-center justify-center w-8 h-9 sm:w-9 rounded-sm border border-transparent text-secondary-text hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12] disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="material-symbols-outlined text-[17px] sm:text-[18px]" aria-hidden="true">
                    remove
                  </span>
                </button>

                <div className="w-px h-5 bg-white/[0.08] mx-0.5" />

                <button
                  type="button"
                  disabled={fallbackActive}
                  onClick={handleResetAssembly}
                  aria-label="Reset assembly and camera view"
                  className="inline-flex items-center justify-center gap-1.5 w-8 h-9 md:w-auto md:px-3 rounded-sm border border-transparent text-secondary-text hover:text-primary-text hover:bg-white/[0.07] hover:border-white/[0.12] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    restart_alt
                  </span>
                  <span className="hidden md:inline font-mono text-label-sm">Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Chapter Quick-Step Strip (keeps mobile page scrolling responsive) */}
          <div className="lg:hidden flex items-center justify-between gap-2 p-2.5 rounded-md bg-secondary-background border border-white/[0.08]">
            <button
              type="button"
              disabled={activeStoryIdx === 0}
              onClick={() => handleSelectStoryChapter(Math.max(0, activeStoryIdx - 1))}
              className="inline-flex items-center gap-1 h-9 px-3 rounded-sm border border-white/[0.12] bg-primary-background text-primary-text disabled:opacity-40 font-mono text-[11px] whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                chevron_left
              </span>
              <span>Prev</span>
            </button>
            <span className="font-mono text-[11px] text-primary truncate tabular-nums">
              {activeChapter.indexLabel} · {activeChapter.focusLabel}
            </span>
            <button
              type="button"
              disabled={activeStoryIdx === STORY_SEQUENCE_CHAPTERS.length - 1}
              onClick={() =>
                handleSelectStoryChapter(
                  Math.min(STORY_SEQUENCE_CHAPTERS.length - 1, activeStoryIdx + 1),
                )
              }
              className="inline-flex items-center gap-1 h-9 px-3 rounded-sm border border-white/[0.12] bg-primary-background text-primary-text disabled:opacity-40 font-mono text-[11px] whitespace-nowrap shrink-0"
            >
              <span>Next</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        {/* Right 5 Cols: 7-Section Scroll Storytelling Narrative */}
        <div className="lg:col-span-5 space-y-unit-4">
          {STORY_SEQUENCE_CHAPTERS.map((chapter, idx) => {
            const isCurrent = idx === activeStoryIdx && !storySyncPaused;
            return (
              <motion.article
                key={chapter.id}
                ref={(el) => {
                  chapterElsRef.current[idx] = el;
                }}
                data-story-index={idx}
                initial={{ opacity: 0.75, y: isMobile ? 0 : 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={STRATA_VIEWPORT}
                transition={{ duration: isMobile ? 0.2 : 0.36, ease: STRATA_EASE_ENTER }}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectStoryChapter(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectStoryChapter(idx);
                  }
                }}
                className={`rounded-lg border p-unit-5 sm:p-unit-6 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  isCurrent
                    ? 'bg-elevated-surface border-primary/60'
                    : 'bg-secondary-background/85 border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-unit-2">
                  <span
                    className={`font-mono text-[11px] uppercase tabular-nums ${
                      isCurrent ? 'text-primary font-medium' : 'text-secondary-text'
                    }`}
                  >
                    {chapter.indexLabel} · {chapter.focusLabel}
                  </span>
                  <span className="font-mono text-[10px] text-secondary-text tabular-nums">
                    0{chapter.number} / 0{STORY_SEQUENCE_CHAPTERS.length}
                  </span>
                </div>

                <h3 className="font-headline text-title-lg text-primary-text mb-unit-2">
                  {chapter.title}
                </h3>

                <p className="font-body text-body-md text-secondary-text leading-relaxed">
                  {chapter.description}
                </p>

                {chapter.categories ? (
                  <div className="mt-unit-4 pt-unit-3 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {chapter.categories.map((cat, cIdx) => (
                      <div
                        key={cat}
                        className="px-2.5 py-1.5 rounded-sm bg-primary-background border border-white/[0.08] font-mono text-[11px] text-primary-text tabular-nums"
                      >
                        <span className="text-primary mr-1.5">0{cIdx + 1}</span>
                        <span>{cat}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-unit-3 pt-unit-3 border-t border-white/[0.06] font-mono text-[11px] text-secondary-text">
                    {chapter.technicalNote}
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Below-Canvas CAD Component Hierarchy & Labelled Identification Panel */}
      <RevealBlock yOffset={10} delay={0.05}>
        <div
          aria-label="WS-01A Assembly Hierarchy and Component Identification"
          className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 md:p-unit-6 space-y-unit-5"
        >
          {/* Header Row: Hierarchy Title + Exploded View Toggle & Reset Assembly */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-unit-3 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-secondary-text">
                <span className="text-primary">CAD Assembly Hierarchy</span>
                <span aria-hidden="true">·</span>
                <span>DWG WS-01A</span>
                <span aria-hidden="true">·</span>
                <span>{exploded ? 'Exploded Separation Active' : 'Assembled Configuration'}</span>
              </div>
              <h3 className="font-headline text-title-lg text-primary-text">
                Five-Group Mechanical &amp; Sensing Breakdown
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-unit-2 shrink-0">
              <button
                type="button"
                disabled={fallbackActive}
                aria-pressed={exploded}
                onClick={handleToggleExploded}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md border font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  exploded
                    ? 'bg-primary text-primary-background border-primary font-medium'
                    : 'bg-elevated-surface text-primary-text border-white/[0.12] hover:border-primary/50'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {exploded ? 'compress' : 'layers'}
                </span>
                <span>{exploded ? 'Collapse Assembly' : 'Exploded View'}</span>
              </button>

              <button
                type="button"
                disabled={fallbackActive}
                onClick={handleResetAssembly}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text hover:border-white/[0.24] font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  restart_alt
                </span>
                <span>Reset Assembly</span>
              </button>
            </div>
          </div>

          {/* 5 Interactive Visual Group Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-unit-3">
            {WS01A_GROUPS.map((group) => {
              const isSelected = selectedGroup === group.id;
              const isHighlighted = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectGroup(group.id)}
                  onMouseEnter={() => setHoveredGroup(group.id)}
                  onMouseLeave={() => setHoveredGroup(null)}
                  className={`group/grp text-left flex flex-col justify-between p-unit-4 rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    isSelected
                      ? 'bg-primary/[0.08] border-primary/60'
                      : isHighlighted
                        ? 'bg-elevated-surface border-primary/40'
                        : 'bg-elevated-surface/60 border-white/[0.08] hover:border-white/[0.18]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-unit-2">
                      <span
                        className={`font-mono text-label-sm tabular-nums ${
                          isHighlighted ? 'text-primary' : 'text-secondary-text'
                        }`}
                      >
                        Group {group.index}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[16px] transition-colors ${
                          isSelected ? 'text-primary' : 'text-secondary-text/60 group-hover/grp:text-secondary-text'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected ? 'check_circle' : 'center_focus_strong'}
                      </span>
                    </div>

                    <p className="font-headline text-title-md text-primary-text mb-unit-3">
                      {group.name}
                    </p>

                    <ul className="space-y-1.5 border-t border-white/[0.07] pt-unit-3">
                      {group.components.map((componentName) => (
                        <li
                          key={componentName}
                          className="font-body text-body-md text-secondary-text leading-snug"
                        >
                          {componentName}
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Labelled Component Identification & Accuracy Note */}
          <div className="pt-unit-4 border-t border-white/[0.08] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-unit-3">
            {activeGroupDef ? (
              <>
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm text-primary">
                    <span>
                      Group {activeGroupDef.index} · {activeGroupDef.name}
                    </span>
                    <span className="text-secondary-text" aria-hidden="true">·</span>
                    <span className="text-secondary-text">
                      {activeGroupDef.components.join(' · ')}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-primary-text">
                    {activeGroupDef.assemblyNote}
                  </p>
                </div>
                <p className="font-mono text-label-sm text-secondary-text lg:text-right max-w-md">
                  {activeGroupDef.accuracyNote}
                </p>
              </>
            ) : (
              <>
                <div className="space-y-1 max-w-3xl">
                  <p className="font-mono text-label-sm text-primary">
                    Interactive Inspection Guide
                  </p>
                  <p className="font-body text-body-md text-secondary-text">
                    Scroll through sections 01–07 above or click any sub-assembly to isolate its hierarchy. Toggle Exploded View to separate the acrylic panels, top funnel, sensor hub, servo trapdoor, and five-bin carousel.
                  </p>
                </div>
                <p className="font-mono text-label-sm text-secondary-text lg:text-right max-w-md">
                  Geometry notice: 1490 mm height and 700 mm width (convention unspecified) are confirmed; internal part dimensions are conceptual where exact CAD measurements are unavailable.
                </p>
              </>
            )}
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
