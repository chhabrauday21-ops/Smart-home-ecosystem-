import React, { useEffect, useRef, useState } from 'react';
import { BrandMark } from '../components/ui/BrandMark';
import { Button } from '../components/ui/Button';
import { RevealBlock } from '../components/ui/MotionPrimitives';
import { FeatureSpecId, InfoSheetId, ScrollSectionId } from '../types/strata';
import { getScrollBehavior } from '../utils/motion';
import { isValidEmail } from '../utils/validation';

interface FooterProps {
  onScrollToSection: (id: ScrollSectionId) => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onScrollToSection,
  onInspectSpec,
  onOpenSheet,
}) => {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setErrorMsg('Enter a valid engineering or institutional email address.');
      setSubscribed(false);
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    timerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      setSubscribed(true);
      setEmail('');
    }, 240);
  };

  return (
    <footer className="bg-secondary-background border-t border-white/[0.08]">
      <RevealBlock
        yOffset={10}
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-6 lg:px-page-margin pt-unit-8 md:pt-unit-12 lg:pt-unit-16 pb-[max(2rem,env(safe-area-inset-bottom))] md:pb-unit-12 space-y-unit-8 md:space-y-unit-12"
      >
        {/* Top Row: Brand + Technical Updates */}
        <div className="grid grid-cols-12 gap-unit-6 md:gap-unit-8 pb-unit-8 md:pb-unit-12 border-b border-white/[0.06] items-start">
          <div className="col-span-12 lg:col-span-5 space-y-unit-3 md:space-y-unit-4">
            <div className="flex items-center justify-between lg:block">
              <a
                href="#hero"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: getScrollBehavior() });
                }}
                className="group inline-flex"
              >
                <span className="md:hidden">
                  <BrandMark size="sm" />
                </span>
                <span className="hidden md:inline-flex">
                  <BrandMark size="md" />
                </span>
              </a>

              <div className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-background border border-white/[0.08]">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                <span className="font-mono text-label-sm text-secondary-text">WS-01A</span>
              </div>
            </div>

            <p className="font-body text-body-md text-secondary-text max-w-sm leading-relaxed">
              NEXA HOME ecosystem (powered by NEXA ai) — featuring the Hexagonal Waste Separator System (DWG WS-01A) and AeroSentinel Air Purifier.
            </p>

            <div className="hidden lg:inline-flex items-center gap-unit-2 px-unit-3 py-1 rounded-full bg-primary-background border border-white/[0.08]">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              <span className="font-mono text-label-sm text-secondary-text">
                DWG NO: WS-01A · 5-BIN SYSTEM
              </span>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-7 lg:pl-unit-12 space-y-unit-3 p-unit-4 md:p-0 rounded-md md:rounded-none bg-primary-background md:bg-transparent border border-white/[0.08] md:border-0">
            <span className="font-mono text-label-sm uppercase text-primary block">
              <span className="md:hidden">TECHNICAL DISPATCH</span>
              <span className="hidden md:inline">ENGINEERING DISPATCH · DWG WS-01A</span>
            </span>
            <p className="hidden md:block font-body text-body-md text-secondary-text">
              Receive CAD revisions, mechanical documentation updates, and prototype verification notes as WS-01A progresses.
            </p>

            <form
              onSubmit={handleSubscribe}
              noValidate
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-unit-2 sm:gap-unit-3 max-w-lg pt-unit-1"
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="engineering@autowastesolutions.com"
                aria-invalid={errorMsg ? 'true' : undefined}
                className={`flex-1 h-12 md:h-11 rounded-sm bg-secondary-background md:bg-primary-background border px-unit-3 md:px-unit-4 text-[16px] md:text-body-md text-primary-text placeholder:text-secondary-text/75 transition-all duration-state-change focus:outline-none focus:ring-2 ${
                  errorMsg
                    ? 'border-error/60 focus:border-error focus:ring-error/25'
                    : 'border-white/[0.12] focus:border-primary focus:ring-primary/25'
                }`}
              />
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                className="h-12 md:h-11 px-unit-6"
              >
                <span>Subscribe</span>
                <span
                  className="material-symbols-outlined text-[16px] transition-transform duration-state-change ease-state-change group-hover/btn:translate-x-0.5"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Button>
            </form>

            {errorMsg && (
              <p role="alert" className="font-body text-body-md text-error">
                {errorMsg}
              </p>
            )}
            {subscribed && (
              <p role="status" className="font-mono text-mono-sm text-success">
                Recorded locally for this preview — no external dispatch service is connected.
              </p>
            )}
          </div>
        </div>

        {/* Middle Row: Subsystems, Process & Specs, Engineering & Safety, Contact */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-unit-6 md:gap-unit-8">
          <div className="col-span-1 md:col-span-3 space-y-unit-3 md:space-y-unit-4">
            <h3 className="font-mono text-label-sm uppercase text-secondary-text">System 01–06</h3>
            <ul className="space-y-unit-2 md:space-y-unit-3">
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('about');
                  }}
                  className="inline-flex items-center font-body text-body-md text-primary-text hover:text-primary hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  About the System
                </a>
              </li>
              <li>
                <a
                  href="#engineering-design"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('engineering-design');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Engineering Design
                </a>
              </li>
              <li>
                <a
                  href="#ai-detection"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('ai-detection');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Conceptual Sensor Bay
                </a>
              </li>
              <li>
                <a
                  href="#segregation"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('segregation');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  5-Category Sorting
                </a>
              </li>
              <li>
                <a
                  href="#carousel"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('carousel');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Carousel Mechanism
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-1 md:col-span-3 space-y-unit-3 md:space-y-unit-4">
            <h3 className="font-mono text-label-sm uppercase text-secondary-text">Process 07–12</h3>
            <ul className="space-y-unit-2 md:space-y-unit-3">
              <li>
                <a
                  href="#working-process"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('working-process');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Working Process
                </a>
              </li>
              <li>
                <a
                  href="#architecture-layers"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('architecture-layers');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  System Architecture
                </a>
              </li>
              <li>
                <a
                  href="#demo-dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('demo-dashboard');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Demo Dashboard
                </a>
              </li>
              <li>
                <a
                  href="#specifications"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('specifications');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Technical Specs
                </a>
              </li>
              <li>
                <a
                  href="#development"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('development');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Dev Roadmap
                </a>
              </li>
              <li>
                <a
                  href="#safety"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('safety');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Safety &amp; Limits
                </a>
              </li>
            </ul>
          </div>

          <div className="hidden md:block md:col-span-2 space-y-unit-4">
            <h3 className="font-mono text-label-sm uppercase text-secondary-text">Documentation</h3>
            <ul className="space-y-unit-3">
              <li>
                <a
                  href="#platform"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('platform');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  WS-01A 3D View
                </a>
              </li>
              <li>
                <a
                  href="#project-info"
                  onClick={(e) => {
                    e.preventDefault();
                    onScrollToSection('project-info');
                  }}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                >
                  Project Info
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenSheet('docs')}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none text-left"
                >
                  Blueprint Sheet
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onInspectSpec('observability')}
                  className="inline-flex items-center font-body text-body-md text-secondary-text hover:text-primary-text hover:translate-x-0.5 active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none text-left"
                >
                  Layer Spec
                </button>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-4 pt-unit-4 md:pt-0 border-t md:border-t-0 border-white/[0.06] flex flex-wrap md:block items-center justify-between gap-unit-4 space-y-0 md:space-y-unit-4">
            <h3 className="hidden md:block font-mono text-label-sm uppercase text-secondary-text">
              Organisation
            </h3>
            <div className="space-y-unit-2 min-w-0">
              <a
                href="mailto:engineering@autowastesolutions.com"
                className="min-h-[44px] md:min-h-0 inline-flex items-center gap-unit-2 font-mono text-mono-sm text-primary-text hover:text-primary active:scale-[0.98] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              >
                <span
                  className="hidden md:inline-block material-symbols-outlined text-[16px] text-secondary-text"
                  aria-hidden="true"
                >
                  mail
                </span>
                <span>engineering@autowastesolutions.com</span>
              </a>
              <p className="hidden md:block font-body text-body-md text-secondary-text">
                Autowaste Solutions Inc. · DWG WS-01A
              </p>
            </div>

            <div className="flex items-center gap-unit-2 md:pt-unit-2">
              <button
                type="button"
                onClick={() => onOpenSheet('status')}
                aria-label="Inspect collection categories"
                className="group/soc inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-primary/45 hover:bg-surface-container-high hover:-translate-y-0.5 hover:scale-[1.06] hover:shadow-[0_6px_18px_-6px_rgba(var(--accent-rgb),0.28)] active:translate-y-0 active:scale-[0.93] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[18px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/soc:scale-110" aria-hidden="true">
                  recycling
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSheet('docs')}
                aria-label="Inspect WS-01A drawing documentation"
                className="group/soc inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-primary/45 hover:bg-surface-container-high hover:-translate-y-0.5 hover:scale-[1.06] hover:shadow-[0_6px_18px_-6px_rgba(var(--accent-rgb),0.28)] active:translate-y-0 active:scale-[0.93] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[18px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/soc:scale-110" aria-hidden="true">
                  architecture
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSheet('pricing')}
                aria-label="Inspect confirmed WS-01A specifications"
                className="group/soc inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-primary/45 hover:bg-surface-container-high hover:-translate-y-0.5 hover:scale-[1.06] hover:shadow-[0_6px_18px_-6px_rgba(var(--accent-rgb),0.28)] active:translate-y-0 active:scale-[0.93] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[18px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/soc:scale-110" aria-hidden="true">
                  description
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Row: Copyright & Engineering Notices */}
        <div className="pt-unit-4 md:pt-unit-6 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-unit-2 sm:gap-unit-4">
          <span className="font-mono text-label-sm text-secondary-text">
            © 2026 NEXA HOME · POWERED BY NEXA AI.
            <span className="hidden md:inline"> DRAWING NO: WS-01A.</span>
          </span>
          <div className="flex flex-wrap items-center gap-unit-4 md:gap-unit-6">
            <button
              type="button"
              onClick={() => onOpenSheet('privacy')}
              className="min-h-[40px] md:min-h-0 inline-flex items-center font-mono text-label-sm text-secondary-text hover:text-primary-text active:scale-[0.97] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
            >
              CAD Explorer
            </button>
            <button
              type="button"
              onClick={() => onOpenSheet('terms')}
              className="min-h-[40px] md:min-h-0 inline-flex items-center font-mono text-label-sm text-secondary-text hover:text-primary-text active:scale-[0.97] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
            >
              Spec Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenSheet('soc2')}
              className="min-h-[40px] md:min-h-0 inline-flex items-center font-mono text-label-sm text-secondary-text hover:text-primary-text active:scale-[0.97] transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
            >
              Materials
            </button>
          </div>
        </div>
      </RevealBlock>
    </footer>
  );
};
