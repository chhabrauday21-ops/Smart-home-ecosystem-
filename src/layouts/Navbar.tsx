import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from '../components/ui/BrandMark';
import { ProductModeSwitcher } from '../components/ui/ProductModeSwitcher';
import { ProductMode } from '../context/ProductModeContext';
import {
  AIR_PURIFIER_NAV_ITEMS,
  scrollToProductSection,
  WASTE_SORTER_NAV_ITEMS,
} from '../data/navigation';
import { AirPurifierNavSectionId, NavSectionId } from '../types/strata';
import {
  getScrollBehavior,
  STRATA_EASE_ENTER,
  STRATA_EASE_EXIT,
  STRATA_TRANSITION_LAYOUT,
} from '../utils/motion';

interface NavbarProps {
  productMode: ProductMode;
  onChangeProductMode: (mode: ProductMode) => void;
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  activeAirSection: AirPurifierNavSectionId;
  onSelectAirSection: (id: AirPurifierNavSectionId) => void;
  onOpenCommand: () => void;
  onOpenNotes: () => void;
  signedIn?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  productMode,
  onChangeProductMode,
  activeSection,
  onSelectSection,
  activeAirSection,
  onSelectAirSection,
  onOpenCommand,
  onOpenNotes,
  signedIn = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAir = productMode === 'air-purifier';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [productMode]);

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

  const handleWasteLinkClick = (id: NavSectionId) => {
    if (isAir) return;
    setMobileMenuOpen(false);
    onSelectSection(id);
  };

  const handleAirLinkClick = (id: AirPurifierNavSectionId) => {
    if (!isAir) return;
    setMobileMenuOpen(false);
    onSelectAirSection(id);
  };

  const scrollToTop = () => {
    setMobileMenuOpen(false);
    if (!isAir) {
      onSelectSection('hero');
      return;
    }
    if (!scrollToProductSection(productMode, 'ap-overview', getScrollBehavior())) {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    }
  };

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] border-b border-white/[0.08] bg-primary-background/85 backdrop-blur-md">
      {/* Desktop Navigation (1280px+ so all 6 Waste Sorter links stay single-line with generous breathing room) */}
      <div className="hidden xl:flex max-w-[1360px] mx-auto h-16 px-unit-6 2xl:px-page-margin items-center justify-between gap-unit-4">
        <div className="flex items-center gap-unit-4 2xl:gap-unit-6 shrink-0">
          <a
            href={isAir ? '#ap-overview' : '#hero'}
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs px-1 py-1 shrink-0"
          >
            <BrandMark size="md" productMode={productMode} />
          </a>

          <ProductModeSwitcher
            mode={productMode}
            onChange={onChangeProductMode}
            layoutIdPrefix="desktop"
          />
        </div>

        <nav
          aria-label={isAir ? 'Air Purifier navigation' : 'Waste Sorter navigation'}
          className="flex items-center min-w-0"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={productMode}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -3,
                transition: { duration: 0.12, ease: STRATA_EASE_EXIT },
              }}
              transition={{ duration: 0.22, ease: STRATA_EASE_ENTER }}
              className="flex items-center gap-0.5 2xl:gap-unit-1"
            >
              {isAir
                ? AIR_PURIFIER_NAV_ITEMS.map((item) => {
                    const isActive = activeAirSection === item.id;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          handleAirLinkClick(item.id);
                        }}
                        className={`relative h-16 inline-flex items-center px-3 font-body text-[13px] 2xl:text-label-lg whitespace-nowrap shrink-0 transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs ${
                          isActive
                            ? 'text-primary-text'
                            : 'nav-link-underline text-secondary-text hover:text-primary-text'
                        }`}
                      >
                        {item.label}
                        {isActive && (
                          <motion.span
                            layoutId="ap-nav-indicator"
                            transition={STRATA_TRANSITION_LAYOUT}
                            className="absolute left-3 right-3 bottom-0 h-[2px] rounded-full bg-primary shadow-[0_0_10px_rgba(var(--accent-rgb),0.48)] pointer-events-none"
                          />
                        )}
                      </a>
                    );
                  })
                : WASTE_SORTER_NAV_ITEMS.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          handleWasteLinkClick(item.id);
                        }}
                        className={`relative h-16 inline-flex items-center px-2.5 2xl:px-3 font-body text-[13px] 2xl:text-label-lg whitespace-nowrap shrink-0 transition-[color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs ${
                          isActive
                            ? 'text-primary-text'
                            : 'nav-link-underline text-secondary-text hover:text-primary-text'
                        }`}
                      >
                        {item.label}
                        {isActive && (
                          <motion.span
                            layoutId="ws-nav-indicator"
                            transition={STRATA_TRANSITION_LAYOUT}
                            className="absolute left-2.5 right-2.5 2xl:left-3 2xl:right-3 bottom-0 h-[2px] rounded-full bg-primary shadow-[0_0_10px_rgba(var(--accent-rgb),0.45)] pointer-events-none"
                          />
                        )}
                      </a>
                    );
                  })}
            </motion.div>
          </AnimatePresence>
        </nav>

        <div className="flex items-center gap-unit-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNotes}
            aria-label={signedIn ? 'Open private review notes (signed in)' : 'Sign in for private review notes'}
            className="group/acct relative inline-flex items-center justify-center w-9 h-9 rounded-sm bg-elevated-surface/80 border border-white/[0.08] text-secondary-text hover:-translate-y-[1px] hover:scale-[1.03] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high hover:shadow-[0_6px_18px_-6px_rgba(var(--accent-rgb),0.24)] active:translate-y-0 active:scale-[0.95] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              account_circle
            </span>
            {signedIn && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Command search"
            className="group/cmd inline-flex items-center justify-center gap-unit-2 w-9 2xl:w-auto h-9 px-0 2xl:px-unit-3 rounded-sm bg-elevated-surface/80 border border-white/[0.08] text-secondary-text hover:-translate-y-[1px] hover:scale-[1.03] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high hover:shadow-[0_6px_18px_-6px_rgba(var(--accent-rgb),0.24)] active:translate-y-0 active:scale-[0.95] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 whitespace-nowrap shrink-0"
          >
            <span
              className="material-symbols-outlined text-[16px] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cmd:scale-110"
              aria-hidden="true"
            >
              search
            </span>
            <span className="hidden 2xl:inline font-mono text-label-sm">⌘K</span>
          </button>
        </div>
      </div>

      {/* Tablet, Compact Laptop & Mobile Navigation (< 1280px) */}
      <div className="xl:hidden">
        <div className="h-14 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-between gap-unit-3">
          <a
            href={isAir ? '#ap-overview' : '#hero'}
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            className="min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs shrink-0"
          >
            <BrandMark size="sm" productMode={productMode} />
          </a>

          {/* Tablet & compact laptop permanently visible switcher (768px–1279px) */}
          <div className="hidden md:flex items-center justify-center">
            <ProductModeSwitcher
              mode={productMode}
              onChange={onChangeProductMode}
              layoutIdPrefix="tablet"
            />
          </div>

          <div className="flex items-center gap-unit-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Command search"
              className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-primary/40 active:scale-[0.93] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                search
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className={`group/menu inline-flex items-center justify-center w-11 h-11 md:w-10 md:h-10 rounded-sm bg-elevated-surface text-primary-text active:scale-[0.92] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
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

        {/* Permanently visible compact product switcher bar on smartphones (< 768px) */}
        <div className="md:hidden pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] py-1.5 border-t border-white/[0.06] bg-primary-background/95">
          <ProductModeSwitcher
            mode={productMode}
            onChange={onChangeProductMode}
            layoutIdPrefix="mobile"
            compact
          />
        </div>

        {/* Expandable Product-Aware Navigation Drawer (< 1280px) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: STRATA_EASE_ENTER }}
              className="max-h-[calc(100dvh-7rem-env(safe-area-inset-top))] md:max-h-[calc(100dvh-3.75rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain border-t border-white/[0.08] bg-secondary-background/95 backdrop-blur-xl shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)]"
            >
              <div className="px-unit-4 pt-unit-3 pb-1 flex items-center justify-between font-mono text-[11px] text-secondary-text">
                <span>{isAir ? 'Air Purifier Menu' : 'Waste Sorter Menu'}</span>
                <span>{isAir ? `${AIR_PURIFIER_NAV_ITEMS.length} sections` : `${WASTE_SORTER_NAV_ITEMS.length} links`}</span>
              </div>

              <nav
                aria-label={isAir ? 'Air Purifier mobile navigation' : 'Waste Sorter mobile navigation'}
                className="p-unit-4 pt-unit-2 space-y-unit-1"
              >
                {isAir
                  ? AIR_PURIFIER_NAV_ITEMS.map((item) => {
                      const isActive = activeAirSection === item.id;
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={(e) => {
                            e.preventDefault();
                            handleAirLinkClick(item.id);
                          }}
                          className={`min-h-[48px] flex items-center justify-between px-unit-3 py-3 rounded-sm active:scale-[0.985] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                            isActive
                              ? 'bg-elevated-surface border border-primary/35 text-primary-text'
                              : 'text-secondary-text hover:text-primary-text hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="font-body text-label-lg">{item.label}</span>
                          {isActive ? (
                            <span className="font-mono text-label-sm text-primary">Current</span>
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
                    })
                  : WASTE_SORTER_NAV_ITEMS.map((item) => {
                      const isActive = activeSection === item.id;
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={(e) => {
                            e.preventDefault();
                            handleWasteLinkClick(item.id);
                          }}
                          className={`min-h-[48px] flex items-center justify-between px-unit-3 py-3 rounded-sm active:scale-[0.985] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                            isActive
                              ? 'bg-elevated-surface border border-primary/35 text-primary-text'
                              : 'text-secondary-text hover:text-primary-text hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="font-body text-label-lg">{item.label}</span>
                          {isActive ? (
                            <span className="font-mono text-label-sm text-primary">Current</span>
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
                    onOpenNotes();
                  }}
                  aria-label={signedIn ? 'Open private review notes (signed in)' : 'Sign in for private review notes'}
                  className="relative flex-1 inline-flex items-center justify-center gap-unit-2 h-12 px-unit-4 rounded-sm bg-elevated-surface border border-white/[0.08] font-body text-label-lg text-primary-text hover:border-primary/40 hover:bg-surface-container-high active:scale-[0.98] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    account_circle
                  </span>
                  <span>{signedIn ? 'Private notes' : 'Account & notes'}</span>
                  {signedIn && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-primary shrink-0"
                    />
                  )}
                </button>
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
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
