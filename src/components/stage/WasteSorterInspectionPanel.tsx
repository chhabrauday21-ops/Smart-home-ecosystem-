import React from 'react';
import { WASTE_SORTER_VERIFIED_FACTS } from '../../config/stlModels';
import {
  CadPointMm,
  InspectionConfig,
  MeasurementState,
  SectionPlaneMode,
} from './WasteSorterStlCanvas';

export interface SelectedComponentSummary {
  file: string;
  label: string;
  subsystemLabel: string;
  bboxMm: { x: number; y: number; z: number } | null;
  triangleCount: number | null;
}

export interface WasteSorterInspectionPanelProps {
  config: InspectionConfig;
  onChangeConfig: (patch: Partial<InspectionConfig>) => void;
  measurement: MeasurementState;
  onClearMeasurement: () => void;
  lastPoint: CadPointMm | null;
  selectedComponent: SelectedComponentSummary | null;
  fallbackActive: boolean;
}

const SECTION_MODES: ReadonlyArray<{
  id: SectionPlaneMode;
  label: string;
  min: number;
  max: number;
  defaultOffset: number;
  axisLabel: string;
}> = [
  { id: 'off', label: 'Off', min: 0, max: 450, defaultOffset: 225, axisLabel: '—' },
  { id: 'horizontal_z', label: 'Horizontal (Z)', min: 0, max: 450, defaultOffset: 240, axisLabel: 'Z height' },
  { id: 'vertical_x', label: 'Vertical (X)', min: -130, max: 130, defaultOffset: 0, axisLabel: 'X offset' },
  { id: 'vertical_y', label: 'Vertical (Y)', min: -115, max: 115, defaultOffset: 0, axisLabel: 'Y offset' },
  { id: 'angled', label: 'Angled', min: -130, max: 130, defaultOffset: 0, axisLabel: 'Normal offset' },
];

export const WasteSorterInspectionPanel: React.FC<WasteSorterInspectionPanelProps> = ({
  config,
  onChangeConfig,
  measurement,
  onClearMeasurement,
  lastPoint,
  selectedComponent,
  fallbackActive,
}) => {
  const activeModeMeta =
    SECTION_MODES.find((m) => m.id === config.sectionMode) ?? SECTION_MODES[0];

  return (
    <div className="space-y-3 pt-2 border-t border-white/[0.06]">
      {/* Honest disclaimer header */}
      <div className="rounded border border-primary/30 bg-primary/[0.06] px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-primary-text leading-snug">
          Mesh bounding-box dimensions and point-to-point picks are derived from STL triangles (mm)
          and do <span className="text-[#e8cf9b]">not</span> represent manufacturing tolerances.
        </span>
        <span className="font-mono text-[10px] text-primary tabular-nums">
          Units: mm · CAD Z-up
        </span>
      </div>

      {/* 1. Overall Verified CAD Dimensions + Selected Component Mesh Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary">
              1 · Verified Overall CAD Bounds
            </span>
            <span className="font-mono text-[9px] text-secondary-text">MESH BBOX</span>
          </div>
          <p className="font-mono text-[13px] text-primary-text font-medium tabular-nums">
            {WASTE_SORTER_VERIFIED_FACTS.heightZmm.toFixed(0)} ×{' '}
            {WASTE_SORTER_VERIFIED_FACTS.widthXmm.toFixed(0)} ×{' '}
            {WASTE_SORTER_VERIFIED_FACTS.widthYmm.toFixed(2)} mm
          </p>
          <div className="grid grid-cols-3 gap-1.5 pt-1 font-mono text-[10px] tabular-nums">
            <div className="rounded bg-primary-background/75 border border-white/[0.06] px-2 py-1">
              <span className="text-[9px] text-[#5fa8d3] block">Z Height</span>
              <span className="text-primary-text">450.00 mm</span>
            </div>
            <div className="rounded bg-primary-background/75 border border-white/[0.06] px-2 py-1">
              <span className="text-[9px] text-[#e06c65] block">X Width</span>
              <span className="text-primary-text">250.00 mm</span>
            </div>
            <div className="rounded bg-primary-background/75 border border-white/[0.06] px-2 py-1">
              <span className="text-[9px] text-[#46b980] block">Y Depth</span>
              <span className="text-primary-text">216.51 mm</span>
            </div>
          </div>
        </div>

        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary">
              5 · Selected Component Data
            </span>
            <span className="font-mono text-[9px] text-secondary-text">STL MESH</span>
          </div>
          {selectedComponent ? (
            <dl className="grid grid-cols-1 gap-1 font-mono text-[10px]">
              <div className="flex justify-between gap-2">
                <dt className="text-secondary-text">Filename</dt>
                <dd className="text-primary-text truncate">{selectedComponent.file}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-secondary-text">Subsystem</dt>
                <dd className="text-primary truncate">{selectedComponent.subsystemLabel}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-secondary-text">Mesh BBox (mm)</dt>
                <dd className="text-primary-text tabular-nums text-right">
                  {selectedComponent.bboxMm
                    ? `${selectedComponent.bboxMm.x.toFixed(2)} × ${selectedComponent.bboxMm.y.toFixed(2)} × ${selectedComponent.bboxMm.z.toFixed(2)} mm`
                    : 'Loading…'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-secondary-text">Triangles</dt>
                <dd className="text-primary-text tabular-nums">
                  {selectedComponent.triangleCount !== null
                    ? selectedComponent.triangleCount.toLocaleString()
                    : '—'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="font-mono text-[10px] text-secondary-text leading-relaxed py-2">
              Click or tap any STL component to inspect its exact filename, mesh bounding-box
              dimensions (mm), triangle count, and subsystem.
            </p>
          )}
        </div>
      </div>

      {/* 2. Point-to-Point Measurement Tool & 4. Coordinate Readout / Grid / Axes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              2 · Two-Point Measurement
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={fallbackActive}
                aria-pressed={config.measureMode}
                onClick={() => onChangeConfig({ measureMode: !config.measureMode })}
                className={`h-7 px-2.5 rounded border font-mono text-[10px] transition-colors disabled:opacity-40 ${
                  config.measureMode
                    ? 'bg-primary text-primary-background border-primary font-medium'
                    : 'bg-primary-background text-primary border-primary/45 hover:bg-primary/15'
                }`}
              >
                {config.measureMode ? 'Picking Active' : 'Measure Points'}
              </button>
              <button
                type="button"
                disabled={fallbackActive || (!measurement.pointA && !measurement.pointB)}
                onClick={onClearMeasurement}
                className="h-7 px-2 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] disabled:opacity-40"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="rounded bg-primary-background/75 border border-white/[0.06] px-2.5 py-2 font-mono text-[10px] space-y-1 tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#46b980]">Point A</span>
              <span className="text-primary-text">
                {measurement.pointA
                  ? `${measurement.pointA.x.toFixed(1)}, ${measurement.pointA.y.toFixed(1)}, ${measurement.pointA.z.toFixed(1)} mm`
                  : 'Click mesh…'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#e8cf7b]">Point B</span>
              <span className="text-primary-text">
                {measurement.pointB
                  ? `${measurement.pointB.x.toFixed(1)}, ${measurement.pointB.y.toFixed(1)}, ${measurement.pointB.z.toFixed(1)} mm`
                  : measurement.pointA
                    ? 'Click second point…'
                    : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
              <span className="text-secondary-text uppercase">Distance</span>
              <span className="text-[12px] text-primary font-medium">
                {measurement.distanceMm !== null ? `${measurement.distanceMm.toFixed(2)} mm` : '—'}
              </span>
            </div>
            {measurement.dxMm !== null &&
            measurement.dyMm !== null &&
            measurement.dzMm !== null ? (
              <div className="flex justify-between gap-2 text-[9px] text-secondary-text">
                <span>ΔX {measurement.dxMm.toFixed(1)} mm</span>
                <span>ΔY {measurement.dyMm.toFixed(1)} mm</span>
                <span>ΔZ {measurement.dzMm.toFixed(1)} mm</span>
              </div>
            ) : null}
          </div>
          <p className="font-mono text-[9px] text-secondary-text leading-snug">
            Enable Measure Points and click any two points on the 3D mesh. Click again to start a
            new measurement.
          </p>
        </div>

        {/* 4. Engineering Grid, XYZ Axes & Selected Point Coordinate Readout */}
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              4 · Grid, Axes &amp; Coordinates
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={fallbackActive}
                aria-pressed={config.showEngineeringGrid}
                onClick={() =>
                  onChangeConfig({ showEngineeringGrid: !config.showEngineeringGrid })
                }
                className={`h-7 px-2 rounded border font-mono text-[10px] transition-colors disabled:opacity-40 ${
                  config.showEngineeringGrid
                    ? 'bg-primary/15 border-primary/60 text-primary'
                    : 'bg-primary-background border-white/[0.1] text-secondary-text hover:text-primary-text'
                }`}
              >
                Grid (mm)
              </button>
              <button
                type="button"
                disabled={fallbackActive}
                aria-pressed={config.showAxes}
                onClick={() => onChangeConfig({ showAxes: !config.showAxes })}
                className={`h-7 px-2 rounded border font-mono text-[10px] transition-colors disabled:opacity-40 ${
                  config.showAxes
                    ? 'bg-primary/15 border-primary/60 text-primary'
                    : 'bg-primary-background border-white/[0.1] text-secondary-text hover:text-primary-text'
                }`}
              >
                XYZ Axes
              </button>
            </div>
          </div>

          <div className="rounded bg-primary-background/75 border border-white/[0.06] px-2.5 py-2 font-mono text-[10px] space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-secondary-text uppercase text-[9px]">Last Picked Point</span>
              <span className="text-[9px] text-primary truncate max-w-[160px]">
                {lastPoint?.file ?? 'None'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 tabular-nums text-[10px]">
              <div className="rounded bg-elevated-surface/70 border border-white/[0.05] px-2 py-1">
                <span className="text-[9px] text-[#e06c65] block">X (mm)</span>
                <span className="text-primary-text">
                  {lastPoint ? lastPoint.x.toFixed(2) : '—'}
                </span>
              </div>
              <div className="rounded bg-elevated-surface/70 border border-white/[0.05] px-2 py-1">
                <span className="text-[9px] text-[#46b980] block">Y (mm)</span>
                <span className="text-primary-text">
                  {lastPoint ? lastPoint.y.toFixed(2) : '—'}
                </span>
              </div>
              <div className="rounded bg-elevated-surface/70 border border-white/[0.05] px-2 py-1">
                <span className="text-[9px] text-[#5fa8d3] block">Z (mm)</span>
                <span className="text-primary-text">
                  {lastPoint ? lastPoint.z.toFixed(2) : '—'}
                </span>
              </div>
            </div>
          </div>

          <p className="font-mono text-[9px] text-secondary-text leading-snug">
            Axes: <span className="text-[#e06c65]">+X</span> Width ·{' '}
            <span className="text-[#46b980]">+Y</span> Depth ·{' '}
            <span className="text-[#5fa8d3]">+Z</span> Height (up). Grid spacing: 20 mm (400 × 400
            mm at Z = 0).
          </p>
        </div>
      </div>

      {/* 3. Interactive Cross-Section Clipping Plane Controls */}
      <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              3 · Cross-Section Mode (Clipping Plane)
            </span>
            <span className="font-mono text-[9px] text-secondary-text">NON-DESTRUCTIVE</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {SECTION_MODES.map((m) => {
              const active = config.sectionMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={fallbackActive}
                  onClick={() =>
                    onChangeConfig({
                      sectionMode: m.id,
                      sectionOffsetMm: m.id === config.sectionMode ? config.sectionOffsetMm : m.defaultOffset,
                    })
                  }
                  className={`h-7 px-2 rounded border font-mono text-[10px] transition-colors disabled:opacity-40 ${
                    active
                      ? 'bg-primary text-primary-background border-primary font-medium'
                      : 'bg-primary-background border-white/[0.1] text-secondary-text hover:text-primary-text'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {config.sectionMode !== 'off' ? (
          <div className="space-y-2 pt-1.5 border-t border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="ws-section-offset"
                className="font-mono text-[10px] uppercase text-secondary-text whitespace-nowrap w-24"
              >
                {activeModeMeta.axisLabel}
              </label>
              <input
                id="ws-section-offset"
                type="range"
                min={activeModeMeta.min}
                max={activeModeMeta.max}
                step={1}
                value={config.sectionOffsetMm}
                onChange={(e) =>
                  onChangeConfig({ sectionOffsetMm: Number.parseFloat(e.target.value) })
                }
                className="flex-1 min-w-[140px] accent-[#46b980] cursor-pointer"
              />
              <span className="font-mono text-[11px] text-primary tabular-nums w-16 text-right">
                {config.sectionOffsetMm.toFixed(0)} mm
              </span>
              <button
                type="button"
                aria-pressed={config.sectionFlip}
                onClick={() => onChangeConfig({ sectionFlip: !config.sectionFlip })}
                className={`h-7 px-2 rounded border font-mono text-[10px] ${
                  config.sectionFlip
                    ? 'bg-primary/15 border-primary/50 text-primary'
                    : 'bg-primary-background border-white/[0.12] text-secondary-text hover:text-primary-text'
                }`}
              >
                Flip Side
              </button>
              <button
                type="button"
                aria-pressed={config.showSectionPlaneHelper}
                onClick={() =>
                  onChangeConfig({ showSectionPlaneHelper: !config.showSectionPlaneHelper })
                }
                className={`h-7 px-2 rounded border font-mono text-[10px] ${
                  config.showSectionPlaneHelper
                    ? 'bg-primary/15 border-primary/50 text-primary'
                    : 'bg-primary-background border-white/[0.12] text-secondary-text hover:text-primary-text'
                }`}
              >
                Plane Guide
              </button>
            </div>

            {config.sectionMode === 'angled' ? (
              <div className="flex items-center gap-3">
                <label
                  htmlFor="ws-section-angle"
                  className="font-mono text-[10px] uppercase text-secondary-text whitespace-nowrap w-24"
                >
                  Cut Angle
                </label>
                <input
                  id="ws-section-angle"
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={config.sectionAngleDeg}
                  onChange={(e) =>
                    onChangeConfig({ sectionAngleDeg: Number.parseFloat(e.target.value) })
                  }
                  className="flex-1 accent-[#46b980] cursor-pointer"
                />
                <span className="font-mono text-[11px] text-primary tabular-nums w-16 text-right">
                  {config.sectionAngleDeg}°
                </span>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="font-mono text-[9px] text-secondary-text leading-snug">
            Select Horizontal (Z), Vertical (X/Y), or Angled to slice through the assembly using
            real-time WebGL clipping planes without modifying the source STL meshes.
          </p>
        )}
      </div>
    </div>
  );
};
