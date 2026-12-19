import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  STL_MODEL_MANIFEST,
  WASTE_SORTER_SUBSYSTEMS,
  WASTE_SORTER_VERIFIED_FACTS,
  WasteSorterSubsystemId,
} from '../../config/stlModels';
import { STRATA_IMAGES } from '../../data/features';
import { STRATA_EASE_ENTER, useIsMobileViewport } from '../../utils/motion';
import { HeadingReveal, ImageRevealFrame, RevealBlock } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';
import {
  CadPointMm,
  ExplodeGroupId,
  InspectionConfig,
  MeasurementState,
  SampleObjectShape,
  SimulatorEvent,
  StlCameraPreset,
  StlLoadStatus,
  StlMotionConfig,
  StlMotionTelemetry,
  StlPinProjection,
  StlShellViewMode,
  StlViewMode,
  WASTE_SORTER_ENCLOSURE_PANEL_FILES,
  WasteSorterStlCanvas,
  WasteSorterStlCanvasHandle,
} from './WasteSorterStlCanvas';
import { WasteSorterSimulatorPanel } from './WasteSorterSimulatorPanel';
import { WasteSorterExplodedPanel } from './WasteSorterExplodedPanel';
import { WasteSorterInspectionPanel } from './WasteSorterInspectionPanel';
import { WasteSorterGuidedTourCard } from './WasteSorterGuidedTourCard';
import { WASTE_SORTER_TOUR_STOPS } from './wasteSorterTourData';
import { useWasteSorterSimControls } from '../../contexts/WasteSorterSimContext';
import { useWasteSorterBackend } from '../../hooks/useWasteSorterBackend';

const INITIAL_EXPLODE_GROUPS: Record<ExplodeGroupId, number> = {
  frame: 0,
  rods: 0,
  panels: 0,
  shaft: 0,
  carousel: 0,
  gearbox: 0,
  hopper: 0,
  linkage: 0,
  unidentified: 0,
};

const INITIAL_SUBSYSTEMS: Record<WasteSorterSubsystemId, boolean> = {
  frame: true,
  rods_panels: true,
  hopper: true,
  carousel: true,
  shaft: true,
  gearbox: true,
  linkage: true,
  unidentified: true,
};

const LABEL_PART_IDS: readonly string[] = [
  'rim_with_gearbox_and_hopper_hooks',
  'compound_gear_A',
  'Hopper',
  '_trapdoor',
  'link_bar',
  'bin_1',
  'bin_2',
  'bin_3',
  'bin_4',
  'platform',
  'center_rod_2',
  'base',
  'pivot_pin',
];

const CAMERA_PRESETS: ReadonlyArray<{ id: StlCameraPreset; label: string }> = [
  { id: 'front', label: 'Front' },
  { id: 'rear', label: 'Rear' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'gearbox', label: 'Gearbox' },
  { id: 'fit', label: 'Fit' },
  { id: 'iso', label: 'Reset' },
];

export const ObjectStageSection: React.FC = () => {
  const canvasRef = useRef<WasteSorterStlCanvasHandle | null>(null);
  const viewerWrapRef = useRef<HTMLDivElement | null>(null);
  const angleTextRef = useRef<HTMLSpanElement | null>(null);
  const pinElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const isMobile = useIsMobileViewport();
  const simCtx = useWasteSorterSimControls();
  const backend = useWasteSorterBackend();

  const [viewMode, setViewMode] = useState<StlViewMode>('components');
  const [shellViewMode, setShellViewMode] = useState<StlShellViewMode>('external');
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [tourPaused, setTourPaused] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const [reducedMotionMode, setReducedMotionMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [explodeGroupAmounts, setExplodeGroupAmounts] =
    useState<Record<ExplodeGroupId, number>>(INITIAL_EXPLODE_GROUPS);
  const [isolatedPartId, setIsolatedPartId] = useState<string | null>(null);
  const [ghostedSurrounding, setGhostedSurrounding] = useState(false);
  const [sequenceStep, setSequenceStep] = useState<number | null>(null);
  const [sequencePlaying, setSequencePlaying] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [visibleSubsystems, setVisibleSubsystems] =
    useState<Record<WasteSorterSubsystemId, boolean>>(INITIAL_SUBSYSTEMS);
  const [hiddenFiles, setHiddenFiles] = useState<string[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [activeSubsystemTab, setActiveSubsystemTab] = useState<WasteSorterSubsystemId | 'all'>('all');
  const [partSearch, setPartSearch] = useState('');
  const [dragging, setDragging] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [showFileAudit, setShowFileAudit] = useState(false);
  const [showMotionPanel, setShowMotionPanel] = useState(true);
  const [motionTab, setMotionTab] = useState<'simulator' | 'exploded' | 'inspection' | 'manual'>(
    'simulator',
  );
  const [inspectionConfig, setInspectionConfig] = useState<InspectionConfig>({
    measureMode: false,
    showEngineeringGrid: false,
    showAxes: false,
    sectionMode: 'off',
    sectionOffsetMm: 240,
    sectionAngleDeg: 45,
    sectionFlip: false,
    showSectionPlaneHelper: true,
  });
  const [measurement, setMeasurement] = useState<MeasurementState>({
    pointA: null,
    pointB: null,
    distanceMm: null,
    dxMm: null,
    dyMm: null,
    dzMm: null,
  });
  const [lastInspectPoint, setLastInspectPoint] = useState<CadPointMm | null>(null);
  const [motionPlaying, setMotionPlaying] = useState(false);
  const [motionHasStarted, setMotionHasStarted] = useState(false);
  const [motionSpeed, setMotionSpeed] = useState(1.0);
  const [shaftCarouselEnabled, setShaftCarouselEnabled] = useState(true);
  const [gearTrainEnabled, setGearTrainEnabled] = useState(true);
  const [trapdoorEnabled, setTrapdoorEnabled] = useState(true);
  const [dropEnabled, setDropEnabled] = useState(true);
  const [indexStepDeg, setIndexStepDeg] = useState(90);
  const [trapdoorLimitDeg, setTrapdoorLimitDeg] = useState(60);
  const [sampleShape, setSampleShape] = useState<SampleObjectShape>('cube');
  const [selectedBinIndex, setSelectedBinIndex] = useState(0); // Bin 1 default
  const [simEvents, setSimEvents] = useState<SimulatorEvent[]>([]);
  const [motionTelemetry, setMotionTelemetry] = useState<StlMotionTelemetry>({
    phase: 'idle',
    cycleStage: 'standby',
    pausedFromStage: null,
    carouselAngleDeg: 0,
    carouselTargetDeg: 0,
    trapdoorAngleDeg: 0,
    trapdoorState: 'closed',
    interlockEngaged: false,
    pinionAngleDeg: 0,
    activeDropBinIndex: 3, // Bin 4 starts aligned at 270° under Hopper
    selectedBinIndex: 0,
    sampleObjectShape: 'cube',
    cycleCount: 0,
    simDurationSec: 0,
    simulatedSensors: null,
  });

  const motionConfig = useMemo<StlMotionConfig>(
    () => ({
      playing: motionPlaying,
      speed: motionSpeed,
      shaftCarouselEnabled,
      gearTrainEnabled,
      trapdoorEnabled,
      dropEnabled,
      indexStepDeg,
      trapdoorLimitDeg,
      sampleObjectShape: sampleShape,
      selectedBinIndex,
    }),
    [
      dropEnabled,
      gearTrainEnabled,
      indexStepDeg,
      motionPlaying,
      motionSpeed,
      sampleShape,
      selectedBinIndex,
      shaftCarouselEnabled,
      trapdoorEnabled,
      trapdoorLimitDeg,
    ],
  );

  const [loadStatus, setLoadStatus] = useState<StlLoadStatus>({
    phase: 'loading',
    loadedCount: 0,
    totalCount: WASTE_SORTER_VERIFIED_FACTS.fileCount,
    currentFile: 'assembly_preview.stl',
    loadedFiles: [],
    errors: [],
    triangleCounts: {},
    fileDimsMm: {},
    cadSizeMm: {
      x: WASTE_SORTER_VERIFIED_FACTS.widthXmm,
      y: WASTE_SORTER_VERIFIED_FACTS.widthYmm,
      z: WASTE_SORTER_VERIFIED_FACTS.heightZmm,
    },
    instanceCount: 0,
  });

  const allParts = STL_MODEL_MANIFEST['waste-sorter'].parts;

  const instanceCountsByFile = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const part of allParts) {
      counts[part.file] = (counts[part.file] ?? 0) + 1;
    }
    return counts;
  }, [allParts]);

  const subsystemMap = useMemo(() => {
    const map = new Map<WasteSorterSubsystemId, (typeof WASTE_SORTER_SUBSYSTEMS)[number]>();
    for (const sub of WASTE_SORTER_SUBSYSTEMS) {
      map.set(sub.id, sub);
    }
    return map;
  }, []);

  // Component catalog keeps all 4 sector bins individually selectable (Bin 1, Bin 2, Bin 3, Bin 4)
  // and groups repeated identical rods/panels under one selectable entry with an instance count badge.
  const componentCatalog = useMemo(() => {
    const seen = new Set<string>();
    const items = [];
    for (const part of allParts) {
      const keepSeparate = part.file === 'bin_x4.stl';
      const key = keepSeparate ? part.id : (part.groupId ?? part.id);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(part);
    }
    return items;
  }, [allParts]);

  const filteredCatalog = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    return componentCatalog.filter((item) => {
      if (activeSubsystemTab !== 'all' && item.subsystem !== activeSubsystemTab) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.file.toLowerCase().includes(q) ||
        (item.subsystem && subsystemMap.get(item.subsystem)?.label.toLowerCase().includes(q))
      );
    });
  }, [activeSubsystemTab, componentCatalog, partSearch, subsystemMap]);

  const selectedPart = useMemo(() => {
    if (!selectedPartId) return null;
    return (
      allParts.find((p) => p.id === selectedPartId) ??
      componentCatalog.find((p) => p.groupId === selectedPartId) ??
      null
    );
  }, [allParts, componentCatalog, selectedPartId]);

  const hoveredPart = useMemo(() => {
    if (!hoveredPartId || hoveredPartId === selectedPartId) return null;
    return allParts.find((p) => p.id === hoveredPartId) ?? null;
  }, [allParts, hoveredPartId, selectedPartId]);

  const fallbackActive = webglUnavailable || contextLost || loadStatus.phase === 'error';
  const isLoaded = loadStatus.phase === 'ready' || loadStatus.phase === 'partial';
  const showPins = showLabels && isLoaded && !fallbackActive && viewMode === 'components';
  const showPinsRef = useRef(showPins);
  showPinsRef.current = showPins;

  const handleProjectLabels = useCallback((pins: StlPinProjection[]) => {
    for (const pin of pins) {
      const el = pinElsRef.current[pin.id];
      if (!el) continue;
      if (!showPinsRef.current || !pin.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      el.style.transform = `translate3d(${pin.x.toFixed(1)}px, ${pin.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    }
  }, []);

  const handleAngleChange = useCallback((deg: number) => {
    if (angleTextRef.current) {
      angleTextRef.current.textContent = `${String(deg).padStart(3, '0')}°`;
    }
  }, []);

  const handleSwitchMode = useCallback((mode: StlViewMode) => {
    setViewMode(mode);
    if (mode === 'assembly') {
      setShellViewMode('external');
      setExplodeAmount(0);
      setSelectedPartId(null);
      setShowLabels(false);
      setVisibleSubsystems(INITIAL_SUBSYSTEMS);
    }
  }, []);

  const handleSetShellViewMode = useCallback(
    (nextShell: StlShellViewMode) => {
      setShellViewMode(nextShell);
      setViewMode('components');
      if (nextShell === 'internal') {
        if (selectedPartId) {
          const sel = allParts.find((p) => p.id === selectedPartId);
          if (sel && WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(sel.file)) {
            setSelectedPartId(null);
          }
        }
        if (isolatedPartId) {
          const iso = allParts.find((p) => p.id === isolatedPartId);
          if (iso && WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(iso.file)) {
            setIsolatedPartId(null);
          }
        }
      }
    },
    [allParts, isolatedPartId, selectedPartId],
  );

  // Auto-advance illustrative 7-step assembly sequence when playing
  useEffect(() => {
    if (!sequencePlaying) return;
    const timer = window.setTimeout(() => {
      setSequenceStep((prev) => {
        if (prev === null || prev < 1) return 1;
        if (prev >= 7) {
          setSequencePlaying(false);
          return 7;
        }
        return prev + 1;
      });
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [sequencePlaying, sequenceStep]);

  const handleToggleExplode = useCallback(() => {
    setViewMode('components');
    setSequencePlaying(false);
    setSequenceStep(null);
    setExplodeAmount((prev) => {
      const next = prev > 0.1 ? 0 : 0.85;
      if (next === 0) {
        setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
      } else {
        setMotionTab('exploded');
        setShowMotionPanel(true);
      }
      return next;
    });
  }, []);

  const handleExplodeSlider = useCallback((val: number) => {
    if (val > 0.01) {
      setViewMode('components');
      setSequencePlaying(false);
      setSequenceStep(null);
    }
    setExplodeAmount(val);
    if (val <= 0.005) {
      setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
    }
  }, []);

  const handleExplodeGroupChange = useCallback((id: ExplodeGroupId, val: number) => {
    setViewMode('components');
    setSequencePlaying(false);
    setSequenceStep(null);
    setExplodeGroupAmounts((prev) => ({ ...prev, [id]: val }));
  }, []);

  const handleExplodeAll = useCallback(() => {
    setViewMode('components');
    setSequencePlaying(false);
    setSequenceStep(null);
    setIsolatedPartId(null);
    setExplodeAmount(1);
    setExplodeGroupAmounts({
      frame: 1,
      rods: 1,
      panels: 1,
      shaft: 1,
      carousel: 1,
      gearbox: 1,
      hopper: 1,
      linkage: 1,
      unidentified: 1,
    });
  }, []);

  const handleReassembleAll = useCallback(() => {
    setSequencePlaying(false);
    setSequenceStep(null);
    setExplodeAmount(0);
    setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
  }, []);

  const handleHideAllSubsystems = useCallback(() => {
    setSequencePlaying(false);
    setSequenceStep(null);
    setIsolatedPartId(null);
    setViewMode('components');
    setVisibleSubsystems({
      frame: false,
      rods_panels: false,
      hopper: false,
      carousel: false,
      shaft: false,
      gearbox: false,
      linkage: false,
      unidentified: false,
    });
  }, []);

  const handleSelectSequenceStep = useCallback((step: number | null) => {
    setSequencePlaying(false);
    setIsolatedPartId(null);
    setViewMode('components');
    if (step !== null) {
      setExplodeAmount(0);
      setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
      setVisibleSubsystems(INITIAL_SUBSYSTEMS);
    }
    setSequenceStep(step);
  }, []);

  const handleToggleSequencePlay = useCallback(() => {
    setViewMode('components');
    setIsolatedPartId(null);
    setExplodeAmount(0);
    setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
    setVisibleSubsystems(INITIAL_SUBSYSTEMS);
    setSequencePlaying((prev) => {
      if (prev) return false;
      setSequenceStep((s) => (s === null || s >= 7 ? 1 : s));
      return true;
    });
  }, []);

  const handleStepSequencePrev = useCallback(() => {
    setSequencePlaying(false);
    setViewMode('components');
    setSequenceStep((prev) => (prev === null ? 7 : Math.max(1, prev - 1)));
  }, []);

  const handleStepSequenceNext = useCallback(() => {
    setSequencePlaying(false);
    setViewMode('components');
    setSequenceStep((prev) => (prev === null ? 1 : Math.min(7, prev + 1)));
  }, []);

  const handleToggleSubsystem = useCallback((id: WasteSorterSubsystemId) => {
    setViewMode('components');
    setIsolatedPartId(null);
    setVisibleSubsystems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const handleShowAllSubsystems = useCallback(() => {
    setViewMode('components');
    setIsolatedPartId(null);
    setSequencePlaying(false);
    setSequenceStep(null);
    setVisibleSubsystems(INITIAL_SUBSYSTEMS);
  }, []);

  const handleIsolateSubsystem = useCallback((id: WasteSorterSubsystemId) => {
    setViewMode('components');
    setIsolatedPartId(null);
    setSequencePlaying(false);
    setSequenceStep(null);
    setVisibleSubsystems({
      frame: id === 'frame',
      rods_panels: id === 'rods_panels',
      hopper: id === 'hopper',
      carousel: id === 'carousel',
      shaft: id === 'shaft',
      gearbox: id === 'gearbox',
      linkage: id === 'linkage',
      unidentified: id === 'unidentified',
    });
  }, []);

  const handleFocusPartFile = useCallback(
    (file: string, partId?: string) => {
      const targetPart =
        (partId ? allParts.find((p) => p.id === partId) : undefined) ??
        allParts.find((p) => p.file === file);
      if (!targetPart) return;
      if (WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(targetPart.file)) {
        setShellViewMode('external');
      }
      setHiddenFiles((prev) => (prev.includes(file) ? prev.filter((f) => f !== file) : prev));
      if (targetPart.subsystem) {
        setVisibleSubsystems((prev) =>
          prev[targetPart.subsystem!] ? prev : { ...prev, [targetPart.subsystem!]: true },
        );
      }
      setIsolatedPartId(null);
      setSequencePlaying(false);
      setSequenceStep(null);
      setViewMode('components');
      setSelectedPartId(targetPart.id);
      setShowInfoPanel(true);
      document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        canvasRef.current?.focusPart(targetPart.id);
      }, 120);
    },
    [allParts],
  );

  const handleIsolatePartFile = useCallback(
    (file: string, partId?: string) => {
      const targetPart =
        (partId ? allParts.find((p) => p.id === partId) : undefined) ??
        allParts.find((p) => p.file === file);
      if (!targetPart) return;
      if (WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(targetPart.file)) {
        setShellViewMode('external');
      }
      setHiddenFiles((prev) => (prev.includes(file) ? prev.filter((f) => f !== file) : prev));
      if (targetPart.subsystem) {
        setVisibleSubsystems((prev) =>
          prev[targetPart.subsystem!] ? prev : { ...prev, [targetPart.subsystem!]: true },
        );
      }
      setSequencePlaying(false);
      setSequenceStep(null);
      setViewMode('components');
      setIsolatedPartId(targetPart.id);
      setSelectedPartId(targetPart.id);
      setShowInfoPanel(true);
      document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        canvasRef.current?.focusPart(targetPart.id);
      }, 120);
    },
    [allParts],
  );

  const handleToggleFileVisibility = useCallback((file: string) => {
    setViewMode('components');
    setIsolatedPartId(null);
    setHiddenFiles((prev) =>
      prev.includes(file) ? prev.filter((f) => f !== file) : [...prev, file],
    );
  }, []);

  const handleReturnToCompleteAssembly = useCallback(() => {
    setSequencePlaying(false);
    setSequenceStep(null);
    setIsolatedPartId(null);
    setGhostedSurrounding(false);
    setSelectedPartId(null);
    setHiddenFiles([]);
    setVisibleSubsystems(INITIAL_SUBSYSTEMS);
    setExplodeAmount(0);
    setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
    setShellViewMode('external');
    setViewMode('components');
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      canvasRef.current?.resetView();
    }, 100);
  }, []);

  const handleSelectPart = useCallback(
    (partId: string | null) => {
      if (partId) {
        const targetPart = allParts.find((p) => p.id === partId);
        if (targetPart && WASTE_SORTER_ENCLOSURE_PANEL_FILES.has(targetPart.file)) {
          setShellViewMode('external');
        }
        if (targetPart?.subsystem) {
          setVisibleSubsystems((prev) =>
            prev[targetPart.subsystem!] ? prev : { ...prev, [targetPart.subsystem!]: true },
          );
        }
        setViewMode('components');
        setSelectedPartId(partId);
        canvasRef.current?.focusPart(partId);
      } else {
        setSelectedPartId(null);
      }
    },
    [allParts],
  );

  const handleToggleLabels = useCallback(() => {
    setShowLabels((prev) => {
      const next = !prev;
      if (next) setViewMode('components');
      return next;
    });
  }, []);

  const handleResetAll = useCallback(() => {
    setExplodeAmount(0);
    setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
    setIsolatedPartId(null);
    setGhostedSurrounding(false);
    setSequencePlaying(false);
    setSequenceStep(null);
    setInspectionConfig({
      measureMode: false,
      showEngineeringGrid: false,
      showAxes: false,
      sectionMode: 'off',
      sectionOffsetMm: 240,
      sectionAngleDeg: 45,
      sectionFlip: false,
      showSectionPlaneHelper: true,
    });
    setLastInspectPoint(null);
    setSelectedPartId(null);
    setHoveredPartId(null);
    setVisibleSubsystems(INITIAL_SUBSYSTEMS);
    setAutoRotate(false);
    setShowLabels(false);
    setMotionPlaying(false);
    setMotionHasStarted(false);
    setShellViewMode('external');
    setViewMode('components');
    canvasRef.current?.clearMeasurement();
    canvasRef.current?.resetMotion();
    canvasRef.current?.resetView();
  }, []);

  const handleTogglePlayMotion = useCallback(() => {
    setViewMode('components');
    setMotionPlaying((prev) => {
      const next = !prev;
      if (next) setMotionHasStarted(true);
      return next;
    });
  }, []);

  const handleResetMotion = useCallback(() => {
    setMotionPlaying(false);
    setMotionHasStarted(false);
    canvasRef.current?.resetMotion();
  }, []);

  const handleStepForward = useCallback(() => {
    setViewMode('components');
    setMotionPlaying(false);
    setMotionHasStarted(true);
    canvasRef.current?.stepMotionForward();
  }, []);

  const handleStepBackward = useCallback(() => {
    setViewMode('components');
    setMotionPlaying(false);
    setMotionHasStarted(true);
    canvasRef.current?.stepMotionBackward();
  }, []);

  const handleMoveToBin = useCallback((binIdx: number) => {
    setViewMode('components');
    setMotionPlaying(false);
    setMotionHasStarted(true);
    canvasRef.current?.moveCarouselToBin(binIdx);
  }, []);

  const handleOpenTrapdoor = useCallback(() => {
    setViewMode('components');
    setMotionPlaying(false);
    setMotionHasStarted(true);
    canvasRef.current?.setTrapdoorTarget(1);
  }, []);

  const handleCloseTrapdoor = useCallback(() => {
    setViewMode('components');
    setMotionPlaying(false);
    canvasRef.current?.setTrapdoorTarget(0);
  }, []);

  const handleSimEvent = useCallback((event: SimulatorEvent) => {
    setSimEvents((prev) => [event, ...prev].slice(0, 60));
  }, []);

  const handleSelectSampleShape = useCallback((shape: SampleObjectShape) => {
    setSampleShape(shape);
    canvasRef.current?.setSampleObjectShape(shape);
  }, []);

  const handleStartOperatingCycle = useCallback(() => {
    setViewMode('components');
    setMotionPlaying(false);
    setMotionHasStarted(true);
    setDropEnabled(true);
    setShaftCarouselEnabled(true);
    setTrapdoorEnabled(true);
    canvasRef.current?.startOperatingCycle(selectedBinIndex, sampleShape);
    if (!isFullscreen && viewerWrapRef.current) {
      viewerWrapRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isFullscreen, sampleShape, selectedBinIndex]);

  const handlePauseOperatingCycle = useCallback(() => {
    canvasRef.current?.pauseOperatingCycle();
  }, []);

  const handleResumeOperatingCycle = useCallback(() => {
    canvasRef.current?.resumeOperatingCycle();
  }, []);

  const handleEmergencyStopSimulation = useCallback(() => {
    setMotionPlaying(false);
    canvasRef.current?.emergencyStopSimulation();
  }, []);

  const handleTriggerDrop = useCallback(() => {
    setViewMode('components');
    setDropEnabled(true);
    setMotionHasStarted(true);
    canvasRef.current?.triggerWasteDrop();
  }, []);

  // --- 9-Stop Guided Engineering Tour ---
  const applyTourStop = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(WASTE_SORTER_TOUR_STOPS.length - 1, index));
      const stop = WASTE_SORTER_TOUR_STOPS[clamped];
      if (!stop) return;
      setTourIndex(clamped);
      setTourPaused(false);
      setShellViewMode('external');
      setViewMode('components');
      setAutoRotate(false);
      setIsolatedPartId(null);
      setGhostedSurrounding(false);
      setSequencePlaying(false);
      setSequenceStep(null);
      setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
      setExplodeAmount(stop.explodeAmount);
      if (stop.subsystemFocus) {
        setVisibleSubsystems({
          frame: stop.subsystemFocus === 'frame',
          rods_panels: stop.subsystemFocus === 'rods_panels',
          hopper: stop.subsystemFocus === 'hopper',
          carousel: stop.subsystemFocus === 'carousel',
          shaft: stop.subsystemFocus === 'shaft',
          gearbox: stop.subsystemFocus === 'gearbox',
          linkage: stop.subsystemFocus === 'linkage',
          unidentified: stop.subsystemFocus === 'unidentified',
        });
      } else {
        setVisibleSubsystems(INITIAL_SUBSYSTEMS);
      }
      setSelectedPartId(stop.highlightPartId);
      if (stop.cameraPreset === 'fit') {
        canvasRef.current?.fitToScreen();
      } else if (stop.cameraPreset === 'iso') {
        canvasRef.current?.resetView();
      } else {
        canvasRef.current?.setCameraPreset(stop.cameraPreset);
      }
    },
    [],
  );

  const handleStartTour = useCallback(() => {
    setInspectionConfig((prev) => (prev.measureMode ? { ...prev, measureMode: false } : prev));
    applyTourStop(0);
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [applyTourStop]);

  const handleTourNext = useCallback(() => {
    if (tourIndex === null) return;
    const next = Math.min(WASTE_SORTER_TOUR_STOPS.length - 1, tourIndex + 1);
    applyTourStop(next);
  }, [applyTourStop, tourIndex]);

  const handleTourPrev = useCallback(() => {
    if (tourIndex === null) return;
    const next = Math.max(0, tourIndex - 1);
    applyTourStop(next);
  }, [applyTourStop, tourIndex]);

  const handleTourPause = useCallback(() => {
    setTourPaused(true);
  }, []);

  const handleTourResume = useCallback(() => {
    setTourPaused(false);
  }, []);

  const handleTourExit = useCallback(() => {
    setTourIndex(null);
    setTourPaused(false);
    setExplodeAmount(0);
    setExplodeGroupAmounts(INITIAL_EXPLODE_GROUPS);
    setIsolatedPartId(null);
    setGhostedSurrounding(false);
    setShellViewMode('external');
    setVisibleSubsystems(INITIAL_SUBSYSTEMS);
    setSelectedPartId(null);
    canvasRef.current?.resetView();
  }, []);

  // --- Fullscreen Toggle (Native API with CSS fallback) ---
  const handleToggleFullscreen = useCallback(async () => {
    const el = viewerWrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else if (!isFullscreen && typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        setIsFullscreen((v) => !v);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === viewerWrapRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // --- Publish live simulation state & register imperative controls to Engineering Control Dashboard ---
  useEffect(() => {
    simCtx?.publishSnapshot({
      telemetry: motionTelemetry,
      events: simEvents,
      loadStatus,
      visibleSubsystems,
      gearTrainEnabled,
      shaftCarouselEnabled,
      trapdoorEnabled,
      selectedBinIndex,
      sampleShape,
      indexStepDeg,
      trapdoorLimitDeg,
      selectedPartId,
      isolatedPartId,
      hiddenFiles,
      fallbackActive,
      sceneConnected: isLoaded && !fallbackActive,
    });
  }, [
    fallbackActive,
    gearTrainEnabled,
    hiddenFiles,
    indexStepDeg,
    isLoaded,
    isolatedPartId,
    loadStatus,
    motionTelemetry,
    sampleShape,
    selectedBinIndex,
    selectedPartId,
    shaftCarouselEnabled,
    simCtx,
    simEvents,
    trapdoorEnabled,
    trapdoorLimitDeg,
    visibleSubsystems,
  ]);

  useEffect(() => {
    if (!simCtx) return;
    simCtx.registerActions({
      startSimulation: handleStartOperatingCycle,
      pauseSimulation: handlePauseOperatingCycle,
      resumeSimulation: handleResumeOperatingCycle,
      stopSimulation: handleEmergencyStopSimulation,
      resetSimulation: handleResetMotion,
      openTrapdoorManual: handleOpenTrapdoor,
      closeTrapdoorManual: handleCloseTrapdoor,
      rotateCarouselToBin: handleMoveToBin,
      stepCarouselForward: handleStepForward,
      stepCarouselBackward: handleStepBackward,
      toggleGearAnimation: () => setGearTrainEnabled((v) => !v),
      toggleSubsystemVisibility: handleToggleSubsystem,
      showAllSubsystems: handleShowAllSubsystems,
      selectDestinationBin: setSelectedBinIndex,
      selectSampleShape: handleSelectSampleShape,
      clearEvents: () => setSimEvents([]),
      jumpToViewer: () => {
        document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      focusPartFile: handleFocusPartFile,
      isolatePartFile: handleIsolatePartFile,
      toggleFileVisibility: handleToggleFileVisibility,
      returnToCompleteAssembly: handleReturnToCompleteAssembly,
    });
    return () => simCtx.registerActions(null);
  }, [
    handleCloseTrapdoor,
    handleEmergencyStopSimulation,
    handleFocusPartFile,
    handleIsolatePartFile,
    handleMoveToBin,
    handleOpenTrapdoor,
    handlePauseOperatingCycle,
    handleResetMotion,
    handleResumeOperatingCycle,
    handleReturnToCompleteAssembly,
    handleSelectSampleShape,
    handleShowAllSubsystems,
    handleStartOperatingCycle,
    handleStepBackward,
    handleStepForward,
    handleToggleFileVisibility,
    handleToggleSubsystem,
    simCtx,
  ]);

  // --- Global Keyboard Shortcuts (Space, R, E, H, Escape) ---
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === ' ') {
        const stage = motionTelemetry.cycleStage;
        const cycleActive =
          stage === 'waste_input' ||
          stage === 'inspection' ||
          stage === 'classification' ||
          stage === 'positioning' ||
          stage === 'discharge';
        const sectionEl = document.getElementById('platform');
        const rect = sectionEl?.getBoundingClientRect();
        const inView = Boolean(rect && rect.top < window.innerHeight && rect.bottom > 0);
        if (cycleActive || stage === 'paused' || inView) {
          e.preventDefault();
          if (cycleActive) {
            handlePauseOperatingCycle();
          } else if (stage === 'paused') {
            handleResumeOperatingCycle();
          } else {
            handleTogglePlayMotion();
          }
        }
        return;
      }

      if (key === 'r' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        canvasRef.current?.resetView();
        return;
      }

      if (key === 'e' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        handleToggleExplode();
        return;
      }

      if (key === 'h' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setShowInfoPanel((v) => !v);
        return;
      }

      if (e.key === 'Escape') {
        if (isFullscreen) {
          void handleToggleFullscreen();
        } else if (tourIndex !== null) {
          handleTourExit();
        } else if (inspectionConfig.measureMode) {
          setInspectionConfig((prev) => ({ ...prev, measureMode: false }));
        } else if (isolatedPartId !== null) {
          setIsolatedPartId(null);
        } else if (selectedPartId !== null) {
          setSelectedPartId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handlePauseOperatingCycle,
    handleResumeOperatingCycle,
    handleToggleExplode,
    handleToggleFullscreen,
    handleTogglePlayMotion,
    handleTourExit,
    inspectionConfig.measureMode,
    isFullscreen,
    isolatedPartId,
    motionTelemetry.cycleStage,
    selectedPartId,
    tourIndex,
  ]);

  const totalTriangles = useMemo(
    () =>
      Object.values(loadStatus.triangleCounts).reduce((acc, n) => acc + n, 0),
    [loadStatus.triangleCounts],
  );

  return (
    <section
      id="platform"
      aria-label="Original STL CAD viewer for the Hexagonal Waste Separator System"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16 space-y-unit-5"
    >
      <RevealBlock yOffset={10}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5">
          {/* Header Row */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                03 · ORIGINAL CAD STL VIEWER · 24 BINARY STL FILES
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Hexagonal Waste Separator — Verified STL Assembly
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Direct browser rendering of the original CAD geometry ({WASTE_SORTER_VERIFIED_FACTS.widthXmm.toFixed(0)} × {WASTE_SORTER_VERIFIED_FACTS.widthYmm.toFixed(2)} × {WASTE_SORTER_VERIFIED_FACTS.heightZmm.toFixed(0)} mm, Z-up, millimeter units). Toggle between the combined <span className="font-mono text-primary-text">assembly_preview.stl</span> mesh and all 23 individual part files (50 placed instances).
              </p>
            </div>

            {/* Mode Switcher + Guided Tour + Presentation Mode */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 shrink-0 w-full lg:w-auto">
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  disabled={fallbackActive}
                  onClick={tourIndex !== null ? handleTourExit : handleStartTour}
                  title={tourIndex !== null ? 'Exit Guided Engineering Tour (Esc)' : 'Start 9-stop guided engineering tour'}
                  className={`h-9 px-3 rounded-md border font-mono text-[11px] sm:text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-40 ${
                    tourIndex !== null
                      ? 'bg-primary/15 text-primary border-primary/60'
                      : 'bg-primary-background text-primary border-primary/45 hover:bg-primary/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {tourIndex !== null ? 'close' : 'route'}
                  </span>
                  <span className="truncate">{tourIndex !== null ? 'Exit Tour' : 'Guided Tour'}</span>
                </button>
                <button
                  type="button"
                  disabled={fallbackActive}
                  onClick={() => void handleToggleFullscreen()}
                  title={isFullscreen ? 'Exit Presentation Mode (Esc)' : 'Open distraction-free Presentation Mode'}
                  className={`h-9 px-3 rounded-md border font-mono text-[11px] sm:text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-40 ${
                    isFullscreen
                      ? 'bg-primary text-primary-background border-primary font-medium'
                      : 'bg-elevated-surface text-primary-text border-white/[0.14] hover:border-primary/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {isFullscreen ? 'fullscreen_exit' : 'present_to_all'}
                  </span>
                  <span className="truncate">{isFullscreen ? 'Exit Present' : 'Present Mode'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-md p-1 bg-primary-background border border-white/[0.08]">
                <button
                  type="button"
                  title="Show combined assembly_preview.stl mesh"
                  onClick={() => handleSwitchMode('assembly')}
                  className={`h-9 px-2 sm:px-3.5 rounded-sm font-mono text-[11px] sm:text-label-sm transition-colors truncate ${
                    viewMode === 'assembly'
                      ? 'bg-primary text-primary-background font-medium'
                      : 'text-secondary-text hover:text-primary-text'
                  }`}
                >
                  Assembly<span className="hidden sm:inline"> Preview</span>
                </button>
                <button
                  type="button"
                  title="Show all 50 placed individual STL part instances"
                  onClick={() => handleSwitchMode('components')}
                  className={`h-9 px-2 sm:px-3.5 rounded-sm font-mono text-[11px] sm:text-label-sm transition-colors whitespace-nowrap ${
                    viewMode === 'components'
                      ? 'bg-primary text-primary-background font-medium'
                      : 'text-secondary-text hover:text-primary-text'
                  }`}
                >
                  <span className="sm:hidden">Parts (50)</span>
                  <span className="hidden sm:inline">Individual Parts (50)</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main 12-Column Layout: 3D STL Viewport + Verified Component Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-start">
            {/* Left Columns: 3D CAD Viewport + Bottom Controls */}
            <div className={`${showInfoPanel ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-unit-3 transition-all`}>
              <div
                ref={viewerWrapRef}
                className={`relative w-full overflow-hidden select-none bg-primary-background border border-white/[0.08] ${
                  isFullscreen
                    ? 'fixed inset-0 z-50 h-screen w-screen rounded-none'
                    : 'h-[clamp(340px,58svh,460px)] sm:h-[500px] lg:h-[580px] rounded-lg'
                } ${
                  fallbackActive ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {!webglUnavailable ? (
                  <WasteSorterStlCanvas
                    ref={canvasRef}
                    viewMode={viewMode}
                    shellViewMode={shellViewMode}
                    explodeAmount={explodeAmount}
                    explodeGroupAmounts={explodeGroupAmounts}
                    isolatedPartId={isolatedPartId}
                    ghostedSurrounding={ghostedSurrounding}
                    assemblySequenceStep={sequenceStep}
                    inspectionConfig={inspectionConfig}
                    autoRotate={autoRotate}
                    reducedMotionOverride={reducedMotionMode}
                    visibleSubsystems={visibleSubsystems}
                    hiddenFiles={hiddenFiles}
                    selectedPartId={selectedPartId}
                    hoveredPartId={hoveredPartId}
                    allowWheelZoom={true}
                    allowPan={true}
                    allowTouchDrag={true}
                    allowSelection={true}
                    labelPartIds={LABEL_PART_IDS}
                    motionConfig={motionConfig}
                    onMotionTelemetry={setMotionTelemetry}
                    onSimEvent={handleSimEvent}
                    onMeasurementChange={setMeasurement}
                    onInspectPoint={setLastInspectPoint}
                    onSelectPart={handleSelectPart}
                    onHoverPart={setHoveredPartId}
                    onProjectLabels={handleProjectLabels}
                    onAngleChange={handleAngleChange}
                    onDraggingChange={setDragging}
                    onLoadStatus={setLoadStatus}
                    onWebGLUnavailable={() => setWebglUnavailable(true)}
                    onContextLostChange={setContextLost}
                  />
                ) : null}

                {/* Static Fallback when WebGL or all STL files fail */}
                {fallbackActive ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-background p-6 text-center">
                    <ImageRevealFrame className="w-full h-full max-w-md max-h-[340px]">
                      <ResilientImage
                        src={STRATA_IMAGES.core3dStage}
                        alt="Hexagonal Waste Separator System fallback preview"
                        draggable={false}
                        className="w-full h-full object-contain opacity-85"
                        fallbackLabel="CAD STL VIEWER UNAVAILABLE"
                      />
                    </ImageRevealFrame>
                    <p className="mt-3 font-mono text-label-sm text-secondary-text">
                      {loadStatus.phase === 'error'
                        ? 'Unable to load STL files from /models/. Check server availability.'
                        : 'WebGL rendering is unavailable on this browser.'}
                    </p>
                  </div>
                ) : null}

                {/* Projected Labels for Verified Components Only */}
                <div
                  aria-hidden={!showPins}
                  className="pointer-events-none absolute inset-0 z-[18]"
                >
                  {LABEL_PART_IDS.map((partId) => {
                    const part = STL_MODEL_MANIFEST['waste-sorter'].parts.find((p) => p.id === partId);
                    if (!part) return null;
                    const isSelected = selectedPartId === part.id;
                    const isUnidentified = part.status === 'UNIDENTIFIED ROLE';
                    return (
                      <button
                        key={partId}
                        ref={(el) => {
                          pinElsRef.current[partId] = el;
                        }}
                        type="button"
                        tabIndex={showPins ? 0 : -1}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectPart(partId);
                        }}
                        style={{ opacity: 0, pointerEvents: 'none' }}
                        className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-[10px] whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'bg-primary text-primary-background border-primary font-medium'
                            : isUnidentified
                              ? 'bg-[#1f1714]/95 text-[#e6b3a0] border-[#c4836e]/60 hover:border-[#c4836e]'
                              : 'bg-secondary-background/95 text-primary-text border-white/[0.16] hover:border-primary/60'
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: isSelected
                              ? '#08090d'
                              : isUnidentified
                                ? '#c4836e'
                                : '#46b980',
                          }}
                        />
                        <span>{part.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live STL Loading Progress Overlay */}
                <AnimatePresence>
                  {loadStatus.phase === 'loading' && !webglUnavailable ? (
                    <motion.div
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.24, ease: STRATA_EASE_ENTER }}
                      aria-live="polite"
                      className="pointer-events-none absolute inset-0 z-25 flex flex-col items-center justify-center gap-3 bg-primary-background/95 px-6 text-center"
                    >
                      <div className="w-8 h-8 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
                      <div className="space-y-1">
                        <p className="font-mono text-label-sm uppercase text-primary tabular-nums">
                          Loading original STL files · {loadStatus.loadedCount} / {loadStatus.totalCount}
                        </p>
                        {loadStatus.currentFile ? (
                          <p className="font-mono text-[11px] text-secondary-text">
                            {loadStatus.currentFile}
                          </p>
                        ) : null}
                      </div>
                      <div className="w-56 h-1.5 rounded-full bg-elevated-surface overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-150"
                          style={{
                            width: `${Math.round(
                              (loadStatus.loadedCount / Math.max(1, loadStatus.totalCount)) * 100,
                            )}%`,
                          }}
                        />
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                {/* Top-Left Readout: Dimensions & Source */}
                <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex flex-wrap items-center gap-3 px-3 py-2 rounded-md bg-secondary-background/95 border border-white/[0.08]">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] uppercase text-secondary-text">
                      CAD Envelope (mm)
                    </span>
                    <span className="font-mono text-label-sm text-primary-text tabular-nums">
                      {loadStatus.cadSizeMm.x.toFixed(0)} × {loadStatus.cadSizeMm.y.toFixed(2)} × {loadStatus.cadSizeMm.z.toFixed(0)}
                    </span>
                  </div>
                  <div className="w-px h-6 bg-white/[0.08] hidden sm:block" />
                  <div className="hidden sm:flex flex-col">
                    <span className="font-mono text-[10px] uppercase text-secondary-text">
                      Orbit
                    </span>
                    <span
                      ref={angleTextRef}
                      className="font-mono text-label-sm text-primary tabular-nums"
                    >
                      038°
                    </span>
                  </div>
                  <div className="w-px h-6 bg-white/[0.08] hidden md:block" />
                  <div className="hidden md:flex flex-col">
                    <span className="font-mono text-[10px] uppercase text-secondary-text">
                      Mode
                    </span>
                    <span className="font-mono text-label-sm text-primary-text">
                      {viewMode === 'assembly'
                        ? 'assembly_preview.stl'
                        : explodeAmount > 0.02
                          ? `${shellViewMode === 'internal' ? 'Internal · ' : ''}Exploded ${Math.round(explodeAmount * 100)}%`
                          : shellViewMode === 'internal'
                            ? 'Internal View · Panels Hidden'
                            : 'External View · 50 STL Instances'}
                    </span>
                  </div>
                </div>

                {/* Top-Right Hover Readout or Partial Load Warning */}
                {loadStatus.phase === 'partial' && loadStatus.errors.length > 0 ? (
                  <div className="absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-md bg-[#2a1d14] border border-[#c98b5b]/60 font-mono text-[11px] text-[#f0c7a4]">
                    {loadStatus.errors.length} STL file(s) failed
                  </div>
                ) : hoveredPart ? (
                  <div className="pointer-events-none absolute top-3 right-3 z-20 max-w-[230px] px-2.5 py-1.5 rounded-md bg-secondary-background/95 border border-primary/45">
                    <span className="font-mono text-[10px] text-primary block truncate">
                      {hoveredPart.file}
                    </span>
                    <span className="font-body text-[12px] text-primary-text block truncate leading-tight">
                      {hoveredPart.label}
                    </span>
                  </div>
                ) : null}

                {/* Bottom-Left Controls Hint */}
                {!isFullscreen ? (
                  <div className="hidden sm:block pointer-events-none absolute bottom-3 left-3 z-20 max-w-[calc(100%-156px)] px-2.5 py-1.5 rounded-md bg-secondary-background/95 border border-white/[0.08]">
                    <span className="font-mono text-[11px] text-secondary-text block truncate">
                      {isMobile
                        ? 'Drag orbit · 2-finger pan/zoom · Tap part'
                        : 'Drag orbit · Right-drag pan · Scroll zoom · Click part / empty space'}
                    </span>
                  </div>
                ) : null}

                {/* Compact Floating Presenter Dock (Fullscreen / Presentation Mode) */}
                {isFullscreen && !fallbackActive ? (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-1.5 max-w-[calc(100%-1.5rem)] px-2.5 py-1.5 rounded-lg bg-secondary-background/95 border border-white/[0.14] backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() =>
                        setShellViewMode((m) => (m === 'external' ? 'internal' : 'external'))
                      }
                      className="h-8 px-2.5 rounded border border-primary/45 bg-primary/10 text-primary font-mono text-[10px] whitespace-nowrap"
                    >
                      {shellViewMode === 'external' ? 'Internal View' : 'External View'}
                    </button>
                    <button
                      type="button"
                      onClick={handleStartOperatingCycle}
                      className="h-8 px-2.5 rounded border border-primary bg-primary text-primary-background font-mono text-[10px] font-medium whitespace-nowrap"
                    >
                      Run Cycle (Bin {selectedBinIndex + 1})
                    </button>
                    <button
                      type="button"
                      onClick={() => canvasRef.current?.setCameraPreset('front')}
                      className="h-8 px-2 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[10px]"
                    >
                      Front
                    </button>
                    <button
                      type="button"
                      onClick={() => canvasRef.current?.setCameraPreset('left')}
                      className="h-8 px-2 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[10px]"
                    >
                      Side
                    </button>
                    <button
                      type="button"
                      onClick={() => canvasRef.current?.setCameraPreset('top')}
                      className="h-8 px-2 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[10px]"
                    >
                      Top
                    </button>
                    <button
                      type="button"
                      onClick={() => canvasRef.current?.resetView()}
                      className="h-8 px-2 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[10px]"
                    >
                      Iso
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleFullscreen()}
                      className="h-8 px-2.5 rounded border border-white/[0.16] bg-primary-background text-primary-text font-mono text-[10px]"
                    >
                      Exit
                    </button>
                  </div>
                ) : null}

                {/* Bottom-Right Quick Zoom & Fullscreen Controls */}
                <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 p-1 rounded-md bg-elevated-surface border border-white/[0.08]">
                  <button
                    type="button"
                    disabled={fallbackActive}
                    onClick={() => canvasRef.current?.zoomIn()}
                    title="Zoom in"
                    aria-label="Zoom in CAD viewer"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-secondary-text hover:text-primary-text hover:bg-white/[0.07] disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      add
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={fallbackActive}
                    onClick={() => canvasRef.current?.zoomOut()}
                    title="Zoom out"
                    aria-label="Zoom out CAD viewer"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-secondary-text hover:text-primary-text hover:bg-white/[0.07] disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <div className="w-px h-5 bg-white/[0.1] mx-0.5" />
                  <button
                    type="button"
                    disabled={fallbackActive}
                    onClick={() => void handleToggleFullscreen()}
                    title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen 3D viewer'}
                    aria-label={isFullscreen ? 'Exit fullscreen CAD viewer' : 'Enter fullscreen CAD viewer'}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-sm text-secondary-text hover:text-primary-text hover:bg-white/[0.07] disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                    </span>
                  </button>
                </div>

                {/* Guided Engineering Tour Card Overlay (Desktop) */}
                {tourIndex !== null ? (
                  <div className="hidden md:block absolute top-16 right-3 z-25 w-[330px] max-w-[42vw]">
                    <WasteSorterGuidedTourCard
                      tourIndex={tourIndex}
                      tourPaused={tourPaused}
                      onPrev={handleTourPrev}
                      onNext={handleTourNext}
                      onPause={handleTourPause}
                      onResume={handleTourResume}
                      onSkip={handleTourExit}
                      onExit={handleTourExit}
                    />
                  </div>
                ) : null}
              </div>

              {/* Guided Engineering Tour Card (Mobile stacked below viewport) */}
              {tourIndex !== null ? (
                <div className="md:hidden">
                  <WasteSorterGuidedTourCard
                    tourIndex={tourIndex}
                    tourPaused={tourPaused}
                    onPrev={handleTourPrev}
                    onNext={handleTourNext}
                    onPause={handleTourPause}
                    onResume={handleTourResume}
                    onSkip={handleTourExit}
                    onExit={handleTourExit}
                  />
                </div>
              ) : null}

              {/* Consolidated CAD Toolbar (Camera Presets, Auto-Rotate, Labels, Explode Slider) */}
              <div className="rounded-md bg-primary-background border border-white/[0.08] p-unit-3 space-y-unit-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CAMERA_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={fallbackActive}
                        onClick={() => {
                          if (preset.id === 'iso') {
                            canvasRef.current?.resetView();
                          } else if (preset.id === 'fit') {
                            canvasRef.current?.fitToScreen();
                          } else {
                            canvasRef.current?.setCameraPreset(preset.id);
                          }
                        }}
                        title={
                          preset.id === 'iso'
                            ? 'Reset camera view (R)'
                            : preset.id === 'fit'
                              ? 'Fit entire assembly to viewport'
                              : `Switch to ${preset.label} camera view`
                        }
                        className={`h-8 px-2.5 rounded border font-mono text-[11px] transition-colors disabled:opacity-40 ${
                          preset.id === 'fit'
                            ? 'border-primary/45 bg-primary/[0.08] text-primary hover:bg-primary/[0.16]'
                            : 'border-white/[0.1] bg-elevated-surface text-secondary-text hover:text-primary-text hover:border-primary/45'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <div
                      role="group"
                      aria-label="Waste sorter shell view"
                      className="inline-flex h-8 rounded border border-white/[0.12] bg-elevated-surface p-0.5"
                    >
                      <button
                        type="button"
                        disabled={fallbackActive}
                        aria-pressed={shellViewMode === 'external'}
                        title="Show complete external enclosure panels"
                        onClick={() => handleSetShellViewMode('external')}
                        className={`px-2.5 rounded-xs font-mono text-[11px] transition-colors whitespace-nowrap disabled:opacity-40 ${
                          shellViewMode === 'external'
                            ? 'bg-primary text-primary-background font-medium'
                            : 'text-secondary-text hover:text-primary-text'
                        }`}
                      >
                        External View
                      </button>
                      <button
                        type="button"
                        disabled={fallbackActive}
                        aria-pressed={viewMode === 'components' && shellViewMode === 'internal'}
                        title="Hide outer enclosure panels to inspect internal hopper, trapdoor, carousel, and gear train"
                        onClick={() => handleSetShellViewMode('internal')}
                        className={`px-2.5 rounded-xs font-mono text-[11px] transition-colors whitespace-nowrap disabled:opacity-40 ${
                          viewMode === 'components' && shellViewMode === 'internal'
                            ? 'bg-primary text-primary-background font-medium'
                            : 'text-secondary-text hover:text-primary-text'
                        }`}
                      >
                        Internal View
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      aria-pressed={autoRotate}
                      title="Toggle slow camera auto-rotation"
                      onClick={() => setAutoRotate((prev) => !prev)}
                      className={`h-8 px-2.5 rounded border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 ${
                        autoRotate
                          ? 'bg-primary text-primary-background border-primary font-medium'
                          : 'bg-elevated-surface text-primary-text border-white/[0.12] hover:border-primary/45'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        {autoRotate ? 'pause' : 'rotate_right'}
                      </span>
                      <span>Auto-Rotate</span>
                    </button>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      aria-pressed={showLabels}
                      title="Toggle 3D projected component labels"
                      onClick={handleToggleLabels}
                      className={`h-8 px-2.5 rounded border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 ${
                        showLabels
                          ? 'bg-primary/15 text-primary border-primary/50'
                          : 'bg-elevated-surface text-secondary-text border-white/[0.12] hover:text-primary-text'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        label
                      </span>
                      <span>Labels</span>
                    </button>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      aria-pressed={reducedMotionMode}
                      title="Toggle reduced motion (snap camera and mechanisms without damping)"
                      onClick={() => setReducedMotionMode((v) => !v)}
                      className={`h-8 px-2.5 rounded border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 ${
                        reducedMotionMode
                          ? 'bg-primary/15 text-primary border-primary/50'
                          : 'bg-elevated-surface text-secondary-text border-white/[0.12] hover:text-primary-text'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        motion_photos_off
                      </span>
                      <span className="hidden sm:inline">Reduced Motion</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={showInfoPanel}
                      title="Show or hide component info side panel (H)"
                      onClick={() => setShowInfoPanel((v) => !v)}
                      className={`h-8 px-2.5 rounded border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors ${
                        showInfoPanel
                          ? 'bg-elevated-surface text-primary-text border-white/[0.16] hover:border-primary/45'
                          : 'bg-primary/15 text-primary border-primary/50'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        {showInfoPanel ? 'dock_to_left' : 'dock_to_right'}
                      </span>
                      <span className="hidden sm:inline">{showInfoPanel ? 'Hide Panel' : 'Info Panel'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      aria-pressed={explodeAmount > 0.05}
                      title="Toggle exploded assembly view (E)"
                      onClick={handleToggleExplode}
                      className={`h-8 px-3 rounded border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 ${
                        explodeAmount > 0.05
                          ? 'bg-primary text-primary-background border-primary font-medium'
                          : 'bg-elevated-surface text-primary-text border-white/[0.12] hover:border-primary/45'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        {explodeAmount > 0.05 ? 'compress' : 'layers'}
                      </span>
                      <span>{explodeAmount > 0.05 ? 'Reassemble' : 'Explode View'}</span>
                    </button>
                  </div>
                </div>
                <div className="hidden md:flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-secondary-text">
                  <span>Shortcuts:</span>
                  <span><kbd className="px-1 py-0.5 rounded bg-elevated-surface border border-white/[0.12] text-primary-text">Space</kbd> Pause/Resume</span>
                  <span><kbd className="px-1 py-0.5 rounded bg-elevated-surface border border-white/[0.12] text-primary-text">R</kbd> Reset view</span>
                  <span><kbd className="px-1 py-0.5 rounded bg-elevated-surface border border-white/[0.12] text-primary-text">E</kbd> Explode</span>
                  <span><kbd className="px-1 py-0.5 rounded bg-elevated-surface border border-white/[0.12] text-primary-text">H</kbd> Info panel</span>
                  <span><kbd className="px-1 py-0.5 rounded bg-elevated-surface border border-white/[0.12] text-primary-text">Esc</kbd> Exit mode</span>
                </div>

                {/* Exploded-View Slider */}
                <div className="flex items-center gap-3 pt-2 border-t border-white/[0.06]">
                  <label
                    htmlFor="ws-explode-slider"
                    className="font-mono text-[11px] uppercase text-secondary-text whitespace-nowrap"
                  >
                    Explode
                  </label>
                  <input
                    id="ws-explode-slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explodeAmount}
                    disabled={fallbackActive}
                    onChange={(e) => handleExplodeSlider(Number.parseFloat(e.target.value))}
                    className="flex-1 accent-[#46b980] cursor-pointer disabled:opacity-40"
                  />
                  <span className="font-mono text-[11px] text-primary tabular-nums w-10 text-right">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </div>

                {/* Subsystem Visibility Toggles */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/[0.06]">
                  <span className="font-mono text-[10px] uppercase text-secondary-text mr-1">
                    Subsystems:
                  </span>
                  {WASTE_SORTER_SUBSYSTEMS.map((sub) => {
                    const active = visibleSubsystems[sub.id];
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        title={sub.label}
                        aria-pressed={active}
                        onClick={() => handleToggleSubsystem(sub.id)}
                        className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded border font-mono text-[10px] transition-colors ${
                          active
                            ? 'bg-primary/[0.1] border-primary/45 text-primary-text'
                            : 'bg-elevated-surface/50 border-white/[0.08] text-secondary-text line-through opacity-60'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: sub.color }}
                        />
                        <span>{sub.shortLabel}</span>
                      </button>
                    );
                  })}
                  {!Object.values(visibleSubsystems).every(Boolean) ? (
                    <button
                      type="button"
                      onClick={handleShowAllSubsystems}
                      className="h-7 px-2 rounded border border-white/[0.14] bg-elevated-surface font-mono text-[10px] text-primary hover:border-primary/50"
                    >
                      Show All
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="ml-auto h-7 px-2 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text font-mono text-[10px]"
                  >
                    Reset All
                  </button>
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Collapsible Active Component Details + Verified STL Part Browser */}
            {showInfoPanel ? (
            <div className="lg:col-span-4 flex flex-col gap-unit-4">
              {/* Active Part Details: Verified STL vs Unknown / Not in Repo */}
              <div className="rounded-md bg-elevated-surface border border-white/[0.08] p-unit-4 space-y-3">
                {selectedPart ? (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block font-mono text-[10px] uppercase px-1.5 py-0.5 rounded border mb-1.5 ${
                            selectedPart.status === 'UNIDENTIFIED ROLE'
                              ? 'text-[#e6b3a0] border-[#c4836e]/50 bg-[#c4836e]/10'
                              : 'text-primary border-primary/40 bg-primary/10'
                          }`}
                        >
                          {selectedPart.status ?? 'VERIFIED CAD'}
                        </span>
                        <h3 className="font-headline text-title-md text-primary-text leading-snug">
                          {selectedPart.label}
                        </h3>
                        {selectedPart.subsystem ? (
                          <span className="font-mono text-[10px] text-secondary-text block mt-0.5">
                            {subsystemMap.get(selectedPart.subsystem)?.label ?? selectedPart.subsystem}
                          </span>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedPartId(null)}
                        aria-label="Clear selected component"
                        className="w-7 h-7 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text inline-flex items-center justify-center shrink-0"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>

                    {/* Verified STL Measurements */}
                    <div className="rounded bg-primary-background/70 border border-primary/20 p-2.5 space-y-1.5">
                      <span className="font-mono text-[10px] uppercase text-primary block">
                        Verified STL Data
                      </span>
                      <dl className="grid grid-cols-1 gap-1 text-[11px] font-mono">
                        <div className="flex justify-between gap-2">
                          <dt className="text-secondary-text">STL File</dt>
                          <dd className="text-primary-text truncate">{selectedPart.file}</dd>
                        </div>
                        {selectedPart.verifiedDims ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-secondary-text">Dimensions</dt>
                            <dd className="text-primary-text tabular-nums text-right">
                              {selectedPart.verifiedDims}
                            </dd>
                          </div>
                        ) : null}
                        {loadStatus.fileDimsMm[selectedPart.file] ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-secondary-text">STL Mesh BBox</dt>
                            <dd className="text-primary-text tabular-nums text-right">
                              {loadStatus.fileDimsMm[selectedPart.file].x.toFixed(2)} ×{' '}
                              {loadStatus.fileDimsMm[selectedPart.file].y.toFixed(2)} ×{' '}
                              {loadStatus.fileDimsMm[selectedPart.file].z.toFixed(2)} mm
                            </dd>
                          </div>
                        ) : null}
                        {selectedPart.cadPosition ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-secondary-text">CAD Origin (mm)</dt>
                            <dd className="text-primary-text tabular-nums text-right">
                              {selectedPart.cadPosition[0].toFixed(1)},{' '}
                              {selectedPart.cadPosition[1].toFixed(1)},{' '}
                              {selectedPart.cadPosition[2].toFixed(1)}
                            </dd>
                          </div>
                        ) : null}
                        {loadStatus.triangleCounts[selectedPart.file] ? (
                          <div className="flex justify-between gap-2">
                            <dt className="text-secondary-text">Triangles</dt>
                            <dd className="text-primary-text tabular-nums">
                              {loadStatus.triangleCounts[selectedPart.file].toLocaleString()}
                              {(instanceCountsByFile[selectedPart.file] ?? 1) > 1
                                ? ` · ×${instanceCountsByFile[selectedPart.file]} in asm`
                                : ''}
                            </dd>
                          </div>
                        ) : null}
                      </dl>
                      {selectedPart.notes ? (
                        <p className="font-body text-[11px] text-secondary-text leading-relaxed pt-1 border-t border-white/[0.06]">
                          {selectedPart.notes}
                        </p>
                      ) : null}
                    </div>

                    {/* Unknown / Missing Repository Info */}
                    <div className="rounded bg-[#1a1512]/85 border border-[#c4836e]/35 p-2.5 space-y-1">
                      <span className="font-mono text-[10px] uppercase text-[#e6b3a0] block">
                        Unknown / Not in STL Repo
                      </span>
                      <p className="font-body text-[11px] text-[#d9bfb4] leading-relaxed">
                        {selectedPart.unknownNotes ??
                          'Material, manufacturing tolerances, and mating hardware specifications are not included in the binary STL files.'}
                      </p>
                    </div>

                    {/* Quick Part Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => canvasRef.current?.focusPart(selectedPart.id)}
                        className="h-7 px-2.5 rounded border border-primary/45 bg-primary/10 text-primary font-mono text-[10px] hover:bg-primary/20"
                      >
                        Focus Part
                      </button>
                      <button
                        type="button"
                        aria-pressed={isolatedPartId === selectedPart.id}
                        onClick={() => {
                          setViewMode('components');
                          setIsolatedPartId((prev) =>
                            prev === selectedPart.id ? null : selectedPart.id,
                          );
                        }}
                        className={`h-7 px-2.5 rounded border font-mono text-[10px] transition-colors ${
                          isolatedPartId === selectedPart.id
                            ? 'bg-primary text-primary-background border-primary font-medium'
                            : 'border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/45'
                        }`}
                      >
                        {isolatedPartId === selectedPart.id ? 'Exit Isolation' : 'Isolate Part'}
                      </button>
                      <button
                        type="button"
                        aria-pressed={ghostedSurrounding}
                        onClick={() => setGhostedSurrounding((v) => !v)}
                        className={`h-7 px-2.5 rounded border font-mono text-[10px] transition-colors ${
                          ghostedSurrounding
                            ? 'bg-primary/20 border-primary/60 text-primary'
                            : 'border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text'
                        }`}
                      >
                        Ghost Others
                      </button>
                      {selectedPart.subsystem ? (
                        <button
                          type="button"
                          onClick={() => handleIsolateSubsystem(selectedPart.subsystem!)}
                          className="h-7 px-2.5 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px]"
                        >
                          Isolate Subsystem
                        </button>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <>
                    <span className="font-mono text-label-sm uppercase text-primary block">
                      Component Inspector
                    </span>
                    <p className="font-body text-[13px] text-secondary-text leading-relaxed">
                      Click or tap any STL component in the 3D viewport — or pick from the list below — to highlight it with an emerald edge outline, inspect its verified millimeter dimensions, and see what remains unknown.
                    </p>
                    <p className="font-mono text-[11px] text-secondary-text pt-1 border-t border-white/[0.06]">
                      No motors, servos, sensors, wiring, or electronics are included in the CAD STL files.
                    </p>
                  </>
                )}
              </div>

              {/* Filterable & Searchable Component Selection List */}
              <div className="rounded-md bg-primary-background border border-white/[0.08] p-unit-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    Component List ({filteredCatalog.length})
                  </span>
                  <select
                    aria-label="Filter STL components by subsystem"
                    value={activeSubsystemTab}
                    onChange={(e) =>
                      setActiveSubsystemTab(e.target.value as WasteSorterSubsystemId | 'all')
                    }
                    className="h-7 max-w-[140px] px-2 rounded bg-elevated-surface border border-white/[0.12] font-mono text-[10px] text-primary-text focus:outline-none focus:border-primary/60"
                  >
                    <option value="all">All Subsystems</option>
                    {WASTE_SORTER_SUBSYSTEMS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="search"
                  value={partSearch}
                  onChange={(e) => setPartSearch(e.target.value)}
                  placeholder="Search part or .stl filename…"
                  aria-label="Search STL components"
                  className="w-full h-8 px-2.5 rounded bg-elevated-surface border border-white/[0.1] font-mono text-[11px] text-primary-text placeholder:text-secondary-text/70 focus:outline-none focus:border-primary/60"
                />

                <div className="max-h-[280px] overflow-y-auto overscroll-contain space-y-1 pr-1">
                  {filteredCatalog.map((part) => {
                    const isBin = part.file === 'bin_x4.stl';
                    const isSelected = isBin
                      ? selectedPart?.id === part.id
                      : selectedPart?.id === part.id || selectedPart?.groupId === part.groupId;
                    const isHovered = hoveredPartId === part.id;
                    const isUnidentified = part.status === 'UNIDENTIFIED ROLE';
                    const loaded = loadStatus.loadedFiles.includes(part.file);
                    const qty = isBin ? 1 : (instanceCountsByFile[part.file] ?? 1);
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => handleSelectPart(part.id)}
                        onMouseEnter={() => setHoveredPartId(part.id)}
                        onMouseLeave={() => setHoveredPartId((prev) => (prev === part.id ? null : prev))}
                        className={`w-full text-left px-2.5 py-2 rounded border transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-primary/[0.14] border-primary/70'
                            : isHovered
                              ? 'bg-elevated-surface border-primary/40'
                              : 'bg-elevated-surface/55 border-white/[0.06] hover:border-white/[0.18]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: isUnidentified
                                  ? '#c4836e'
                                  : isBin
                                    ? part.material.color
                                    : '#46b980',
                              }}
                            />
                            <span className="font-body text-[12px] text-primary-text truncate">
                              {part.label}
                            </span>
                            {qty > 1 ? (
                              <span className="font-mono text-[9px] text-secondary-text shrink-0">
                                ×{qty}
                              </span>
                            ) : null}
                          </div>
                          <span className="font-mono text-[10px] text-secondary-text block truncate pl-3">
                            {part.file}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-secondary-text shrink-0">
                          {isLoaded ? (loaded ? 'OK' : 'ERR') : '…'}
                        </span>
                      </button>
                    );
                  })}
                  {filteredCatalog.length === 0 ? (
                    <p className="font-mono text-[11px] text-secondary-text text-center py-4">
                      No matching STL parts.
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Compact STL File Audit Toggle */}
              <div className="rounded-md bg-primary-background border border-white/[0.08] p-unit-3 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowFileAudit((p) => !p)}
                  className="w-full flex items-center justify-between text-left font-mono text-[11px] text-secondary-text hover:text-primary-text"
                >
                  <span>
                    Loaded STL Status: {loadStatus.loadedFiles.length} /{' '}
                    {WASTE_SORTER_VERIFIED_FACTS.fileCount} files
                  </span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {showFileAudit ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {showFileAudit ? (
                  <div className="pt-2 border-t border-white/[0.06] space-y-2">
                    <p className="font-mono text-[10px] text-secondary-text tabular-nums">
                      Total loaded triangles (incl. assembly preview): {totalTriangles.toLocaleString()}
                      {' · '}Unexplained preview delta: {WASTE_SORTER_VERIFIED_FACTS.unexplainedTrisDelta} tris
                    </p>
                    <div className="max-h-36 overflow-y-auto font-mono text-[10px] space-y-0.5 text-secondary-text">
                      {loadStatus.loadedFiles.map((file) => (
                        <div key={file} className="flex justify-between gap-2">
                          <span className="truncate text-primary/90">{file}</span>
                          <span className="tabular-nums shrink-0">
                            {(loadStatus.triangleCounts[file] ?? 0).toLocaleString()} tris
                          </span>
                        </div>
                      ))}
                      {loadStatus.errors.map((err) => (
                        <div key={err.file} className="flex justify-between gap-2 text-[#e6b3a0]">
                          <span className="truncate">{err.file}</span>
                          <span className="shrink-0">ERROR</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            ) : null}
          </div>

          {/* Full-Width Operating Simulator, Backend Link & Controls Deck */}
          <div className="rounded-md bg-primary-background border border-white/[0.08] p-unit-3 sm:p-unit-4 space-y-unit-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
                <span className="font-mono text-[11px] uppercase text-primary">
                  {motionTab === 'simulator'
                    ? 'Interactive Operating Simulator & Backend Link'
                    : motionTab === 'exploded'
                      ? 'Exploded View & Assembly'
                      : motionTab === 'inspection'
                        ? 'Engineering Inspection Mode'
                        : 'Manual Mechanical Controls'}
                </span>
                <div className="grid grid-cols-2 sm:inline-flex gap-0.5 rounded border border-white/[0.1] bg-elevated-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMotionTab('simulator');
                      setShowMotionPanel(true);
                    }}
                    className={`h-7 sm:h-6 px-2 rounded-xs font-mono text-[10px] transition-colors whitespace-nowrap ${
                      motionTab === 'simulator'
                        ? 'bg-primary text-primary-background font-medium'
                        : 'text-secondary-text hover:text-primary-text'
                    }`}
                  >
                    Operating Simulator
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMotionTab('exploded');
                      setShowMotionPanel(true);
                    }}
                    className={`h-7 sm:h-6 px-2 rounded-xs font-mono text-[10px] transition-colors whitespace-nowrap ${
                      motionTab === 'exploded'
                        ? 'bg-primary text-primary-background font-medium'
                        : 'text-secondary-text hover:text-primary-text'
                    }`}
                  >
                    Exploded &amp; Assembly
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMotionTab('inspection');
                      setShowMotionPanel(true);
                    }}
                    className={`h-7 sm:h-6 px-2 rounded-xs font-mono text-[10px] transition-colors whitespace-nowrap ${
                      motionTab === 'inspection'
                        ? 'bg-primary text-primary-background font-medium'
                        : 'text-secondary-text hover:text-primary-text'
                    }`}
                  >
                    Inspection
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMotionTab('manual');
                      setShowMotionPanel(true);
                    }}
                    className={`h-7 sm:h-6 px-2 rounded-xs font-mono text-[10px] transition-colors whitespace-nowrap ${
                      motionTab === 'manual'
                        ? 'bg-primary text-primary-background font-medium'
                        : 'text-secondary-text hover:text-primary-text'
                    }`}
                  >
                    Manual Controls
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMotionPanel((v) => !v)}
                className="font-mono text-[10px] text-secondary-text hover:text-primary-text inline-flex items-center gap-1 self-start sm:self-auto"
              >
                <span>{showMotionPanel ? 'Hide Controls' : 'Show Controls'}</span>
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {showMotionPanel ? 'expand_less' : 'expand_more'}
                </span>
              </button>
            </div>

            {showMotionPanel && motionTab === 'simulator' ? (
              <WasteSorterSimulatorPanel
                telemetry={motionTelemetry}
                events={simEvents}
                backend={backend}
                fallbackActive={fallbackActive}
                sampleShape={sampleShape}
                onSelectSampleShape={handleSelectSampleShape}
                selectedBinIndex={selectedBinIndex}
                onSelectBinIndex={setSelectedBinIndex}
                speed={motionSpeed}
                onSpeedChange={setMotionSpeed}
                indexStepDeg={indexStepDeg}
                onIndexStepChange={setIndexStepDeg}
                trapdoorLimitDeg={trapdoorLimitDeg}
                onTrapdoorLimitChange={setTrapdoorLimitDeg}
                onStartCycle={handleStartOperatingCycle}
                onPauseCycle={handlePauseOperatingCycle}
                onResumeCycle={handleResumeOperatingCycle}
                onEmergencyStop={handleEmergencyStopSimulation}
                onReset={handleResetMotion}
                onClearLog={() => setSimEvents([])}
              />
            ) : showMotionPanel && motionTab === 'exploded' ? (
              <WasteSorterExplodedPanel
                explodeAmount={explodeAmount}
                onExplodeAmountChange={handleExplodeSlider}
                explodeGroupAmounts={explodeGroupAmounts}
                onExplodeGroupChange={handleExplodeGroupChange}
                onExplodeAll={handleExplodeAll}
                onReassembleAll={handleReassembleAll}
                ghostedSurrounding={ghostedSurrounding}
                onToggleGhost={() => setGhostedSurrounding((v) => !v)}
                isolatedPartLabel={
                  isolatedPartId
                    ? (allParts.find((p) => p.id === isolatedPartId)?.label ?? isolatedPartId)
                    : null
                }
                onExitIsolation={() => setIsolatedPartId(null)}
                onHideAll={handleHideAllSubsystems}
                onShowAll={handleShowAllSubsystems}
                onResetAssembly={handleResetAll}
                sequenceStep={sequenceStep}
                sequencePlaying={sequencePlaying}
                onSelectSequenceStep={handleSelectSequenceStep}
                onToggleSequencePlay={handleToggleSequencePlay}
                onStepSequencePrev={handleStepSequencePrev}
                onStepSequenceNext={handleStepSequenceNext}
                fallbackActive={fallbackActive}
              />
            ) : showMotionPanel && motionTab === 'inspection' ? (
              <WasteSorterInspectionPanel
                config={inspectionConfig}
                onChangeConfig={(patch) =>
                  setInspectionConfig((prev) => ({ ...prev, ...patch }))
                }
                measurement={measurement}
                onClearMeasurement={() => canvasRef.current?.clearMeasurement()}
                lastPoint={lastInspectPoint}
                selectedComponent={
                  selectedPart
                    ? {
                        file: selectedPart.file,
                        label: selectedPart.label,
                        subsystemLabel: selectedPart.subsystem
                          ? (subsystemMap.get(selectedPart.subsystem)?.label ??
                            selectedPart.subsystem)
                          : 'Unassigned',
                        bboxMm: loadStatus.fileDimsMm[selectedPart.file] ?? null,
                        triangleCount: loadStatus.triangleCounts[selectedPart.file] ?? null,
                      }
                    : null
                }
                fallbackActive={fallbackActive}
              />
            ) : showMotionPanel && motionTab === 'manual' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={fallbackActive}
                      onClick={handleTogglePlayMotion}
                      className={`h-8 px-3 rounded border font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 ${
                        motionPlaying
                          ? 'bg-primary text-primary-background border-primary font-medium'
                          : 'bg-primary/15 text-primary border-primary/50 hover:bg-primary/25'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        {motionPlaying ? 'pause' : 'play_arrow'}
                      </span>
                      <span>
                        {motionPlaying ? 'Pause' : motionHasStarted ? 'Resume' : 'Start'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      onClick={handleStepBackward}
                      title="Step backward by indexing angle"
                      className="h-8 px-2.5 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[11px] inline-flex items-center gap-1 disabled:opacity-40"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        skip_previous
                      </span>
                      <span className="hidden sm:inline">Step Back</span>
                    </button>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      onClick={handleStepForward}
                      title="Step forward by indexing angle"
                      className="h-8 px-2.5 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[11px] inline-flex items-center gap-1 disabled:opacity-40"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        skip_next
                      </span>
                      <span className="hidden sm:inline">Step Fwd</span>
                    </button>

                    <button
                      type="button"
                      disabled={fallbackActive}
                      onClick={handleResetMotion}
                      className="h-8 px-2.5 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[11px] disabled:opacity-40"
                    >
                      Reset Motion
                    </button>
                  </div>

                  <div className="flex items-center gap-2 min-w-[160px]">
                    <label
                      htmlFor="ws-motion-speed"
                      className="font-mono text-[10px] uppercase text-secondary-text"
                    >
                      Speed
                    </label>
                    <input
                      id="ws-motion-speed"
                      type="range"
                      min={0.25}
                      max={3}
                      step={0.25}
                      value={motionSpeed}
                      onChange={(e) => setMotionSpeed(Number.parseFloat(e.target.value))}
                      className="flex-1 accent-[#46b980] cursor-pointer"
                    />
                    <span className="font-mono text-[11px] text-primary tabular-nums w-9 text-right">
                      {motionSpeed.toFixed(2).replace(/\.00$/, '')}×
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                  <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
                    <span className="text-[9px] uppercase text-secondary-text block">
                      Shaft / Carousel
                    </span>
                    <span className="text-primary-text tabular-nums">
                      {motionTelemetry.carouselAngleDeg}°
                    </span>
                  </div>
                  <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
                    <span className="text-[9px] uppercase text-secondary-text block">
                      Under Hopper (270°)
                    </span>
                    <span className="text-primary truncate block">
                      {['Bin 1', 'Bin 2', 'Bin 3', 'Bin 4'][motionTelemetry.activeDropBinIndex] ?? '—'}
                    </span>
                  </div>
                  <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
                    <span className="text-[9px] uppercase text-secondary-text block">
                      Trapdoor Hinge
                    </span>
                    <span className="text-primary-text tabular-nums">
                      {motionTelemetry.trapdoorAngleDeg.toFixed(1)}° / {trapdoorLimitDeg}°
                    </span>
                  </div>
                  <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
                    <span className="text-[9px] uppercase text-secondary-text block">
                      Cycles Completed
                    </span>
                    <span className="text-primary-text tabular-nums">
                      {motionTelemetry.cycleCount}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-2 border-t border-white/[0.06]">
                  <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-primary-text cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shaftCarouselEnabled}
                          onChange={(e) => setShaftCarouselEnabled(e.target.checked)}
                          className="accent-[#46b980]"
                        />
                        <span>A·B · Shaft &amp; Carousel</span>
                      </label>
                      <select
                        aria-label="Configurable indexing angle assumption"
                        value={indexStepDeg}
                        onChange={(e) => setIndexStepDeg(Number(e.target.value))}
                        className="h-6 px-1.5 rounded bg-primary-background border border-white/[0.12] font-mono text-[10px] text-primary-text"
                      >
                        <option value={45}>Step 45°</option>
                        <option value={60}>Step 60°</option>
                        <option value={90}>Step 90°</option>
                        <option value={120}>Step 120°</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { idx: 0, label: 'Bin 1' },
                        { idx: 1, label: 'Bin 2' },
                        { idx: 2, label: 'Bin 3' },
                        { idx: 3, label: 'Bin 4' },
                      ].map((b) => {
                        const active = motionTelemetry.activeDropBinIndex === b.idx;
                        return (
                          <button
                            key={b.idx}
                            type="button"
                            disabled={fallbackActive}
                            onClick={() => handleMoveToBin(b.idx)}
                            className={`h-7 px-1 rounded border font-mono text-[9px] truncate transition-colors ${
                              active
                                ? 'bg-primary/15 border-primary/60 text-primary'
                                : 'bg-primary-background border-white/[0.08] text-secondary-text hover:text-primary-text'
                            }`}
                          >
                            {b.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="font-mono text-[9px] text-secondary-text leading-snug">
                      Index step is a configurable simulation assumption (motor speed &amp; torque unspecified).
                    </p>
                  </div>

                  <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-primary-text cursor-pointer">
                        <input
                          type="checkbox"
                          checked={gearTrainEnabled}
                          onChange={(e) => setGearTrainEnabled(e.target.checked)}
                          className="accent-[#46b980]"
                        />
                        <span>C · Gear Train</span>
                      </label>
                      <button
                        type="button"
                        disabled={fallbackActive}
                        onClick={() => canvasRef.current?.setCameraPreset('gearbox')}
                        className="h-6 px-2 rounded border border-white/[0.12] bg-primary-background font-mono text-[9px] text-primary hover:border-primary/50"
                      >
                        View Gears
                      </button>
                    </div>
                    <div className="font-mono text-[10px] text-secondary-text flex justify-between gap-2 tabular-nums">
                      <span>Pinion ↔ A ↔ B ↔ Flange</span>
                      <span className="text-primary-text">{motionTelemetry.pinionAngleDeg}°</span>
                    </div>
                    <p className="font-mono text-[9px] text-[#e6b3a0] leading-snug">
                      Illustrative alternating rotation only — exact tooth counts &amp; gear ratios unverified.
                    </p>
                  </div>

                  <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-primary-text cursor-pointer">
                        <input
                          type="checkbox"
                          checked={trapdoorEnabled}
                          onChange={(e) => setTrapdoorEnabled(e.target.checked)}
                          className="accent-[#46b980]"
                        />
                        <span>D · Trapdoor &amp; Linkage</span>
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={fallbackActive}
                          onClick={handleOpenTrapdoor}
                          className="h-6 px-2 rounded border border-primary/45 bg-primary/10 font-mono text-[9px] text-primary hover:bg-primary/20"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          disabled={fallbackActive}
                          onClick={handleCloseTrapdoor}
                          className="h-6 px-2 rounded border border-white/[0.12] bg-primary-background font-mono text-[9px] text-secondary-text hover:text-primary-text"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="ws-trapdoor-limit"
                        className="font-mono text-[9px] uppercase text-secondary-text whitespace-nowrap"
                      >
                        Angle Limit
                      </label>
                      <input
                        id="ws-trapdoor-limit"
                        type="range"
                        min={25}
                        max={85}
                        step={5}
                        value={trapdoorLimitDeg}
                        onChange={(e) => setTrapdoorLimitDeg(Number(e.target.value))}
                        className="flex-1 accent-[#46b980] cursor-pointer"
                      />
                      <span className="font-mono text-[10px] text-primary-text tabular-nums w-8 text-right">
                        {trapdoorLimitDeg}°
                      </span>
                    </div>
                    <p className="font-mono text-[9px] text-secondary-text leading-snug">
                      Pivots on hinge_pin 3mm.stl (Y=−34.3, Z=319.7 mm). No servo specs assumed.
                    </p>
                  </div>

                  <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-primary-text cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dropEnabled}
                          onChange={(e) => setDropEnabled(e.target.checked)}
                          className="accent-[#46b980]"
                        />
                        <span>E · Hopper Visual Drop</span>
                      </label>
                      <button
                        type="button"
                        disabled={fallbackActive}
                        onClick={handleTriggerDrop}
                        className="h-6 px-2 rounded border border-primary/45 bg-primary/10 font-mono text-[9px] text-primary hover:bg-primary/20"
                      >
                        Drop Test Item
                      </button>
                    </div>
                    <p className="font-mono text-[9px] text-secondary-text leading-snug">
                      Hopper.stl, frame, rods, panels, gear_tray, hinge_pin, and pivot_pin stay stationary. Drop sphere is illustrative only.
                    </p>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
