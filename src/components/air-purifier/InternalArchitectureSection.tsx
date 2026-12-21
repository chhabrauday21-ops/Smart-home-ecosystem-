import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Compass,
  Eye,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Tag,
} from 'lucide-react';
import {
  AEROVEX_DISCLAIMER,
  INTERNAL_COMPONENTS_INVENTORY,
  InternalArchitectureGroup,
  InternalComponentSpec,
} from '../../data/airPurifierData';
import type { AerovexCanvasHandle } from './three/AerovexCanvas';
import type { AerovexPartId, AerovexViewMode } from './three/aerovexParts';

const LazyAerovexCanvas = lazy(() =>
  import('./three/AerovexCanvas').then((m) => ({ default: m.AerovexCanvas })),
);

const INTERNAL_VIEW_MODE_OPTIONS: ReadonlyArray<{
  id: AerovexViewMode;
  label: string;
}> = [
  { id: 'external', label: 'External View' },
  { id: 'internal', label: 'Internal View' },
  { id: 'component', label: 'Component View' },
];

const ARCHITECTURE_GROUPS: ReadonlyArray<InternalArchitectureGroup> = [
  'Controller & Partition',
  'Filtration & Dual-Fan Stack',
  'Plenum & Structural Supports',
];

function map3DPartToInternalId(
  partId: AerovexPartId,
): InternalComponentSpec['id'] | null {
  switch (partId) {
    case 'controller-bay':
    case 'aqi-oled':
      return 'controller-bay';
    case 'wiring-harness':
      return 'wiring-harness';
    case 'exhaust-vents':
      return 'exhaust-plenum';
    case 'upper-hepa-2':
      return 'upper-hepa-2';
    case 'booster-fan-2':
      return 'booster-fan-2';
    case 'lower-hepa-1':
      return 'lower-hepa-1';
    case 'inlet-fan-1':
      return 'inlet-fan-1';
    case 'intake-louvers':
    case 'base-flange':
      return 'intake-plenum';
    case 'internal-supports':
    case 'hex-enclosure':
      return 'structural-frame';
    case 'solar-cap':
      return null;
  }
}

interface InternalArchitectureSectionProps {
  active?: boolean;
  onInspectInFull3D: (partId: AerovexPartId) => void;
}

export const InternalArchitectureSection: React.FC<
  InternalArchitectureSectionProps
> = ({ active = true, onInspectInFull3D }) => {
  const [viewMode, setViewMode] = useState<AerovexViewMode>('internal');
  const [visualMode, setVisualMode] = useState<'3d' | 'illustration'>('3d');
  const [selectedId, setSelectedId] =
    useState<InternalComponentSpec['id']>('lower-hepa-1');
  const [hoveredId, setHoveredId] =
    useState<InternalComponentSpec['id'] | null>(null);
  const [exploded, setExploded] = useState<number>(0);
  const [showLabels, setShowLabels] = useState<boolean>(true);

  const canvasRef = useRef<AerovexCanvasHandle | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [shouldMountCanvas, setShouldMountCanvas] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Lazy mount 3D WebGL viewport as section approaches the screen
  useEffect(() => {
    if (shouldMountCanvas || !active || visualMode !== '3d') return;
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
      { rootMargin: '280px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [shouldMountCanvas, active, visualMode]);

  const activeSpec = useMemo(
    () =>
      INTERNAL_COMPONENTS_INVENTORY.find((item) => item.id === selectedId) ??
      INTERNAL_COMPONENTS_INVENTORY[0],
    [selectedId],
  );

  const groupedInventory = useMemo(
    () =>
      ARCHITECTURE_GROUPS.map((group) => ({
        group,
        items: INTERNAL_COMPONENTS_INVENTORY.filter(
          (item) => item.group === group,
        ),
      })),
    [],
  );

  const handleSelectComponent = (
    comp: InternalComponentSpec,
    fromCanvas = false,
  ) => {
    setSelectedId(comp.id);
    if (viewMode === 'external' && comp.id !== 'structural-frame') {
      setViewMode('internal');
    }
    if (visualMode === '3d') {
      canvasRef.current?.focusPart(comp.partId, exploded);
    }
    if (fromCanvas) {
      // Keep selection feedback clean without overriding user scroll
    }
  };

  const handleSelectFrom3D = (partId: AerovexPartId | null) => {
    if (!partId) return;
    const mapped = map3DPartToInternalId(partId);
    if (!mapped) return;
    const comp = INTERNAL_COMPONENTS_INVENTORY.find((c) => c.id === mapped);
    if (comp) {
      handleSelectComponent(comp, true);
    }
  };

  const handleHoverFrom3D = (partId: AerovexPartId | null) => {
    if (!partId) {
      setHoveredId(null);
      return;
    }
    setHoveredId(map3DPartToInternalId(partId));
  };

  const handleSwitchViewMode = (next: AerovexViewMode) => {
    setViewMode(next);
    if (next === 'external') {
      setExploded(0);
    }
  };

  const handleExplode = () => {
    setExploded(1);
    if (viewMode === 'external') {
      setViewMode('internal');
    }
    canvasRef.current?.frameExploded(true);
  };

  const handleReassemble = () => {
    setExploded(0);
    canvasRef.current?.frameExploded(false);
  };

  const handleExplosionSlider = (pct: number) => {
    const next = Math.max(0, Math.min(1, pct / 100));
    const wasAssembled = exploded <= 0.05;
    setExploded(next);
    if (wasAssembled && next > 0.35) {
      if (viewMode === 'external') {
        setViewMode('internal');
      }
      canvasRef.current?.frameExploded(true);
    } else if (!wasAssembled && next <= 0.01) {
      canvasRef.current?.frameExploded(false);
    }
  };

  const handleResetAssembly = () => {
    setExploded(0);
    setViewMode('internal');
    setSelectedId('lower-hepa-1');
    canvasRef.current?.resetView();
  };

  const effective3DAvailable = visualMode === '3d' && !webglFailed;

  const isZoneHighlighted = (id: InternalComponentSpec['id']) =>
    selectedId === id || hoveredId === id;

  return (
    <section
      id="ap-internal"
      aria-label="04 Internal Engineering Architecture"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12 space-y-unit-6"
    >
      <div className="air-panel air-panel-edge rounded-lg overflow-hidden">
        <div
          aria-hidden="true"
          className="air-accent-rule absolute top-0 left-0 right-0 opacity-85"
        />

        {/* Header */}
        <div className="px-unit-5 sm:px-unit-8 py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="font-mono text-label-sm air-gradient-accent block">
              04 · Internal Engineering Architecture
            </span>
            <h2 className="font-headline text-headline-md text-primary-text">
              Coaxial Internal Stack, Compartments &amp; Structural Supports
            </h2>
            <p className="font-body text-body-md text-secondary-text max-w-[66ch]">
              Synchronized inspection of every documented internal assembly in the
              blueprint&apos;s Cross-Section View (&quot;Updated Stack Sequence&quot;)
              and Isometric Cutaway—covering vertical placement, horizontal fan and
              HEPA shelf seating, electronics bay isolation, and undocumented
              mechanical gaps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* 3 Viewer Modes: External / Internal / Component */}
            <div
              role="group"
              aria-label="Switch 3D enclosure viewer mode"
              className="flex flex-wrap items-center rounded-md border border-[var(--ap-hairline-strong)] bg-[#050911] p-0.5"
            >
              {INTERNAL_VIEW_MODE_OPTIONS.map((opt) => {
                const isSelected = viewMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSwitchViewMode(opt.id)}
                    aria-pressed={isSelected}
                    className={`min-h-[34px] px-2.5 rounded font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[var(--ap-electric)]/28 text-white'
                        : 'text-secondary-text hover:text-[var(--ap-ice)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* 3D Procedural Geometry vs Blueprint-Derived Illustration Switch */}
            <div
              role="group"
              aria-label="Switch between 3D geometry and blueprint cross-section illustration"
              className="flex items-center rounded-md border border-[var(--ap-hairline)] bg-[#050911] p-0.5"
            >
              <button
                type="button"
                onClick={() => setVisualMode('3d')}
                aria-pressed={visualMode === '3d'}
                disabled={webglFailed}
                className={`min-h-[34px] px-3 rounded font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  effective3DAvailable
                    ? 'bg-[var(--ap-electric)]/25 text-white'
                    : 'text-secondary-text hover:text-[var(--ap-ice)] disabled:opacity-45'
                }`}
              >
                <Box size={12} aria-hidden="true" />
                <span>3D Cutaway</span>
              </button>
              <button
                type="button"
                onClick={() => setVisualMode('illustration')}
                aria-pressed={!effective3DAvailable}
                className={`min-h-[34px] px-3 rounded font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  !effective3DAvailable
                    ? 'bg-[var(--ap-electric)]/25 text-white'
                    : 'text-secondary-text hover:text-[var(--ap-ice)]'
                }`}
              >
                <Eye size={12} aria-hidden="true" />
                <span>Cross-Section Illustration</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sub-toolbar: Geometry Fidelity Notice + 3D Stack Controls */}
        <div className="px-unit-5 sm:px-unit-8 py-3 border-b border-[var(--ap-hairline)] bg-[#050911] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px]">
            <span className="text-[var(--ap-cyan)]">
              {effective3DAvailable
                ? 'Conceptual 3D Geometry (Blueprint-Derived)'
                : 'Blueprint-Derived Technical Illustration'}
            </span>
            <span className="text-secondary-text" aria-hidden="true">
              ·
            </span>
            <span className="text-secondary-text">
              {effective3DAvailable
                ? 'Illustrative procedural assembly — not an exact physical CAD model'
                : 'Proportional cross-section schematic — not an exact CAD model'}
            </span>
          </div>

          {effective3DAvailable && (
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleExplode}
                aria-pressed={exploded > 0.05}
                className={`min-h-[32px] px-3 rounded-md border font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  exploded > 0.05
                    ? 'border-[var(--ap-cyan)]/75 bg-[var(--ap-electric)]/26 text-white'
                    : 'border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/12 text-[var(--ap-ice)] hover:bg-[var(--ap-electric)]/22'
                }`}
              >
                <Layers size={12} aria-hidden="true" />
                <span>Explode</span>
              </button>
              <button
                type="button"
                onClick={handleReassemble}
                disabled={exploded <= 0.05}
                className={`min-h-[32px] px-2.5 rounded-md border font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  exploded > 0.05
                    ? 'border-[var(--ap-hairline-strong)] bg-white/[0.06] text-[var(--ap-ice)] hover:bg-white/[0.12] hover:text-white'
                    : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text/50 cursor-not-allowed'
                }`}
              >
                <Minimize2 size={12} aria-hidden="true" />
                <span>Reassemble</span>
              </button>
              <label className="flex items-center gap-2 min-w-[125px] max-w-[170px] px-1">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(exploded * 100)}
                  onChange={(e) => handleExplosionSlider(Number(e.target.value))}
                  aria-label="Internal stack explosion intensity"
                  className="w-full accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
                />
                <span className="font-mono text-[11px] text-[var(--ap-ice)] tabular-nums w-8 text-right shrink-0">
                  {Math.round(exploded * 100)}%
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowLabels((prev) => !prev)}
                aria-pressed={showLabels}
                className={`min-h-[32px] px-2.5 rounded-md border font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  showLabels
                    ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/20 text-[var(--ap-ice)]'
                    : 'border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-white'
                }`}
              >
                <Tag size={12} aria-hidden="true" />
                <span>{showLabels ? 'Labels: ON' : 'Labels: OFF'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetAssembly}
                className="min-h-[32px] px-2.5 rounded-md border border-[var(--ap-hairline)] bg-white/[0.03] hover:border-[var(--ap-cyan)]/55 font-mono text-[11px] text-secondary-text hover:text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Reset Assembly</span>
              </button>
            </div>
          )}
        </div>

        {/* Synchronized Visual Model (Left) + Organized Component List & Details (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--ap-hairline)]">
          {/* LEFT: Visual Model Viewport (3D Cutaway / External OR Cross-Section SVG Illustration) */}
          <div className="lg:col-span-7 p-unit-4 sm:p-unit-6 bg-[#04070d] flex flex-col justify-between gap-4">
            <div
              ref={viewportRef}
              className="relative w-full h-[500px] sm:h-[580px] rounded-lg border border-[var(--ap-hairline)] bg-[radial-gradient(circle_at_center,rgba(26,56,96,0.16),#03060c_74%)] overflow-hidden"
            >
              {effective3DAvailable ? (
                <>
                  {!webglReady && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#04070d]/95 p-6 text-center gap-3">
                      <Box size={28} className="text-[var(--ap-cyan)]/75" aria-hidden="true" />
                      <span className="font-mono text-[11px] text-[var(--ap-cyan)]">
                        Initializing interactive 3D internal cutaway…
                      </span>
                    </div>
                  )}

                  {shouldMountCanvas && (
                    <Suspense fallback={null}>
                      <LazyAerovexCanvas
                        ref={canvasRef}
                        active={active && effective3DAvailable}
                        mode="auto"
                        fanLevel={2}
                        exploded={exploded}
                        viewMode={viewMode}
                        showAirflow={false}
                        airflowPlaying={false}
                        airflowStage={null}
                        autoRotate={false}
                        showLabels={showLabels}
                        allowAssembledLabels
                        selectedPart={activeSpec.partId}
                        onSelectPart={handleSelectFrom3D}
                        onHoverPart={handleHoverFrom3D}
                        onReady={() => setWebglReady(true)}
                        onWebGLUnavailable={() => setWebglFailed(true)}
                      />
                    </Suspense>
                  )}

                  {/* Subtle HUD strip */}
                  <div className="pointer-events-none absolute top-3 left-3 z-20 rounded border border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.88)] px-2.5 py-1 font-mono text-[10px] text-[var(--ap-ice)]">
                    {viewMode === 'external'
                      ? 'External View · Complete exterior shell'
                      : viewMode === 'internal'
                        ? exploded > 0.5
                          ? 'Internal View · Exterior hidden & exploded stack'
                          : 'Internal View · Exterior panels hidden · Internals exposed'
                        : `Component View · Isolating ${activeSpec.num} ${activeSpec.name}`}
                  </div>

                  <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 rounded border border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.9)] px-3 py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[var(--ap-cyan)]">
                      Highlighted: {activeSpec.num} · {activeSpec.name}
                    </span>
                    <span className="text-secondary-text">
                      Drag: 360° Orbit · Right-drag: Pan · Scroll: Zoom
                    </span>
                  </div>
                </>
              ) : (
                /* BLUEPRINT-DERIVED TECHNICAL CROSS-SECTION ILLUSTRATION */
                <div className="relative w-full h-full flex items-center justify-center p-2">
                  <svg
                    viewBox="0 0 560 620"
                    className="w-full h-full max-h-[560px] select-none"
                    role="img"
                    aria-label="Blueprint-derived technical cross-section illustration of AeroSentinel internal components and mounting shelves"
                  >
                    <defs>
                      <pattern
                        id="ap-int-grid"
                        width="24"
                        height="24"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 24 0 L 0 0 0 24"
                          fill="none"
                          stroke="rgba(56, 189, 248, 0.06)"
                          strokeWidth="0.75"
                        />
                      </pattern>
                      <pattern
                        id="ap-int-hatch"
                        width="8"
                        height="8"
                        patternTransform="rotate(45 0 0)"
                        patternUnits="userSpaceOnUse"
                      >
                        <line
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="8"
                          stroke="rgba(125, 211, 252, 0.22)"
                          strokeWidth="1.5"
                        />
                      </pattern>
                    </defs>

                    <rect width="560" height="620" fill="url(#ap-int-grid)" />

                    {/* Top Sloped Solar Cap Reference (non-internal crown) */}
                    <g opacity={0.85}>
                      <polygon
                        points="166,72 354,50 354,66 166,82"
                        fill="#0e2c52"
                        stroke="#60a5fa"
                        strokeWidth="1.2"
                      />
                      <rect
                        x="154"
                        y="80"
                        width="212"
                        height="14"
                        rx="2"
                        fill="#1e293b"
                        stroke="#60a5fa"
                        strokeWidth="1.2"
                      />
                      <text
                        x="388"
                        y="64"
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        5V Solar Cap (Top Reference)
                      </text>
                      <line
                        x1="354"
                        y1="60"
                        x2="383"
                        y2="60"
                        stroke="#475569"
                        strokeDasharray="3 2"
                      />
                    </g>

                    {/* 08 · STRUCTURAL FRAME, CORNER PILLARS & INNER SUPPORT LEDGES */}
                    <g
                      onClick={() =>
                        handleSelectComponent(
                          INTERNAL_COMPONENTS_INVENTORY.find(
                            (c) => c.id === 'structural-frame',
                          )!,
                        )
                      }
                      onMouseEnter={() => setHoveredId('structural-frame')}
                      onMouseLeave={() => setHoveredId(null)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label="Inspect 08 Hexagonal Column Frame and Structural Supports"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectComponent(
                            INTERNAL_COMPONENTS_INVENTORY.find(
                              (c) => c.id === 'structural-frame',
                            )!,
                          );
                        }
                      }}
                    >
                      {/* Left & Right Structural Side Walls */}
                      <rect
                        x="164"
                        y="94"
                        width="16"
                        height="472"
                        fill="url(#ap-int-hatch)"
                        stroke={
                          isZoneHighlighted('structural-frame')
                            ? '#22d3ee'
                            : '#60a5fa'
                        }
                        strokeWidth={isZoneHighlighted('structural-frame') ? 2.2 : 1.3}
                      />
                      <rect
                        x="340"
                        y="94"
                        width="16"
                        height="472"
                        fill="url(#ap-int-hatch)"
                        stroke={
                          isZoneHighlighted('structural-frame')
                            ? '#22d3ee'
                            : '#60a5fa'
                        }
                        strokeWidth={isZoneHighlighted('structural-frame') ? 2.2 : 1.3}
                      />

                      {/* Stepped Inner Support Ledges for Upper HEPA, Booster Fan 2, Lower HEPA, Inlet Fan 1 */}
                      {[258, 304, 344, 384, 424, 464, 504].map((ly) => (
                        <React.Fragment key={ly}>
                          <rect
                            x="180"
                            y={ly}
                            width="12"
                            height="6"
                            fill={
                              isZoneHighlighted('structural-frame')
                                ? '#22d3ee'
                                : '#38bdf8'
                            }
                            fillOpacity={0.65}
                          />
                          <rect
                            x="328"
                            y={ly}
                            width="12"
                            height="6"
                            fill={
                              isZoneHighlighted('structural-frame')
                                ? '#22d3ee'
                                : '#38bdf8'
                            }
                            fillOpacity={0.65}
                          />
                        </React.Fragment>
                      ))}

                      {/* Heavy Base Mounting Flange Floor */}
                      <rect
                        x="140"
                        y="566"
                        width="240"
                        height="16"
                        rx="2"
                        fill="#1a2434"
                        stroke={
                          isZoneHighlighted('structural-frame')
                            ? '#22d3ee'
                            : '#60a5fa'
                        }
                        strokeWidth={isZoneHighlighted('structural-frame') ? 2.2 : 1.4}
                      />
                    </g>

                    {/* EXTERNAL VIEW SOLID FACADE OVERLAY (when viewMode === 'external') */}
                    {viewMode === 'external' ? (
                      <g>
                        {/* Solid front hex enclosure walls obscuring internal stack */}
                        <rect
                          x="180"
                          y="94"
                          width="160"
                          height="472"
                          fill="#121a27"
                          stroke="#47668a"
                          strokeWidth="1.2"
                        />
                        {/* Center vertical hex ridge */}
                        <line
                          x1="260"
                          y1="94"
                          x2="260"
                          y2="566"
                          stroke="#7dd3fc"
                          strokeWidth="1.6"
                          strokeOpacity="0.65"
                        />
                        {/* Front-right OLED & LED Status Bar */}
                        <rect
                          x="270"
                          y="108"
                          width="56"
                          height="28"
                          fill="#040812"
                          stroke="#38bdf8"
                          strokeWidth="1.3"
                        />
                        <text
                          x="298"
                          y="125"
                          fill="#67e8f9"
                          fontSize="8"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          32 NORMAL
                        </text>
                        <rect x="270" y="140" width="56" height="5" fill="#22d3ee" />
                        {/* Upper 8-slat exhaust louvers */}
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                          <line
                            key={`ex-${i}`}
                            x1="188"
                            y1={182 + i * 8.5}
                            x2="332"
                            y2={182 + i * 8.5}
                            stroke="#48a8ff"
                            strokeWidth="2"
                            strokeOpacity="0.7"
                          />
                        ))}
                        {/* Lower 5-slat intake louvers */}
                        {[0, 1, 2, 3, 4].map((i) => (
                          <line
                            key={`in-${i}`}
                            x1="188"
                            y1={514 + i * 9}
                            x2="332"
                            y2={514 + i * 9}
                            stroke="#48a8ff"
                            strokeWidth="2"
                            strokeOpacity="0.7"
                          />
                        ))}
                        <text
                          x="260"
                          y="354"
                          fill="#94a3b8"
                          fontSize="11"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          EXTERNAL SHELL SEALED
                        </text>
                        <text
                          x="260"
                          y="372"
                          fill="#38bdf8"
                          fontSize="10"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          Switch to Internal View to inspect stack
                        </text>
                      </g>
                    ) : (
                      /* INTERNAL VIEW: FULL CROSS-SECTION STACK */
                      <g>
                        {/* 07 · TOP-LEVEL SLIM AI CONTROLLER COMPARTMENT */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'controller-bay',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('controller-bay')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 07 Top-Level Slim AI Controller Compartment"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'controller-bay',
                                )!,
                              );
                            }
                          }}
                        >
                          <rect
                            x="180"
                            y="96"
                            width="160"
                            height="64"
                            fill={
                              isZoneHighlighted('controller-bay')
                                ? 'rgba(34, 211, 238, 0.16)'
                                : '#0b1422'
                            }
                            stroke={
                              isZoneHighlighted('controller-bay')
                                ? '#22d3ee'
                                : '#35557a'
                            }
                            strokeWidth={
                              isZoneHighlighted('controller-bay') ? 2.2 : 1.1
                            }
                          />
                          {/* Horizontal PCB + ESP32 + MQ-135 + PM2.5 + OLED Front */}
                          <rect
                            x="194"
                            y="138"
                            width="132"
                            height="7"
                            fill="#0d5b54"
                            stroke="#2dd4bf"
                            strokeWidth="0.9"
                          />
                          <rect
                            x="202"
                            y="120"
                            width="44"
                            height="18"
                            rx="1.5"
                            fill="#1e293b"
                            stroke="#60a5fa"
                            strokeWidth="1"
                          />
                          <text
                            x="224"
                            y="132"
                            fill="#bae6fd"
                            fontSize="7.5"
                            fontFamily="monospace"
                            textAnchor="middle"
                          >
                            ESP32
                          </text>
                          <circle
                            cx="266"
                            cy="128"
                            r="9"
                            fill="#334155"
                            stroke="#93c5fd"
                            strokeWidth="1"
                          />
                          <rect
                            x="286"
                            y="116"
                            width="34"
                            height="20"
                            fill="#050911"
                            stroke="#38bdf8"
                            strokeWidth="1.2"
                          />
                          <text
                            x="303"
                            y="129"
                            fill="#67e8f9"
                            fontSize="6.8"
                            fontFamily="monospace"
                            textAnchor="middle"
                          >
                            OLED
                          </text>
                          <text
                            x="388"
                            y="126"
                            fill={
                              isZoneHighlighted('controller-bay')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            07 · AI Controller Bay
                          </text>
                          <text
                            x="388"
                            y="140"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            ESP32 · Sensors · OLED
                          </text>
                          <line
                            x1="340"
                            y1="128"
                            x2="383"
                            y2="128"
                            stroke={
                              isZoneHighlighted('controller-bay')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 06 · UPPER EXHAUST PLENUM & SOLID HORIZONTAL PARTITION */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'exhaust-plenum',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('exhaust-plenum')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 06 Upper Exhaust Plenum and Partition Wall"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'exhaust-plenum',
                                )!,
                              );
                            }
                          }}
                        >
                          {/* Solid Horizontal Partition Wall */}
                          <rect
                            x="180"
                            y="160"
                            width="160"
                            height="12"
                            fill="#1e293b"
                            stroke={
                              isZoneHighlighted('exhaust-plenum')
                                ? '#22d3ee'
                                : '#38bdf8'
                            }
                            strokeWidth={
                              isZoneHighlighted('exhaust-plenum') ? 2 : 1.2
                            }
                          />
                          <rect
                            x="180"
                            y="172"
                            width="160"
                            height="74"
                            fill={
                              isZoneHighlighted('exhaust-plenum')
                                ? 'rgba(34, 211, 238, 0.14)'
                                : '#08101c'
                            }
                            stroke={
                              isZoneHighlighted('exhaust-plenum')
                                ? '#22d3ee'
                                : '#334155'
                            }
                            strokeWidth={
                              isZoneHighlighted('exhaust-plenum') ? 2 : 1
                            }
                          />
                          {/* Exhaust louver bands left & right walls */}
                          {[0, 1, 2, 3, 4, 5].map((i) => (
                            <React.Fragment key={`ex-slot-${i}`}>
                              <line
                                x1="164"
                                y1={184 + i * 9}
                                x2="180"
                                y2={184 + i * 9}
                                stroke="#38bdf8"
                                strokeWidth="1.8"
                              />
                              <line
                                x1="340"
                                y1={184 + i * 9}
                                x2="356"
                                y2={184 + i * 9}
                                stroke="#38bdf8"
                                strokeWidth="1.8"
                              />
                            </React.Fragment>
                          ))}
                          {/* Radial clean air arrows */}
                          <path
                            d="M 248 240 Q 248 205 152 205"
                            fill="none"
                            stroke="#67e8f9"
                            strokeWidth="1.6"
                            strokeDasharray="4 3"
                          />
                          <path
                            d="M 272 240 Q 272 205 368 205"
                            fill="none"
                            stroke="#67e8f9"
                            strokeWidth="1.6"
                            strokeDasharray="4 3"
                          />
                          <text
                            x="388"
                            y="206"
                            fill={
                              isZoneHighlighted('exhaust-plenum')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            06 · Exhaust Plenum
                          </text>
                          <text
                            x="388"
                            y="220"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            + Horizontal Partition
                          </text>
                          <line
                            x1="340"
                            y1="210"
                            x2="383"
                            y2="210"
                            stroke={
                              isZoneHighlighted('exhaust-plenum')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 05 · UPPER H13 HEPA FILTER DISC 2 */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'upper-hepa-2',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('upper-hepa-2')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 05 H13 HEPA Filter Disc 2"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'upper-hepa-2',
                                )!,
                              );
                            }
                          }}
                        >
                          <rect
                            x="192"
                            y="252"
                            width="136"
                            height="52"
                            rx="2"
                            fill={
                              isZoneHighlighted('upper-hepa-2')
                                ? 'rgba(34, 211, 238, 0.22)'
                                : '#172334'
                            }
                            stroke={
                              isZoneHighlighted('upper-hepa-2')
                                ? '#22d3ee'
                                : '#64748b'
                            }
                            strokeWidth={
                              isZoneHighlighted('upper-hepa-2') ? 2.4 : 1.4
                            }
                          />
                          {Array.from({ length: 16 }).map((_, idx) => (
                            <line
                              key={`p2-${idx}`}
                              x1={200 + idx * 8}
                              y1="256"
                              x2={200 + idx * 8}
                              y2="300"
                              stroke="#cbd5e1"
                              strokeOpacity="0.45"
                              strokeWidth="1.2"
                            />
                          ))}
                          <text
                            x="388"
                            y="278"
                            fill={
                              isZoneHighlighted('upper-hepa-2')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            05 · H13 HEPA Disc 2
                          </text>
                          <text
                            x="388"
                            y="292"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            Coaxial Stage 2
                          </text>
                          <line
                            x1="328"
                            y1="280"
                            x2="383"
                            y2="280"
                            stroke={
                              isZoneHighlighted('upper-hepa-2')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 04 · BOOSTER FAN 2 (UPPER DC BRUSHLESS FAN) */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'booster-fan-2',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('booster-fan-2')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 04 Booster Fan 2"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'booster-fan-2',
                                )!,
                              );
                            }
                          }}
                        >
                          <rect
                            x="192"
                            y="336"
                            width="136"
                            height="28"
                            rx="2"
                            fill={
                              isZoneHighlighted('booster-fan-2')
                                ? 'rgba(34, 211, 238, 0.24)'
                                : '#0e1726'
                            }
                            stroke={
                              isZoneHighlighted('booster-fan-2')
                                ? '#22d3ee'
                                : '#38bdf8'
                            }
                            strokeWidth={
                              isZoneHighlighted('booster-fan-2') ? 2.4 : 1.3
                            }
                          />
                          <rect
                            x="246"
                            y="340"
                            width="28"
                            height="20"
                            rx="2"
                            fill="#334155"
                          />
                          <line
                            x1="202"
                            y1="350"
                            x2="246"
                            y2="345"
                            stroke="#7dd3fc"
                            strokeWidth="2.5"
                          />
                          <line
                            x1="274"
                            y1="355"
                            x2="318"
                            y2="350"
                            stroke="#7dd3fc"
                            strokeWidth="2.5"
                          />
                          {/* Inter-stage upward arrows from blueprint */}
                          <line
                            x1="260"
                            y1="332"
                            x2="260"
                            y2="312"
                            stroke="#67e8f9"
                            strokeWidth="1.6"
                          />
                          <polygon
                            points="260,308 256,315 264,315"
                            fill="#67e8f9"
                          />
                          <line
                            x1="260"
                            y1="386"
                            x2="260"
                            y2="368"
                            stroke="#67e8f9"
                            strokeWidth="1.6"
                          />
                          <polygon
                            points="260,365 256,372 264,372"
                            fill="#67e8f9"
                          />
                          <text
                            x="388"
                            y="348"
                            fill={
                              isZoneHighlighted('booster-fan-2')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            04 · Booster Fan 2
                          </text>
                          <text
                            x="388"
                            y="362"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            Inter-Stage Axial (+Y)
                          </text>
                          <line
                            x1="328"
                            y1="350"
                            x2="383"
                            y2="350"
                            stroke={
                              isZoneHighlighted('booster-fan-2')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 03 · LOWER H13 HEPA FILTER DISC 1 */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'lower-hepa-1',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('lower-hepa-1')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 03 H13 HEPA Filter Disc 1"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'lower-hepa-1',
                                )!,
                              );
                            }
                          }}
                        >
                          <rect
                            x="192"
                            y="394"
                            width="136"
                            height="52"
                            rx="2"
                            fill={
                              isZoneHighlighted('lower-hepa-1')
                                ? 'rgba(34, 211, 238, 0.22)'
                                : '#172334'
                            }
                            stroke={
                              isZoneHighlighted('lower-hepa-1')
                                ? '#22d3ee'
                                : '#64748b'
                            }
                            strokeWidth={
                              isZoneHighlighted('lower-hepa-1') ? 2.4 : 1.4
                            }
                          />
                          {Array.from({ length: 16 }).map((_, idx) => (
                            <line
                              key={`p1-${idx}`}
                              x1={200 + idx * 8}
                              y1="398"
                              x2={200 + idx * 8}
                              y2="442"
                              stroke="#cbd5e1"
                              strokeOpacity="0.45"
                              strokeWidth="1.2"
                            />
                          ))}
                          <text
                            x="388"
                            y="418"
                            fill={
                              isZoneHighlighted('lower-hepa-1')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            03 · H13 HEPA Disc 1
                          </text>
                          <text
                            x="388"
                            y="432"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            Coaxial Stage 1
                          </text>
                          <line
                            x1="328"
                            y1="420"
                            x2="383"
                            y2="420"
                            stroke={
                              isZoneHighlighted('lower-hepa-1')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 02 · INLET FAN 1 (LOWER DC BRUSHLESS FAN) */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'inlet-fan-1',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('inlet-fan-1')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 02 Inlet Fan 1"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'inlet-fan-1',
                                )!,
                              );
                            }
                          }}
                        >
                          <rect
                            x="192"
                            y="476"
                            width="136"
                            height="28"
                            rx="2"
                            fill={
                              isZoneHighlighted('inlet-fan-1')
                                ? 'rgba(34, 211, 238, 0.24)'
                                : '#0e1726'
                            }
                            stroke={
                              isZoneHighlighted('inlet-fan-1')
                                ? '#22d3ee'
                                : '#38bdf8'
                            }
                            strokeWidth={
                              isZoneHighlighted('inlet-fan-1') ? 2.4 : 1.3
                            }
                          />
                          <rect
                            x="246"
                            y="480"
                            width="28"
                            height="20"
                            rx="2"
                            fill="#334155"
                          />
                          <line
                            x1="202"
                            y1="490"
                            x2="246"
                            y2="485"
                            stroke="#7dd3fc"
                            strokeWidth="2.5"
                          />
                          <line
                            x1="274"
                            y1="495"
                            x2="318"
                            y2="490"
                            stroke="#7dd3fc"
                            strokeWidth="2.5"
                          />
                          <text
                            x="388"
                            y="488"
                            fill={
                              isZoneHighlighted('inlet-fan-1')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            02 · Inlet Fan 1
                          </text>
                          <text
                            x="388"
                            y="502"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            Primary Axial (+Y)
                          </text>
                          <line
                            x1="328"
                            y1="490"
                            x2="383"
                            y2="490"
                            stroke={
                              isZoneHighlighted('inlet-fan-1')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 01 · LOWER AIR INTAKE PLENUM & BASE FLOOR */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'intake-plenum',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('intake-plenum')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 01 Lower Air Intake Plenum"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'intake-plenum',
                                )!,
                              );
                            }
                          }}
                        >
                          <rect
                            x="180"
                            y="510"
                            width="160"
                            height="56"
                            fill={
                              isZoneHighlighted('intake-plenum')
                                ? 'rgba(34, 211, 238, 0.16)'
                                : '#08101c'
                            }
                            stroke={
                              isZoneHighlighted('intake-plenum')
                                ? '#22d3ee'
                                : '#334155'
                            }
                            strokeWidth={
                              isZoneHighlighted('intake-plenum') ? 2 : 1
                            }
                          />
                          {/* Horizontal Dirty Air / Air Intake turning curves */}
                          <path
                            d="M 148 542 L 210 542 Q 246 542 246 510"
                            fill="none"
                            stroke="#67e8f9"
                            strokeWidth="1.6"
                            strokeDasharray="4 3"
                          />
                          <path
                            d="M 372 542 L 310 542 Q 274 542 274 510"
                            fill="none"
                            stroke="#67e8f9"
                            strokeWidth="1.6"
                            strokeDasharray="4 3"
                          />
                          <text
                            x="388"
                            y="540"
                            fill={
                              isZoneHighlighted('intake-plenum')
                                ? '#67e8f9'
                                : '#e2e8f0'
                            }
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            01 · Intake Plenum
                          </text>
                          <text
                            x="388"
                            y="554"
                            fill="#94a3b8"
                            fontSize="8.8"
                            fontFamily="monospace"
                          >
                            Flange 85mm x 95mm
                          </text>
                          <line
                            x1="340"
                            y1="544"
                            x2="383"
                            y2="544"
                            stroke={
                              isZoneHighlighted('intake-plenum')
                                ? '#22d3ee'
                                : '#475569'
                            }
                          />
                        </g>

                        {/* 09 · CONCEPTUAL SCHEMATIC WIRING LINKS */}
                        <g
                          onClick={() =>
                            handleSelectComponent(
                              INTERNAL_COMPONENTS_INVENTORY.find(
                                (c) => c.id === 'wiring-harness',
                              )!,
                            )
                          }
                          onMouseEnter={() => setHoveredId('wiring-harness')}
                          onMouseLeave={() => setHoveredId(null)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label="Inspect 09 Schematic Power and Dual-Fan PWM Wiring Links"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(
                                INTERNAL_COMPONENTS_INVENTORY.find(
                                  (c) => c.id === 'wiring-harness',
                                )!,
                              );
                            }
                          }}
                        >
                          <path
                            d="M 224 94 L 224 120 M 246 132 L 286 126 M 202 132 L 186 132 L 186 490 L 204 490 M 186 350 L 204 350"
                            fill="none"
                            stroke={
                              isZoneHighlighted('wiring-harness')
                                ? '#22d3ee'
                                : '#3b82f6'
                            }
                            strokeWidth={
                              isZoneHighlighted('wiring-harness') ? 2.6 : 1.7
                            }
                            strokeDasharray="4 2"
                          />
                        </g>

                      </g>
                    )}

                    {/* Left Overall Verified Height Dimension Bar */}
                    <g fontFamily="monospace" fontSize="10">
                      <line
                        x1="86"
                        y1="50"
                        x2="164"
                        y2="50"
                        stroke="#22d3ee"
                        strokeDasharray="3 3"
                        strokeOpacity="0.6"
                      />
                      <line
                        x1="86"
                        y1="582"
                        x2="140"
                        y2="582"
                        stroke="#22d3ee"
                        strokeDasharray="3 3"
                        strokeOpacity="0.6"
                      />
                      <line
                        x1="96"
                        y1="54"
                        x2="96"
                        y2="578"
                        stroke="#22d3ee"
                        strokeWidth="1.3"
                      />
                      <rect
                        x="12"
                        y="296"
                        width="136"
                        height="34"
                        rx="3"
                        fill="#050911"
                        fillOpacity="0.94"
                        stroke="#22d3ee"
                        strokeOpacity="0.5"
                      />
                      <text x="80" y="311" fill="#a5f3fc" textAnchor="middle">
                        H: 220 mm (Sheet)
                      </text>
                      <text x="80" y="324" fill="#67e8f9" textAnchor="middle">
                        1,000 mm (Scale)
                      </text>

                      {/* 08 Frame leader on lower left */}
                      <text
                        x="16"
                        y="416"
                        fill={
                          isZoneHighlighted('structural-frame')
                            ? '#67e8f9'
                            : '#cbd5e1'
                        }
                      >
                        08 · Hex Frame &amp;
                      </text>
                      <text
                        x="16"
                        y="429"
                        fill={
                          isZoneHighlighted('structural-frame')
                            ? '#67e8f9'
                            : '#94a3b8'
                        }
                        fontSize="9"
                      >
                        Stepped Shelves
                      </text>
                      <line
                        x1="126"
                        y1="420"
                        x2="164"
                        y2="420"
                        stroke={
                          isZoneHighlighted('structural-frame')
                            ? '#22d3ee'
                            : '#475569'
                        }
                      />
                    </g>
                  </svg>

                  <div className="pointer-events-none absolute top-3 left-3 rounded border border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.88)] px-2.5 py-1 font-mono text-[10px] text-[var(--ap-ice)] inline-flex items-center gap-1.5">
                    <Maximize2
                      size={11}
                      className="text-[var(--ap-cyan)]"
                      aria-hidden="true"
                    />
                    <span>
                      Illustrative Cross-Section · Click any internal zone (01–09)
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-secondary-text">
              <span>{AEROVEX_DISCLAIMER}</span>
              <button
                type="button"
                onClick={() => onInspectInFull3D(activeSpec.partId)}
                className="text-[var(--ap-cyan)] hover:text-white inline-flex items-center gap-1 transition-colors"
              >
                <Compass size={12} aria-hidden="true" />
                <span>Open in Section 02 Full 3D Twin</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Organized Component List + Selected Component Engineering Specification */}
          <div className="lg:col-span-5 p-unit-5 sm:p-unit-6 flex flex-col justify-between gap-unit-5">
            {/* Organized Component Inventory List */}
            <div className="space-y-4">
              {groupedInventory.map((bucket) => (
                <div key={bucket.group} className="space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)] block">
                    {bucket.group}
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {bucket.items.map((comp) => {
                      const isActive = selectedId === comp.id;
                      const isHovered = hoveredId === comp.id && !isActive;
                      return (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => handleSelectComponent(comp)}
                          onMouseEnter={() => setHoveredId(comp.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          aria-pressed={isActive}
                          className={`px-3 py-2.5 rounded-md border text-left flex items-center justify-between gap-2 transition-colors ${
                            isActive
                              ? 'border-[var(--ap-cyan)]/80 bg-[var(--ap-electric)]/22 text-white'
                              : isHovered
                                ? 'border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/10 text-[var(--ap-ice)]'
                                : 'border-[var(--ap-hairline)] bg-[#050911] text-secondary-text hover:text-[var(--ap-ice)] hover:border-[var(--ap-hairline-strong)]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-[10px] text-[var(--ap-cyan)] tabular-nums shrink-0">
                              {comp.num}
                            </span>
                            <span className="font-headline text-[13px] truncate">
                              {comp.name}
                            </span>
                          </span>
                          <span className="font-mono text-[10px] text-secondary-text shrink-0">
                            {isActive ? 'Selected' : 'Inspect'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Detailed Engineering Breakdown of Selected Component */}
            <div className="rounded-lg border border-[var(--ap-hairline-strong)] bg-[#050911] p-unit-4 sm:p-unit-5 space-y-3.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="text-[var(--ap-cyan)]">
                    Component {activeSpec.num} · {activeSpec.group}
                  </span>
                  <span
                    className={
                      activeSpec.verificationStatus === 'Verified'
                        ? 'text-[var(--ap-cyan)]'
                        : activeSpec.verificationStatus === 'Partially verified'
                          ? 'text-[var(--ap-ice)]'
                          : 'text-amber-300'
                    }
                  >
                    Status: {activeSpec.verificationStatus}
                  </span>
                </div>
                <h3 className="font-headline text-title-md text-[var(--ap-ice)]">
                  {activeSpec.name}
                </h3>
                <p className="font-mono text-[10px] text-secondary-text">
                  Blueprint Ref: {activeSpec.blueprintSource} · Label: &quot;{activeSpec.blueprintLabel}&quot;
                </p>
              </div>

              <p className="font-body text-body-md text-secondary-text leading-relaxed">
                {activeSpec.description}
              </p>

              <dl className="space-y-2.5 pt-2 border-t border-[var(--ap-hairline)] text-[12px]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)]">
                    Documented Function
                  </dt>
                  <dd className="font-body text-[var(--ap-ice)]/90 mt-0.5 leading-snug">
                    {activeSpec.functionSummary}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)]">
                    Available Dimensions
                  </dt>
                  <dd className="font-body text-[var(--ap-ice)]/90 mt-0.5 leading-snug">
                    {activeSpec.dimensions}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)]">
                    Placement &amp; Orientation
                  </dt>
                  <dd className="font-body text-secondary-text mt-0.5 leading-snug">
                    {activeSpec.placementAndOrientation}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)]">
                    Mounting &amp; Connections
                  </dt>
                  <dd className="font-body text-secondary-text mt-0.5 leading-snug">
                    {activeSpec.mountingAndConnections}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)]">
                    Housing &amp; Structural Supports
                  </dt>
                  <dd className="font-body text-secondary-text mt-0.5 leading-snug">
                    {activeSpec.housingAndSupports}
                  </dd>
                </div>
              </dl>

              <div className="pt-2.5 border-t border-[var(--ap-hairline)] space-y-1.5">
                <p className="font-mono text-[10px] text-[var(--ap-cyan)]/90 leading-relaxed">
                  Geometry Notice: {activeSpec.conceptualNotice}
                </p>
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    size={13}
                    className="text-amber-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-mono text-[10px] text-amber-300/90 leading-relaxed">
                    Missing Blueprint Data: {activeSpec.missingInfo}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Summary: Compartments, Housing & Unverified Hardware */}
        <div className="border-t border-[var(--ap-hairline)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--ap-hairline)] bg-[rgba(5,9,17,0.75)]">
          <div className="p-unit-5 sm:p-unit-6 space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)] block">
              Filter Housing &amp; Coaxial Stack
            </span>
            <h3 className="font-headline text-label-lg text-primary-text">
              Series 2-Fan / 2-HEPA Vertical Alignment
            </h3>
            <p className="font-body text-[13px] text-secondary-text leading-relaxed">
              Cross-Section View aligns Inlet Fan 1, Lower H13 HEPA Disc 1,
              Booster Fan 2, and Upper H13 HEPA Disc 2 along a single +Y vertical
              shaft seated across interior wall ledges.
            </p>
          </div>
          <div className="p-unit-5 sm:p-unit-6 space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ap-cyan)] block">
              Compartment Isolation
            </span>
            <h3 className="font-headline text-label-lg text-primary-text">
              Partitioned Slim AI Controller Head
            </h3>
            <p className="font-body text-[13px] text-secondary-text leading-relaxed">
              A solid horizontal structural partition seals the upper ESP32,
              TinyML, and MQ-135 / PM2.5 compartment away from the radial clean-air
              exhaust chamber beneath it.
            </p>
          </div>
          <div className="p-unit-5 sm:p-unit-6 space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300 block">
              Schematic-Only &amp; Omitted Details
            </span>
            <h3 className="font-headline text-label-lg text-primary-text">
              No Unverified Internal Hardware Added
            </h3>
            <p className="font-body text-[13px] text-secondary-text leading-relaxed">
              Battery/Pewar [sic] and Dual MOSFETs appear in the wiring schematic
              only; internal wire channels, fasteners, sealing gaskets, and filter
              service hatches are not drawn on the blueprint.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
