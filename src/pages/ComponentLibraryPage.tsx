import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Layers,
  Move3d,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CAD_COMPONENT_LIBRARY,
  CadLibraryEntry,
  COMPONENT_LIBRARY_CATEGORIES,
  ComponentLibraryCategoryId,
} from '../components/library/componentLibraryData';
import {
  IsolatedComponentCanvas,
  IsolatedComponentCanvasHandle,
} from '../components/library/IsolatedComponentCanvas';
import {
  WasteSorterStlCanvas,
  WasteSorterStlCanvasHandle,
} from '../components/stage/WasteSorterStlCanvas';
import {
  ParsedStlMetrics,
  renderStlComponentThumbnail,
} from '../utils/stlPreviewRenderer';

export interface ComponentLibraryPageProps {
  onBackToOverview: () => void;
}

type ViewerMode = 'isolated' | 'assembled';

export const ComponentLibraryPage: React.FC<ComponentLibraryPageProps> = ({
  onBackToOverview,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ComponentLibraryCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<string>(CAD_COMPONENT_LIBRARY[0].file);
  const [viewerMode, setViewerMode] = useState<ViewerMode>('isolated');
  const [thumbnails, setThumbnails] = useState<Record<string, string>>({});
  const [liveMetrics, setLiveMetrics] = useState<ParsedStlMetrics | null>(null);

  const isolatedRef = useRef<IsolatedComponentCanvasHandle>(null);
  const assembledRef = useRef<WasteSorterStlCanvasHandle>(null);
  const viewerTopRef = useRef<HTMLDivElement>(null);

  const selectedEntry: CadLibraryEntry = useMemo(
    () => CAD_COMPONENT_LIBRARY.find((e) => e.file === selectedFile) ?? CAD_COMPONENT_LIBRARY[0],
    [selectedFile],
  );

  // Render crisp offscreen 3D thumbnails progressively (shared cached renderer)
  useEffect(() => {
    let cancelled = false;
    const queue = [...CAD_COMPONENT_LIBRARY];

    const run = async () => {
      for (const entry of queue) {
        if (cancelled) return;
        try {
          const result = await renderStlComponentThumbnail(entry.partConfig, 220);
          if (!cancelled) {
            setThumbnails((prev) =>
              prev[entry.file] ? prev : { ...prev, [entry.file]: result.dataUrl },
            );
          }
        } catch {
          // Thumbnail fallback renders clean box icon automatically
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  // Reset live metrics whenever component switches
  useEffect(() => {
    setLiveMetrics(null);
  }, [selectedEntry.file]);

  // Focus selected component in the separate Assembled Model View when active
  useEffect(() => {
    if (viewerMode !== 'assembled') return;
    const timer = window.setTimeout(() => {
      assembledRef.current?.focusPart(selectedEntry.primaryPartId);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [viewerMode, selectedEntry.primaryPartId]);

  const filteredComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAD_COMPONENT_LIBRARY.filter((entry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.subsystemLabel.toLowerCase().includes(q) ||
        entry.verifiedDims.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleSelectComponent = (entry: CadLibraryEntry) => {
    setSelectedFile(entry.file);
    if (viewerTopRef.current && window.innerWidth < 1024) {
      viewerTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetActiveViewer = () => {
    if (viewerMode === 'isolated') {
      isolatedRef.current?.resetView();
    } else {
      assembledRef.current?.resetView();
    }
  };

  const handleZoomIn = () => {
    if (viewerMode === 'isolated') {
      isolatedRef.current?.zoomIn();
    } else {
      assembledRef.current?.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (viewerMode === 'isolated') {
      isolatedRef.current?.zoomOut();
    } else {
      assembledRef.current?.zoomOut();
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#08090D] text-[#F1F5F9] pt-20 sm:pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1440px] mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-white/[0.08]">
          <div className="max-w-2xl">
            <button
              type="button"
              onClick={onBackToOverview}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#94A3B8] hover:text-[#6EE7B7] transition-colors mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Waste Sorter Overview</span>
            </button>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#46B980] mb-2">
              WS-01A · Interactive Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-[-0.025em] text-[#F1F5F9] leading-[1.15]">
              3D Component Library
            </h1>
            <p className="mt-2.5 text-[14px] sm:text-[15px] text-[#94A3B8] leading-relaxed">
              Inspect all {CAD_COMPONENT_LIBRARY.length} unique CAD components individually in the
              isolated viewer, or switch to the assembled model view to see where each part sits
              within the complete 50-instance enclosure.
            </p>
          </div>

          <div className="flex items-center gap-4 text-[12px] font-mono text-[#94A3B8] shrink-0">
            <div className="px-3.5 py-2 rounded-lg border border-white/[0.08] bg-white/[0.02]">
              <span className="text-[#F1F5F9] font-semibold">{CAD_COMPONENT_LIBRARY.length}</span>{' '}
              unique parts
            </div>
            <div className="px-3.5 py-2 rounded-lg border border-white/[0.08] bg-white/[0.02]">
              <span className="text-[#F1F5F9] font-semibold">50</span> total instances
            </div>
          </div>
        </div>

        {/* Active Component Workspace: Two Distinct 3D Viewers + Verified Specs */}
        <div
          ref={viewerTopRef}
          className="mt-7 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left / Main 3D Viewport Column */}
          <div className="lg:col-span-8 flex flex-col rounded-xl border border-white/[0.09] bg-[#0a0e13] overflow-hidden shadow-[0_20px_56px_rgba(0,0,0,0.45)]">
            {/* Viewer Mode Switcher Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-[#0d1117] border-b border-white/[0.07]">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Component 3D view mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewerMode === 'isolated'}
                  onClick={() => setViewerMode('isolated')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                    viewerMode === 'isolated'
                      ? 'bg-[#46B980]/18 text-[#6EE7B7] border border-[#46B980]/35'
                      : 'bg-white/[0.03] text-[#94A3B8] border border-white/[0.08] hover:text-[#F1F5F9]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5 shrink-0" />
                  <span>Isolated Component View</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewerMode === 'assembled'}
                  onClick={() => setViewerMode('assembled')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                    viewerMode === 'assembled'
                      ? 'bg-[#46B980]/18 text-[#6EE7B7] border border-[#46B980]/35'
                      : 'bg-white/[0.03] text-[#94A3B8] border border-white/[0.08] hover:text-[#F1F5F9]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>Component in Assembled Model</span>
                </button>
              </div>

              {/* Independent Camera Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Zoom out"
                  title="Zoom out"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.03] border border-white/[0.08] text-[#CBD5E1] hover:text-white hover:border-white/[0.18] transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Zoom in"
                  title="Zoom in"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.03] border border-white/[0.08] text-[#CBD5E1] hover:text-white hover:border-white/[0.18] transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetActiveViewer}
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-md bg-white/[0.04] border border-white/[0.1] text-[12px] font-medium text-[#E2E8F0] hover:bg-white/[0.09] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Viewer Viewport — Separate Mounted Three.js Instances with Full Cleanup */}
            <div className="relative w-full h-[340px] sm:h-[430px] lg:h-[500px] bg-[#090d11]">
              {viewerMode === 'isolated' ? (
                <IsolatedComponentCanvas
                  key={`isolated-${selectedEntry.file}`}
                  ref={isolatedRef}
                  part={selectedEntry.partConfig}
                  onMetricsLoaded={setLiveMetrics}
                />
              ) : (
                <WasteSorterStlCanvas
                  key="assembled-context-viewer"
                  ref={assembledRef}
                  viewMode="components"
                  selectedPartId={selectedEntry.primaryPartId}
                  ghostedSurrounding={false}
                  allowWheelZoom={true}
                  allowPan={false}
                  allowTouchDrag={true}
                  allowSelection={true}
                  autoRotate={false}
                  transparentBackground={false}
                  initialAzimuthDeg={38}
                  onSelectPart={(partId) => {
                    if (!partId) return;
                    const match = CAD_COMPONENT_LIBRARY.find(
                      (entry) =>
                        entry.primaryPartId === partId ||
                        entry.partConfig.groupId === partId,
                    );
                    if (match) {
                      setSelectedFile(match.file);
                    }
                  }}
                />
              )}

              {/* Subtle Interactive Hint */}
              <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-sm border border-white/[0.08] text-[11px] text-[#CBD5E1]">
                <Move3d className="w-3.5 h-3.5 text-[#46B980] shrink-0" />
                <span>
                  {viewerMode === 'isolated'
                    ? 'Isolated part · Drag to rotate · Pinch or scroll to zoom'
                    : 'Complete assembly · Selected part highlighted in green'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Technical Details Panel */}
          <aside className="lg:col-span-4 rounded-xl border border-white/[0.09] bg-[#0d1117] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#46B980] mb-1">
                    {selectedEntry.subsystemLabel}
                  </p>
                  <h2 className="text-lg sm:text-xl font-semibold text-[#F1F5F9] leading-snug">
                    {selectedEntry.name}
                  </h2>
                </div>
                <span className="px-2 py-1 rounded border border-white/[0.1] bg-white/[0.04] text-[11px] font-mono text-[#E2E8F0] shrink-0">
                  ×{selectedEntry.instanceCount}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono">
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full ${
                    selectedEntry.status === 'VERIFIED CAD'
                      ? 'bg-[#46B980]'
                      : 'bg-amber-400'
                  }`}
                />
                <span
                  className={
                    selectedEntry.status === 'VERIFIED CAD'
                      ? 'text-[#6EE7B7]'
                      : 'text-amber-300'
                  }
                >
                  {selectedEntry.status === 'VERIFIED CAD'
                    ? 'Verified CAD Geometry'
                    : 'Unidentified Role in CAD'}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-3 pt-3 border-t border-white/[0.07]">
                <div>
                  <dt className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#64748B]">
                    Bounding Dimensions
                  </dt>
                  <dd className="mt-1 text-[13px] font-mono text-[#F1F5F9]">
                    {liveMetrics
                      ? `${liveMetrics.bboxMm.x.toFixed(2)} × ${liveMetrics.bboxMm.y.toFixed(2)} × ${liveMetrics.bboxMm.z.toFixed(2)} mm`
                      : selectedEntry.verifiedDims}
                  </dd>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#64748B]">
                      Assembly Count
                    </dt>
                    <dd className="mt-1 text-[13px] text-[#E2E8F0]">
                      {selectedEntry.instanceCount}{' '}
                      {selectedEntry.instanceCount === 1 ? 'instance' : 'instances'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#64748B]">
                      Mesh Triangles
                    </dt>
                    <dd className="mt-1 text-[13px] font-mono text-[#E2E8F0]">
                      {liveMetrics
                        ? liveMetrics.triangleCount.toLocaleString()
                        : 'Measuring…'}
                    </dd>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/[0.06]">
                  <dt className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#64748B]">
                    Verified Notes
                  </dt>
                  <dd className="mt-1 text-[13px] text-[#CBD5E1] leading-relaxed">
                    {selectedEntry.notes}
                  </dd>
                </div>

                <div className="pt-2 border-t border-white/[0.06]">
                  <dt className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#64748B]">
                    Not Specified in CAD
                  </dt>
                  <dd className="mt-1 text-[12px] text-[#94A3B8] leading-relaxed">
                    {selectedEntry.unknownNotes}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Direct Mode Toggle Button */}
            <div className="pt-4 border-t border-white/[0.07]">
              {viewerMode === 'isolated' ? (
                <button
                  type="button"
                  onClick={() => setViewerMode('assembled')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#46B980]/15 hover:bg-[#46B980]/22 border border-[#46B980]/35 text-[13px] font-medium text-[#6EE7B7] transition-colors cursor-pointer"
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>View in Assembled Model</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setViewerMode('isolated')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.14] text-[13px] font-medium text-[#F1F5F9] transition-colors cursor-pointer"
                >
                  <Box className="w-4 h-4 shrink-0" />
                  <span>Return to Isolated Component View</span>
                </button>
              )}
            </div>
          </aside>
        </div>

        {/* Component Catalog Filter & Selector Grid */}
        <section className="mt-12 sm:mt-14" aria-labelledby="catalog-heading">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h2
                id="catalog-heading"
                className="text-lg sm:text-xl font-semibold text-[#F1F5F9]"
              >
                Select a Component ({filteredComponents.length})
              </h2>
              <p className="mt-1 text-[13px] text-[#94A3B8]">
                Choose any part below to load it in the isolated viewer or locate it inside the assembly.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search components…"
                aria-label="Search components"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0d1117] border border-white/[0.1] text-[13px] text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#46B980]/50"
              />
            </div>
          </div>

          {/* Category Filter Bar */}
          <div
            className="flex flex-wrap items-center gap-2 mb-6"
            role="group"
            aria-label="Component categories"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#46B980]/18 text-[#6EE7B7] border border-[#46B980]/35'
                  : 'bg-white/[0.03] text-[#94A3B8] border border-white/[0.08] hover:text-[#F1F5F9]'
              }`}
            >
              All ({CAD_COMPONENT_LIBRARY.length})
            </button>
            {COMPONENT_LIBRARY_CATEGORIES.map((category) => {
              const count = CAD_COMPONENT_LIBRARY.filter((e) => e.category === category.id).length;
              const active = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#46B980]/18 text-[#6EE7B7] border border-[#46B980]/35'
                      : 'bg-white/[0.03] text-[#94A3B8] border border-white/[0.08] hover:text-[#F1F5F9]'
                  }`}
                >
                  {category.shortLabel} ({count})
                </button>
              );
            })}
          </div>

          {/* Cards Grid */}
          {filteredComponents.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#0d1117] p-10 text-center">
              <p className="text-[14px] text-[#CBD5E1]">No components match your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 rounded-md bg-white/[0.05] border border-white/[0.12] text-[12px] font-medium text-[#F1F5F9] hover:bg-white/[0.1] cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredComponents.map((entry) => {
                const isSelected = entry.file === selectedEntry.file;
                const thumbUrl = thumbnails[entry.file];

                return (
                  <button
                    key={entry.file}
                    type="button"
                    onClick={() => handleSelectComponent(entry)}
                    className={`group text-left rounded-xl border overflow-hidden transition-all cursor-pointer flex flex-col ${
                      isSelected
                        ? 'border-[#46B980]/60 bg-[#0f1714] shadow-[0_0_0_1px_rgba(70,185,128,0.28)]'
                        : 'border-white/[0.08] bg-[#0d1117] hover:border-white/[0.2]'
                    }`}
                  >
                    <div className="relative aspect-[5/4] w-full bg-[#090d11] overflow-hidden flex items-center justify-center border-b border-white/[0.06]">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={entry.name}
                          className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <Box className="w-8 h-8 text-[#334155]" />
                      )}
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 border border-white/[0.1] text-[10px] font-mono text-[#E2E8F0]">
                        ×{entry.instanceCount}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#64748B]">
                          {entry.subsystemLabel}
                        </p>
                        <h3 className="mt-1 text-[14px] font-medium text-[#F1F5F9] leading-snug">
                          {entry.name}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.05]">
                        <span className="text-[11px] font-mono text-[#94A3B8] truncate">
                          {entry.verifiedDims}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] font-mono text-[#6EE7B7] shrink-0">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
