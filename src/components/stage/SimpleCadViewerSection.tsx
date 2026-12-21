import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  Layers,
  Move3d,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { STRATA_IMAGES } from '../../data/features';
import {
  StlCameraPreset,
  StlLoadStatus,
  WasteSorterStlCanvas,
  WasteSorterStlCanvasHandle,
} from './WasteSorterStlCanvas';

export interface SimpleCadViewerSectionProps {
  onOpenComponentLibrary: () => void;
}

const VIEW_PRESETS: readonly { id: StlCameraPreset; label: string }[] = [
  { id: 'iso', label: 'Iso' },
  { id: 'front', label: 'Front' },
  { id: 'right', label: 'Side' },
  { id: 'top', label: 'Top' },
];

export const SimpleCadViewerSection: React.FC<SimpleCadViewerSectionProps> = ({
  onOpenComponentLibrary,
}) => {
  const canvasRef = useRef<WasteSorterStlCanvasHandle>(null);
  const [activePreset, setActivePreset] = useState<StlCameraPreset>('iso');
  const [loadPhase, setLoadPhase] = useState<StlLoadStatus['phase']>('loading');
  const [loadedDimsMm, setLoadedDimsMm] = useState<{ x: number; y: number; z: number } | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isExploded, setIsExploded] = useState(false);

  const handleLoadStatus = useCallback((status: StlLoadStatus) => {
    setLoadPhase(status.phase);
    if (status.cadSizeMm.x > 0 && status.cadSizeMm.y > 0 && status.cadSizeMm.z > 0) {
      setLoadedDimsMm(status.cadSizeMm);
    }
  }, []);

  const handlePreset = (preset: StlCameraPreset) => {
    setActivePreset(preset);
    canvasRef.current?.setCameraPreset(preset);
  };

  const handleReset = () => {
    setActivePreset('iso');
    canvasRef.current?.resetView();
  };

  const handleZoomIn = () => {
    canvasRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    canvasRef.current?.zoomOut();
  };

  return (
    <section
      id="platform"
      className="relative w-full py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06]"
      aria-labelledby="cad-viewer-heading"
    >
      <div className="max-w-[1380px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#46B980] mb-3">
              Interactive 3D CAD Model
            </p>
            <h2
              id="cad-viewer-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-[-0.025em] text-[#F1F5F9] leading-[1.15]"
            >
              Waste Sorter Assembly Viewer
            </h2>
            <p className="mt-3 text-[14px] sm:text-[15px] text-[#94A3B8] leading-relaxed">
              Rotate and zoom the complete WS-01A mechanical enclosure directly in your browser.
              Use one finger to orbit and pinch to zoom on touch devices.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenComponentLibrary}
            className="inline-flex items-center justify-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-lg bg-[#46B980]/12 hover:bg-[#46B980]/20 border border-[#46B980]/30 text-[13px] font-medium text-[#6EE7B7] transition-colors cursor-pointer shrink-0"
          >
            <Box className="w-4 h-4 shrink-0" />
            <span>3D Component Library</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Clean Viewer Frame */}
        <div className="rounded-xl border border-white/[0.09] bg-[#080b0f] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
          {/* Interactive Viewport */}
          <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[580px] bg-[#08090d]">
            {!webglUnavailable ? (
              <WasteSorterStlCanvas
                ref={canvasRef}
                viewMode="components"
                explodeAmount={isExploded ? 1 : 0}
                allowWheelZoom={true}
                allowPan={false}
                allowTouchDrag={true}
                allowSelection={false}
                autoRotate={false}
                transparentBackground={false}
                initialAzimuthDeg={38}
                onLoadStatus={handleLoadStatus}
                onDraggingChange={setIsDragging}
                onWebGLUnavailable={() => setWebglUnavailable(true)}
                onContextLostChange={setContextLost}
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#08090d]">
                <img
                  src={STRATA_IMAGES.heroDesktop}
                  alt="Waste Sorter WS-01A mechanical assembly preview"
                  className="w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#08090d]/70">
                  <p className="text-[14px] font-medium text-[#F1F5F9]">
                    Interactive 3D view is unavailable in this browser
                  </p>
                  <p className="mt-2 text-[12px] sm:text-[13px] text-[#94A3B8] max-w-md leading-relaxed">
                    Hardware-accelerated WebGL is required to orbit and zoom the 3D CAD assembly.
                    Verified dimensions and engineering documentation remain available below.
                  </p>
                </div>
              </div>
            )}

            {/* Loading Overlay */}
            {!webglUnavailable && loadPhase === 'loading' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#08090d]/80 gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-[#46B980]/25 border-t-[#46B980] animate-spin" />
                <p className="text-[13px] font-medium text-[#CBD5E1]">Loading 3D CAD assembly…</p>
              </div>
            )}

            {/* Load Error Overlay */}
            {!webglUnavailable && loadPhase === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#08090d]/90 p-6 text-center">
                <p className="text-[14px] font-medium text-[#F1F5F9]">
                  Unable to load the 3D assembly model
                </p>
                <p className="mt-2 text-[12px] text-[#94A3B8] max-w-sm">
                  Check your connection and reload the page to try loading the CAD model again.
                </p>
              </div>
            )}

            {/* WebGL Context Lost Overlay */}
            {!webglUnavailable && contextLost && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#08090d]/90 p-6 text-center">
                <p className="text-[14px] font-medium text-[#F1F5F9]">
                  3D graphics context was interrupted
                </p>
                <p className="mt-2 text-[12px] text-[#94A3B8] max-w-sm">
                  Waiting for your device graphics driver to restore the viewport…
                </p>
              </div>
            )}

            {/* Subtle Interaction Hint */}
            {!webglUnavailable && loadPhase === 'ready' && !isDragging && (
              <div className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-sm border border-white/[0.08] text-[11px] text-[#CBD5E1]">
                <Move3d className="w-3.5 h-3.5 text-[#46B980] shrink-0" />
                <span>Drag to rotate · Scroll or pinch to zoom</span>
              </div>
            )}
          </div>

          {/* Minimal Bottom Control Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 sm:px-5 bg-[#0d1117] border-t border-white/[0.07]">
            {/* Camera View Presets */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Camera angle presets"
            >
              {VIEW_PRESETS.map((preset) => {
                const isActive = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={webglUnavailable}
                    onClick={() => handlePreset(preset.id)}
                    className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isActive
                        ? 'bg-[#46B980]/18 text-[#6EE7B7] border border-[#46B980]/35'
                        : 'bg-white/[0.03] text-[#94A3B8] border border-white/[0.08] hover:text-[#F1F5F9] hover:border-white/[0.16]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Verified Footprint + Zoom / Reset */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
              <span className="text-[11px] font-mono text-[#94A3B8] whitespace-nowrap">
                {loadedDimsMm
                  ? `${loadedDimsMm.x.toFixed(1)} × ${loadedDimsMm.y.toFixed(1)} × ${loadedDimsMm.z.toFixed(1)} mm`
                  : '250.0 × 216.5 × 450.0 mm'}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={webglUnavailable || loadPhase === 'loading' || loadPhase === 'error'}
                  aria-pressed={isExploded}
                  onClick={() => setIsExploded((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-md text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isExploded
                      ? 'bg-[#46B980]/20 text-[#6EE7B7] border border-[#46B980]/40'
                      : 'bg-white/[0.04] text-[#E2E8F0] border border-white/[0.1] hover:bg-white/[0.09]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>{isExploded ? 'Assemble View' : 'Explode View'}</span>
                </button>
                <button
                  type="button"
                  disabled={webglUnavailable}
                  onClick={handleZoomOut}
                  aria-label="Zoom out"
                  title="Zoom out"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.03] border border-white/[0.08] text-[#CBD5E1] hover:text-white hover:border-white/[0.18] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={webglUnavailable}
                  onClick={handleZoomIn}
                  aria-label="Zoom in"
                  title="Zoom in"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.03] border border-white/[0.08] text-[#CBD5E1] hover:text-white hover:border-white/[0.18] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={webglUnavailable}
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-md bg-white/[0.04] border border-white/[0.1] text-[12px] font-medium text-[#E2E8F0] hover:bg-white/[0.09] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset View</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
