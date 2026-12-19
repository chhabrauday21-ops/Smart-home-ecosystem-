import React, { useState } from 'react';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import {
  COLLECTION_SPECS,
  CONTROL_SPECS,
  DETECTION_SPECS,
  DOCUMENT_HEADER_METADATA,
  MATERIAL_LEGEND,
  STRUCTURAL_SPECS,
  SUMMARY_SPEC_CARDS,
  UNRESOLVED_BLUEPRINT_ITEMS,
  type BlueprintSpecRow,
  type SpecCategoryId,
} from './technicalSpecsData';

const SPEC_TABS: { id: SpecCategoryId; label: string }[] = [
  { id: 'all', label: 'All Spec Sheets' },
  { id: 'structural', label: 'Enclosure & Rods' },
  { id: 'collection', label: 'Carousel & Bins' },
  { id: 'detection', label: 'Gear Transmission' },
  { id: 'control', label: 'Hopper & Discharge' },
  { id: 'material-legend', label: 'Color Legend' },
  { id: 'unresolved', label: 'Not Verified' },
];

interface SpecTableBlockProps {
  indexLabel: string;
  title: string;
  rows: readonly BlueprintSpecRow[];
}

const SpecTableBlock: React.FC<SpecTableBlockProps> = ({ indexLabel, title, rows }) => (
  <article className="rounded-md bg-elevated-surface border border-white/[0.08] overflow-hidden">
    <div className="px-unit-5 py-unit-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 bg-primary-background/40">
      <div className="space-y-0.5">
        <span className="font-mono text-[11px] uppercase text-primary block">{indexLabel}</span>
        <h3 className="font-headline text-title-md text-primary-text">{title}</h3>
      </div>
      <span className="font-mono text-[11px] text-secondary-text tabular-nums">
        {rows.length} Entries
      </span>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-secondary-text bg-primary-background/20">
            <th scope="col" className="py-3 px-unit-5 font-normal">
              Parameter
            </th>
            <th scope="col" className="py-3 px-unit-4 font-normal">
              Blueprint Specification
            </th>
            <th scope="col" className="py-3 px-unit-4 font-normal">
              Verification Status
            </th>
            <th scope="col" className="py-3 px-unit-5 font-normal hidden md:table-cell">
              Drawing Reference Notes
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06] font-body text-body-md">
          {rows.map((row) => {
            const isUnresolved = row.status === 'UNRESOLVED';
            const isPartial = row.status === 'PARTIAL';
            return (
              <tr
                key={row.parameter}
                className="transition-colors hover:bg-white/[0.02]"
              >
                <td className="py-3.5 px-unit-5 text-primary-text align-top">
                  {row.parameter}
                </td>
                <td
                  className={`py-3.5 px-unit-4 font-mono text-mono-sm tabular-nums align-top ${
                    isUnresolved ? 'text-secondary-text' : 'text-primary-text'
                  }`}
                >
                  {row.value}
                </td>
                <td className="py-3.5 px-unit-4 font-mono text-[11px] align-top whitespace-nowrap">
                  <span
                    className={
                      isUnresolved
                        ? 'text-secondary-text'
                        : isPartial
                          ? 'text-[#E5A93C]'
                          : 'text-primary'
                    }
                  >
                    {isUnresolved
                      ? 'Not specified in supplied CAD files'
                      : isPartial
                        ? 'To be confirmed'
                        : 'Verified (CAD mesh)'}
                  </span>
                </td>
                <td className="py-3.5 px-unit-5 text-secondary-text align-top hidden md:table-cell">
                  {row.notes}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </article>
);

export const TechnicalSpecificationsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SpecCategoryId>('all');

  const showSection = (id: Exclude<SpecCategoryId, 'all'>) =>
    activeTab === 'all' || activeTab === id;

  return (
    <div id="specifications" className="space-y-unit-5 md:space-y-unit-6 pt-unit-4 scroll-mt-20">
      {/* Section Header + Engineering Drawing Title Block */}
      <RevealBlock delay={0.02}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-5 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                09 · TECHNICAL SPECIFICATIONS · BLUEPRINT RECORD
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Verified CAD Specifications &amp; Unverified Register
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Verified mesh dimensions extracted directly from the 24 original binary STL files (units: mm, Z-up; not manufacturing tolerances). Bins are labelled Bin 1–Bin 4 until waste categories are confirmed. Unspecified motor/servo specs, sensors, AI software, electronics, materials, and gear tooth counts are flagged as not verified.
              </p>
            </div>

            {/* Project / Drawing Number / Organisation Title Block */}
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3 shrink-0 rounded-md bg-primary-background border border-white/[0.08] p-unit-3 sm:p-unit-4">
              {DOCUMENT_HEADER_METADATA.map((item) => (
                <div key={item.label} className="space-y-0.5 sm:px-2">
                  <dt className="font-mono text-[10px] uppercase text-secondary-text">
                    {item.label}
                  </dt>
                  <dd className="font-mono text-label-sm text-primary-text whitespace-nowrap">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Four Specification Summary Cards */}
          <div
            aria-label="Confirmed specification highlights"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-unit-3 md:gap-unit-4"
          >
            {SUMMARY_SPEC_CARDS.map((card) => (
              <div
                key={card.kicker}
                className="rounded-md bg-elevated-surface border border-white/[0.08] p-unit-4 flex flex-col justify-between gap-unit-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-secondary-text">
                      {card.kicker}
                    </span>
                    <span
                      className={`font-mono text-[10px] whitespace-nowrap ${
                        card.status === 'VERIFIED STL' ? 'text-primary' : 'text-[#E5A93C]'
                      }`}
                    >
                      {card.status}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 pt-1">
                    <span className="font-headline text-headline-md text-primary-text tabular-nums">
                      {card.value}
                    </span>
                    <span className="font-mono text-label-sm text-secondary-text">
                      {card.unit}
                    </span>
                  </div>
                </div>
                <p className="font-body text-body-md text-secondary-text pt-unit-2 border-t border-white/[0.06]">
                  {card.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Specification Category Filter Bar */}
          <div
            role="group"
            aria-label="Filter technical specification sheets"
            className="flex flex-wrap items-center gap-1.5 pt-unit-2 border-t border-white/[0.06]"
          >
            {SPEC_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-9 px-3.5 rounded-md border font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    active
                      ? 'bg-primary text-primary-background border-primary font-medium'
                      : 'bg-primary-background text-secondary-text border-white/[0.08] hover:text-primary-text hover:border-white/[0.18]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </RevealBlock>

      {/* Structured Subsystem Specification Tables */}
      <div className="space-y-unit-4 md:space-y-unit-5">
        {showSection('structural') ? (
          <RevealBlock delay={0.03}>
            <SpecTableBlock
              indexLabel="SHEET 01 · STRUCTURAL ENCLOSURE"
              title="Hexagonal Frame, Corner Rods &amp; Panels (6.50 mm)"
              rows={STRUCTURAL_SPECS}
            />
          </RevealBlock>
        ) : null}

        {showSection('collection') ? (
          <RevealBlock delay={0.05}>
            <SpecTableBlock
              indexLabel="SHEET 02 · CAROUSEL ASSEMBLY"
              title="Circular Platform, Central Shaft &amp; Four Sector Bins"
              rows={COLLECTION_SPECS}
            />
          </RevealBlock>
        ) : null}

        {showSection('detection') ? (
          <RevealBlock delay={0.07}>
            <SpecTableBlock
              indexLabel="SHEET 03 · GEAR TRANSMISSION"
              title="Top-Mounted Compound Gear Train &amp; Sensor Scope"
              rows={DETECTION_SPECS}
            />
          </RevealBlock>
        ) : null}

        {showSection('control') ? (
          <RevealBlock delay={0.09}>
            <SpecTableBlock
              indexLabel="SHEET 04 · HOPPER &amp; DISCHARGE"
              title="Hopper, Hinged Trapdoor, Link Bar &amp; Unverified Hardware"
              rows={CONTROL_SPECS}
            />
          </RevealBlock>
        ) : null}

        {/* Material Legend Card Grid */}
        {showSection('material-legend') ? (
          <RevealBlock delay={0.1}>
            <article className="rounded-md bg-elevated-surface border border-white/[0.08] overflow-hidden">
              <div className="px-unit-5 py-unit-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 bg-primary-background/40">
                <div className="space-y-0.5">
                  <span className="font-mono text-[11px] uppercase text-primary block">
                    SHEET 05 · MATERIAL &amp; HARDWARE LEGEND
                  </span>
                  <h3 className="font-headline text-title-md text-primary-text">
                    3D Viewport Color Legend (Visual Distinction Only)
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-secondary-text tabular-nums">
                  {MATERIAL_LEGEND.length} Legend Items
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-white/[0.06]">
                {MATERIAL_LEGEND.map((item) => (
                  <div
                    key={item.code}
                    className="p-unit-5 bg-elevated-surface flex flex-col justify-between gap-unit-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-primary tabular-nums">
                          {item.code}
                        </span>
                        <svg viewBox="0 0 28 14" className="w-7 h-3.5 shrink-0" aria-hidden="true">
                          <rect
                            x="1"
                            y="1"
                            width="26"
                            height="12"
                            rx="2"
                            fill={item.swatchHex}
                            stroke={item.swatchBorderHex}
                            strokeWidth="1.2"
                          />
                        </svg>
                      </div>
                      <h4 className="font-headline text-title-md text-primary-text">
                        {item.material}
                      </h4>
                      <p className="font-body text-body-md text-secondary-text">
                        {item.subsystemRole}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-secondary-text pt-unit-2 border-t border-white/[0.06] block">
                      {item.blueprintNote}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </RevealBlock>
        ) : null}

        {/* Explicit Unresolved Specifications Register */}
        {showSection('unresolved') ? (
          <RevealBlock delay={0.12}>
            <SpecTableBlock
              indexLabel="SHEET 06 · UNRESOLVED SPECIFICATIONS REGISTER"
              title="Items Marked Not Specified in Original Blueprint"
              rows={UNRESOLVED_BLUEPRINT_ITEMS}
            />
          </RevealBlock>
        ) : null}
      </div>
    </div>
  );
};
