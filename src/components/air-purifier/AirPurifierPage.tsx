import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  Box,
  Cpu,
  MapPin,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { RevealBlock } from '../ui/MotionPrimitives';
import { AirflowBackdrop } from './AirflowBackdrop';
import {
  AerovexViewerSection,
  ViewerFocusRequest,
} from './AerovexViewerSection';
import { CollapsibleSpecsSection } from './CollapsibleSpecsSection';
import { ExternalStructureSection } from './ExternalStructureSection';
import { HeroProduct3DCard } from './HeroProduct3DCard';
import { InternalArchitectureSection } from './InternalArchitectureSection';
import { AIRFLOW_STAGES } from './three/aerovexAirflow';
import type { AerovexPartId } from './three/aerovexParts';
import type { AerovexCameraPresetId } from './three/aerovexPresets';
import {
  AEROVEX_DISCLAIMER,
  AEROVEX_FILTRATION_STAGES,
  AEROVEX_HERO_HIGHLIGHTS,
  AEROVEX_IDENTITY,
  AEROVEX_SPEC_ROWS,
  AEROVEX_WORKING_PROCESS,
  BlueprintVerificationStatus,
  ELECTRONICS_SUBSYSTEMS,
  MODEL_DIMENSION_COMPARISON_REPORT,
  PROTOTYPE_SCALE_COMPARISON,
} from '../../data/airPurifierData';
import { scrollToProductSection } from '../../data/navigation';
import {
  getScrollBehavior,
  STRATA_EASE_ENTER,
  usePrefersReducedMotion,
} from '../../utils/motion';
import { AirPurifierNavSectionId } from '../../types/strata';

interface AirPurifierPageProps {
  enterKey?: number;
  active?: boolean;
  onSwitchToWasteSorter: () => void;
}

const SECTION_INDEX: ReadonlyArray<{
  num: string;
  id: AirPurifierNavSectionId;
  label: string;
}> = [
  { num: '01', id: 'ap-overview', label: 'Introduction' },
  { num: '02', id: 'ap-architecture', label: 'Design & CAD' },
  { num: '03', id: 'ap-external', label: 'External' },
  { num: '04', id: 'ap-internal', label: 'Internal Stack' },
  { num: '05', id: 'ap-filtration', label: 'Filtration' },
  { num: '06', id: 'ap-airflow', label: 'Airflow' },
  { num: '07', id: 'ap-electronics', label: 'Electronics' },
  { num: '08', id: 'ap-working-process', label: 'Working' },
  { num: '09', id: 'ap-specifications', label: 'Specs Matrix' },
];

type SpecFilterGroup = 'all' | 'dimensions' | 'structure' | 'filtration' | 'electronics';

const SPEC_FILTERS: ReadonlyArray<{ id: SpecFilterGroup; label: string }> = [
  { id: 'all', label: 'All Entries' },
  { id: 'dimensions', label: 'Dimensions' },
  { id: 'structure', label: 'External & Shell' },
  { id: 'filtration', label: 'Filtration & Fans' },
  { id: 'electronics', label: 'AI, Solar & Wiring' },
];

function scrollToAirSection(id: AirPurifierNavSectionId) {
  scrollToProductSection('air-purifier', id, getScrollBehavior());
}

function getStatusTextClass(status: BlueprintVerificationStatus): string {
  switch (status) {
    case 'Verified':
      return 'text-[var(--ap-cyan)]';
    case 'Partially verified':
      return 'text-[var(--ap-ice)]/85';
    case 'Unclear':
      return 'text-amber-300';
    case 'Not specified':
      return 'text-secondary-text';
  }
}

export const AirPurifierPage: React.FC<AirPurifierPageProps> = ({
  enterKey = 0,
  active = true,
  onSwitchToWasteSorter,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  const [focusRequest, setFocusRequest] = useState<ViewerFocusRequest | null>(null);

  // Section 07 · Mechanical & Electrical subsystem tab
  const [electronicsTab, setElectronicsTab] =
    useState<(typeof ELECTRONICS_SUBSYSTEMS)[number]['id']>('architecture');

  // Section 09 · Specifications collapsed by default & independent from Waste Sorter
  const [specsOpen, setSpecsOpen] = useState(false);
  const [specFilter, setSpecFilter] = useState<SpecFilterGroup>('all');

  const triggerFocusIn3D = (
    partId: AerovexPartId | null,
    opts?: {
      cameraPreset?: AerovexCameraPresetId;
      showAirflow?: boolean;
      explode?: boolean;
    },
  ) => {
    setFocusRequest({
      partId,
      cameraPreset: opts?.cameraPreset,
      showAirflow: opts?.showAirflow,
      explode: opts?.explode,
      nonce: Date.now(),
    });
    scrollToAirSection('ap-architecture');
  };

  const filteredSpecs = useMemo(() => {
    if (specFilter === 'all') return AEROVEX_SPEC_ROWS;
    return AEROVEX_SPEC_ROWS.filter((row) => row.group === specFilter);
  }, [specFilter]);

  const activeElectronics =
    ELECTRONICS_SUBSYSTEMS.find((item) => item.id === electronicsTab) ??
    ELECTRONICS_SUBSYSTEMS[0];

  const heroInitial = (y: number, scale?: number) =>
    prefersReducedMotion
      ? { opacity: 1, y: 0, ...(scale !== undefined ? { scale: 1 } : {}) }
      : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) };

  const heroTransition = (delay: number, duration = 0.48) =>
    prefersReducedMotion
      ? { duration: 0 }
      : { duration, delay, ease: STRATA_EASE_ENTER };

  return (
    <div className="air-canvas text-primary-text transition-colors duration-300 overflow-x-clip">
      {/* =========================================================================
          01 · PRODUCT INTRODUCTION
         ========================================================================= */}
      <section
        id="ap-overview"
        aria-label="01 Product Introduction — AeroSentinel"
        className="relative border-b border-[var(--ap-hairline)]"
      >
        <AirflowBackdrop className="opacity-80" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[min(780px,120vw)] h-[360px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(47,142,255,0.16),rgba(34,211,238,0.05)_48%,transparent_75%)] blur-2xl"
        />

        <div className="relative max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-12 md:pt-unit-16 pb-unit-10 md:pb-unit-14">
          {/* Crisp bordered engineering notice */}
          <motion.div
            key={`ap-hero-disclaimer-${enterKey}`}
            initial={heroInitial(6)}
            animate={{ opacity: 1, y: 0 }}
            transition={heroTransition(0.01, 0.36)}
            className="mb-unit-6 md:mb-unit-8 rounded-md border border-[var(--ap-hairline-strong)] bg-[rgba(6,11,20,0.85)] px-unit-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
            role="note"
            aria-label="Blueprint engineering notice"
          >
            <p className="font-mono text-[11px] sm:text-label-sm tracking-[0.05em] text-[var(--ap-ice)]/95">
              {AEROVEX_DISCLAIMER}
            </p>
            <span className="font-mono text-[10px] text-[var(--ap-cyan)]">
              01 · Product Introduction
            </span>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-8 lg:gap-unit-12 items-center">
            <div
              key={`ap-hero-copy-${enterKey}`}
              className="lg:col-span-7 space-y-unit-5 md:space-y-unit-6"
            >
              <motion.div
                initial={heroInitial(8)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.04, 0.4)}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-label-sm"
              >
                <span className="air-gradient-accent">
                  NEXA HOME · powered by NEXA ai
                </span>
                <span className="text-secondary-text" aria-hidden="true">
                  ·
                </span>
                <span className="text-secondary-text">
                  {AEROVEX_IDENTITY.brand}
                </span>
              </motion.div>

              <motion.div
                initial={heroInitial(12)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.09, 0.52)}
                className="space-y-unit-2"
              >
                <h1 className="font-headline text-display-lg-mobile md:text-display-lg air-gradient-text text-balance">
                  {AEROVEX_IDENTITY.productName}
                </h1>
                <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--ap-cyan)]">
                  {AEROVEX_IDENTITY.modelClassification}
                </p>
              </motion.div>

              <motion.p
                initial={heroInitial(10)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.14, 0.48)}
                className="font-body text-body-lg text-secondary-text max-w-[60ch] leading-relaxed"
              >
                Single-sheet structural concept for a compact hexagonal tower combining dual DC brushless fans, dual cylindrical H13 HEPA filter discs, a 5V mini solar cap, and a partitioned top-level ESP32 / TinyML controller head driving a public OLED AQI screen and status LED bar.
              </motion.p>

              <motion.div
                initial={heroInitial(8)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.19, 0.44)}
                className="pt-unit-1 flex flex-wrap items-center gap-unit-3"
              >
                <Button
                  variant="primary"
                  onClick={() => scrollToAirSection('ap-architecture')}
                  className="h-11 px-unit-5 text-label-lg whitespace-nowrap shrink-0 w-full sm:w-auto"
                >
                  <Box size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>Inspect 3D Architecture</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSpecsOpen(true);
                    window.requestAnimationFrame(() => scrollToAirSection('ap-specifications'));
                  }}
                  className="h-11 px-unit-5 text-label-lg whitespace-nowrap shrink-0 w-full sm:w-auto"
                >
                  <span>Technical Specifications</span>
                  <ArrowDown size={15} strokeWidth={2} aria-hidden="true" />
                </Button>
              </motion.div>

              <motion.div
                initial={heroInitial(6)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.24, 0.44)}
                className="pt-unit-4 space-y-unit-4 max-w-2xl"
              >
                <div className="air-accent-rule-left" aria-hidden="true" />
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-unit-4">
                  {AEROVEX_HERO_HIGHLIGHTS.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <dt className="font-mono text-[11px] text-secondary-text">
                        {item.label}
                      </dt>
                      <dd className="font-headline text-title-md text-primary-text tabular-nums">
                        {item.value}
                      </dd>
                      <dd className="font-mono text-[10px] text-[var(--ap-cyan)]/85">
                        {item.note}
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </div>

            {/* Interactive 3D Product Showcase (replaces static blueprint sheet in product display) */}
            <motion.div
              key={`ap-hero-visual-${enterKey}`}
              initial={heroInitial(14, 0.985)}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={heroTransition(0.11, 0.56)}
              className="lg:col-span-5"
            >
              <HeroProduct3DCard
                active={active}
                onInspectFull3D={() => scrollToAirSection('ap-architecture')}
              />
            </motion.div>
          </div>

          {/* 9-Section Information Architecture Quick Index */}
          <nav
            aria-label="AeroSentinel 9-section engineering index"
            className="mt-unit-8 pt-unit-5 border-t border-[var(--ap-hairline)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-1.5"
          >
            {SECTION_INDEX.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToAirSection(sec.id)}
                className="px-2.5 py-2 rounded-md border border-[var(--ap-hairline)] bg-[#050911]/80 hover:border-[var(--ap-cyan)]/60 hover:bg-[var(--ap-electric)]/12 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
              >
                <span className="font-mono text-[10px] text-[var(--ap-cyan)] tabular-nums block">
                  {sec.num}
                </span>
                <span className="font-mono text-[11px] text-[var(--ap-ice)] block truncate">
                  {sec.label}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </section>

      {/* =========================================================================
          02 · PRODUCT DESIGN AND ARCHITECTURE
         ========================================================================= */}
      <section
        id="ap-architecture"
        aria-label="02 Product Design and Architecture"
        className="relative max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-12 md:pt-unit-16 pb-unit-8 md:pb-unit-12 space-y-unit-6 md:space-y-unit-8"
      >
        <RevealBlock yOffset={12}>
          <AerovexViewerSection
            active={active}
            focusRequest={focusRequest}
          />
        </RevealBlock>

        {/* Collapsible Dimensional Comparison Panels (keep 3D viewer clean & unobstructed) */}
        <RevealBlock yOffset={10}>
          <CollapsibleSpecsSection
            eyebrow="Dimensional Scale Separation"
            title="Blueprint Scale vs. Prototype Dimensions"
            countLabel={`${PROTOTYPE_SCALE_COMPARISON.length} entries`}
            expandLabel="View Dimensions"
            collapseLabel="Hide Dimensions"
          >
            <div className="md:hidden divide-y divide-[var(--ap-hairline)]">
              {PROTOTYPE_SCALE_COMPARISON.map((row) => (
                <div key={row.parameter} className="px-unit-5 py-unit-4 space-y-2">
                  <p className="font-body text-[14px] font-medium text-primary-text">
                    {row.parameter}
                  </p>
                  <dl className="grid grid-cols-1 gap-1.5 text-[12px]">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[11px] text-secondary-text">Blueprint</dt>
                      <dd className="font-mono text-[var(--ap-ice)] tabular-nums text-right">
                        {row.blueprintValue}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[11px] text-secondary-text">Prototype</dt>
                      <dd className="font-mono text-[var(--ap-cyan)] tabular-nums text-right">
                        {row.prototypeScaleValue}
                      </dd>
                    </div>
                  </dl>
                  <p className="font-body text-[12px] text-secondary-text leading-relaxed">
                    {row.notes}
                  </p>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.55)] font-mono text-[11px] text-secondary-text">
                    <th scope="col" className="py-3 px-unit-5 sm:px-unit-7 font-normal w-[22%]">
                      Dimension
                    </th>
                    <th scope="col" className="py-3 px-unit-4 font-normal w-[25%]">
                      Blueprint Printed Value
                    </th>
                    <th scope="col" className="py-3 px-unit-4 font-normal w-[23%]">
                      User-Supplied Scale
                    </th>
                    <th scope="col" className="py-3 px-unit-5 sm:px-unit-7 font-normal w-[30%]">
                      Verification Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ap-hairline)]">
                  {PROTOTYPE_SCALE_COMPARISON.map((row) => (
                    <tr key={row.parameter} className="hover:bg-white/[0.02] transition-colors">
                      <th
                        scope="row"
                        className="py-3.5 px-unit-5 sm:px-unit-7 font-body text-body-md font-normal text-primary-text"
                      >
                        {row.parameter}
                      </th>
                      <td className="py-3.5 px-unit-4 font-mono text-[12px] text-[var(--ap-ice)] tabular-nums">
                        {row.blueprintValue}
                      </td>
                      <td className="py-3.5 px-unit-4 font-mono text-[12px] text-[var(--ap-cyan)] tabular-nums">
                        {row.prototypeScaleValue}
                      </td>
                      <td className="py-3.5 px-unit-5 sm:px-unit-7 font-body text-[13px] text-secondary-text">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CollapsibleSpecsSection>
        </RevealBlock>

        <RevealBlock yOffset={10}>
          <CollapsibleSpecsSection
            eyebrow="3D Verification Audit"
            title="Model vs. Blueprint Dimension Comparison"
            countLabel={`${MODEL_DIMENSION_COMPARISON_REPORT.length} features`}
            expandLabel="View Comparison"
            collapseLabel="Hide Comparison"
          >
            <div className="md:hidden divide-y divide-[var(--ap-hairline)]">
              {MODEL_DIMENSION_COMPARISON_REPORT.map((row) => (
                <div key={row.feature} className="px-unit-5 py-unit-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-body text-[14px] font-medium text-primary-text">
                      {row.feature}
                    </p>
                    <span
                      className={`font-mono text-[10px] whitespace-nowrap ${
                        row.status === 'Verified' ? 'text-[var(--ap-cyan)]' : 'text-amber-300'
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <dl className="grid grid-cols-1 gap-1.5 text-[12px]">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[11px] text-secondary-text">Blueprint</dt>
                      <dd className="font-mono text-[11px] text-secondary-text text-right">
                        {row.originalBlueprintDimension}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[11px] text-secondary-text">3D Model</dt>
                      <dd className="font-mono text-[11px] text-[var(--ap-ice)] tabular-nums text-right">
                        {row.currentModelDimension}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[11px] text-secondary-text">Difference</dt>
                      <dd className="font-mono text-[11px] text-[var(--ap-cyan)] tabular-nums text-right">
                        {row.difference}
                      </dd>
                    </div>
                  </dl>
                  <p className="font-body text-[12px] text-secondary-text leading-relaxed">
                    {row.notes}
                  </p>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.55)] font-mono text-[11px] text-secondary-text">
                    <th scope="col" className="py-3 px-unit-5 sm:px-unit-6 font-normal w-[24%]">
                      Structural Feature
                    </th>
                    <th scope="col" className="py-3 px-unit-4 font-normal w-[19%]">
                      Original Blueprint
                    </th>
                    <th scope="col" className="py-3 px-unit-4 font-normal w-[21%]">
                      Current 3D Model
                    </th>
                    <th scope="col" className="py-3 px-unit-4 font-normal w-[13%]">
                      Difference
                    </th>
                    <th scope="col" className="py-3 px-unit-4 font-normal w-[9%]">
                      Status
                    </th>
                    <th scope="col" className="py-3 px-unit-5 sm:px-unit-6 font-normal w-[14%]">
                      Reference Basis
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ap-hairline)]">
                  {MODEL_DIMENSION_COMPARISON_REPORT.map((row) => (
                    <tr key={row.feature} className="hover:bg-white/[0.02] transition-colors align-top">
                      <th
                        scope="row"
                        className="py-3.5 px-unit-5 sm:px-unit-6 font-body text-body-md font-normal text-primary-text"
                      >
                        {row.feature}
                      </th>
                      <td className="py-3.5 px-unit-4 font-mono text-[11px] text-secondary-text">
                        {row.originalBlueprintDimension}
                      </td>
                      <td className="py-3.5 px-unit-4 font-mono text-[11px] text-[var(--ap-ice)] tabular-nums">
                        {row.currentModelDimension}
                      </td>
                      <td className="py-3.5 px-unit-4 font-mono text-[11px] text-[var(--ap-cyan)] tabular-nums">
                        {row.difference}
                      </td>
                      <td
                        className={`py-3.5 px-unit-4 font-mono text-[11px] whitespace-nowrap ${
                          row.status === 'Verified' ? 'text-[var(--ap-cyan)]' : 'text-amber-300'
                        }`}
                      >
                        {row.status}
                      </td>
                      <td className="py-3.5 px-unit-5 sm:px-unit-6 font-body text-[12px] text-secondary-text leading-snug">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CollapsibleSpecsSection>
        </RevealBlock>
      </section>

      {/* =========================================================================
          03 · EXTERNAL STRUCTURE
         ========================================================================= */}
      <ExternalStructureSection
        onFocus3DPart={(partId) => triggerFocusIn3D(partId)}
        onSet3DCameraPreset={(preset) => triggerFocusIn3D(null, { cameraPreset: preset })}
      />

      {/* =========================================================================
          04 · INTERNAL ENGINEERING ARCHITECTURE
         ========================================================================= */}
      <InternalArchitectureSection
        active={active}
        onInspectInFull3D={(partId) => triggerFocusIn3D(partId, { explode: true })}
      />

      {/* =========================================================================
          05 · FILTRATION SYSTEM & 06 · AIRFLOW ARCHITECTURE
         ========================================================================= */}
      <section
        id="ap-filtration"
        aria-label="05 Filtration System"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
          {/* 05 · Filtration System */}
          <RevealBlock yOffset={10} className="lg:col-span-6">
            <div className="air-panel rounded-lg overflow-hidden h-full flex flex-col justify-between">
              <div>
                <div className="px-unit-5 sm:px-unit-8 pt-unit-6 pb-unit-5 border-b border-[var(--ap-hairline)] space-y-unit-2">
                  <span className="font-mono text-label-sm air-gradient-accent block">
                    05 · Filtration System
                  </span>
                  <h2 className="font-headline text-headline-md text-primary-text">
                    2-Stage H13 HEPA Disc Architecture
                  </h2>
                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    Both the isometric cutaway and internal cross-section drawings document strictly two cylindrical pleated H13 HEPA filter discs separated by Booster Fan 2.
                  </p>
                </div>

                <ol className="divide-y divide-[var(--ap-hairline)]">
                  {AEROVEX_FILTRATION_STAGES.map((stage) => (
                    <li key={stage.stage} className="p-unit-5 sm:px-unit-8 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-label-sm text-[var(--ap-cyan)] tabular-nums">
                          Stage {stage.stage}
                        </span>
                        <span className="font-mono text-[11px] text-secondary-text">
                          {stage.note}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-md text-primary-text">
                        {stage.name}
                      </h3>
                      <p className="font-mono text-[11px] text-[var(--ap-ice)]/80">
                        Blueprint Callout: {stage.blueprintLabel}
                      </p>
                      <p className="font-body text-body-md text-secondary-text leading-relaxed">
                        {stage.role}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="px-unit-5 sm:px-unit-8 py-unit-4 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.85)] space-y-1.5">
                <span className="font-mono text-[11px] text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle size={13} aria-hidden="true" />
                  <span>Explicitly Absent from Blueprint</span>
                </span>
                <p className="font-mono text-[11px] text-secondary-text leading-relaxed">
                  No pre-filter mesh, no activated carbon layer, no filter dimensions, no sealing gasket callout, no filter-replacement hatch, and no verified CADR / m³/h / efficiency ratings exist on the blueprint.
                </p>
              </div>
            </div>
          </RevealBlock>

          {/* 06 · Airflow Architecture */}
          <RevealBlock delay={0.05} yOffset={10} className="lg:col-span-6">
            <div
              id="ap-airflow"
              aria-label="06 Airflow Architecture"
              className="air-panel rounded-lg overflow-hidden h-full flex flex-col justify-between"
            >
              <div>
                <div className="px-unit-5 sm:px-unit-8 pt-unit-6 pb-unit-5 border-b border-[var(--ap-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="font-mono text-label-sm air-gradient-accent block">
                      06 · Airflow Architecture
                    </span>
                    <h2 className="font-headline text-headline-md text-primary-text">
                      Bottom-Up Axial Flow Topology
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerFocusIn3D(null, { showAirflow: true })}
                    className="h-9 px-3 rounded-sm border border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/18 hover:bg-[var(--ap-electric)]/28 font-mono text-[11px] text-white inline-flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/60"
                  >
                    <Wind size={13} aria-hidden="true" />
                    <span>Launch 3D Flow</span>
                  </button>
                </div>

                <ol className="divide-y divide-[var(--ap-hairline)]">
                  {AIRFLOW_STAGES.map((stage) => (
                    <li
                      key={stage.id}
                      className="px-unit-5 sm:px-unit-8 py-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: stage.swatchHex }}
                        />
                        <div className="space-y-0.5">
                          <h3 className="font-headline text-label-lg text-[var(--ap-ice)]">
                            {stage.label}
                          </h3>
                          <p className="font-body text-[13px] text-secondary-text leading-relaxed">
                            {stage.description}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          triggerFocusIn3D(stage.partId, { showAirflow: true })
                        }
                        className="font-mono text-[10px] text-[var(--ap-cyan)] hover:text-white shrink-0 pt-0.5"
                      >
                        3D Stage
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="px-unit-5 sm:px-unit-8 py-unit-4 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.85)] space-y-1.5">
                <span className="font-mono text-[11px] text-amber-300 flex items-center gap-1.5">
                  <ShieldAlert size={13} aria-hidden="true" />
                  <span>Blueprint Airflow Conflicts &amp; Gaps</span>
                </span>
                <p className="font-mono text-[11px] text-secondary-text leading-relaxed">
                  1) Short gap between Inlet Fan 1 and Lower HEPA lacks an arrow in Cross-Section View; 2) Top-Down View points Exhaust Vents to the top cap rim rather than upper side louvers; 3) Isometric shows 5 intake slats/face vs. 1 open side cutout per side in section.
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* =========================================================================
          07 · MECHANICAL AND ELECTRICAL COMPONENTS
         ========================================================================= */}
      <section
        id="ap-electronics"
        aria-label="07 Mechanical and Electrical Components"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12"
      >
        <RevealBlock yOffset={10}>
          <div className="air-panel air-panel-edge rounded-lg overflow-hidden">
            <div className="px-unit-5 sm:px-unit-8 py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-label-sm air-gradient-accent block">
                  07 · Mechanical &amp; Electrical Components
                </span>
                <h2 className="font-headline text-headline-md text-primary-text">
                  ESP32 AI Controller, Wiring Schematic &amp; Solar / Dual-Fan Stage
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Electrical and mechanical subsystem documentation"
                className="flex flex-wrap items-center gap-1.5"
              >
                {ELECTRONICS_SUBSYSTEMS.map((tab) => {
                  const isActive = electronicsTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setElectronicsTab(tab.id)}
                      className={`h-9 px-3 rounded-sm font-mono text-[11px] border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/60 ${
                        isActive
                          ? 'border-[var(--ap-cyan)]/70 bg-[var(--ap-electric)]/22 text-white'
                          : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text hover:text-[var(--ap-ice)]'
                      }`}
                    >
                      {tab.id === 'architecture'
                        ? 'AI Architecture'
                        : tab.id === 'wiring'
                          ? 'Wiring Schematic'
                          : 'Solar & Dual Fans'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--ap-hairline)]">
              <div className="lg:col-span-7 p-unit-5 sm:p-unit-8 space-y-unit-5">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] text-[var(--ap-cyan)]">
                    {activeElectronics.sourceLabel}
                  </p>
                  <h3 className="font-headline text-title-lg text-primary-text">
                    {activeElectronics.title}
                  </h3>
                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    {activeElectronics.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {activeElectronics.nodes.map((node) => (
                    <div
                      key={node.label}
                      className="rounded-md border border-[var(--ap-hairline)] bg-[#050911] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono text-[10px] text-[var(--ap-cyan)] uppercase block">
                          {node.label}
                        </span>
                        <span className="font-body text-body-md text-[var(--ap-ice)]">
                          {node.detail}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-secondary-text shrink-0">
                        {node.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-md border border-amber-400/35 bg-amber-950/20 px-4 py-3 space-y-1">
                  <span className="font-mono text-[11px] text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle size={13} aria-hidden="true" />
                    <span>Blueprint Gaps &amp; Unclear Markings</span>
                  </span>
                  <p className="font-mono text-[11px] text-secondary-text leading-relaxed">
                    {activeElectronics.discrepancies}
                  </p>
                </div>
              </div>

              {/* Clean Engineering Block Schematic Derived Strictly from Blueprint */}
              <div className="lg:col-span-5 p-unit-5 sm:p-unit-8 bg-[#050911] flex flex-col justify-between gap-unit-4">
                <div className="space-y-1">
                  <span className="font-mono text-[11px] text-secondary-text flex items-center gap-1.5">
                    <Cpu size={13} className="text-[var(--ap-cyan)]" aria-hidden="true" />
                    <span>Verbatim Blueprint Wiring &amp; AI Signal Topology</span>
                  </span>
                  <p className="font-mono text-[10px] text-[var(--ap-cyan)]/85">
                    Preserves exact schematic labels including &quot;Battery/Pewar&quot; typo
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--ap-hairline-strong)] bg-[#04070d] p-4 space-y-4 font-mono text-[11px]">
                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <div className="rounded border border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/12 px-2 py-2.5 text-[var(--ap-ice)]">
                      5V Mini Solar Panel
                    </div>
                    <div className="text-[var(--ap-cyan)]">→</div>
                    <div className="rounded border border-amber-400/40 bg-amber-950/15 px-2 py-2.5 text-amber-200">
                      Battery/Pewar [sic]
                    </div>
                  </div>

                  <div className="flex justify-center text-[var(--ap-cyan)]">↓</div>

                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <div className="rounded border border-[var(--ap-hairline)] bg-white/[0.03] px-2 py-2 text-secondary-text">
                      PM2.5/10 · MQ-135 · Temp · Humidity
                    </div>
                    <div className="rounded border border-[var(--ap-cyan)]/75 bg-[var(--ap-electric)]/22 px-2 py-3 text-white font-semibold">
                      ESP32 + TinyML Algorithm
                    </div>
                    <div className="rounded border border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/12 px-2 py-2.5 text-[var(--ap-ice)]">
                      Public AQI OLED + LED Bar
                    </div>
                  </div>

                  <div className="flex justify-center text-[var(--ap-cyan)]">↓</div>

                  <div className="grid grid-cols-3 gap-2 items-center text-center">
                    <div className="rounded border border-[var(--ap-hairline-strong)] bg-white/[0.04] px-2 py-2 text-[var(--ap-ice)]">
                      Dual MOSFETs
                    </div>
                    <div className="text-[var(--ap-cyan)]">→</div>
                    <div className="rounded border border-[var(--ap-cyan)]/45 bg-[var(--ap-electric)]/12 px-2 py-2 text-[var(--ap-ice)]">
                      Inlet Fan 1 &amp; Booster Fan 2
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ap-hairline)]">
                  <span className="font-mono text-[10px] text-secondary-text">
                    No physical wire chase or PCB pinout drawn
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerFocusIn3D('controller-bay', { explode: true })}
                    className="font-mono text-[11px] text-[var(--ap-cyan)] hover:text-white transition-colors"
                  >
                    Focus Head Bay in 3D →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* =========================================================================
          08 · WORKING PRINCIPLE & SCHOOL ZONE DEPLOYMENT CONCEPT
         ========================================================================= */}
      <section
        id="ap-working-process"
        aria-label="08 Working Principle"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12 space-y-unit-6 lg:space-y-unit-8"
      >
        <RevealBlock yOffset={10}>
          <div className="air-panel rounded-lg overflow-hidden">
            <div className="px-unit-5 sm:px-unit-8 py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="space-y-unit-2">
                <span className="font-mono text-label-sm air-gradient-accent block">
                  08 · Working Principle
                </span>
                <h2 className="font-headline text-headline-md text-primary-text">
                  4-Step Conceptual Filtration Cycle
                </h2>
              </div>
              <span className="font-mono text-[11px] text-secondary-text">
                Derived from Cross-Section &amp; Architecture Concept · Not lab validated
              </span>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--ap-hairline)]">
              {AEROVEX_WORKING_PROCESS.map((item, idx) => (
                <li
                  key={item.step}
                  className={`p-unit-5 sm:p-unit-6 flex flex-col justify-between gap-unit-3 ${
                    idx >= 2 ? 'sm:border-t sm:border-[var(--ap-hairline)] lg:border-t-0' : ''
                  } ${
                    idx % 2 === 1 ? 'sm:border-l sm:border-[var(--ap-hairline)] lg:border-l-0' : ''
                  }`}
                >
                  <div className="space-y-unit-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-label-sm air-gradient-accent tabular-nums">
                        Step {item.step}
                      </span>
                      <span className="air-accent-rule-left flex-1 opacity-55" aria-hidden="true" />
                    </div>
                    <h3 className="font-headline text-title-md text-primary-text">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-secondary-text leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[var(--ap-hairline)] space-y-1 font-mono text-[10px]">
                    <p className="text-[var(--ap-cyan)]">Support: {item.blueprintSupport}</p>
                    <p className="text-secondary-text">Gap: {item.gapNote}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </RevealBlock>

        {/* Full-Width School Zone Network Deployment Context Card */}
        <RevealBlock delay={0.05} yOffset={10}>
          <div className="air-panel air-panel-edge rounded-lg overflow-hidden p-unit-5 sm:p-unit-8 space-y-unit-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-unit-2 max-w-2xl">
                <span className="font-mono text-[11px] air-gradient-accent flex items-center gap-1.5">
                  <MapPin size={13} aria-hidden="true" />
                  <span>Blueprint Diagram: School Zone Network Deployment</span>
                </span>
                <h3 className="font-headline text-title-lg text-primary-text">
                  Proposed Micro-Location Nodes Around School Zones
                </h3>
                <p className="font-body text-body-md text-secondary-text leading-relaxed">
                  The deployment diagram illustrates three AeroSentinel units positioned outdoors at school-vicinity checkpoints to demonstrate proposed urban micro-zone coverage. Physical unit operation is managed outside this presentation site.
                </p>
              </div>
              <span className="font-mono text-[11px] text-secondary-text shrink-0">
                Presentation concept · Dedicated app handles device operation
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Node 01', blueprintText: 'Schoo! Gute [sic]', role: 'School gate entrance checkpoint' },
                { label: 'Node 02', blueprintText: 'Bus Stop', role: 'Student transit boarding zone' },
                { label: 'Node 03', blueprintText: 'TraRic Signal [sic]', role: 'Adjacent road traffic signal junction' },
              ].map((node) => (
                <div
                  key={node.label}
                  className="rounded-lg border border-[var(--ap-hairline)] bg-[#050911] p-4 space-y-1.5"
                >
                  <span className="font-mono text-[10px] text-[var(--ap-cyan)] block">
                    {node.label}
                  </span>
                  <p className="font-headline text-label-lg text-[var(--ap-ice)]">
                    {node.blueprintText}
                  </p>
                  <p className="font-body text-[12px] text-secondary-text leading-snug">
                    {node.role}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-[var(--ap-hairline)] bg-[#050911] px-4 py-3 font-mono text-[11px] text-secondary-text leading-relaxed">
              Missing Network Specs: No wireless radio standard (Wi-Fi, LoRa, cellular, ESP-NOW), backend server, cloud sync topology, outdoor weatherproof IP rating, or pole/ground anchoring hardware is specified on the sheet.
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* =========================================================================
          09 · TECHNICAL SPECIFICATIONS (COLLAPSED BY DEFAULT)
         ========================================================================= */}
      <section
        id="ap-specifications"
        aria-labelledby="ap-specifications-heading"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12"
      >
        <RevealBlock yOffset={10}>
          <CollapsibleSpecsSection
            headingId="ap-specifications-heading"
            title="Technical Specifications"
            countLabel={`${AEROVEX_SPEC_ROWS.length} entries`}
            expandLabel="View Specifications"
            collapseLabel="Hide Specifications"
            expanded={specsOpen}
            onExpandedChange={setSpecsOpen}
          >
            {/* Filter Controls */}
            <div className="px-unit-5 sm:px-unit-7 py-unit-4 border-b border-[var(--ap-hairline)] flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[rgba(5,9,17,0.45)]">
              <p className="font-body text-[13px] text-secondary-text max-w-[58ch]">
                Dimensions, materials, filtration stages, and blueprint verification notes.
              </p>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter specification entries"
              >
                {SPEC_FILTERS.map((f) => {
                  const activeBtn = specFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSpecFilter(f.id)}
                      aria-pressed={activeBtn}
                      className={`h-8 px-3 rounded-sm font-mono text-[11px] border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/60 ${
                        activeBtn
                          ? 'border-[var(--ap-cyan)]/70 bg-[var(--ap-electric)]/22 text-white'
                          : 'border-[var(--ap-hairline)] bg-transparent text-secondary-text hover:text-[var(--ap-ice)] hover:border-[var(--ap-hairline-strong)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Stacked Specification List (zero horizontal scroll) */}
            <ul className="md:hidden divide-y divide-[var(--ap-hairline)]">
              {filteredSpecs.map((row) => (
                <li key={row.parameter} className="px-unit-5 py-unit-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-body text-[14px] font-medium text-primary-text">
                      {row.parameter}
                    </h3>
                    <span
                      className={`font-mono text-[10px] whitespace-nowrap shrink-0 pt-0.5 ${getStatusTextClass(
                        row.status,
                      )}`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <p
                    className={`text-[13px] text-[var(--ap-ice)] leading-snug ${
                      row.tabular ? 'font-mono tabular-nums text-[12px]' : 'font-body'
                    }`}
                  >
                    {row.extractedInfo}
                  </p>
                  <p className="font-mono text-[11px] text-secondary-text">
                    Ref: {row.blueprintReference}
                  </p>
                  {row.notes && (
                    <p className="font-body text-[12px] text-secondary-text leading-relaxed">
                      {row.notes}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            {/* Tablet & Desktop Clean Hairline Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.4)] font-mono text-[11px] text-secondary-text">
                    <th scope="col" className="py-unit-3 px-unit-6 font-normal w-[19%]">
                      Parameter / Component
                    </th>
                    <th scope="col" className="py-unit-3 px-unit-4 font-normal w-[20%]">
                      Blueprint Reference
                    </th>
                    <th scope="col" className="py-unit-3 px-unit-4 font-normal w-[25%]">
                      Extracted Information
                    </th>
                    <th scope="col" className="py-unit-3 px-unit-4 font-normal w-[13%]">
                      Status
                    </th>
                    <th scope="col" className="py-unit-3 px-unit-6 font-normal w-[23%]">
                      Audit Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ap-hairline)]">
                  {filteredSpecs.map((row) => (
                    <tr
                      key={row.parameter}
                      className="transition-colors hover:bg-white/[0.02] align-top"
                    >
                      <th
                        scope="row"
                        className="py-3.5 px-unit-6 font-body text-body-md font-normal text-primary-text"
                      >
                        {row.parameter}
                      </th>
                      <td className="py-3.5 px-unit-4 font-mono text-[11px] text-secondary-text">
                        {row.blueprintReference}
                      </td>
                      <td
                        className={`py-3.5 px-unit-4 font-body text-[14px] text-[var(--ap-ice)] ${
                          row.tabular ? 'tabular-nums font-mono text-[12px]' : ''
                        }`}
                      >
                        {row.extractedInfo}
                      </td>
                      <td
                        className={`py-3.5 px-unit-4 font-mono text-[11px] whitespace-nowrap ${getStatusTextClass(
                          row.status,
                        )}`}
                      >
                        {row.status}
                      </td>
                      <td className="py-3.5 px-unit-6 font-body text-[13px] text-secondary-text leading-snug">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CollapsibleSpecsSection>
        </RevealBlock>
      </section>

      {/* Quiet Mode Return Strip to Waste Sorter */}
      <section
        aria-label="Switch back to Waste Sorter"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-4 pb-unit-12 md:pb-unit-16"
      >
        <div className="air-panel air-panel-edge rounded-lg p-unit-5 sm:p-unit-6 flex flex-col sm:flex-row sm:items-center justify-between gap-unit-4">
          <div className="space-y-1">
            <span className="font-mono text-label-sm text-secondary-text block">
              NEXA HOME · powered by NEXA ai · Product Mode 01
            </span>
            <p className="font-headline text-title-md text-primary-text">
              Hexagonal Waste Separator System (WS-01A)
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={onSwitchToWasteSorter}
            className="h-10 px-unit-4 text-label-lg shrink-0 whitespace-nowrap"
          >
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>Back to Waste Sorter</span>
          </Button>
        </div>
      </section>
    </div>
  );
};
