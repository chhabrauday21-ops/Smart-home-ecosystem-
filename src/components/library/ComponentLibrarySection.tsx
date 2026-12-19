import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CAD_COMPONENT_LIBRARY,
  CadLibraryEntry,
  COMPONENT_LIBRARY_CATEGORIES,
  ComponentLibraryCategoryId,
} from './componentLibraryData';
import {
  getCachedThumbnail,
  ParsedStlMetrics,
  renderStlComponentThumbnail,
} from '../../utils/stlPreviewRenderer';
import { useWasteSorterSim } from '../../contexts/WasteSorterSimContext';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import { WASTE_SORTER_VERIFIED_FACTS } from '../../config/stlModels';

type SortOption = 'name-asc' | 'name-desc' | 'dim-desc' | 'tris-desc' | 'category';

interface CardProps {
  entry: CadLibraryEntry;
  isHidden: boolean;
  isSelected: boolean;
  isIsolated: boolean;
  externalTris?: number;
  externalDims?: { x: number; y: number; z: number };
  onMetricsLoaded: (file: string, metrics: ParsedStlMetrics) => void;
  onFocus: (entry: CadLibraryEntry) => void;
  onIsolate: (entry: CadLibraryEntry) => void;
  onToggleVisibility: (entry: CadLibraryEntry) => void;
}

const ComponentPreviewCard: React.FC<CardProps> = ({
  entry,
  isHidden,
  isSelected,
  isIsolated,
  externalTris,
  externalDims,
  onMetricsLoaded,
  onFocus,
  onIsolate,
  onToggleVisibility,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(() => getCachedThumbnail(entry.file));
  const [thumbError, setThumbError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<{
    tris: number;
    dims: { x: number; y: number; z: number };
  } | null>(null);
  const [shouldLoad, setShouldLoad] = useState(Boolean(getCachedThumbnail(entry.file)));

  useEffect(() => {
    if (shouldLoad) return;
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad]);

  useEffect(() => {
    if (!shouldLoad) return;
    let active = true;
    renderStlComponentThumbnail(entry.partConfig, 260)
      .then(({ dataUrl, metrics: m }) => {
        if (!active) return;
        setThumbUrl(dataUrl);
        setMetrics({ tris: m.triangleCount, dims: m.bboxMm });
        onMetricsLoaded(entry.file, m);
      })
      .catch((err) => {
        if (!active) return;
        setThumbError(err instanceof Error ? err.message : 'Preview unavailable');
      });
    return () => {
      active = false;
    };
  }, [entry, onMetricsLoaded, shouldLoad]);

  const trisCount = metrics?.tris ?? externalTris;
  const dimsObj = metrics?.dims ?? externalDims;
  const dimsDisplay = dimsObj
    ? `${dimsObj.x.toFixed(2)} × ${dimsObj.y.toFixed(2)} × ${dimsObj.z.toFixed(2)} mm`
    : entry.verifiedDims;

  const isUnidentified = entry.status === 'UNIDENTIFIED ROLE';

  return (
    <article
      ref={cardRef}
      className={`group rounded-lg bg-elevated-surface/90 border transition-all duration-150 flex flex-col overflow-hidden ${
        isIsolated
          ? 'border-[#46b980] ring-1 ring-[#46b980]/40'
          : isSelected
            ? 'border-[#46b980]/80'
            : isHidden
              ? 'border-white/[0.06] opacity-70'
              : 'border-white/[0.09] hover:border-[#46b980]/45'
      }`}
    >
      {/* Actual STL 3D Preview — Click to focus corresponding mesh in 3D viewer */}
      <button
        type="button"
        onClick={() => onFocus(entry)}
        title={`Focus ${entry.file} in 3D viewer`}
        className="relative w-full aspect-[5/4] bg-[#0b1015] border-b border-white/[0.07] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#46b980]/60 cursor-pointer"
      >
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={`3D STL preview of ${entry.name} (${entry.file})`}
            draggable={false}
            className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        ) : thumbError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-1.5">
            <span className="material-symbols-outlined text-[24px] text-[#E5A93C]" aria-hidden="true">
              warning
            </span>
            <span className="font-mono text-[10px] text-secondary-text">{thumbError}</span>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-secondary-text">
            <span
              className="material-symbols-outlined text-[22px] text-[#46b980]/70"
              aria-hidden="true"
            >
              deployed_code
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider">
              Rendering STL…
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <span
            className={`px-2 py-0.5 rounded-xs font-mono text-[9px] uppercase tracking-wider border ${
              isUnidentified
                ? 'bg-[#221912]/90 border-[#c98863]/55 text-[#f0c7ad]'
                : 'bg-[#0e1a16]/90 border-[#46b980]/45 text-[#7fe0b2]'
            }`}
          >
            {isUnidentified ? 'Role Unconfirmed' : 'Verified CAD'}
          </span>

          <span className="px-1.5 py-0.5 rounded-xs bg-primary-background/90 border border-white/[0.12] font-mono text-[10px] text-primary-text tabular-nums">
            ×{entry.instanceCount}
          </span>
        </div>

        {/* Bottom-left hover cue */}
        <div className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-xs bg-primary-background/85 border border-white/[0.1] font-mono text-[9px] text-secondary-text group-hover:text-[#6fe0a8] group-hover:border-[#46b980]/40 transition-colors pointer-events-none flex items-center gap-1">
          <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
            center_focus_strong
          </span>
          <span>Focus in 3D</span>
        </div>
      </button>

      {/* Verified Component Metadata */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onFocus(entry)}
              className="text-left focus-visible:outline-none focus-visible:underline"
            >
              <h3 className="font-headline text-[15px] leading-snug text-primary-text group-hover:text-[#7fe0b2] transition-colors">
                {entry.name}
              </h3>
            </button>
            {isHidden && (
              <span className="shrink-0 font-mono text-[9px] uppercase px-1.5 py-0.5 rounded-xs bg-white/[0.06] text-secondary-text">
                Hidden
              </span>
            )}
          </div>

          <p className="font-mono text-[11px] text-[#46b980] break-all">{entry.file}</p>

          <p className="font-mono text-[10px] uppercase tracking-wider text-secondary-text">
            {entry.subsystemLabel}
          </p>

          <dl className="pt-2 border-t border-white/[0.07] space-y-1 text-[11px] font-mono">
            <div className="flex items-start justify-between gap-2">
              <dt className="text-secondary-text shrink-0">Mesh BBox</dt>
              <dd className="text-primary-text text-right tabular-nums">{dimsDisplay}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-secondary-text">Triangles</dt>
              <dd className="text-primary-text tabular-nums">
                {typeof trisCount === 'number' && trisCount > 0
                  ? `${trisCount.toLocaleString()} tris`
                  : 'Loading…'}
              </dd>
            </div>
          </dl>

          <p className="pt-1 font-body text-[12px] text-secondary-text leading-relaxed line-clamp-2">
            {entry.notes}
          </p>
        </div>

        {/* Viewer Action Controls */}
        <div className="pt-2.5 border-t border-white/[0.08] grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onToggleVisibility(entry)}
            aria-pressed={!isHidden}
            title={isHidden ? `Show ${entry.file} in 3D viewer` : `Hide ${entry.file} in 3D viewer`}
            className={`h-8 px-1.5 rounded-sm border font-mono text-[10px] inline-flex items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/50 ${
              isHidden
                ? 'bg-[#221d14] border-[#c9a35b]/45 text-[#e8cf9b]'
                : 'bg-primary-background border-white/[0.1] text-secondary-text hover:text-primary-text hover:border-white/[0.25]'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {isHidden ? 'visibility_off' : 'visibility'}
            </span>
            <span className="hidden sm:inline">{isHidden ? 'Show' : 'Hide'}</span>
          </button>

          <button
            type="button"
            onClick={() => onFocus(entry)}
            title={`Highlight ${entry.file} in 3D viewer`}
            className={`h-8 px-1.5 rounded-sm border font-mono text-[10px] inline-flex items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/50 ${
              isSelected && !isIsolated
                ? 'bg-[#46b980]/20 border-[#46b980]/70 text-[#7fe0b2]'
                : 'bg-primary-background border-white/[0.1] text-primary-text hover:border-[#46b980]/55 hover:text-[#7fe0b2]'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              highlight_alt
            </span>
            <span className="hidden sm:inline">Highlight</span>
          </button>

          <button
            type="button"
            onClick={() => onIsolate(entry)}
            title={`Isolate ${entry.file} in 3D viewer`}
            className={`h-8 px-1.5 rounded-sm border font-mono text-[10px] inline-flex items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/50 ${
              isIsolated
                ? 'bg-[#46b980] border-[#46b980] text-[#07110d] font-medium'
                : 'bg-primary-background border-white/[0.1] text-primary-text hover:border-[#46b980]/55 hover:text-[#7fe0b2]'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              filter_center_focus
            </span>
            <span className="hidden sm:inline">Isolate</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const ComponentLibrarySection: React.FC = () => {
  const sim = useWasteSorterSim();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ComponentLibraryCategoryId | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [parsedMetrics, setParsedMetrics] = useState<
    Record<string, { tris: number; dims: { x: number; y: number; z: number } }>
  >({});

  const hiddenFilesSet = useMemo(
    () => new Set(sim?.snapshot?.hiddenFiles ?? []),
    [sim?.snapshot?.hiddenFiles],
  );
  const selectedPartId = sim?.snapshot?.selectedPartId ?? null;
  const isolatedPartId = sim?.snapshot?.isolatedPartId ?? null;

  const handleMetricsLoaded = React.useCallback((file: string, m: ParsedStlMetrics) => {
    setParsedMetrics((prev) => {
      if (prev[file]) return prev;
      return {
        ...prev,
        [file]: { tris: m.triangleCount, dims: m.bboxMm },
      };
    });
  }, []);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: CAD_COMPONENT_LIBRARY.length };
    for (const c of COMPONENT_LIBRARY_CATEGORIES) map[c.id] = 0;
    for (const entry of CAD_COMPONENT_LIBRARY) {
      map[entry.category] = (map[entry.category] ?? 0) + 1;
    }
    return map;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = CAD_COMPONENT_LIBRARY.filter((entry) => {
      if (activeCategory !== 'all' && entry.category !== activeCategory) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.file.toLowerCase().includes(q) ||
        entry.subsystemLabel.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
      );
    });

    const getMaxDim = (e: CadLibraryEntry) => {
      const m = parsedMetrics[e.file]?.dims ?? sim?.snapshot?.loadStatus.fileDimsMm[e.file];
      if (m) return Math.max(m.x, m.y, m.z);
      return e.fallbackMaxDimMm;
    };
    const getTris = (e: CadLibraryEntry) =>
      parsedMetrics[e.file]?.tris ?? sim?.snapshot?.loadStatus.triangleCounts[e.file] ?? 0;

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'dim-desc':
          return getMaxDim(b) - getMaxDim(a);
        case 'tris-desc':
          return getTris(b) - getTris(a);
        case 'category':
          return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [activeCategory, parsedMetrics, searchQuery, sim?.snapshot?.loadStatus, sortBy]);

  const handleFocus = (entry: CadLibraryEntry) => {
    sim?.actions.focusPartFile(entry.file, entry.primaryPartId);
  };

  const handleIsolate = (entry: CadLibraryEntry) => {
    sim?.actions.isolatePartFile(entry.file, entry.primaryPartId);
  };

  const handleToggleVisibility = (entry: CadLibraryEntry) => {
    sim?.actions.toggleFileVisibility(entry.file);
  };

  const handleReturnComplete = () => {
    sim?.actions.returnToCompleteAssembly();
  };

  const activeCategoryDef =
    activeCategory === 'all'
      ? null
      : COMPONENT_LIBRARY_CATEGORIES.find((c) => c.id === activeCategory) ?? null;

  const hiddenCount = hiddenFilesSet.size;

  return (
    <section
      id="component-library"
      aria-label="Interactive CAD Component Library — 23 individual STL part files"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Header */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                CAD COMPONENT LIBRARY · {CAD_COMPONENT_LIBRARY.length} ORIGINAL STL PART FILES
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Interactive STL Part Library
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Live previews rendered directly from the {WASTE_SORTER_VERIFIED_FACTS.individualFileCount} individual binary STL files ({WASTE_SORTER_VERIFIED_FACTS.instanceCount} total assembled instances). Click any component to focus, highlight, isolate, or toggle its visibility in the interactive 3D viewer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {hiddenCount > 0 && (
                <span className="px-2.5 py-1.5 rounded-sm bg-[#221d14] border border-[#c9a35b]/45 font-mono text-[11px] text-[#e8cf9b]">
                  {hiddenCount} hidden in 3D
                </span>
              )}
              <button
                type="button"
                onClick={handleReturnComplete}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-md border border-[#46b980]/55 bg-[#46b980]/15 text-[#7fe0b2] hover:bg-[#46b980] hover:text-[#07110d] font-mono text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/60"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  view_in_ar
                </span>
                <span>Return to Complete Assembly</span>
              </button>
            </div>
          </header>

          {/* Search & Sort Controls */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <span
                className="material-symbols-outlined text-[18px] text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search filename, part name, or subsystem…"
                aria-label="Search CAD component library"
                className="w-full h-10 pl-9 pr-3 rounded-md bg-primary-background border border-white/[0.12] font-body text-[13px] text-primary-text placeholder:text-secondary-text/70 focus:outline-none focus:border-[#46b980]/65"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 font-mono text-[11px] text-secondary-text">
                <span>Sort</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort components"
                  className="h-10 px-3 rounded-md bg-primary-background border border-white/[0.12] font-mono text-[11px] text-primary-text focus:outline-none focus:border-[#46b980]/65"
                >
                  <option value="name-asc">Component Name (A–Z)</option>
                  <option value="name-desc">Component Name (Z–A)</option>
                  <option value="category">Mechanical Category</option>
                  <option value="dim-desc">Max Dimension (mm)</option>
                  <option value="tris-desc">Triangle Count</option>
                </select>
              </label>

              <span className="font-mono text-[11px] text-secondary-text tabular-nums">
                Showing {filteredEntries.length} / {CAD_COMPONENT_LIBRARY.length}
              </span>
            </div>
          </div>

          {/* 7 Mechanical Category Filter Tabs */}
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Filter CAD components by mechanical category"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`h-8 px-3 rounded-sm border font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/50 ${
                activeCategory === 'all'
                  ? 'bg-[#46b980]/15 border-[#46b980]/65 text-[#7fe0b2]'
                  : 'bg-primary-background border-white/[0.09] text-secondary-text hover:text-primary-text hover:border-white/[0.2]'
              }`}
            >
              All ({categoryCounts.all})
            </button>
            {COMPONENT_LIBRARY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`h-8 px-3 rounded-sm border font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/50 ${
                    active
                      ? 'bg-[#46b980]/15 border-[#46b980]/65 text-[#7fe0b2]'
                      : 'bg-primary-background border-white/[0.09] text-secondary-text hover:text-primary-text hover:border-white/[0.2]'
                  }`}
                >
                  {cat.label} ({categoryCounts[cat.id] ?? 0})
                </button>
              );
            })}
          </div>

          {activeCategoryDef && (
            <div className="px-3.5 py-2.5 rounded-md bg-primary-background/70 border border-white/[0.07] font-body text-[13px] text-secondary-text flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="font-mono text-[11px] uppercase text-[#46b980] mr-2">
                  {activeCategoryDef.label}:
                </strong>
                {activeCategoryDef.description}
              </span>
            </div>
          )}

          {/* Component Grid */}
          {filteredEntries.length === 0 ? (
            <div className="rounded-lg bg-primary-background border border-white/[0.08] p-10 text-center space-y-2">
              <p className="font-headline text-title-md text-primary-text">No matching STL parts</p>
              <p className="font-body text-body-md text-secondary-text">
                Adjust the search query or switch back to All categories to view all 23 STL files.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-2 h-9 px-4 rounded-sm border border-[#46b980]/50 text-[#7fe0b2] font-mono text-[11px] hover:bg-[#46b980]/15"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredEntries.map((entry) => {
                const isSelected = Boolean(
                  selectedPartId &&
                    (selectedPartId === entry.primaryPartId ||
                      selectedPartId.startsWith(entry.file.replace('.stl', '').replace(/_x\d+$/, ''))),
                );
                const isIsolated = Boolean(
                  isolatedPartId && isolatedPartId === entry.primaryPartId,
                );
                return (
                  <ComponentPreviewCard
                    key={entry.file}
                    entry={entry}
                    isHidden={hiddenFilesSet.has(entry.file)}
                    isSelected={isSelected}
                    isIsolated={isIsolated}
                    externalTris={sim?.snapshot?.loadStatus.triangleCounts[entry.file]}
                    externalDims={sim?.snapshot?.loadStatus.fileDimsMm[entry.file]}
                    onMetricsLoaded={handleMetricsLoaded}
                    onFocus={handleFocus}
                    onIsolate={handleIsolate}
                    onToggleVisibility={handleToggleVisibility}
                  />
                );
              })}
            </div>
          )}

          {/* Honest Source Disclaimer */}
          <footer className="pt-unit-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-secondary-text">
            <span>
              Bounding boxes are axis-aligned mesh measurements in millimeters (Z-up), not manufacturing tolerances.
            </span>
            <span>Source: 23 individual STLs · {WASTE_SORTER_VERIFIED_FACTS.instanceCount} total instances</span>
          </footer>
        </div>
      </RevealBlock>
    </section>
  );
};
