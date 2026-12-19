import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Box, RotateCcw } from 'lucide-react';
import type { AerovexOperatingModeId } from '../../data/airPurifierData';
import type { AerovexCanvasHandle } from './three/AerovexCanvas';
import type { AerovexViewMode } from './three/aerovexParts';
import {
  AEROVEX_CAMERA_PRESETS,
  AerovexCameraPresetId,
} from './three/aerovexPresets';

const LazyAerovexCanvas = lazy(() =>
  import('./three/AerovexCanvas').then((m) => ({ default: m.AerovexCanvas })),
);

const HERO_VIEW_MODES: ReadonlyArray<{ id: AerovexViewMode; label: string }> = [
  { id: 'external', label: 'External' },
  { id: 'internal', label: 'Internal' },
];

interface HeroProduct3DCardProps {
  active?: boolean;
  mode: AerovexOperatingModeId;
  fanLevel: 1 | 2 | 3;
  onInspectFull3D: () => void;
}

export const HeroProduct3DCard: React.FC<HeroProduct3DCardProps> = ({
  active = true,
  mode,
  fanLevel,
  onInspectFull3D,
}) => {
  const canvasRef = useRef<AerovexCanvasHandle | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [shouldMountCanvas, setShouldMountCanvas] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [activePreset, setActivePreset] = useState<AerovexCameraPresetId | null>('hero');
  const [viewMode, setViewMode] = useState<AerovexViewMode>('external');
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Lazy-mount WebGL only when card approaches viewport to prevent off-screen GPU duplication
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
      { rootMargin: '250px 0px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [shouldMountCanvas, active]);

  const handlePreset = (id: AerovexCameraPresetId) => {
    setActivePreset(id);
    setAutoRotate(false);
    canvasRef.current?.setPreset(id);
  };

  const handleReset = () => {
    setActivePreset('hero');
    setViewMode('external');
    setAutoRotate(true);
    canvasRef.current?.resetView();
  };

  return (
    <div className="air-panel air-panel-edge rounded-xl overflow-hidden max-w-[480px] mx-auto lg:max-w-none flex flex-col">
      <div
        aria-hidden="true"
        className="air-accent-rule absolute top-0 left-0 right-0 z-10 opacity-85"
      />

      {/* Interactive 3D Viewport */}
      <div ref={viewportRef} className="relative h-[440px] sm:h-[490px] w-full bg-[#04070D]">
        {webglFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 bg-[radial-gradient(circle_at_center,rgba(47,142,255,0.14),#04070d_72%)]">
            <Box size={32} className="text-[var(--ap-cyan)]" aria-hidden="true" />
            <p className="font-headline text-title-md text-[var(--ap-ice)]">
              AeroSentinel 3D Product Model
            </p>
            <p className="font-mono text-[11px] text-secondary-text max-w-xs">
              WebGL rendering is disabled on this browser. Inspect structural elevations in Section 03.
            </p>
          </div>
        ) : (
          <>
            {shouldMountCanvas && (
              <Suspense fallback={null}>
                <LazyAerovexCanvas
                  ref={canvasRef}
                  active={active}
                  mode={mode}
                  fanLevel={fanLevel}
                  exploded={0}
                  viewMode={viewMode}
                  showAirflow={false}
                  airflowPlaying={false}
                  airflowStage={null}
                  autoRotate={autoRotate}
                  selectedPart={null}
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
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#04070D] gap-3"
              >
                <span
                  aria-hidden="true"
                  className="w-6 h-6 rounded-full border-2 border-[var(--ap-cyan)]/25 border-t-[var(--ap-cyan)] animate-spin"
                />
                <span className="font-mono text-[11px] text-[var(--ap-ice)]/85">
                  Loading AeroSentinel 3D model…
                </span>
              </div>
            )}

            <div className="pointer-events-none hidden sm:block absolute top-3 left-3 z-10 rounded border border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.88)] px-2.5 py-1 font-mono text-[10px] text-[var(--ap-ice)]/85">
              Drag: 360° Orbit · Scroll: Zoom
            </div>

            <div
              role="group"
              aria-label="Hero 3D view mode"
              className="absolute top-3 right-3 z-10 flex items-center rounded border border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.9)] p-0.5"
            >
              {HERO_VIEW_MODES.map((opt) => {
                const isSelected = viewMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setViewMode(opt.id)}
                    aria-pressed={isSelected}
                    className={`min-h-[26px] px-2 rounded font-mono text-[10px] whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-[var(--ap-electric)]/30 text-white'
                        : 'text-[var(--ap-ice)]/75 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Camera View Presets & Reset Bar */}
      <div className="px-unit-4 py-2.5 border-t border-[var(--ap-hairline)] bg-[#050911] flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Hero 3D camera views"
          className="flex flex-wrap items-center gap-1"
        >
          {AEROVEX_CAMERA_PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset.id)}
                aria-pressed={isSelected}
                className={`min-h-[30px] px-2.5 rounded font-mono text-[11px] whitespace-nowrap shrink-0 border transition-colors ${
                  isSelected
                    ? 'border-[var(--ap-cyan)]/70 bg-[var(--ap-electric)]/24 text-white'
                    : 'border-transparent bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.06]'
                }`}
              >
                {preset.label.replace(' View', '')}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[30px] px-2.5 rounded border border-[var(--ap-hairline)] bg-white/[0.03] hover:border-[var(--ap-cyan)]/55 font-mono text-[11px] text-secondary-text hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw size={11} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Footer Link */}
      <div className="px-unit-4 sm:px-unit-5 py-unit-3 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.92)] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <button
          type="button"
          onClick={onInspectFull3D}
          className="text-[var(--ap-ice)]/90 hover:text-white transition-colors"
        >
          Open Exploded 3D &amp; Airflow Twin
        </button>
      </div>
    </div>
  );
};
