import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FEATURE_SPECS, INFO_SHEETS } from '../../data/features';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import { FeatureSpecId, InfoSheetId } from '../../types/strata';
import { STRATA_EASE_ENTER, STRATA_EASE_EXIT } from '../../utils/motion';
import { Button } from '../ui/Button';

interface InfoModalProps {
  specId: FeatureSpecId | null;
  sheetId: InfoSheetId | null;
  onClose: () => void;
  onDeployCluster: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  specId,
  sheetId,
  onClose,
  onDeployCluster,
}) => {
  const isOpen = Boolean(specId || sheetId);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, dialogRef);

  const spec = specId ? FEATURE_SPECS[specId] : null;
  const sheet = sheetId ? INFO_SHEETS[sheetId] : null;

  const kicker = spec ? spec.kicker : sheet?.kicker;
  const title = spec ? spec.title : sheet?.title;
  const summary = spec ? spec.summary : sheet?.summary;
  const specs = spec ? spec.specs : sheet?.specs ?? [];
  const bullets = spec ? spec.details : sheet?.paragraphs ?? [];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: STRATA_EASE_ENTER }}
          className="fixed inset-0 z-50 flex items-center justify-center p-unit-3 sm:p-unit-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-primary-background/80 backdrop-blur-sm overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.985, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.985,
              y: 6,
              transition: { duration: 0.14, ease: STRATA_EASE_EXIT },
            }}
            transition={{ duration: 0.22, ease: STRATA_EASE_ENTER }}
            className="my-auto w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-md bg-elevated-surface border border-white/[0.12] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] overflow-hidden focus:outline-none"
          >
            <header className="px-unit-4 sm:px-unit-6 py-unit-4 shrink-0 border-b border-white/[0.08] flex items-start justify-between gap-unit-3 sm:gap-unit-4 bg-secondary-background">
              <div className="min-w-0">
                <span className="font-mono text-label-sm uppercase text-primary block mb-1">
                  {kicker}
                </span>
                <h2 className="font-headline text-title-md sm:text-title-lg text-primary-text">{title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close specification dialog"
                className="group/close inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:-translate-y-[1px] hover:scale-[1.04] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high hover:shadow-[0_6px_18px_-6px_rgba(70,185,128,0.26)] active:translate-y-0 active:scale-[0.93] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 shrink-0"
              >
                <span
                  className="material-symbols-outlined text-[20px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/close:rotate-90"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </header>

            <div className="p-unit-4 sm:p-unit-6 space-y-unit-5 sm:space-y-unit-6 overflow-y-auto overscroll-contain">
              <p className="font-body text-body-md text-secondary-text">{summary}</p>

              {specs.length > 0 && (
                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-unit-3">
                  {specs.map((item) => (
                    <div
                      key={item.label}
                      className="p-unit-3 rounded-sm bg-primary-background border border-white/[0.08]"
                    >
                      <span className="font-mono text-label-sm text-secondary-text block">
                        {item.label}
                      </span>
                      <span className="font-headline text-title-md text-primary-text tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {bullets.length > 0 && (
                <ul className="space-y-unit-2 pt-unit-2 border-t border-white/[0.06]">
                  {bullets.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-unit-2 font-body text-body-md text-primary-text"
                    >
                      <span
                        className="material-symbols-outlined text-[16px] text-primary mt-0.5 shrink-0"
                        aria-hidden="true"
                      >
                        check
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}

              <footer className="pt-unit-4 border-t border-white/[0.06] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-unit-3">
                <Button variant="tertiary" onClick={onClose} className="w-full sm:w-auto h-11 sm:h-10">
                  Close
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    onClose();
                    onDeployCluster();
                  }}
                  className="w-full sm:w-auto h-11 sm:h-10"
                >
                  <span>Request dossier</span>
                  <span
                    className="material-symbols-outlined text-[16px] transition-transform duration-state-change ease-state-change group-hover/btn:translate-x-0.5"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Button>
              </footer>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
