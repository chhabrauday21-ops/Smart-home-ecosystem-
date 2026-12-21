import React, { useCallback, useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { WASTE_SORTER_VERIFIED_FACTS } from '../../config/stlModels';
import {
  loadCachedStlMetrics,
  renderTechnicalAssemblyView,
  exportAnnotatedTechnicalSheetPng,
  TechnicalViewId,
} from '../../utils/stlPreviewRenderer';
import { CAD_COMPONENT_LIBRARY } from '../library/componentLibraryData';
import {
  DocumentationMetricEntry,
  downloadDimensionsCsv,
  downloadDocumentationHtmlReport,
} from './ws01aReportExport';

interface SheetExportDef {
  view: TechnicalViewId;
  title: string;
  sheetCode: string;
  description: string;
  filename: string;
}

const CAD_SHEET_EXPORTS: readonly SheetExportDef[] = [
  {
    view: 'front',
    title: 'Front Elevation Sheet',
    sheetCode: 'WS-01A · S01',
    description: 'Orthographic front projection with overall bounding envelope dimensions (mm).',
    filename: 'WS-01A_Front_Elevation.png',
  },
  {
    view: 'side',
    title: 'Side Elevation Sheet',
    sheetCode: 'WS-01A · S02',
    description: 'Orthographic lateral view showing hexagonal profile depth and vertical tier heights.',
    filename: 'WS-01A_Side_Elevation.png',
  },
  {
    view: 'top',
    title: 'Top Plan View Sheet',
    sheetCode: 'WS-01A · S03',
    description: 'Top-down orthographic plan capturing the hexagonal rim, hopper, and gear tray layout.',
    filename: 'WS-01A_Top_Plan.png',
  },
  {
    view: 'iso',
    title: 'Isometric Assembly Sheet',
    sheetCode: 'WS-01A · S04',
    description: 'Annotated isometric view of the complete 50-instance WS-01A mechanical enclosure.',
    filename: 'WS-01A_Isometric_Assembly.png',
  },
  {
    view: 'exploded',
    title: 'Exploded Reference Sheet',
    sheetCode: 'WS-01A · S05',
    description: 'Separated axial reference drawing illustrating major structural sub-assemblies.',
    filename: 'WS-01A_Exploded_Reference.png',
  },
];

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function collectLiveMetricsMap(): Promise<Record<string, DocumentationMetricEntry>> {
  const map: Record<string, DocumentationMetricEntry> = {};
  await Promise.all(
    CAD_COMPONENT_LIBRARY.map(async (entry) => {
      try {
        const m = await loadCachedStlMetrics(entry.file);
        map[entry.file] = { tris: m.triangleCount, dims: m.bboxMm };
      } catch {
        // Fallback verified text remains available in exported CSV/HTML
      }
    }),
  );
  return map;
}

export const EngineeringDocumentationSection: React.FC = () => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [doneKey, setDoneKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const markDone = useCallback((key: string) => {
    setDoneKey(key);
    window.setTimeout(() => {
      setDoneKey((current) => (current === key ? null : current));
    }, 2400);
  }, []);

  const handleDownloadCsv = useCallback(async () => {
    setBusyKey('csv');
    setErrorMsg(null);
    try {
      const metricsMap = await collectLiveMetricsMap();
      downloadDimensionsCsv(metricsMap);
      markDone('csv');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to export dimensions CSV.');
    } finally {
      setBusyKey(null);
    }
  }, [markDone]);

  const handleDownloadHtmlReport = useCallback(async () => {
    setBusyKey('html');
    setErrorMsg(null);
    try {
      const metricsMap = await collectLiveMetricsMap();
      const views: Partial<Record<'front' | 'side' | 'top' | 'exploded', string>> = {};
      const viewKeys: readonly ('front' | 'side' | 'top' | 'exploded')[] = [
        'front',
        'side',
        'top',
        'exploded',
      ];
      for (const view of viewKeys) {
        try {
          const result = await renderTechnicalAssemblyView(view, 1080, 760);
          views[view] = result.dataUrl;
        } catch {
          // Continue exporting report even if WebGL offscreen rendering is unavailable
        }
      }
      downloadDocumentationHtmlReport(metricsMap, views);
      markDone('html');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate HTML technical report.');
    } finally {
      setBusyKey(null);
    }
  }, [markDone]);

  const handleDownloadSheetPng = useCallback(
    async (sheet: SheetExportDef) => {
      const key = `sheet-${sheet.view}`;
      setBusyKey(key);
      setErrorMsg(null);
      try {
        const rendered = await renderTechnicalAssemblyView(sheet.view, 1200, 840);
        const blob = await exportAnnotatedTechnicalSheetPng(
          rendered,
          `${sheet.sheetCode} — ${sheet.title}`,
          true,
        );
        triggerBlobDownload(blob, sheet.filename);
        markDone(key);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? `Could not export ${sheet.title}: ${err.message}`
            : `Unable to render ${sheet.title}. WebGL may be unavailable in this browser.`,
        );
      } finally {
        setBusyKey(null);
      }
    },
    [markDone],
  );

  return (
    <section
      id="engineering-docs"
      className="relative w-full py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06]"
      aria-labelledby="engineering-docs-heading"
    >
      <div className="max-w-[1380px] mx-auto">
        {/* Section Heading & Drawing Metadata */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#46B980] mb-3">
              Engineering Documentation
            </p>
            <h2
              id="engineering-docs-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-[-0.025em] text-[#F1F5F9] leading-[1.15]"
            >
              Verified CAD Reports &amp; Technical Sheets
            </h2>
            <p className="mt-3 text-[14px] sm:text-[15px] text-[#94A3B8] leading-relaxed">
              Download verified dimension tables, the full HTML engineering summary, and
              orthographic or isometric drawing sheets generated directly from the WS-01A CAD
              assembly geometry.
            </p>
          </div>

          {/* Drawing Control Block */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] font-mono shrink-0">
            <div className="px-3 py-2 rounded-lg border border-white/[0.08] bg-[#0d1117]">
              <dt className="text-[#64748B] uppercase tracking-[0.08em]">Drawing</dt>
              <dd className="mt-0.5 text-[#F1F5F9] font-semibold">WS-01A</dd>
            </div>
            <div className="px-3 py-2 rounded-lg border border-white/[0.08] bg-[#0d1117]">
              <dt className="text-[#64748B] uppercase tracking-[0.08em]">Envelope</dt>
              <dd className="mt-0.5 text-[#F1F5F9]">
                {WASTE_SORTER_VERIFIED_FACTS.heightZmm} mm H
              </dd>
            </div>
            <div className="px-3 py-2 rounded-lg border border-white/[0.08] bg-[#0d1117]">
              <dt className="text-[#64748B] uppercase tracking-[0.08em]">Parts</dt>
              <dd className="mt-0.5 text-[#F1F5F9]">23 / 50 inst.</dd>
            </div>
            <div className="px-3 py-2 rounded-lg border border-white/[0.08] bg-[#0d1117]">
              <dt className="text-[#64748B] uppercase tracking-[0.08em]">Revision</dt>
              <dd className="mt-0.5 text-[#F1F5F9]">Oct 2024</dd>
            </div>
          </dl>
        </div>

        {/* Error Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-200"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Primary Document Downloads */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="rounded-xl border border-white/[0.09] bg-[#0d1117] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#46B980]/12 border border-[#46B980]/25 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-[#6EE7B7]" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#64748B]">
                  HTML Technical Report
                </p>
                <h3 className="mt-1 text-[16px] font-semibold text-[#F1F5F9]">
                  WS-01A Engineering Summary Report
                </h3>
                <p className="mt-1.5 text-[13px] text-[#94A3B8] leading-relaxed">
                  Standalone printable HTML report combining verified assembly dimensions, component
                  schedules, embedded orthographic views, and unverified engineering notes.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/[0.06]">
              <span className="text-[11px] font-mono text-[#64748B]">
                Printable · Self-contained HTML
              </span>
              <button
                type="button"
                disabled={busyKey !== null}
                onClick={handleDownloadHtmlReport}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#46B980]/15 hover:bg-[#46B980]/22 border border-[#46B980]/35 text-[13px] font-medium text-[#6EE7B7] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {busyKey === 'html' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : doneKey === 'html' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {busyKey === 'html'
                    ? 'Preparing…'
                    : doneKey === 'html'
                      ? 'Downloaded'
                      : 'Download Report'}
                </span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.09] bg-[#0d1117] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/[0.05] border border-white/[0.12] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5 text-[#CBD5E1]" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#64748B]">
                  CSV Spreadsheet
                </p>
                <h3 className="mt-1 text-[16px] font-semibold text-[#F1F5F9]">
                  Verified Dimensions &amp; Component Table
                </h3>
                <p className="mt-1.5 text-[13px] text-[#94A3B8] leading-relaxed">
                  Complete schedule of all 23 unique CAD components including bounding-box
                  measurements (mm), instance counts, triangle counts, and verification status.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/[0.06]">
              <span className="text-[11px] font-mono text-[#64748B]">
                23 components · UTF-8 CSV
              </span>
              <button
                type="button"
                disabled={busyKey !== null}
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.14] text-[13px] font-medium text-[#F1F5F9] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {busyKey === 'csv' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : doneKey === 'csv' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {busyKey === 'csv'
                    ? 'Exporting…'
                    : doneKey === 'csv'
                      ? 'Downloaded'
                      : 'Download CSV'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Annotated CAD Drawing Sheet Downloads */}
        <div className="rounded-xl border border-white/[0.09] bg-[#0a0e13] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.07] bg-[#0d1117]">
            <h3 className="text-[14px] font-semibold text-[#F1F5F9]">
              Annotated CAD Drawing Sheets (PNG)
            </h3>
            <p className="mt-0.5 text-[12px] text-[#94A3B8]">
              Rendered on demand from the loaded WS-01A geometry at 1200 × 840 px with verified
              envelope annotations.
            </p>
          </div>

          <ul className="divide-y divide-white/[0.06]">
            {CAD_SHEET_EXPORTS.map((sheet) => {
              const key = `sheet-${sheet.view}`;
              const isBusy = busyKey === key;
              const isDone = doneKey === key;

              return (
                <li
                  key={sheet.view}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <ImageIcon className="w-4 h-4 text-[#46B980] mt-1 shrink-0" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-medium text-[#F1F5F9]">
                          {sheet.title}
                        </span>
                        <span className="text-[10px] font-mono text-[#64748B]">
                          {sheet.sheetCode}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#94A3B8] leading-relaxed">
                        {sheet.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyKey !== null}
                    onClick={() => handleDownloadSheetPng(sheet)}
                    className="inline-flex items-center justify-center gap-1.5 self-start sm:self-center px-3.5 py-1.5 rounded-md bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.11] text-[12px] font-medium text-[#E2E8F0] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isDone ? (
                      <Check className="w-3.5 h-3.5 text-[#6EE7B7]" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{isBusy ? 'Rendering…' : isDone ? 'Saved' : 'Download PNG'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
