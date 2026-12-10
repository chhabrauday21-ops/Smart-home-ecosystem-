import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import { isValidEmail, isValidHttpsUrl, isValidWorkspaceName } from '../../utils/validation';
import { STRATA_EASE_ENTER, STRATA_EASE_EXIT, STRATA_EASE_STATE } from '../../utils/motion';
import { Button } from '../ui/Button';

interface AccessRequestModalProps {
  open: boolean;
  onClose: () => void;
}

export const AccessRequestModal: React.FC<AccessRequestModalProps> = ({ open, onClose }) => {
  const [workspaceName, setWorkspaceName] = useState('ws01a-pilot-unit');
  const [adminEmail, setAdminEmail] = useState('');
  const [endpoint, setEndpoint] = useState('https://autowastesolutions.com/ws-01a');
  const [region, setRegion] = useState('All 5 Streams (Standard Carousel)');
  const [enforceMfa, setEnforceMfa] = useState(true);
  const [zeroDowntime, setZeroDowntime] = useState(true);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const endpointRef = useRef<HTMLInputElement | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useModalFocusTrap(open, dialogRef);

  useEffect(() => {
    if (!open) {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
        submitTimerRef.current = null;
      }
      setSubmitted(false);
      setIsSubmitting(false);
      setAttemptedSubmit(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const workspaceOk = isValidWorkspaceName(workspaceName);
  const emailOk = isValidEmail(adminEmail);
  const endpointOk = isValidHttpsUrl(endpoint);
  const showEmailError = attemptedSubmit && !emailOk;
  const canSubmit = workspaceOk && emailOk && endpointOk;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);
    if (!canSubmit || isSubmitting) {
      if (!workspaceOk) {
        workspaceRef.current?.focus();
      } else if (!emailOk) {
        emailRef.current?.focus();
      } else if (!endpointOk) {
        endpointRef.current?.focus();
      }
      return;
    }
    setIsSubmitting(true);
    submitTimerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 300);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Request WS-01A technical dossier"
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
              transition: { duration: 0.15, ease: STRATA_EASE_EXIT },
            }}
            transition={{ duration: 0.24, ease: STRATA_EASE_ENTER }}
            className="my-auto w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-md bg-secondary-background border border-white/[0.12] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] overflow-hidden focus:outline-none"
          >
            <header className="px-unit-4 sm:px-unit-6 py-unit-4 shrink-0 border-b border-white/[0.08] flex items-center justify-between gap-unit-3 bg-primary-background/60">
              <div className="min-w-0">
                <span className="font-mono text-label-sm uppercase text-primary block">
                  AUTOWASTE SOLUTIONS INC. · DWG WS-01A
                </span>
                <h2 className="font-headline text-title-md sm:text-title-lg text-primary-text">
                  Request WS-01A Engineering Dossier
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dossier request modal"
                className="group/close inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 shrink-0 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:-translate-y-[1px] hover:scale-[1.04] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high hover:shadow-[0_6px_18px_-6px_rgba(70,185,128,0.26)] active:translate-y-0 active:scale-[0.93] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  className="material-symbols-outlined text-[20px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/close:rotate-90"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </header>

            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: STRATA_EASE_ENTER }}
                  className="p-unit-4 sm:p-unit-8 space-y-unit-6 overflow-y-auto overscroll-contain"
                >
                  <div className="p-unit-4 sm:p-unit-6 rounded-md bg-elevated-surface border border-success/35 space-y-unit-3">
                    <div className="flex items-center gap-unit-2">
                      <span className="w-2 h-2 rounded-full bg-success" />
                      <span className="font-mono text-label-sm uppercase text-success">
                        DOSSIER REQUEST RECORDED
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-md text-primary-text">
                      Technical package prepared for {workspaceName}
                    </h3>
                    <p className="font-body text-body-md text-secondary-text">
                      Drawing WS-01A enclosure notes and sensor hub architecture details for{' '}
                      <span className="text-primary-text">{region}</span> have been queued for{' '}
                      <span className="font-mono text-primary-text break-all">{adminEmail}</span>.
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <Button variant="primary" onClick={onClose} className="w-full sm:w-auto h-11 sm:h-10 px-unit-6">
                      Done
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleSubmit}
                  className="p-unit-4 sm:p-unit-6 space-y-unit-5 sm:space-y-unit-6 overflow-y-auto overscroll-contain"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
                    <label className="flex flex-col gap-unit-2">
                      <span className="font-body text-label-lg text-primary-text">
                        Project / site identifier
                      </span>
                      <input
                        ref={workspaceRef}
                        type="text"
                        value={workspaceName}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                        aria-invalid={!workspaceOk}
                        placeholder="ws01a-pilot-unit"
                        className={`w-full min-h-[44px] rounded-sm bg-primary-background border px-unit-3 py-2.5 text-[16px] md:text-body-md text-primary-text placeholder:text-secondary-text/75 transition-colors duration-state-change focus:outline-none focus:ring-2 ${
                          workspaceOk
                            ? 'border-white/[0.12] focus:border-primary focus:ring-primary/25'
                            : 'border-error/60 focus:border-error focus:ring-error/25'
                        }`}
                      />
                      <span
                        role={!workspaceOk ? 'alert' : undefined}
                        className={`font-body text-body-md ${
                          workspaceOk ? 'text-secondary-text' : 'text-error'
                        }`}
                      >
                        Lowercase letters, numbers, and hyphens only.
                      </span>
                    </label>

                    <label className="flex flex-col gap-unit-2">
                      <span className="font-body text-label-lg text-primary-text">
                        Engineering contact email
                      </span>
                      <div className="relative flex items-center">
                        <span
                          aria-hidden="true"
                          className="material-symbols-outlined absolute left-3 text-secondary-text text-[18px] pointer-events-none"
                        >
                          mail
                        </span>
                        <input
                          ref={emailRef}
                          type="email"
                          required
                          value={adminEmail}
                          onChange={(e) => setAdminEmail(e.target.value)}
                          aria-invalid={showEmailError}
                          placeholder="engineering@autowastesolutions.com"
                          className={`w-full min-h-[44px] rounded-sm bg-primary-background border pl-10 pr-unit-3 py-2.5 text-[16px] md:text-body-md text-primary-text placeholder:text-secondary-text/75 transition-colors duration-state-change focus:outline-none focus:ring-2 ${
                            showEmailError
                              ? 'border-error/60 focus:border-error focus:ring-error/25'
                              : 'border-white/[0.12] focus:border-primary focus:ring-primary/25'
                          }`}
                        />
                      </div>
                      {showEmailError ? (
                        <span role="alert" className="font-body text-body-md text-error">
                          Enter a valid contact email address.
                        </span>
                      ) : (
                        <span className="font-body text-body-md text-secondary-text">
                          Destination for WS-01A drawing package.
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-unit-2">
                      <span className="font-body text-label-lg text-primary-text">Organization portal</span>
                      <input
                        ref={endpointRef}
                        type="url"
                        value={endpoint}
                        onChange={(e) => setEndpoint(e.target.value)}
                        aria-invalid={!endpointOk}
                        className={`w-full min-h-[44px] rounded-sm bg-primary-background border px-unit-3 py-2.5 text-[16px] md:text-body-md text-primary-text transition-colors duration-state-change focus:outline-none focus:ring-2 ${
                          endpointOk
                            ? 'border-white/[0.12] focus:border-primary focus:ring-primary/25'
                            : 'border-error/60 focus:border-error focus:ring-error/25'
                        }`}
                      />
                      {!endpointOk ? (
                        <span role="alert" className="font-body text-body-md text-error">
                          Enter a valid HTTPS URL (e.g. https://autowastesolutions.com).
                        </span>
                      ) : (
                        <span className="font-body text-body-md text-secondary-text">
                          Facility or team reference URL.
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-unit-2">
                      <span className="font-body text-label-lg text-primary-text">
                        Primary stream focus
                      </span>
                      <select
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full min-h-[44px] rounded-sm bg-primary-background border border-white/[0.12] px-unit-3 py-2.5 text-[16px] md:text-body-md text-primary-text transition-colors duration-state-change focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                      >
                        <option>All 5 Streams (Standard Carousel)</option>
                        <option>Plastic &amp; Dry Waste Focus</option>
                        <option>Wet Organic &amp; Metallic Focus</option>
                      </select>
                      <span className="font-body text-body-md text-secondary-text">
                        Five-bin carousel configuration focus.
                      </span>
                    </label>
                  </div>

                  <div className="pt-unit-4 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-unit-4 items-center">
                    <label className="min-h-[44px] flex items-center gap-unit-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enforceMfa}
                        onChange={(e) => setEnforceMfa(e.target.checked)}
                        className="w-5 h-5 sm:w-4 sm:h-4 shrink-0 rounded-xs bg-primary-background border-white/[0.2] text-primary focus:ring-primary/40 focus:ring-offset-primary-background"
                      />
                      <span className="font-body text-body-md text-primary-text">
                        Include DWG WS-01A structural overview
                      </span>
                    </label>

                    <div className="min-h-[44px] flex items-center justify-between p-unit-3 rounded-sm bg-primary-background border border-white/[0.08]">
                      <span className="font-body text-body-md text-primary-text">
                        Separate confirmed vs. concept specs
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={zeroDowntime}
                        aria-label="Separate confirmed versus concept specifications"
                        onClick={() => setZeroDowntime((prev) => !prev)}
                        className={`w-11 h-6 rounded-full p-0.5 flex items-center shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                          zeroDowntime
                            ? 'bg-primary justify-end'
                            : 'bg-surface-container-highest justify-start'
                        }`}
                      >
                        <motion.span
                          layout
                          transition={{ duration: 0.16, ease: STRATA_EASE_STATE }}
                          className="w-5 h-5 rounded-full bg-on-primary block"
                        />
                      </button>
                    </div>
                  </div>

                  <footer className="pt-unit-4 border-t border-white/[0.06] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-unit-3">
                    <Button variant="tertiary" onClick={onClose} className="w-full sm:w-auto h-11 sm:h-10">
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isSubmitting}
                      className="w-full sm:w-auto h-11 sm:h-10 px-unit-6"
                    >
                      <span>Submit request</span>
                      <span
                        className="material-symbols-outlined text-[16px] transition-transform duration-state-change ease-state-change group-hover/btn:translate-x-0.5"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </Button>
                  </footer>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
