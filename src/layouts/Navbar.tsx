import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from '../components/ui/BrandMark';
import { Button } from '../components/ui/Button';
import { NAV_ITEMS } from '../data/navigation';
import { NavSectionId } from '../types/strata';
import {
  getScrollBehavior,
  STRATA_EASE_ENTER,
  STRATA_EASE_EXIT,
  STRATA_TRANSITION_LAYOUT,
} from '../utils/motion';

interface NavbarProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  onOpenCommand: () => void;
  onOpenAccess: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  onOpenCommand,
  onOpenAccess,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (id: NavSectionId) => {
    setMobileMenuOpen(false);
    onSelectSection(id);
  };

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  };

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] border-b border-white/[0.08] bg-primary-background/80 backdrop-blur-md">
      {/* Tablet (768px+) & Desktop Navigation */}
      <div className="hidden md:flex max-w-[1280px] 2xl:max-w-[1360px] mx-auto h-16 px-unit-5 lg:px-page-margin items-center justify-between gap-unit-3 lg:gap-unit-6">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
          className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs px-1 py-1 shrink-0"
        >
          <BrandMark size="md" />
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-0.5 lg:gap-unit-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const isDialogItem = item.id === 'pricing' || item.id === 'docs';
            return (
              <a
                key={item.id}
                href={item.href}
                aria-haspopup={isDialogItem ? 'dialog' : undefined}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative h-16 inline-flex items-center px-2.5 lg:px-unit-3 font-body text-label-lg whitespace-nowrap shrink-0 transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs ${
                  isActive
                    ? 'text-primary-text'
                    : 'nav-link-underline text-secondary-text hover:text-primary-text'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="strata-nav-indicator"
                    transition={STRATA_TRANSITION_LAYOUT}
                    className="absolute left-2.5 right-2.5 lg:left-3 lg:right-3 bottom-0 h-[2px] rounded-full bg-primary shadow-[0_0_10px_rgba(70,185,128,0.45)] pointer-events-none"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-unit-2 lg:gap-unit-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Command search"
            className="group/cmd inline-flex items-center justify-center gap-unit-2 w-10 h-10 lg:w-auto lg:h-9 px-0 lg:px-unit-3 rounded-sm bg-elevated-surface/80 border border-white/[0.08] text-secondary-text hover:-translate-y-[1px] hover:scale-[1.03] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high hover:shadow-[0_6px_18px_-6px_rgba(70,185,128,0.22)] active:translate-y-0 active:scale-[0.95] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 whitespace-nowrap shrink-0"
          >
            <span
              className="material-symbols-outlined text-[16px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cmd:scale-110"
              aria-hidden="true"
            >
              search
            </span>
            <span className="hidden lg:inline font-mono text-label-sm">⌘K</span>
          </button>

          <Button
            variant="primary"
            onClick={onOpenAccess}
            className="h-10 lg:h-9 px-3.5 lg:px-unit-4 text-label-lg"
          >
            <span>Request dossier</span>
            <span
              className="material-symbols-outlined text-[16px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-0.5"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Button>
        </div>
      </div>

      {/* Smartphone Navigation (Android & iPhone) */}
      <div className="md:hidden">
        <div className="h-14 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-between gap-unit-2">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            className="min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs"
          >
            <BrandMark size="sm" />
          </a>

          <div className="flex items-center gap-unit-2 shrink-0">
            {!mobileMenuOpen && (
              <Button
                variant="primary"
                onClick={onOpenAccess}
                className="h-10 min-h-[40px] px-3.5 text-body-md"
              >
                Dossier
              </Button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className={`group/menu inline-flex items-center justify-center w-11 h-11 rounded-sm bg-elevated-surface text-primary-text active:scale-[0.92] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                mobileMenuOpen
                  ? 'border border-primary/40 ring-2 ring-primary/25'
                  : 'border border-white/[0.08] hover:border-white/[0.18]'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileMenuOpen ? 'rotate-90' : 'rotate-0'
                }`}
                aria-hidden="true"
              >
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: STRATA_EASE_ENTER }}
              className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-white/[0.08] bg-secondary-background/95 backdrop-blur-xl shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)]"
            >
              <nav
                aria-label="Mobile navigation"
                className="p-unit-4 space-y-unit-1"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  const isDialogItem = item.id === 'pricing' || item.id === 'docs';
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      aria-haspopup={isDialogItem ? 'dialog' : undefined}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(item.id);
                      }}
                      className={`min-h-[48px] flex items-center justify-between px-unit-3 py-3 rounded-sm active:scale-[0.985] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                        isActive
                          ? 'bg-elevated-surface border border-primary/35 text-primary-text'
                          : 'text-secondary-text hover:text-primary-text hover:bg-white/[0.04]'
                      }`}
                    >
                      <span className="font-body text-label-lg">{item.label}</span>
                      {isActive ? (
                        <span className="font-mono text-label-sm text-primary">ACTIVE</span>
                      ) : (
                        <span
                          className="material-symbols-outlined text-[18px] text-secondary-text"
                          aria-hidden="true"
                        >
                          chevron_right
                        </span>
                      )}
                    </a>
                  );
                })}
              </nav>

              <motion.div
                exit={{ transition: { ease: STRATA_EASE_EXIT } }}
                className="p-unit-4 pt-unit-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/[0.06] flex items-center gap-unit-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCommand();
                  }}
                  aria-label="Open command search"
                  className="group/cmd inline-flex items-center justify-center w-12 h-12 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high active:scale-[0.93] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none shrink-0"
                >
                  <span
                    className="material-symbols-outlined text-[20px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cmd:scale-110"
                    aria-hidden="true"
                  >
                    search
                  </span>
                </button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAccess();
                  }}
                  className="flex-1 h-12 px-unit-4 text-label-lg"
                >
                  <span>Request dossier</span>
                  <span
                    className="material-symbols-outlined text-[16px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-x-0.5"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
