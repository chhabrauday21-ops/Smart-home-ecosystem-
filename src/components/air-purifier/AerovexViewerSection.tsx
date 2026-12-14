import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Wind,
} from 'lucide-react';
import aerovexFallbackHero from '../../assets/images/aerovex_ap01_hero_1797223900938.jpg';
import {
  AEROVEX_DISCLAIMER,
  AEROVEX_OPERATING_MODES,
  AerovexOperatingModeId,
} from '../../data/airPurifierData';
import { ResilientImage } from '../ui/ResilientImage';
import {
  AEROVEX_CAMERA_PRESETS,
  AerovexCameraPresetId,
  AerovexCanvas,
  AerovexCanvasHandle,
} from './three/AerovexCanvas';

interface AerovexViewerSectionProps {
  mode: AerovexOperatingModeId;
  fanLevel: 1 | 2 | 3;
  onSelectMode: (mode: AerovexOperatingModeId) => void;
}

export const AerovexViewerSection: React.FC<AerovexViewerSectionProps> = ({
  mode,
  fanLevel,
  onSelectMode,
}) => {
  const canvasRef = useRef<AerovexCanvasHandle | null>(null);
  const [activePreset, setActivePreset] = useState<AerovexCameraPresetId>('hero');
  const [exploded, setExploded] = useState(0);
  const [showAirflow, setShowAirflow] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Keyboard shortcut 'H' toggles dock visibility when not typing in an input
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
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePreset = (id: AerovexCameraPresetId) => {
    setActivePreset(id);
    setAutoRotate(false);
    canvasRef.current?.setPreset(id);
  };

  const handleReset = () => {
    setExploded(0);
    setShowAirflow(false);
    setAutoRotate(false);
    setActivePreset('hero');
    canvasRef.current?.resetView();
  };

  return (
    <div className="air-panel air-panel-edge rounded-xl overflow-hidden">
      <div
        aria-hidden="true"
        className="air-accent-rule absolute top-0 left-0 right-0 opacity-85 z-10"
      />

      {/* Clean Top Header Bar */}
      <div className="px-unit-5 sm:px-unit-8 py-unit-4 sm:py-unit-5 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm">
            <span className="air-gradient-accent">02 · Product Design</span>
            <span className="text-secondary-text" aria-hidden="true">
              ·
            </span>
            <span className="text-secondary-text">Interactive 3D Concept Model</span>
          </div>
          <h2 className="font-headline text-headline-md text-primary-text">
            AEROVEX AP-01 Studio Viewer
          </h2>
        </div>

        <div className="text-left lg:text-right space-y-0.5">
          <p className="font-mono text-[11px] text-[var(--ap-ice)]/90">
            Conceptual demonstration · Not final physical prototype
          </p>
          <p className="font-mono text-[10px] text-[var(--ap-cyan)]/80">
            {AEROVEX_DISCLAIMER}
          </p>
        </div>
      </div>

      {/* 100% Unobstructed 3D Viewport with Unified Collapsible Bottom Dock */}
      <div className="relative w-full h-[clamp(420px,62vh,620px)] bg-[#050911] overflow-hidden">
        {/* Top-left subtle static hint (zero pills/backdrop-blur over WebGL) */}
        <div className="pointer-events-none absolute top-3 left-4 z-10 flex items-center gap-3 font-mono text-[11px] text-white/55">
          <span>Drag to orbit · Scroll to zoom</span>
        </div>

        {/* Top-right compact interaction cue */}
        <div className="pointer-events-none absolute top-3 right-4 z-10 font-mono text-[11px] text-[var(--ap-ice)]/70 hidden sm:block">
          Procedural Three.js PBR
        </div>

        {/* WebGL Canvas OR Graceful Fallback Render */}
        {webglFailed ? (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#04070D]">
            <ResilientImage
              src={aerovexFallbackHero}
              alt="AEROVEX AP-01 concept smart air purifier static fallback render"
              fallbackLabel="AEROVEX // AP-01"
              className="w-full h-full object-contain max-w-md"
            />
            <p className="absolute bottom-5 inset-x-4 text-center font-mono text-[11px] text-secondary-text">
              Interactive 3D unavailable on this browser · Showing concept studio render
            </p>
          </div>
        ) : (
          <div className="w-full h-full relative">
            <AerovexCanvas
              ref={canvasRef}
              mode={mode}
              fanLevel={fanLevel}
              exploded={exploded}
              showAirflow={showAirflow}
              autoRotate={autoRotate}
              onUserInteract={() => setAutoRotate(false)}
              onReady={() => setWebglReady(true)}
              onWebGLUnavailable={() => setWebglFailed(true)}
            />
            {!webglReady && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#050911]">
                <span className="font-mono text-[11px] text-secondary-text">
                  Initializing conceptual 3D stage…
                </span>
              </div>
            )}
          </div>
        )}

        {/* Unified Collapsible Bottom Control Dock (solid translucent rgba — zero backdrop-blur over WebGL) */}
        {!webglFailed && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 z-20 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              aria-expanded={dockOpen}
              aria-controls="ap-3d-control-dock"
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-md rounded-b-sm border border-[var(--ap-hairline-strong)] bg-[rgba(7,12,22,0.92)] px-3 py-1 font-mono text-[11px] text-[var(--ap-ice)]/85 hover:text-white hover:border-[var(--ap-cyan)]/55 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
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
              className={`pointer-events-auto w-full max-w-[min(940px,96%)] rounded-xl border border-[var(--ap-hairline-strong)] bg-[rgba(7,12,22,0.92)] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.8)] transition-all duration-200 ${
                dockOpen
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4 pointer-events-none h-0 overflow-hidden border-0'
              }`}
            >
              <div className="p-2.5 sm:px-3.5 sm:py-2.5 flex flex-col gap-2.5">
                {/* Row 1: Camera Presets + Utility Toggles */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Camera angle presets"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {AEROVEX_CAMERA_PRESETS.map((preset) => {
                      const active = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handlePreset(preset.id)}
                          aria-pressed={active}
                          className={`min-h-[32px] px-2.5 rounded-md font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                            active
                              ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/22 text-white'
                              : 'border-transparent bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.07]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowAirflow((prev) => !prev)}
                      aria-pressed={showAirflow}
                      className={`min-h-[32px] px-2.5 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                        showAirflow
                          ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/22 text-[var(--ap-ice)]'
                          : 'border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)]'
                      }`}
                    >
                      <Wind size={12} strokeWidth={1.9} aria-hidden="true" />
                      <span>Airflow</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoRotate((prev) => !prev)}
                      aria-pressed={autoRotate}
                      className={`min-h-[32px] px-2.5 rounded-md inline-flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                        autoRotate
                          ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/22 text-[var(--ap-ice)]'
                          : 'border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)]'
                      }`}
                    >
                      {autoRotate ? (
                        <Pause size={12} strokeWidth={1.9} aria-hidden="true" />
                      ) : (
                        <Play size={12} strokeWidth={1.9} aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">Orbit</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Reset 3D view"
                      className="min-h-[32px] min-w-[32px] px-2 rounded-md inline-flex items-center justify-center border border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
                    >
                      <RotateCcw size={13} strokeWidth={1.9} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Row 2: Exploded Inspection Slider + Mode LED Sync */}
                <div className="pt-2 border-t border-[var(--ap-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <label className="flex items-center gap-2.5 flex-1 min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-secondary-text shrink-0">
                      <Layers size={13} strokeWidth={1.8} aria-hidden="true" />
                      <span>Exploded View</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round(exploded * 100)}
                      onChange={(e) => setExploded(Number(e.target.value) / 100)}
                      aria-label="Exploded view separation"
                      className="w-full max-w-[240px] accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
                    />
                    <span className="font-mono text-[11px] text-[var(--ap-ice)] tabular-nums w-9 text-right shrink-0">
                      {Math.round(exploded * 100)}%
                    </span>
                  </label>

                  <div
                    role="group"
                    aria-label="Unit operating mode lighting preview"
                    className="flex items-center gap-1 shrink-0"
                  >
                    <span className="font-mono text-[10px] text-secondary-text mr-1 hidden md:inline">
                      Display Mode:
                    </span>
                    {AEROVEX_OPERATING_MODES.map((m) => {
                      const active = m.id === mode;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectMode(m.id)}
                          aria-pressed={active}
                          className={`min-h-[28px] px-2.5 rounded-md font-mono text-[11px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                            active
                              ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/22 text-white'
                              : 'border-transparent bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)]'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Concise Engineering Footer Strip */}
      <div className="px-unit-5 sm:px-unit-8 py-unit-3 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.78)] flex flex-col md:flex-row md:items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-secondary-text">
          Conceptual vertical tower assembly · Matte black polymer, anodized graphite, beveled instanced louvers &amp; electric-blue diffusers
        </span>
        <span className="text-[var(--ap-cyan)]/85 shrink-0">
          {exploded > 0.05
            ? 'Internal conceptual 3-stage filter stack exposed'
            : 'Use Exploded View slider to inspect conceptual filter stack'}
        </span>
      </div>
    </div>
  );
};
