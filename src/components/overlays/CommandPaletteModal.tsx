import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ProductMode } from '../../context/ProductModeContext';
import {
  AIR_PURIFIER_NAV_ITEMS,
  scrollToProductSection,
} from '../../data/navigation';
import { FEATURE_SPECS } from '../../data/features';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import { FeatureSpecId, NavSectionId, ScrollSectionId } from '../../types/strata';
import { getScrollBehavior, STRATA_EASE_ENTER, STRATA_EASE_EXIT } from '../../utils/motion';

interface CommandPaletteModalProps {
  open: boolean;
  productMode: ProductMode;
  onSwitchMode: (mode: ProductMode) => void;
  onClose: () => void;
  onSelectSection: (id: NavSectionId) => void;
  onScrollToSection: (id: ScrollSectionId) => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
}

const SECTION_QUICK_JUMPS: Array<{
  id: ScrollSectionId;
  label: string;
  meta: string;
}> = [
  { id: 'hero', label: '01 · Overview (Product Introduction)', meta: '#hero' },
  { id: 'about', label: '02 · About the System', meta: '#about' },
  { id: 'engineering-design', label: '03 · Engineering Design', meta: '#engineering-design' },
  { id: 'sensor-hub', label: '04 · Detection System (Fixed Sensor Hub)', meta: '#sensor-hub' },
  { id: 'segregation', label: '05 · Five-Category Waste Segregation', meta: '#segregation' },
  { id: 'carousel-showcase', label: '06 · Sorting Mechanism (3D Carousel)', meta: '#carousel-showcase' },
  { id: 'operating-cycle', label: '07 · Working Process (Operating Cycle)', meta: '#operating-cycle' },
  { id: 'system-architecture', label: '08 · System Architecture', meta: '#system-architecture' },
  { id: 'demo-dashboard', label: '08B · Demonstration Dashboard (Simulated)', meta: '#demo-dashboard' },
  { id: 'platform', label: 'Interactive 3D System Stage', meta: '#platform' },
  { id: 'specifications', label: '09 · Specifications', meta: '#specifications' },
  { id: 'development', label: '10 · Engineering Development', meta: '#development' },
  { id: 'safety', label: '11 · Safety and Limitations', meta: '#safety' },
  { id: 'project-info', label: '12 · Project Information (DWG WS-01A)', meta: '#project-info' },
];

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  productMode,
  onSwitchMode,
  onClose,
  onSelectSection,
  onScrollToSection,
  onInspectSpec,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useModalFocusTrap(open, dialogRef, true);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    } else {
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const isAir = productMode === 'air-purifier';

  const actions = isAir
    ? [
        ...[
          { id: 'ap-overview', label: '01 · Product Introduction', meta: '#ap-overview' },
          { id: 'ap-architecture', label: '02 · Product Design & 3D Architecture', meta: '#ap-architecture' },
          { id: 'ap-external', label: '03 · External Structure', meta: '#ap-external' },
          { id: 'ap-internal', label: '04 · Internal Component Architecture', meta: '#ap-internal' },
          { id: 'ap-filtration', label: '05 · Filtration System (2-Stage H13 HEPA)', meta: '#ap-filtration' },
          { id: 'ap-airflow', label: '06 · Airflow Architecture', meta: '#ap-airflow' },
          { id: 'ap-electronics', label: '07 · Mechanical & Electrical Components', meta: '#ap-electronics' },
          { id: 'ap-working-process', label: '08 · Working Principle & PWM Console', meta: '#ap-working-process' },
          { id: 'ap-control-dashboard', label: '08B · Simulated Dual-Fan Control Console', meta: '#ap-control-dashboard' },
          { id: 'ap-specifications', label: '09 · Technical Specifications Matrix', meta: '#ap-specifications' },
        ].map((item) => ({
          id: `ap-${item.id}`,
          category: item.id === 'ap-control-dashboard' ? 'SIMULATION' : 'SECTION',
          label: item.label,
          meta: item.meta,
          run: () => {
            onClose();
            window.requestAnimationFrame(() => {
              scrollToProductSection('air-purifier', item.id, getScrollBehavior());
            });
          },
        })),
        {
          id: 'mode-waste-sorter',
          category: 'PRODUCT',
          label: 'Switch to Waste Sorter (WS-01A)',
          meta: 'Mode 01',
          run: () => {
            onClose();
            onSwitchMode('waste-sorter');
          },
        },
      ]
    : [
        {
          id: 'mode-air-purifier',
          category: 'PRODUCT',
          label: 'Switch to Air Purifier (AeroSentinel)',
          meta: 'Mode 02',
          run: () => {
            onClose();
            onSwitchMode('air-purifier');
          },
        },
        ...SECTION_QUICK_JUMPS.map((item) => ({
          id: `section-${item.id}`,
          category: 'SECTION',
          label: item.label,
          meta: item.meta,
          run: () => {
            onClose();
            onScrollToSection(item.id);
          },
        })),
        {
          id: 'nav-docs',
          category: 'BLUEPRINT',
          label: 'Open WS-01A System Blueprint Overview',
          meta: 'DWG WS-01A',
          run: () => {
            onClose();
            onSelectSection('docs');
          },
        },
        ...Object.values(FEATURE_SPECS).map((spec) => ({
          id: `spec-${spec.id}`,
          category: 'SPECIFICATION',
          label: spec.title,
          meta: spec.specs[0]?.value ?? 'Spec',
          run: () => {
            onClose();
            onInspectSpec(spec.id);
          },
        })),
      ];

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? actions.filter(
        (a) =>
          a.label.toLowerCase().includes(normalizedQuery) ||
          a.category.toLowerCase().includes(normalizedQuery) ||
          a.meta.toLowerCase().includes(normalizedQuery)
      )
    : actions;

  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[activeIndex]?.run();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: STRATA_EASE_ENTER }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[max(1rem,6vh)] sm:pt-[12vh] px-unit-3 sm:px-unit-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-primary-background/75 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.985, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.985,
              y: 6,
              transition: { duration: 0.14, ease: STRATA_EASE_EXIT },
            }}
            transition={{ duration: 0.22, ease: STRATA_EASE_ENTER }}
            className="w-full max-w-xl max-h-[calc(100dvh-2rem)] flex flex-col rounded-md bg-elevated-surface border border-primary/40 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85),0_0_0_1px_rgba(var(--accent-rgb),0.28)] overflow-hidden focus:outline-none"
          >
            <div className="flex items-center gap-unit-3 px-unit-3 sm:px-unit-4 h-14 shrink-0 border-b border-white/[0.08] bg-secondary-background">
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                search
              </span>
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="strata-command-list"
                aria-activedescendant={filtered[activeIndex]?.id}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={
                  isAir
                    ? 'Jump to Air Purifier section or switch product...'
                    : 'Jump to WS-01A section (01–12), spec, or switch product...'
                }
                className="flex-1 min-w-0 bg-transparent text-[16px] md:text-body-md text-primary-text placeholder:text-secondary-text/75 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="min-h-[36px] min-w-[44px] sm:min-w-0 sm:min-h-0 px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-xs bg-primary-background border border-white/[0.08] font-mono text-label-sm text-secondary-text hover:-translate-y-[1px] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high active:translate-y-0 active:scale-[0.94] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                ESC
              </button>
            </div>

            <div
              id="strata-command-list"
              role="listbox"
              aria-label="Command actions"
              className="flex-1 min-h-0 max-h-[min(20rem,55dvh)] overflow-y-auto overscroll-contain p-unit-2 space-y-1"
            >
              {filtered.length === 0 ? (
                <div className="p-unit-6 text-center font-body text-body-md text-secondary-text">
                  {isAir
                    ? 'No matching Air Purifier sections or actions.'
                    : 'No matching WS-01A sections or specifications.'}
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      id={item.id}
                      role="option"
                      aria-selected={isHighlighted}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.run}
                      className={`group w-full min-h-[44px] flex items-center justify-between gap-unit-3 sm:gap-unit-4 px-unit-3 py-2.5 rounded-sm text-left active:scale-[0.995] transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                        isHighlighted
                          ? 'bg-surface-container-high border border-primary/35'
                          : 'border border-transparent hover:bg-surface-container-high'
                      }`}
                    >
                      <div className="flex items-center gap-unit-2 sm:gap-unit-3 min-w-0">
                        <span className="font-mono text-label-sm text-primary shrink-0">
                          {item.category}
                        </span>
                        <span className="font-body text-body-md text-primary-text truncate group-hover:translate-x-0.5 transition-transform duration-state-change">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-mono text-mono-sm text-secondary-text shrink-0 hidden min-[380px]:inline">
                        {item.meta}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
