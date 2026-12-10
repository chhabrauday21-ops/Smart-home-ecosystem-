import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FEATURE_SPECS } from '../../data/features';
import { NAV_ITEMS } from '../../data/navigation';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import { FeatureSpecId, NavSectionId } from '../../types/strata';
import { STRATA_EASE_ENTER, STRATA_EASE_EXIT } from '../../utils/motion';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  onSelectSection: (id: NavSectionId) => void;
  onOpenAccess: () => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  onClose,
  onSelectSection,
  onOpenAccess,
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

  const actions = [
    ...NAV_ITEMS.map((item) => ({
      id: `nav-${item.id}`,
      category: 'NAVIGATION',
      label: `Jump to ${item.label}`,
      meta: `#${item.id}`,
      run: () => {
        onClose();
        onSelectSection(item.id);
      },
    })),
    {
      id: 'action-deploy',
      category: 'ACTION',
      label: 'Request WS-01A engineering dossier',
      meta: 'Dossier',
      run: () => {
        onClose();
        onOpenAccess();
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
            className="w-full max-w-xl max-h-[calc(100dvh-2rem)] flex flex-col rounded-md bg-elevated-surface border border-primary/40 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85),0_0_0_1px_rgba(70,185,128,0.28)] overflow-hidden focus:outline-none"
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
                placeholder="Search WS-01A frame, sensor hub, carousel, or dossier..."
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
                  No matching WS-01A subsystems or specifications.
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
