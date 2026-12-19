import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  exportAnnotatedTechnicalSheetPng,
  loadCachedStlMetrics,
  renderTechnicalAssemblyView,
  TechnicalRenderResult,
  TechnicalViewId,
} from '../../utils/stlPreviewRenderer';
import {
  WASTE_SORTER_SUBSYSTEMS,
  WASTE_SORTER_VERIFIED_FACTS,
} from '../../config/stlModels';
import { CAD_COMPONENT_LIBRARY } from '../library/componentLibraryData';
import {
  DocumentationMetricEntry,
  downloadDimensionsCsv,
  downloadDocumentationHtmlReport,
  downloadManifestJson,
} from './ws01aReportExport';
import { useWasteSorterSim } from '../../contexts/WasteSorterSimContext';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';

type DocTabId =
  | 'overview'
  | 'dimensions'
  | 'subsystems'
  | 'gear-train'
  | 'carousel'
  | 'hopper'
  | 'limitations';

const TECHNICAL_VIEWS: ReadonlyArray<{
  id: TechnicalViewId;
  label: string;
  shortLabel: string;
  projectionType: string;
  description: string;
}> = [
  {
    id: 'front',
    label: 'Front Orthographic (XZ)',
    shortLabel: 'Front',
    projectionType: 'Orthographic',
    description: 'True orthographic projection along CAD +Y showing X (250.00 mm) × Z (450.00 mm) overall envelope.',
  },
  {
    id: 'side',
    label: 'Side Orthographic (YZ)',
    shortLabel: 'Side',
    projectionType: 'Orthographic',
    description: 'True orthographic projection along CAD +X showing Y (216.51 mm across flats) × Z (450.00 mm) height.',
  },
  {
    id: 'top',
    label: 'Top Orthographic (XY)',
    shortLabel: 'Top',
    projectionType: 'Orthographic',
    description: 'True orthographic plan view looking down CAD −Z across the hexagonal frame (250.00 × 216.51 mm).',
  },
  {
    id: 'iso',
    label: 'Isometric Overview',
    shortLabel: 'Isometric',
    projectionType: 'Perspective',
    description: 'Three-quarter reference view of the complete 50-instance assembled STL geometry.',
  },
  {
    id: 'exploded',
    label: 'Exploded Assembly',
    shortLabel: 'Exploded',
    projectionType: 'Perspective',
    description: 'Generated exploded view translating subsystems along their CAD Z-up assembly offsets.',
  },
];

const DOC_TABS: ReadonlyArray<{ id: DocTabId; label: string }> = [
  { id: 'overview', label: '1. Overview & Parts' },
  { id: 'dimensions', label: '2. Verified Dimensions' },
  { id: 'subsystems', label: '3. Subsystems' },
  { id: 'gear-train', label: '4. Gear Train' },
  { id: 'carousel', label: '5. Carousel & Bins' },
  { id: 'hopper', label: '6. Hopper & Trapdoor' },
  { id: 'limitations', label: '7. Limitations' },
];

const MISSING_SPEC_ITEMS: ReadonlyArray<{ area: string; status: string; detail: string }> = [
  {
    area: 'Drive Motor',
    status: 'Not specified in supplied CAD files',
    detail: 'Motor type, model number, voltage, current, torque, RPM, and power rating are absent.',
  },
  {
    area: 'Gear Transmission',
    status: 'Partially verified (OD/bores only)',
    detail: 'Exact tooth counts, module, pressure angle, backlash, and overall reduction ratio are unverified.',
  },
  {
    area: 'Trapdoor Actuator',
    status: 'Not specified in supplied CAD files',
    detail: 'Servo/solenoid model, mounting brackets, stroke limit, and holding torque are absent.',
  },
  {
    area: 'Sensors & Electronics',
    status: 'Not present in STL repository',
    detail: 'No camera, moisture probes, metal detector coil, LED array, MCU, wiring, or power supply exist in the STLs.',
  },
  {
    area: 'Materials & Fasteners',
    status: 'To be confirmed',
    detail: 'Construction materials, surface finishes, bearings, bushings, screws, bolts, and retaining clips are unspecified.',
  },
  {
    area: 'Waste Categories & Capacity',
    status: 'To be confirmed',
    detail: 'Four bins (bin_x4.stl) are labelled generically Bin 1–Bin 4. Volumetric capacity and waste streams are unconfirmed.',
  },
  {
    area: 'pivot_pin.stl Function',
    status: 'Unidentified role',
    detail: 'Located beneath platform.stl center (Z = 6.15–24.50 mm); exact bearing/pivot function and mating parts are unconfirmed.',
  },
  {
    area: 'Tolerances & Performance',
    status: 'Not specified',
    detail: 'No manufacturing tolerances, GD&T callouts, sorting speed, accuracy claims, or safety interlocks are documented.',
  },
];

export const EngineeringDocumentationSection: React.FC = () => {
  const sim = useWasteSorterSim();
  const viewerWrapRef = useRef<HTMLDivElement | null>(null);

  const [activeView, setActiveView] = useState<TechnicalViewId>('front');
  const [renderedViews, setRenderedViews] = useState<Partial<Record<TechnicalViewId, TechnicalRenderResult>>>({});
  const [viewLoading, setViewLoading] = useState<boolean>(false);
  const [viewError, setViewError] = useState<string | null>(null);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ cx: number; cy: number; px: number; py: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<DocTabId>('overview');
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingReport, setIsExportingReport] = useState(false);
  const [localMetrics, setLocalMetrics] = useState<Record<string, DocumentationMetricEntry>>({});
  const [dimsSearch, setDimsSearch] = useState('');

  // Merge metrics from live 3D viewer context with any locally parsed STL metrics
  const combinedMetrics = useMemo<Record<string, DocumentationMetricEntry>>(() => {
    const out: Record<string, DocumentationMetricEntry> = { ...localMetrics };
    const liveTris = sim?.snapshot?.loadStatus.triangleCounts;
    const liveDims = sim?.snapshot?.loadStatus.fileDimsMm;
    for (const entry of CAD_COMPONENT_LIBRARY) {
      out[entry.file] = {
        tris: out[entry.file]?.tris ?? liveTris?.[entry.file],
        dims: out[entry.file]?.dims ?? liveDims?.[entry.file],
      };
    }
    return out;
  }, [localMetrics, sim?.snapshot?.loadStatus.fileDimsMm, sim?.snapshot?.loadStatus.triangleCounts]);

  // Pre-render the active technical view and ortho strip progressively when section mounts
  const ensureViewRendered = useCallback(async (viewId: TechnicalViewId) => {
    setViewLoading(true);
    setViewError(null);
    try {
      const result = await renderTechnicalAssemblyView(viewId, 1200, 840);
      setRenderedViews((prev) => (prev[viewId] ? prev : { ...prev, [viewId]: result }));
      return result;
    } catch (err) {
      setViewError(err instanceof Error ? err.message : 'Unable to generate CAD view.');
      return null;
    } finally {
      setViewLoading(false);
    }
  }, []);

  useEffect(() => {
    void ensureViewRendered(activeView);
  }, [activeView, ensureViewRendered]);

  // Also kick off background orthographic strip generation cleanly once mounted
  useEffect(() => {
    let active = true;
    const order: TechnicalViewId[] = ['front', 'side', 'top', 'exploded'];
    (async () => {
      for (const v of order) {
        if (!active) break;
        try {
          const res = await renderTechnicalAssemblyView(v, 1200, 840);
          if (!active) break;
          setRenderedViews((prev) => (prev[v] ? prev : { ...prev, [v]: res }));
        } catch {
          // Individual errors handled when user selects view
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Ensure exact live metrics are available for documentation tables and exports
  const loadAllMetrics = useCallback(async () => {
    const missing = CAD_COMPONENT_LIBRARY.filter((e) => !combinedMetrics[e.file]?.tris);
    if (missing.length === 0) return combinedMetrics;
    const fetched = await Promise.allSettled(missing.map((e) => loadCachedStlMetrics(e.file)));
    const next: Record<string, DocumentationMetricEntry> = { ...combinedMetrics };
    for (const res of fetched) {
      if (res.status === 'fulfilled') {
        next[res.value.file] = {
          tris: res.value.triangleCount,
          dims: res.value.bboxMm,
        };
      }
    }
    setLocalMetrics(next);
    return next;
  }, [combinedMetrics]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement === viewerWrapRef.current));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    const el = viewerWrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleResetZoomPan = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleSwitchView = (view: TechnicalViewId) => {
    setActiveView(view);
    handleResetZoomPan();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    panStartRef.current = { cx: e.clientX, cy: e.clientY, px: pan.x, py: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning || !panStartRef.current) return;
    const dx = e.clientX - panStartRef.current.cx;
    const dy = e.clientY - panStartRef.current.cy;
    setPan({
      x: Math.max(-420, Math.min(420, panStartRef.current.px + dx)),
      y: Math.max(-320, Math.min(320, panStartRef.current.py + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsPanning(false);
    panStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((z) => Math.max(0.75, Math.min(4, Number((z + delta).toFixed(2)))));
  };

  const handleDownloadActivePng = async () => {
    const viewSpec = TECHNICAL_VIEWS.find((v) => v.id === activeView);
    const current = renderedViews[activeView] ?? (await ensureViewRendered(activeView));
    if (!current || !viewSpec) return;
    setIsExportingPng(true);
    try {
      const blob = await exportAnnotatedTechnicalSheetPng(current, viewSpec.label, showAnnotations);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `WS-01A_${activeView}_view.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadHtmlReport = async () => {
    setIsExportingReport(true);
    try {
      const metrics = await loadAllMetrics();
      const needed: Array<'front' | 'side' | 'top' | 'exploded'> = ['front', 'side', 'top', 'exploded'];
      const viewUrls: Partial<Record<'front' | 'side' | 'top' | 'exploded', string>> = {};
      for (const id of needed) {
        const res = renderedViews[id] ?? (await ensureViewRendered(id));
        if (res) viewUrls[id] = res.dataUrl;
      }
      downloadDocumentationHtmlReport(metrics, viewUrls);
    } finally {
      setIsExportingReport(false);
    }
  };

  const handleDownloadCsv = async () => {
    const metrics = await loadAllMetrics();
    downloadDimensionsCsv(metrics);
  };

  const handleDownloadJson = async () => {
    const metrics = await loadAllMetrics();
    downloadManifestJson(metrics);
  };

  const currentRender = renderedViews[activeView];
  const currentViewSpec = TECHNICAL_VIEWS.find((v) => v.id === activeView)!;

  const filteredComponents = useMemo(() => {
    const q = dimsSearch.trim().toLowerCase();
    if (!q) return CAD_COMPONENT_LIBRARY;
    return CAD_COMPONENT_LIBRARY.filter(
      (e) =>
        e.file.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.subsystemLabel.toLowerCase().includes(q),
    );
  }, [dimsSearch]);

  const orthoBounds = currentRender?.projectedBounds;
  const isOrthoView = activeView === 'front' || activeView === 'side' || activeView === 'top';

  return (
    <section
      id="engineering-docs"
      aria-label="Engineering Documentation for Hexagonal Waste Separator System WS-01A"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Official-Style Project Header & Export Actions */}
          <header className="flex flex-col xl:flex-row xl:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                ENGINEERING DOCUMENTATION · DRAWING WS-01A · OCTOBER 2024
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Hexagonal Waste Separator System
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Generated orthographic and exploded documentation views produced directly from the 23 original STL part files, paired with verified mesh dimensions, subsystem notes, and missing-specification disclosures.
              </p>
            </div>

            {/* Genuine Downloadable Export Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadHtmlReport}
                disabled={isExportingReport}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-md border border-[#46b980]/60 bg-[#46b980]/15 text-[#7fe0b2] hover:bg-[#46b980] hover:text-[#07110d] disabled:opacity-50 font-mono text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/60"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  description
                </span>
                <span>{isExportingReport ? 'Preparing Report…' : 'Export HTML Report'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-md border border-white/[0.14] bg-elevated-surface text-primary-text hover:border-[#46b980]/55 font-mono text-[11px] whitespace-nowrap transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  table_chart
                </span>
                <span>CSV Table</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-md border border-white/[0.14] bg-elevated-surface text-primary-text hover:border-[#46b980]/55 font-mono text-[11px] whitespace-nowrap transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  data_object
                </span>
                <span>JSON Manifest</span>
              </button>
            </div>
          </header>

          {/* Project Title Block Metadata Strip */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono text-[11px]">
            {[
              { label: 'Project', value: 'Hexagonal Waste Separator' },
              { label: 'Drawing Number', value: 'WS-01A' },
              { label: 'Organisation', value: 'Autowaste Solutions Inc.' },
              { label: 'Drawing Date', value: 'October 2024' },
              { label: 'Overall Envelope', value: '450 × 250 × 216.51 mm' },
              { label: 'STL Baseline', value: '23 Parts · 50 Instances' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-md bg-primary-background border border-white/[0.08] px-3 py-2.5"
              >
                <span className="text-[9px] uppercase text-secondary-text block">{item.label}</span>
                <span className="text-primary-text font-medium break-words">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Explicit Visualization vs Official Drawing Disclaimer */}
          <div className="rounded-md bg-[#221d14] border border-[#c9a35b]/45 px-4 py-3 flex items-start gap-3">
            <span className="material-symbols-outlined text-[18px] text-[#E5A93C] shrink-0 mt-0.5" aria-hidden="true">
              verified_user
            </span>
            <p className="font-body text-[13px] text-[#f0dfb9] leading-relaxed">
              <strong className="font-mono text-[11px] uppercase tracking-wider text-[#E5A93C] mr-1.5">
                Generated CAD Visualization:
              </strong>
              All orthographic, isometric, and exploded views below are generated directly from the original binary STL geometry in the browser. They are <strong>not official manufacturing or engineering drawings</strong> and contain no invented tolerances, GD&amp;T symbols, materials, or fastener callouts.
            </p>
          </div>

          {/* INTERACTIVE TECHNICAL DRAWING VIEWER */}
          <div className="rounded-lg bg-primary-background border border-white/[0.1] overflow-hidden">
            {/* Viewer Toolbar */}
            <div className="p-3 border-b border-white/[0.08] bg-elevated-surface/65 flex flex-wrap items-center justify-between gap-2.5">
              {/* View Switcher */}
              <div
                className="flex flex-wrap items-center gap-1"
                role="tablist"
                aria-label="Switch technical drawing view"
              >
                {TECHNICAL_VIEWS.map((v) => {
                  const active = activeView === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSwitchView(v.id)}
                      className={`h-8 px-3 rounded-sm border font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/55 ${
                        active
                          ? 'bg-[#46b980]/20 border-[#46b980]/65 text-[#7fe0b2]'
                          : 'bg-primary-background border-white/[0.09] text-secondary-text hover:text-primary-text'
                      }`}
                    >
                      {v.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Zoom, Pan Reset, Annotations, Fullscreen, Download */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out technical drawing"
                  title="Zoom out"
                  className="h-8 w-8 rounded-sm border border-white/[0.12] bg-primary-background text-primary-text hover:border-[#46b980]/50 inline-flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">remove</span>
                </button>
                <span className="font-mono text-[11px] text-secondary-text w-12 text-center tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in technical drawing"
                  title="Zoom in"
                  className="h-8 w-8 rounded-sm border border-white/[0.12] bg-primary-background text-primary-text hover:border-[#46b980]/50 inline-flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetZoomPan}
                  title="Reset zoom and pan"
                  className="h-8 px-2.5 rounded-sm border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setShowAnnotations((v) => !v)}
                  aria-pressed={showAnnotations}
                  title="Toggle dimension annotations"
                  className={`h-8 px-2.5 rounded-sm border font-mono text-[10px] inline-flex items-center gap-1 transition-colors ${
                    showAnnotations
                      ? 'bg-[#46b980]/15 border-[#46b980]/55 text-[#7fe0b2]'
                      : 'bg-primary-background border-white/[0.12] text-secondary-text hover:text-primary-text'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">straighten</span>
                  <span className="hidden sm:inline">Dims</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadActivePng}
                  disabled={isExportingPng || !currentRender}
                  title="Download annotated sheet PNG"
                  className="h-8 px-2.5 rounded-sm border border-[#46b980]/55 bg-[#46b980]/15 text-[#7fe0b2] hover:bg-[#46b980] hover:text-[#07110d] disabled:opacity-45 font-mono text-[10px] inline-flex items-center gap-1 transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">download</span>
                  <span className="hidden sm:inline">{isExportingPng ? 'Saving…' : 'PNG'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  aria-label="Toggle fullscreen drawing viewer"
                  title="Toggle fullscreen"
                  className="h-8 w-8 rounded-sm border border-white/[0.12] bg-primary-background text-primary-text hover:border-[#46b980]/50 inline-flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                  </span>
                </button>
              </div>
            </div>

            {/* Pan/Zoom Technical Drafting Canvas */}
            <div
              ref={viewerWrapRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              className={`relative w-full overflow-hidden bg-[#080d11] select-none touch-none ${
                isFullscreen ? 'h-screen w-screen' : 'aspect-[10/7] max-h-[580px]'
              } ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
            >
              {/* Subtle drafting grid border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 border border-[#46b980]/25 rounded-xs z-10"
              />

              {/* Top-left view label */}
              <div className="pointer-events-none absolute top-5 left-5 z-20 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                <span className="px-2 py-0.5 rounded-xs bg-[#0b1411]/90 border border-[#46b980]/45 text-[#7fe0b2]">
                  {currentViewSpec.label}
                </span>
                <span className="px-2 py-0.5 rounded-xs bg-[#0b1014]/90 border border-white/[0.12] text-secondary-text">
                  {currentViewSpec.projectionType} · Generated from STL
                </span>
              </div>

              {currentRender ? (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                    transition: isPanning ? 'none' : 'transform 140ms ease-out',
                  }}
                >
                  <div className="relative w-full h-full">
                    <img
                      src={currentRender.dataUrl}
                      alt={`${currentViewSpec.label} generated from WS-01A STL assembly`}
                      draggable={false}
                      className="w-full h-full object-contain"
                    />

                    {/* Crisp True-Bounds SVG Dimension Annotations (Orthographic views) */}
                    {showAnnotations && isOrthoView && orthoBounds && (
                      <svg
                        viewBox="0 0 1200 840"
                        preserveAspectRatio="xMidYMid meet"
                        className="pointer-events-none absolute inset-0 w-full h-full"
                        aria-hidden="true"
                      >
                        {(() => {
                          const x1 = orthoBounds.left * 1200;
                          const x2 = orthoBounds.right * 1200;
                          const y1 = orthoBounds.top * 840;
                          const y2 = orthoBounds.bottom * 840;
                          const dimY = Math.min(y2 + 34, 808);
                          const dimX = Math.min(x2 + 34, 1152);
                          const hText =
                            activeView === 'side'
                              ? '216.51 mm (Y · flats)'
                              : '250.00 mm (X · corners)';
                          const vText =
                            activeView === 'top'
                              ? '216.51 mm (Y · flats)'
                              : '450.00 mm (Z · height)';
                          return (
                            <g stroke="#46b980" fill="#7fe0b2" strokeWidth="1.5">
                              {/* Horizontal Dimension */}
                              <line x1={x1} y1={y2 + 6} x2={x1} y2={dimY + 8} strokeOpacity="0.65" />
                              <line x1={x2} y1={y2 + 6} x2={x2} y2={dimY + 8} strokeOpacity="0.65" />
                              <line x1={x1} y1={dimY} x2={x2} y2={dimY} />
                              <text
                                x={(x1 + x2) / 2}
                                y={dimY - 8}
                                textAnchor="middle"
                                stroke="none"
                                className="font-mono text-[13px] font-semibold"
                              >
                                {hText}
                              </text>

                              {/* Vertical Dimension */}
                              <line x1={x2 + 6} y1={y1} x2={dimX + 8} y2={y1} strokeOpacity="0.65" />
                              <line x1={x2 + 6} y1={y2} x2={dimX + 8} y2={y2} strokeOpacity="0.65" />
                              <line x1={dimX} y1={y1} x2={dimX} y2={y2} />
                              <text
                                x={dimX + 18}
                                y={(y1 + y2) / 2}
                                textAnchor="middle"
                                stroke="none"
                                transform={`rotate(-90 ${dimX + 18} ${(y1 + y2) / 2})`}
                                className="font-mono text-[13px] font-semibold"
                              >
                                {vText}
                              </text>
                            </g>
                          );
                        })()}
                      </svg>
                    )}

                    {/* Reference Note for Exploded / Isometric */}
                    {showAnnotations && !isOrthoView && (
                      <div className="pointer-events-none absolute bottom-14 left-5 right-5 flex justify-between font-mono text-[10px] text-[#7fe0b2]">
                        <span className="px-2 py-0.5 rounded-xs bg-[#0b1411]/90 border border-[#46b980]/35">
                          {activeView === 'exploded'
                            ? 'Illustrative exploded separation along native CAD Z-up axes'
                            : 'Envelope: 450.00 (Z) × 250.00 (X) × 216.51 (Y) mm'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : viewError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2">
                  <span className="material-symbols-outlined text-[28px] text-[#E5A93C]" aria-hidden="true">
                    warning
                  </span>
                  <p className="font-mono text-[12px] text-primary-text">{viewError}</p>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-secondary-text">
                  <span className="material-symbols-outlined text-[28px] text-[#46b980]" aria-hidden="true">
                    architecture
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider">
                    Generating {currentViewSpec.label} from original STLs…
                  </span>
                </div>
              )}

              {/* Bottom title strip inside viewer */}
              <div className="pointer-events-none absolute bottom-4 left-5 right-5 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xs bg-[#0b1014]/92 border border-white/[0.1] font-mono text-[10px] text-secondary-text">
                <span>WS-01A · Hexagonal Waste Separator System · Autowaste Solutions Inc.</span>
                <span>{viewLoading ? 'Rendering STL projection…' : 'Drag to pan · Scroll to zoom · Units: mm'}</span>
              </div>
            </div>

            {/* 3-Up Quick Orthographic Reference Strip */}
            <div className="p-3 border-t border-white/[0.08] bg-elevated-surface/40 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['front', 'side', 'top'] as const).map((vid) => {
                const res = renderedViews[vid];
                const spec = TECHNICAL_VIEWS.find((v) => v.id === vid)!;
                const active = activeView === vid;
                return (
                  <button
                    key={vid}
                    type="button"
                    onClick={() => handleSwitchView(vid)}
                    className={`rounded-md border overflow-hidden text-left transition-colors ${
                      active
                        ? 'border-[#46b980]/75 bg-[#0e1a16]/60'
                        : 'border-white/[0.09] bg-primary-background hover:border-[#46b980]/40'
                    }`}
                  >
                    <div className="aspect-[16/10] bg-[#080d11] flex items-center justify-center overflow-hidden">
                      {res ? (
                        <img
                          src={res.dataUrl}
                          alt={`${spec.label} thumbnail`}
                          draggable={false}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="font-mono text-[10px] text-secondary-text">
                          Generating {spec.shortLabel}…
                        </span>
                      )}
                    </div>
                    <div className="px-2.5 py-1.5 flex items-center justify-between font-mono text-[10px]">
                      <span className={active ? 'text-[#7fe0b2]' : 'text-primary-text'}>
                        {spec.label}
                      </span>
                      <span className="text-secondary-text">Ortho</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7 Structured Documentation Tabs Covering All 10 Required Topics */}
          <div className="space-y-4">
            <div
              className="flex flex-wrap gap-1.5 border-b border-white/[0.08] pb-3"
              role="tablist"
              aria-label="Engineering documentation sections"
            >
              {DOC_TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(t.id)}
                    className={`h-9 px-3 rounded-sm border font-mono text-[11px] whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#46b980]/15 border-[#46b980]/65 text-[#7fe0b2]'
                        : 'bg-primary-background border-white/[0.09] text-secondary-text hover:text-primary-text'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg bg-primary-background border border-white/[0.08] p-5 space-y-3">
                  <h3 className="font-headline text-title-md text-primary-text">
                    General Assembly Overview
                  </h3>
                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    The Hexagonal Waste Separator System (Drawing WS-01A, Autowaste Solutions Inc., October 2024) is a mechanical waste-separation prototype defined by 23 individual binary STL part files assembled into 50 component instances (plus 1 combined reference mesh, <code className="font-mono text-[#7fe0b2]">assembly_preview.stl</code>).
                  </p>
                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    Overall CAD bounding envelope measures <strong>450.00 mm (Z height) × 250.00 mm (X across corners) × 216.51 mm (Y across flats)</strong> in native millimeters with Z-up orientation.
                  </p>
                </div>
                <div className="rounded-lg bg-primary-background border border-white/[0.08] p-5 space-y-3">
                  <h3 className="font-headline text-title-md text-primary-text">
                    CAD Repository Verification Summary
                  </h3>
                  <dl className="grid grid-cols-2 gap-2.5 font-mono text-[11px]">
                    <div className="p-2.5 rounded bg-elevated-surface border border-white/[0.06]">
                      <dt className="text-secondary-text text-[9px] uppercase">Individual STLs</dt>
                      <dd className="text-primary-text text-[14px] tabular-nums">{WASTE_SORTER_VERIFIED_FACTS.individualFileCount} files</dd>
                    </div>
                    <div className="p-2.5 rounded bg-elevated-surface border border-white/[0.06]">
                      <dt className="text-secondary-text text-[9px] uppercase">Assembled Qty</dt>
                      <dd className="text-primary-text text-[14px] tabular-nums">{WASTE_SORTER_VERIFIED_FACTS.instanceCount} instances</dd>
                    </div>
                    <div className="p-2.5 rounded bg-elevated-surface border border-white/[0.06]">
                      <dt className="text-secondary-text text-[9px] uppercase">Preview Mesh</dt>
                      <dd className="text-primary-text text-[14px] tabular-nums">{WASTE_SORTER_VERIFIED_FACTS.assemblyPreviewTris.toLocaleString()} tris</dd>
                    </div>
                    <div className="p-2.5 rounded bg-elevated-surface border border-white/[0.06]">
                      <dt className="text-secondary-text text-[9px] uppercase">Coordinate System</dt>
                      <dd className="text-primary-text text-[14px]">mm · Z-up</dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {activeTab === 'dimensions' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] text-secondary-text">
                    Verified mesh bounding-box measurements (mm, Z-up) — <strong className="text-[#E5A93C]">not manufacturing tolerances</strong>.
                  </p>
                  <input
                    type="search"
                    value={dimsSearch}
                    onChange={(e) => setDimsSearch(e.target.value)}
                    placeholder="Filter part filename…"
                    aria-label="Filter verified dimensions table"
                    className="h-9 px-3 rounded-sm bg-primary-background border border-white/[0.12] font-mono text-[11px] text-primary-text"
                  />
                </div>
                <div className="overflow-x-auto rounded-lg border border-white/[0.09] bg-primary-background">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="border-b border-white/[0.1] bg-elevated-surface/80 font-mono text-[10px] uppercase text-[#7fe0b2]">
                        <th className="py-2.5 px-3">STL Filename</th>
                        <th className="py-2.5 px-3">Component Name</th>
                        <th className="py-2.5 px-3">Subsystem</th>
                        <th className="py-2.5 px-3 text-right">Qty</th>
                        <th className="py-2.5 px-3">Verified Mesh Dimensions (mm)</th>
                        <th className="py-2.5 px-3 text-right">Triangles</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] font-mono text-[11px]">
                      {filteredComponents.map((entry) => {
                        const m = combinedMetrics[entry.file];
                        return (
                          <tr key={entry.file} className="hover:bg-white/[0.02]">
                            <td className="py-2 px-3 text-[#46b980]">{entry.file}</td>
                            <td className="py-2 px-3 font-body text-[12px] text-primary-text">{entry.name}</td>
                            <td className="py-2 px-3 text-secondary-text">{entry.subsystemLabel}</td>
                            <td className="py-2 px-3 text-right tabular-nums text-primary-text">×{entry.instanceCount}</td>
                            <td className="py-2 px-3 tabular-nums text-primary-text">
                              {m?.dims
                                ? `${m.dims.x.toFixed(2)} × ${m.dims.y.toFixed(2)} × ${m.dims.z.toFixed(2)} mm`
                                : entry.verifiedDims}
                            </td>
                            <td className="py-2 px-3 text-right tabular-nums text-secondary-text">
                              {m?.tris ? m.tris.toLocaleString() : '—'}
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-1.5 py-0.5 rounded-xs text-[9px] uppercase ${
                                  entry.status === 'UNIDENTIFIED ROLE'
                                    ? 'bg-[#221912] text-[#f0c7ad] border border-[#c98863]/45'
                                    : 'bg-[#0e1a16] text-[#7fe0b2] border border-[#46b980]/35'
                                }`}
                              >
                                {entry.status === 'UNIDENTIFIED ROLE' ? 'Unidentified' : 'Verified CAD'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'subsystems' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {WASTE_SORTER_SUBSYSTEMS.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-md bg-primary-background border border-white/[0.08] p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: sub.color }}
                      />
                      <h3 className="font-headline text-[14px] text-primary-text">{sub.label}</h3>
                    </div>
                    <p className="font-body text-[12px] text-secondary-text leading-relaxed">
                      {sub.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'gear-train' && (
              <div className="rounded-lg bg-primary-background border border-white/[0.08] p-5 space-y-4">
                <div className="space-y-1">
                  <h3 className="font-headline text-title-md text-primary-text">
                    Top-Mounted Compound Gear Transmission (Z = 373.00–412.50 mm)
                  </h3>
                  <p className="font-body text-body-md text-secondary-text">
                    The WS-01A drive train is mounted at the <strong>top of the hexagonal enclosure</strong> inside <code className="font-mono text-[#7fe0b2]">gear_tray.stl</code>. Drive torque routes from the input pinion through two dual-stage compound gears into the Ø39.00 mm integral gear flange on <code className="font-mono text-[#7fe0b2]">center_rod_3_gear.stl</code>.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-[11px]">
                  {[
                    { file: 'motor_pinion.stl', spec: 'Ø14.00 × 8.00 mm · Ø4.00 mm bore', note: 'Input gear (motor absent from STL)' },
                    { file: 'compound_gear_A.stl', spec: 'Ø20.00 / Ø29.00 × 18.50 mm', note: 'Ø8.80 mm bore · Upper reduction stage' },
                    { file: 'compound_gear_B.stl', spec: 'Ø21.00 / Ø36.25 × 18.50 mm', note: 'Ø8.80 mm bore · Intermediate stage' },
                    { file: 'center_rod_3_gear.stl', spec: 'Ø39.00 mm flange on Ø16.00 shaft', note: 'Drives central shaft downward' },
                  ].map((g) => (
                    <div key={g.file} className="p-3 rounded bg-elevated-surface border border-white/[0.07] space-y-1">
                      <span className="text-[#46b980] block break-all">{g.file}</span>
                      <span className="text-primary-text block">{g.spec}</span>
                      <span className="text-secondary-text font-body text-[11px] block">{g.note}</span>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[11px] text-[#E5A93C]">
                  Unverified: Exact gear tooth counts, module, pressure angle, overall reduction ratio, axle bearings, motor voltage/torque/RPM.
                </p>
              </div>
            )}

            {activeTab === 'carousel' && (
              <div className="rounded-lg bg-primary-background border border-white/[0.08] p-5 space-y-4">
                <h3 className="font-headline text-title-md text-primary-text">
                  Carousel &amp; Four-Bin Configuration
                </h3>
                <p className="font-body text-body-md text-secondary-text">
                  The circular rotating platform (<code className="font-mono text-[#7fe0b2]">platform.stl</code>, <strong>Ø184.00 × 24.60 mm</strong>) carries <strong>four identical 84°-span sector bins</strong> (<code className="font-mono text-[#7fe0b2]">bin_x4.stl</code>, approx. 53.91 × 104.38 × 255.00 mm each) spaced at 90° intervals beneath the upper drop chute.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-[11px]">
                  {['Bin 1 (0°)', 'Bin 2 (90°)', 'Bin 3 (180°)', 'Bin 4 (270°)'].map((b) => (
                    <div key={b} className="p-3 rounded bg-elevated-surface border border-white/[0.07] space-y-1">
                      <span className="text-[#7fe0b2] block">{b}</span>
                      <span className="text-primary-text block">bin_x4.stl · 84° span</span>
                      <span className="text-secondary-text text-[10px] block">Category: To be confirmed</span>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[11px] text-[#E5A93C]">
                  Note: Waste category assignments, volumetric capacities, bin materials, and indexing accuracy are not specified in supplied CAD files.
                </p>
              </div>
            )}

            {activeTab === 'hopper' && (
              <div className="rounded-lg bg-primary-background border border-white/[0.08] p-5 space-y-4">
                <h3 className="font-headline text-title-md text-primary-text">
                  Hopper &amp; Hinged Trapdoor Mechanism
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-[11px]">
                  {[
                    { file: 'Hopper.stl', dims: '143.58 × 70.54 × 126.50 mm', detail: 'Upper intake chute (Z = 315.50–442.00 mm) feeding incoming items to the trapdoor.' },
                    { file: '_trapdoor.stl', dims: '82.45 × 50.38 × 22.23 mm', detail: 'Pivoting gate below Hopper.stl (Z = 301.47–323.70 mm) releasing items downward.' },
                    { file: 'link_bar.stl', dims: '3.00 × 6.00 × 32.40 mm', detail: 'Tilted linkage arm (~29° X-rotation in assembly_preview.stl) coupled near the trapdoor.' },
                    { file: 'hinge_pin 3mm.stl', dims: '3.00 × 49.00 × 3.00 mm', detail: '3 mm hinge pin (exported off-origin; aligned in viewer to Y = −34.30, Z = 319.70 mm).' },
                  ].map((item) => (
                    <div key={item.file} className="p-3.5 rounded bg-elevated-surface border border-white/[0.07] space-y-1">
                      <span className="text-[#46b980] block">{item.file}</span>
                      <span className="text-primary-text block">{item.dims}</span>
                      <p className="font-body text-[12px] text-secondary-text">{item.detail}</p>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[11px] text-[#E5A93C]">
                  Actuator/servo model, torque rating, linkage retaining clips, and physical opening angle limit are not included in the supplied STL files.
                </p>
              </div>
            )}

            {activeTab === 'limitations' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {MISSING_SPEC_ITEMS.map((item) => (
                  <div
                    key={item.area}
                    className="rounded-md bg-primary-background border border-[#c9a35b]/30 p-4 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-headline text-[14px] text-primary-text">{item.area}</h3>
                      <span className="font-mono text-[9px] uppercase px-2 py-0.5 rounded-xs bg-[#221d14] text-[#f0d9a4] border border-[#c9a35b]/40">
                        {item.status}
                      </span>
                    </div>
                    <p className="font-body text-[12px] text-secondary-text leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
