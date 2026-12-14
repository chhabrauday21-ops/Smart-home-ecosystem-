import React, { useState } from 'react';
import { InfoSheetId } from '../../types/strata';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import {
  SAFETY_DOMAINS,
  type SafetyConsiderationItem,
  type SafetyDomainId,
} from './safetyLimitationsData';

interface SafetyLimitationsSectionProps {
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

const DOMAIN_FILTERS: { id: 'all' | SafetyDomainId; label: string }[] = [
  { id: 'all', label: 'All Domains (20)' },
  { id: 'mechanical', label: 'Mechanical (5)' },
  { id: 'electrical', label: 'Electrical (5)' },
  { id: 'control', label: 'Control (6)' },
  { id: 'ai', label: 'AI Limitations (4)' },
];

const getHazardBadgeMeta = (level: SafetyConsiderationItem['hazardLevel']) => {
  switch (level) {
    case 'HIGH CAUTION':
      return {
        textClass: 'text-[#E5A93C]',
        icon: 'warning',
      };
    case 'ENGINEERING REQUIREMENT':
      return {
        textClass: 'text-[#7CC4FA]',
        icon: 'tune',
      };
    case 'OPERATIONAL LIMITATION':
      return {
        textClass: 'text-[#B8C2D1]',
        icon: 'info',
      };
  }
};

export const SafetyLimitationsSection: React.FC<SafetyLimitationsSectionProps> = ({
  onOpenSheet,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<'all' | SafetyDomainId>('all');

  const visibleDomains =
    selectedDomain === 'all'
      ? SAFETY_DOMAINS
      : SAFETY_DOMAINS.filter((domain) => domain.id === selectedDomain);

  return (
    <section
      id="safety"
      aria-label="Safety requirements and engineering limitations for WS-01A"
      className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6 scroll-mt-20"
    >
      {/* Header */}
      <RevealBlock delay={0.02}>
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
          <div className="space-y-unit-2 max-w-2xl">
            <span className="font-mono text-label-sm uppercase text-[#E5A93C] block">
              11 · SAFETY &amp; ENGINEERING LIMITATIONS · PRE-PROTOTYPE CONSIDERATIONS
            </span>
            <HeadingReveal delay={0.04} yOffset={8}>
              <h2 className="font-headline text-headline-md text-primary-text">
                Hazard Analysis, Safeguard Requirements &amp; AI Boundaries
              </h2>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text">
              Structured review of mechanical, electrical, control, and AI classification risks identified for WS-01A. Topics below document design requirements and engineering precautions rather than verified hardware protections.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenSheet('terms')}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md border border-white/[0.12] bg-primary-background text-primary-text hover:border-[#E5A93C]/60 font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <span>Operational scope brief</span>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </header>
      </RevealBlock>

      {/* Explicit Uncertified Prototype Warning Notice */}
      <div
        role="note"
        aria-label="Uncertified prototype disclaimer"
        className="rounded-md bg-primary-background border border-[#E5A93C]/45 p-unit-4 sm:p-unit-5 flex flex-col sm:flex-row sm:items-start gap-unit-3"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 shrink-0 mt-0.5 text-[#E5A93C]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3L2.5 20h19L12 3z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1="12" y1="9.5" x2="12" y2="14.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="17.2" r="1" fill="currentColor" />
        </svg>
        <div className="space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#E5A93C] block font-medium">
            UNCERTIFIED DESIGN STATUS · NOT DECLARED SAFE FOR OPERATION
          </span>
          <p className="font-body text-body-md text-primary-text">
            Drawing WS-01A does not carry safety certifications, regulatory approvals, or verified physical safety devices. None of the mechanical guards, electrical protections, emergency stop circuits, or control interlocks listed below are claimed as implemented or tested; the system is not cleared for unsupervised or live operation.
          </p>
        </div>
      </div>

      {/* Domain Filter Controls */}
      <div
        role="group"
        aria-label="Filter safety and limitation domains"
        className="flex flex-wrap items-center gap-1.5"
      >
        {DOMAIN_FILTERS.map((filter) => {
          const active = selectedDomain === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedDomain(filter.id)}
              className={`h-9 px-3.5 rounded-md border font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                active
                  ? 'bg-[#E5A93C] text-[#0D1017] border-[#E5A93C] font-medium'
                  : 'bg-primary-background text-secondary-text border-white/[0.08] hover:text-primary-text hover:border-white/[0.18]'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Domain Safety & Engineering Limitation Panels */}
      <div className="space-y-unit-5">
        {visibleDomains.map((domain) => (
          <article
            key={domain.id}
            className="rounded-md bg-elevated-surface border border-white/[0.08] overflow-hidden"
          >
            <div className="px-unit-5 py-unit-4 border-b border-white/[0.08] bg-primary-background/45 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="font-mono text-[11px] uppercase text-[#E5A93C] block">
                  {domain.code}
                </span>
                <h3 className="font-headline text-title-md text-primary-text">{domain.title}</h3>
                <p className="font-body text-[13px] text-secondary-text">{domain.subtitle}</p>
              </div>
              <span className="font-mono text-[11px] text-secondary-text tabular-nums shrink-0">
                {domain.items.length} Considerations
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/[0.06]">
              {domain.items.map((item, idx) => {
                const badge = getHazardBadgeMeta(item.hazardLevel);
                const isOddTail =
                  domain.items.length % 2 === 1 && idx === domain.items.length - 1;
                return (
                  <div
                    key={item.id}
                    className={`p-unit-5 bg-elevated-surface flex flex-col justify-between gap-unit-4 ${
                      isOddTail ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="space-y-unit-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-secondary-text tabular-nums">
                          {item.code}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase whitespace-nowrap ${badge.textClass}`}
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            {badge.icon}
                          </span>
                          <span>{item.hazardLevel}</span>
                        </span>
                      </div>

                      <h4 className="font-headline text-title-md text-primary-text">{item.topic}</h4>

                      <div className="space-y-2.5 pt-unit-1">
                        <div>
                          <span className="font-mono text-[10px] uppercase text-secondary-text block mb-0.5">
                            Hazard / Limitation
                          </span>
                          <p className="font-body text-body-md text-secondary-text">
                            {item.hazardDescription}
                          </p>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] uppercase text-primary block mb-0.5">
                            Required Engineering Precaution
                          </span>
                          <p className="font-body text-body-md text-primary-text">
                            {item.requiredPrecaution}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-unit-2 border-t border-white/[0.06] font-mono text-[10px] text-secondary-text">
                      Status: {item.implementationStatus}
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
