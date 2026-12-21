import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Layers,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Tag,
  Wind,
  X,
} from 'lucide-react';
import {
  AEROVEX_DISCLAIMER,
} from '../../data/airPurifierData';
import {
  AIRFLOW_DISCLAIMER,
  AIRFLOW_STAGES,
  AirflowStageId,
} from './three/aerovexAirflow';
import type { AerovexCanvasHandle } from './three/AerovexCanvas';
import {
  AEROVEX_CAMERA_PRESETS,
  AerovexCameraPresetId,
} from './three/aerovexPresets';
import {
  AEROVEX_PART_ORDER,
  AEROVEX_PARTS,
  AerovexPartId,
  AerovexViewMode,
  InfoVerificationState,
} from './three/aerovexParts';

type ViewerPresentationMode = 'external' | 'internal' | 'exploded';

const PRESENTATION_MODE_OPTIONS: ReadonlyArray<{
  id: ViewerPresentationMode;
  label: string;
}> = [
  { id: 'external', label: 'External View' },
  { id: 'internal', label: 'Internal View' },
  { id: 'exploded', label: 'Exploded View' },
];

const INFO_STATUS_TONE: Readonly<Record<InfoVerificationState, string>> = {
  Verified: 'border-[var(--ap-cyan)]/55 bg-[var(--ap-electric)]/18 text-[var(--ap-cyan)]',
  Inferred: 'border-[var(--ap-hairline-strong)] bg-white/[0.04] text-[var(--ap-ice)]',
  Unavailable: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
};

const LazyAerovexCanvas = lazy(() =>
  import('./three/AerovexCanvas').then((m) => ({ default: m.AerovexCanvas })),
);

export interface ViewerFocusRequest {
  partId: AerovexPartId | null;
  cameraPreset?: AerovexCameraPresetId;
  showAirflow?: boolean;
  explode?: boolean;
  nonce: number;
}

interface AerovexViewerSectionProps {
  active?: boolean;
  focusRequest?: ViewerFocusRequest | null;
}

export const AerovexViewerSection: React.FC<AerovexViewerSectionProps> = ({
  active = true,
  focusRequest,
}) => {
  const canvasRef = useRef<AerovexCanvasHandle | null>(null);
  const [activePreset, setActivePreset] = useState<AerovexCameraPresetId | null>('hero');
  const [viewMode, setViewMode] = useState<AerovexViewMode>('external');
  const [exploded, setExploded] = useState(0);
  const [showAirflow, setShowAirflow] = useState(false);
  const [airflowPlaying, setAirflowPlaying] = useState(false);
  const [airflowStage, setAirflowStage] = useState<AirflowStageId | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'airflow' | 'parts'>('parts');
  const [autoRotate, setAutoRotate] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPart, setSelectedPart] = useState<AerovexPartId | null>(null);
  const [hoveredPart, setHoveredPart] = useState<AerovexPartId | null>(null);
  const [dockOpen, setDockOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true,
  );
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [shouldMountCanvas, setShouldMountCanvas] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Defer mounting the heavy Three.js scene until the viewer approaches the viewport
  useEffect(() => {
    if (shouldMountCanvas || !active) return;
    const node = viewportRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldMountCanvas(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMountCanvas(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [shouldMountCanvas, active]);

  // Apply external focus requests from External Structure, Internal Stack, or Airflow sections
  useEffect(() => {
    if (!focusRequest) return;
    if (focusRequest.showAirflow) {
      setShowAirflow(true);
      setAirflowPlaying(true);
      setInspectorTab('airflow');
      if (focusRequest.partId) {
        const matched = AIRFLOW_STAGES.find((s) => s.partId === focusRequest.partId);
        setAirflowStage(matched ? matched.id : null);
      } else {
        setAirflowStage(null);
      }
    }
    if (focusRequest.cameraPreset && !focusRequest.partId) {
      setExploded(0);
      setSelectedPart(null);
      setActivePreset(focusRequest.cameraPreset);
      setAutoRotate(false);
      canvasRef.current?.setPreset(focusRequest.cameraPreset);
      return;
    }
    if (focusRequest.partId) {
      const meta = AEROVEX_PARTS[focusRequest.partId];
      const nextExplode = focusRequest.explode ? 1 : exploded;
      if (meta?.isInternal && viewMode === 'external' && !focusRequest.showAirflow && nextExplode < 0.5) {
        setViewMode('component');
      }
      setExploded(nextExplode);
      setSelectedPart(focusRequest.partId);
      setActivePreset(null);
      if (!focusRequest.showAirflow) {
        setInspectorTab('parts');
      }
      canvasRef.current?.focusPart(focusRequest.partId, nextExplode);
    } else if (focusRequest.showAirflow) {
      setSelectedPart(null);
      setActivePreset('front');
      canvasRef.current?.setPreset('front');
    }
  }, [focusRequest]);

  const isExploded = exploded > 0.05;

  // Keyboard shortcut 'H' toggles dock visibility; 'Escape' clears part selection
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
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSelectedPart(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleAirflow = () => {
    if (showAirflow) {
      setShowAirflow(false);
      setAirflowPlaying(false);
      setAirflowStage(null);
      if (selectedPart) setSelectedPart(null);
    } else {
      setShowAirflow(true);
      setAirflowPlaying(true);
      setInspectorTab('airflow');
    }
  };

  const handleStartAirflow = () => {
    setShowAirflow(true);
    setAirflowPlaying(true);
    setInspectorTab('airflow');
  };

  const handlePauseAirflow = () => {
    setAirflowPlaying(false);
  };

  const handleResetAirflow = () => {
    setAirflowStage(null);
    setSelectedPart(null);
    setAirflowPlaying(false);
    canvasRef.current?.resetAirflow();
  };

  const handleSelectAirflowStage = (stageId: AirflowStageId) => {
    const stageMeta = AIRFLOW_STAGES.find((s) => s.id === stageId);
    if (!stageMeta) return;
    if (airflowStage === stageId) {
      setAirflowStage(null);
      setSelectedPart(null);
      return;
    }
    if (!showAirflow) {
      setShowAirflow(true);
      setAirflowPlaying(true);
    }
    setAirflowStage(stageId);
    setSelectedPart(stageMeta.partId);
    setActivePreset(null);
    canvasRef.current?.focusPart(stageMeta.partId, exploded);
  };

  const handleReassemble = () => {
    setExploded(0);
    setSelectedPart(null);
    setActivePreset('hero');
    canvasRef.current?.frameExploded(false);
  };

  const handleExplosionSlider = (pct: number) => {
    const next = Math.max(0, Math.min(1, pct / 100));
    const wasAssembled = exploded <= 0.05;
    setExploded(next);
    if (next > 0.05 && viewMode === 'component') {
      setViewMode('external');
    }
    if (wasAssembled && next > 0.35) {
      setAutoRotate(false);
      setActivePreset('hero');
      canvasRef.current?.frameExploded(true);
    } else if (!wasAssembled && next <= 0.01) {
      canvasRef.current?.frameExploded(false);
    }
  };

  const handlePreset = (id: AerovexCameraPresetId) => {
    setActivePreset(id);
    setSelectedPart(null);
    canvasRef.current?.setPreset(id);
  };

  const handleSelectPresentationMode = (nextMode: ViewerPresentationMode) => {
    if (nextMode === 'exploded') {
      setViewMode('external');
      setExploded(1);
      setAutoRotate(false);
      setActivePreset('hero');
      setInspectorTab('parts');
      canvasRef.current?.frameExploded(true);
      return;
    }
    const wasExploded = exploded > 0.05;
    setExploded(0);
    setViewMode(nextMode);
    if (nextMode === 'external' && selectedPart && AEROVEX_PARTS[selectedPart]?.isInternal) {
      setSelectedPart(null);
    }
    if (wasExploded) {
      setActivePreset('hero');
      canvasRef.current?.frameExploded(false);
    }
  };

  const handleSetRotateMode = (rotateEnabled: boolean) => {
    setAutoRotate(rotateEnabled);
    if (rotateEnabled && selectedPart) {
      setSelectedPart(null);
    }
  };

  const handleSelectPartFromScene = (partId: AerovexPartId | null) => {
    setSelectedPart(partId);
    if (partId) {
      setAutoRotate(false);
      setActivePreset(null);
      setInspectorTab('parts');
      canvasRef.current?.focusPart(partId);
      if (showAirflow) {
        const matchedStage = AIRFLOW_STAGES.find((s) => s.partId === partId);
        setAirflowStage(matchedStage ? matchedStage.id : null);
      }
    } else if (showAirflow) {
      setAirflowStage(null);
    }
  };

  const handleSelectPartFromChip = (partId: AerovexPartId) => {
    if (selectedPart === partId) {
      setSelectedPart(null);
      return;
    }
    const meta = AEROVEX_PARTS[partId];
    if (meta.isInternal && viewMode === 'external' && exploded < 0.5 && !showAirflow) {
      setViewMode('component');
    }
    setAutoRotate(false);
    setSelectedPart(partId);
    setActivePreset(null);
    canvasRef.current?.focusPart(partId, exploded);
  };

  const handleResetCamera = () => {
    setSelectedPart(null);
    setActivePreset('hero');
    canvasRef.current?.resetCamera();
  };

  const activePresentationMode: ViewerPresentationMode = isExploded
    ? 'exploded'
    : viewMode === 'internal'
      ? 'internal'
      : 'external';

  const activeInfo = selectedPart
    ? AEROVEX_PARTS[selectedPart]
    : hoveredPart
      ? AEROVEX_PARTS[hoveredPart]
      : null;

  return (
    <div className="air-panel air-panel-edge rounded-lg overflow-hidden">
      <div
        aria-hidden="true"
        className="air-accent-rule absolute top-0 left-0 right-0 opacity-85 z-10"
      />

      {/* Clean Top Header Bar */}
      <div className="px-unit-5 sm:px-unit-8 py-unit-4 sm:py-unit-5 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm">
            <span className="air-gradient-accent">02 · Product Design &amp; Architecture</span>
            <span className="text-secondary-text" aria-hidden="true">
              ·
            </span>
            <span className="text-secondary-text">
              Hexagonal Tower · 13 Blueprint Assemblies
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-primary-text">
            AeroSentinel Structural 3D Twin
          </h2>
        </div>

        <div className="text-left lg:text-right space-y-0.5">
          <p className="font-mono text-[11px] text-[var(--ap-ice)]/90">
            Illustrative CAD derived from verified single-sheet structural blueprint
          </p>
          <p className="font-mono text-[10px] text-[var(--ap-cyan)]/80">
            {AEROVEX_DISCLAIMER}
          </p>
        </div>
      </div>

      {/* Unobstructed 3D Viewport + Collapsible Bottom Dock */}
      <div
        ref={viewportRef}
        className="relative w-full h-[clamp(380px,62svh,660px)] sm:h-[clamp(460px,66vh,660px)] bg-[#050911] overflow-hidden"
      >
        <div className="pointer-events-none absolute top-3 left-4 right-4 sm:right-auto z-10 font-mono text-[11px] text-white/60 truncate">
          <span className="sm:hidden">Drag to rotate · Pinch zoom · Tap part</span>
          <span className="hidden sm:inline">
            Drag to rotate 360° · Right-drag / Shift to pan · Scroll to zoom · Click component
          </span>
        </div>

        <div className="pointer-events-none absolute top-3 right-4 z-10 hidden sm:block font-mono text-[11px] text-[var(--ap-ice)]/75">
          {airflowStage
            ? AIRFLOW_STAGES.find((s) => s.id === airflowStage)?.label
            : activeInfo
              ? `${selectedPart ? 'Selected' : 'Hover'}: ${activeInfo.index} · ${activeInfo.label} (${activeInfo.axisLabel})`
              : viewMode === 'internal'
                ? 'Internal View · Exterior panels hidden'
                : viewMode === 'component'
                  ? 'Component View · Click any part to isolate and inspect'
                    : showAirflow
                      ? airflowPlaying
                        ? 'Cross-section airflow simulation active · cutaway shell'
                        : 'Cross-section airflow simulation paused · cutaway shell'
                      : isExploded
                        ? 'Exploded vertical stack · 13 blueprint components separated'
                        : autoRotate
                          ? 'External View · Auto-rotate active (pauses on drag)'
                          : 'External View · Auto-rotate paused'}
        </div>

        {/* WebGL Canvas OR Graceful Vector Placeholder */}
        {webglFailed ? (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(47,142,255,0.12),#04070D_72%)] p-6 text-center gap-3">
            <Box size={34} className="text-[var(--ap-cyan)]" aria-hidden="true" />
            <p className="font-headline text-title-md text-[var(--ap-ice)]">
              AeroSentinel 3D Hardware Twin
            </p>
            <p className="font-mono text-[11px] text-secondary-text max-w-sm">
              Interactive WebGL 3D is unavailable on this browser. Inspect multi-view elevations in Section 03 or internal architecture in Section 04.
            </p>
          </div>
        ) : (
          <div className="w-full h-full relative">
            {shouldMountCanvas && (
              <Suspense fallback={null}>
                <LazyAerovexCanvas
                  ref={canvasRef}
                  active={active}
                  mode="auto"
                  fanLevel={2}
                  exploded={exploded}
                  viewMode={viewMode}
                  showAirflow={showAirflow}
                  airflowPlaying={airflowPlaying}
                  airflowStage={airflowStage}
                  autoRotate={autoRotate}
                  showLabels={showLabels}
                  selectedPart={selectedPart}
                  onSelectPart={handleSelectPartFromScene}
                  onHoverPart={setHoveredPart}
                  onManualPresetBreak={() => setActivePreset(null)}
                  onReady={() => setWebglReady(true)}
                  onWebGLUnavailable={() => setWebglFailed(true)}
                />
              </Suspense>
            )}
            {!webglReady && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#050911] gap-3"
              >
                <span
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full border-2 border-[var(--ap-cyan)]/25 border-t-[var(--ap-cyan)] animate-spin"
                />
                <span className="font-mono text-[11px] text-[var(--ap-ice)]/85">
                  Initializing interactive 3D engineering workspace…
                </span>
              </div>
            )}
          </div>
        )}

        {/* Minimal Engineering CAD Control Dock */}
        {!webglFailed && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 z-20 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              aria-expanded={dockOpen}
              aria-controls="ap-3d-control-dock"
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 rounded-t-md rounded-b-sm border border-[var(--ap-hairline-strong)] bg-[rgba(7,12,22,0.94)] px-3.5 sm:px-3 py-1.5 sm:py-1 font-mono text-[11px] text-[var(--ap-ice)]/85 hover:text-white hover:border-[var(--ap-cyan)]/55 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
            >
              {dockOpen ? (
                <>
                  <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp size={13} strokeWidth={2} aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            <div
              id="ap-3d-control-dock"
              className={`pointer-events-auto w-full max-w-[min(920px,96%)] max-h-[52vh] sm:max-h-none overflow-y-auto sm:overflow-visible rounded-lg border border-[var(--ap-hairline-strong)] bg-[rgba(7,12,22,0.95)] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.85)] transition-all duration-200 ${
                dockOpen
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4 pointer-events-none h-0 overflow-hidden border-0'
              }`}
            >
              <div className="p-2.5 sm:px-3.5 sm:py-2.5 flex flex-col gap-2">
                {/* Row 1: Rotate / Inspect + View Mode Selector + Airflow */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--ap-hairline)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Interaction mode"
                      className="inline-flex items-center rounded-md border border-[var(--ap-hairline)] bg-white/[0.03] p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleSetRotateMode(true)}
                        aria-pressed={autoRotate}
                        className={`min-h-[36px] sm:min-h-[28px] px-2.5 rounded inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                          autoRotate
                            ? 'bg-[var(--ap-electric)]/30 text-white'
                            : 'text-secondary-text hover:text-[var(--ap-ice)]'
                        }`}
                      >
                        <RotateCw size={11} strokeWidth={2} aria-hidden="true" />
                        <span>Rotate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetRotateMode(false)}
                        aria-pressed={!autoRotate}
                        className={`min-h-[36px] sm:min-h-[28px] px-2.5 rounded inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                          !autoRotate
                            ? 'bg-[var(--ap-electric)]/30 text-white'
                            : 'text-secondary-text hover:text-[var(--ap-ice)]'
                        }`}
                      >
                        <Crosshair size={11} strokeWidth={2} aria-hidden="true" />
                        <span>Inspect</span>
                      </button>
                    </div>

                    <div
                      role="group"
                      aria-label="Assembly view modes"
                      className="flex flex-wrap items-center gap-1"
                    >
                      {PRESENTATION_MODE_OPTIONS.map((opt) => {
                        const activeBtn = activePresentationMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectPresentationMode(opt.id)}
                            aria-pressed={activeBtn}
                            className={`min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md font-mono text-[11px] whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                              activeBtn
                                ? 'border-[var(--ap-cyan)]/75 bg-[var(--ap-electric)]/26 text-white'
                                : 'border-transparent bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.07]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleAirflow}
                    aria-pressed={showAirflow}
                    className={`min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      showAirflow
                        ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/22 text-[var(--ap-ice)]'
                        : 'border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)]'
                    }`}
                  >
                    <Wind size={12} strokeWidth={1.9} aria-hidden="true" />
                    <span>{showAirflow ? 'Airflow: ON' : 'Airflow'}</span>
                  </button>
                </div>

                {/* Conditional Inline Exploded Separation Bar (only shown in Exploded mode) */}
                {isExploded && (
                  <div className="pb-2 border-b border-[var(--ap-hairline)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                      <label className="flex items-center gap-2 flex-1 min-w-[150px] max-w-[260px]">
                        <span className="font-mono text-[10px] text-secondary-text shrink-0">
                          Separation
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={Math.round(exploded * 100)}
                          onChange={(e) => handleExplosionSlider(Number(e.target.value))}
                          aria-label="Explosion separation percentage"
                          className="w-full accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
                        />
                        <span className="font-mono text-[11px] text-[var(--ap-ice)] tabular-nums w-9 text-right shrink-0">
                          {Math.round(exploded * 100)}%
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={() => setShowLabels((prev) => !prev)}
                        aria-pressed={showLabels}
                        className={`min-h-[36px] sm:min-h-[28px] px-2.5 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                          showLabels
                            ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/20 text-[var(--ap-ice)]'
                            : 'border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)]'
                        }`}
                      >
                        <Tag size={11} strokeWidth={1.9} aria-hidden="true" />
                        <span>{showLabels ? 'Labels: ON' : 'Labels: OFF'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleReassemble}
                      className="min-h-[36px] sm:min-h-[28px] px-2.5 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border border-[var(--ap-hairline-strong)] bg-white/[0.05] text-[var(--ap-ice)] hover:bg-white/[0.1] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
                    >
                      <Minimize2 size={11} strokeWidth={1.9} aria-hidden="true" />
                      <span>Reassemble</span>
                    </button>
                  </div>
                )}

                {/* Row 2: Camera View Presets & Reset Camera */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Camera angle presets"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {AEROVEX_CAMERA_PRESETS.map((preset) => {
                      const activeBtn = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handlePreset(preset.id)}
                          aria-pressed={activeBtn}
                          className={`min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md font-mono text-[11px] whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                            activeBtn
                              ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/22 text-white'
                              : 'border-transparent bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.07]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleResetCamera}
                    className="min-h-[36px] sm:min-h-[30px] px-2.5 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap shrink-0 border border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-white hover:border-[var(--ap-cyan)]/55 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
                  >
                    <RotateCcw size={12} strokeWidth={1.9} aria-hidden="true" />
                    <span>Reset Camera</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabbed Inspection & Cross-Section Airflow Panel */}
      <div className="px-unit-5 sm:px-unit-8 py-unit-4 sm:py-unit-5 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.85)] space-y-unit-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="3D viewer inspection panels">
            <button
              type="button"
              role="tab"
              aria-selected={inspectorTab === 'parts'}
              onClick={() => setInspectorTab('parts')}
              className={`min-h-[34px] px-3 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                inspectorTab === 'parts'
                  ? 'border-[var(--ap-cyan)]/65 bg-[var(--ap-electric)]/22 text-white'
                  : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text hover:text-[var(--ap-ice)]'
              }`}
            >
              <Layers size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>Blueprint Assemblies (13 Parts)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={inspectorTab === 'airflow'}
              onClick={() => setInspectorTab('airflow')}
              className={`min-h-[34px] px-3 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                inspectorTab === 'airflow'
                  ? 'border-[var(--ap-cyan)]/65 bg-[var(--ap-electric)]/22 text-white'
                  : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text hover:text-[var(--ap-ice)]'
              }`}
            >
              <Wind size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>Cross-Section Airflow (5 Stages)</span>
            </button>
          </div>

          <span className="font-mono text-[10px] sm:text-[11px] text-[var(--ap-cyan)] tracking-wide">
            {AIRFLOW_DISCLAIMER}
          </span>
        </div>

        {inspectorTab === 'airflow' ? (
          <div className="space-y-unit-4" role="tabpanel" aria-label="Illustrative 5-stage cross-section airflow controls">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-0.5 max-w-[68ch]">
                <p className="font-body text-body-md text-secondary-text">
                  Traces the blueprint&apos;s Updated Stack Sequence: ambient air enters the lower louver slots, travels vertically through Inlet Fan 1, Lower H13 HEPA Disc 1, Booster Fan 2, and Upper H13 HEPA Disc 2, then exits horizontally beneath the controller partition.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleStartAirflow}
                  aria-pressed={showAirflow && airflowPlaying}
                  className={`min-h-[34px] px-3 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                    showAirflow && airflowPlaying
                      ? 'border-[var(--ap-cyan)]/70 bg-[var(--ap-electric)]/28 text-white'
                      : 'border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/12 text-[var(--ap-ice)] hover:bg-[var(--ap-electric)]/24'
                  }`}
                >
                  <Play size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Play Flow Demo</span>
                </button>

                <button
                  type="button"
                  onClick={handlePauseAirflow}
                  disabled={!showAirflow || !airflowPlaying}
                  className={`min-h-[34px] px-3 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                    showAirflow && airflowPlaying
                      ? 'border-[var(--ap-hairline-strong)] bg-white/[0.06] text-[var(--ap-ice)] hover:bg-white/[0.12] hover:text-white'
                      : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text/50 cursor-not-allowed'
                  }`}
                >
                  <Pause size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Pause</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetAirflow}
                  className="min-h-[34px] px-3 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
                >
                  <RotateCcw size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div
              role="group"
              aria-label="Highlight individual airflow stack stages"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
            >
              {AIRFLOW_STAGES.map((stage) => {
                const isStageActive = airflowStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleSelectAirflowStage(stage.id)}
                    aria-pressed={isStageActive}
                    className={`min-h-[42px] px-3 py-2 rounded-md border text-left flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      isStageActive
                        ? 'border-[var(--ap-cyan)]/75 bg-[var(--ap-electric)]/22 text-white'
                        : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text hover:text-[var(--ap-ice)] hover:border-[var(--ap-hairline-strong)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: stage.swatchHex }}
                      />
                      <span className="font-mono text-[10px] text-[var(--ap-cyan)] tabular-nums shrink-0">
                        {stage.stageNumber}
                      </span>
                      <span className="font-mono text-[11px] truncate">{stage.shortLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-unit-3 border-t border-[var(--ap-hairline)] flex flex-col md:flex-row md:items-baseline justify-between gap-3">
              {airflowStage ? (
                (() => {
                  const stageMeta = AIRFLOW_STAGES.find((s) => s.id === airflowStage);
                  if (!stageMeta) return null;
                  return (
                    <>
                      <div className="space-y-1 max-w-[70ch]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ backgroundColor: stageMeta.swatchHex }}
                          />
                          <h3 className="font-headline text-title-md text-[var(--ap-ice)]">
                            {stageMeta.label}
                          </h3>
                        </div>
                        <p className="font-body text-body-md text-secondary-text leading-relaxed">
                          {stageMeta.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAirflowStage(null);
                          setSelectedPart(null);
                        }}
                        className="self-start md:self-auto inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ap-cyan)] hover:text-white transition-colors shrink-0"
                      >
                        <X size={12} strokeWidth={2} aria-hidden="true" />
                        <span>Show all 5 stages</span>
                      </button>
                    </>
                  );
                })()
              ) : (
                <>
                  <p className="font-body text-body-md text-secondary-text max-w-[68ch]">
                    Conceptual animation only — illustrates the Cross-Section View directional path. Note that the printed blueprint omits an arrow between Inlet Fan 1 and Lower HEPA Filter, and Top-Down View points Exhaust Vents to the upper cap rim.
                  </p>
                  <span className="font-mono text-[11px] text-[var(--ap-cyan)]/85 shrink-0">
                    {showAirflow
                      ? 'Select any stage above to isolate it'
                      : 'Press Play Flow Demo to preview cutaway airflow'}
                  </span>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-unit-4" role="tabpanel" aria-label="13 blueprint components">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="font-mono text-[11px] text-[var(--ap-cyan)] block">
                  AEROSENTINEL ASSEMBLY INDEX (13 DOCUMENTED ASSEMBLIES)
                </span>
                <p className="font-body text-body-md text-secondary-text">
                  Click any assembly below or directly on the 3D model to inspect its documented function, dimensions, blueprint reference, verification status, and geometry notice.
                </p>
              </div>
              {selectedPart && (
                <button
                  type="button"
                  onClick={() => setSelectedPart(null)}
                  className="self-start md:self-auto inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ap-cyan)] hover:text-white transition-colors shrink-0"
                >
                  <X size={12} strokeWidth={2} aria-hidden="true" />
                  <span>Clear selection</span>
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="13 selectable AeroSentinel components"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5"
            >
              {AEROVEX_PART_ORDER.map((partId) => {
                const meta = AEROVEX_PARTS[partId];
                const isSelected = selectedPart === partId;
                return (
                  <button
                    key={partId}
                    type="button"
                    onClick={() => handleSelectPartFromChip(partId)}
                    aria-pressed={isSelected}
                    className={`min-h-[38px] px-3 py-1.5 rounded-md border text-left flex items-center justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      isSelected
                        ? 'border-[var(--ap-cyan)]/70 bg-[var(--ap-electric)]/20 text-white'
                        : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text hover:text-[var(--ap-ice)] hover:border-[var(--ap-hairline-strong)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-[var(--ap-cyan)] tabular-nums shrink-0">
                        {meta.index}
                      </span>
                      <span className="font-mono text-[11px] truncate">{meta.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-secondary-text/80 shrink-0">
                      {meta.isInternal ? 'Internal' : 'Exterior'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-unit-3 border-t border-[var(--ap-hairline)]">
              {selectedPart ? (
                (() => {
                  const meta = AEROVEX_PARTS[selectedPart];
                  return (
                    <div className="space-y-3">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-label-sm air-gradient-accent tabular-nums">
                            {meta.index}
                          </span>
                          <h3 className="font-headline text-title-md text-[var(--ap-ice)]">
                            {meta.label}
                          </h3>
                          <span className="font-mono text-[11px] text-[var(--ap-cyan)]/90">
                            {meta.category}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded border font-mono text-[10px] whitespace-nowrap ${INFO_STATUS_TONE[meta.infoClassification]}`}
                          >
                            Info Status: {meta.infoClassification}
                          </span>
                          <span
                            className={`font-mono text-[11px] ${
                              meta.verificationStatus === 'Verified'
                                ? 'text-[var(--ap-cyan)]'
                                : meta.verificationStatus === 'Partially verified'
                                  ? 'text-[var(--ap-ice)]'
                                  : 'text-amber-300'
                            }`}
                          >
                            Mesh: {meta.verificationStatus}
                          </span>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12px]">
                        <div className="space-y-1">
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)] flex flex-wrap items-center gap-2">
                            <span>Documented Function</span>
                            <span className="text-[10px] text-[var(--ap-ice)]/75">
                              ({meta.functionStatus})
                            </span>
                          </dt>
                          <dd className="font-body text-secondary-text leading-snug">
                            {meta.functionSummary}
                          </dd>
                        </div>
                        <div className="space-y-1">
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)] flex flex-wrap items-center gap-2">
                            <span>Verified Dimensions</span>
                            <span className="text-[10px] text-[var(--ap-ice)]/75">
                              ({meta.dimensionsStatus})
                            </span>
                          </dt>
                          <dd className="font-body text-[var(--ap-ice)]/90 leading-snug">
                            {meta.dimensions}
                          </dd>
                          <dd className="font-mono text-[10px] text-secondary-text mt-0.5">
                            Ref: {meta.blueprintReference}
                          </dd>
                        </div>
                      </dl>

                      <p className="font-mono text-[10px] text-amber-300/90 leading-relaxed">
                        Geometry Notice: {meta.geometryFidelity}
                      </p>
                    </div>
                  );
                })()
              ) : (
                <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3">
                  <p className="font-body text-body-md text-secondary-text max-w-[68ch]">
                    Switch between External View, Internal View, and Exploded View above, or click any mesh or assembly chip to highlight it and inspect its Verified, Inferred, or Unavailable dimensions and documented function.
                  </p>
                  <span className="font-mono text-[11px] text-[var(--ap-cyan)]/85 shrink-0">
                    {isExploded
                      ? 'Use Reassemble to return all 13 assemblies'
                      : 'Click any mesh in the 3D viewport to inspect'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
