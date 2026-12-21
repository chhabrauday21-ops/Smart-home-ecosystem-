import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import { AirPurifierFooter } from '../components/air-purifier/AirPurifierFooter';
import { ProductMode } from '../context/ProductModeContext';
import {
  AirPurifierNavSectionId,
  FeatureSpecId,
  InfoSheetId,
  NavSectionId,
  ScrollSectionId,
} from '../types/strata';
import {
  STRATA_EASE_ENTER,
  STRATA_EASE_EXIT,
  usePrefersReducedMotion,
} from '../utils/motion';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface PageLayoutProps {
  productMode: ProductMode;
  onChangeProductMode: (mode: ProductMode) => void;
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  activeAirSection: AirPurifierNavSectionId;
  onSelectAirSection: (id: AirPurifierNavSectionId) => void;
  onScrollToSection: (id: ScrollSectionId) => void;
  onOpenComponentLibrary?: () => void;
  onOpenCommand: () => void;
  onOpenNotes: () => void;
  signedIn?: boolean;
  onInspectSpec: (specId: FeatureSpecId) => void;
  onOpenSheet: (sheetId: InfoSheetId) => void;
  wasteSorterContent: React.ReactNode;
  renderAirPurifierContent: (enterKey: number, isActive: boolean) => React.ReactNode;
}

const EXIT_DURATION_SEC = 0.18;
const ENTER_DURATION_SEC = 0.36;

export const PageLayout: React.FC<PageLayoutProps> = ({
  productMode,
  onChangeProductMode,
  activeSection,
  onSelectSection,
  activeAirSection,
  onSelectAirSection,
  onScrollToSection,
  onOpenComponentLibrary,
  onOpenCommand,
  onOpenNotes,
  signedIn = false,
  onInspectSpec,
  onOpenSheet,
  wasteSorterContent,
  renderAirPurifierContent,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const stageControls = useAnimationControls();

  const [displayedMode, setDisplayedMode] = useState<ProductMode>(productMode);
  const [hasMountedWasteSorter, setHasMountedWasteSorter] = useState(
    productMode === 'waste-sorter'
  );
  const [hasMountedAirPurifier, setHasMountedAirPurifier] = useState(
    productMode === 'air-purifier'
  );
  const [airEnterKey, setAirEnterKey] = useState(productMode === 'air-purifier' ? 1 : 0);

  const displayedModeRef = useRef<ProductMode>(productMode);
  const wasteSorterScrollRef = useRef(0);
  const transitionTokenRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    displayedModeRef.current = displayedMode;
  }, [displayedMode]);

  useEffect(() => {
    return () => {
      transitionTokenRef.current += 1;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const current = displayedModeRef.current;
    if (productMode === current) {
      transitionTokenRef.current += 1;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (prefersReducedMotion) {
        stageControls.set({ opacity: 1, y: 0, scale: 1 });
      } else {
        void stageControls.start({
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.22, ease: STRATA_EASE_ENTER },
        });
      }
      return;
    }

    const token = ++transitionTokenRef.current;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // Remember Waste Sorter scroll position before fading it out
    if (current === 'waste-sorter' && typeof window !== 'undefined') {
      wasteSorterScrollRef.current = window.scrollY;
    }

    const commitSwap = (target: ProductMode) => {
      displayedModeRef.current = target;
      if (target === 'waste-sorter') {
        setHasMountedWasteSorter(true);
      } else {
        setHasMountedAirPurifier(true);
        setAirEnterKey((prev) => prev + 1);
      }
      setDisplayedMode(target);

      if (typeof window !== 'undefined') {
        const targetY = target === 'waste-sorter' ? wasteSorterScrollRef.current : 0;
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    };

    if (prefersReducedMotion) {
      stageControls.stop();
      commitSwap(productMode);
      stageControls.set({ opacity: 1, y: 0, scale: 1 });
      return;
    }

    let cancelled = false;

    const runSequence = async () => {
      // Phase 1: Fade outgoing product view out completely before swapping (zero visual overlap)
      await stageControls.start({
        opacity: 0,
        y: -8,
        scale: 0.996,
        transition: { duration: EXIT_DURATION_SEC, ease: STRATA_EASE_EXIT },
      });

      if (cancelled || token !== transitionTokenRef.current) return;

      // Midpoint swap occurs while viewport is at opacity: 0
      commitSwap(productMode);

      // Phase 2: Position incoming view on next frame and smoothly reveal
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (cancelled || token !== transitionTokenRef.current) return;
        stageControls.set({ opacity: 0, y: 12, scale: 0.994 });
        void stageControls.start({
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: ENTER_DURATION_SEC, ease: STRATA_EASE_ENTER },
        });
      });
    };

    void runSequence();

    return () => {
      cancelled = true;
    };
  }, [productMode, prefersReducedMotion, stageControls]);

  const showWasteSorter = displayedMode === 'waste-sorter';
  const showAirPurifier = displayedMode === 'air-purifier';

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-primary-background text-primary-text font-body antialiased flex flex-col transition-[background-color,color] duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-sm focus:bg-primary focus:text-on-primary focus:font-body focus:text-label-lg focus:font-medium focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      <Navbar
        productMode={productMode}
        onChangeProductMode={onChangeProductMode}
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        activeAirSection={activeAirSection}
        onSelectAirSection={onSelectAirSection}
        onOpenCommand={onOpenCommand}
        onOpenNotes={onOpenNotes}
        signedIn={signedIn}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-none">
        {/* Constant-key motion wrapper preserves Waste Sorter DOM & Three.js WebGL state */}
        <motion.div
          initial={{ opacity: 1, y: 0, scale: 1 }}
          animate={stageControls}
          className="flex-1 flex flex-col origin-top"
        >
          {/* Waste Sorter stays mounted once visited to preserve 3D WebGL model & UI state */}
          {hasMountedWasteSorter && (
            <div
              data-product="waste-sorter"
              hidden={!showWasteSorter}
              aria-hidden={!showWasteSorter}
              className={showWasteSorter ? 'flex-1 flex flex-col' : 'hidden'}
            >
              <div className="flex-1">{wasteSorterContent}</div>
              <Footer
                onScrollToSection={onScrollToSection}
                onOpenComponentLibrary={onOpenComponentLibrary}
                onInspectSpec={onInspectSpec}
                onOpenSheet={onOpenSheet}
              />
            </div>
          )}

          {/* Air Purifier stays mounted once visited to prevent WebGL rebuilds & preserve dashboard state; paused via active flag when hidden */}
          {hasMountedAirPurifier && (
            <div
              data-product="air-purifier"
              hidden={!showAirPurifier}
              aria-hidden={!showAirPurifier}
              className={showAirPurifier ? 'flex-1 flex flex-col' : 'hidden'}
            >
              <div className="flex-1">
                {renderAirPurifierContent(airEnterKey, showAirPurifier)}
              </div>
              <AirPurifierFooter
                onSwitchToWasteSorter={() => onChangeProductMode('waste-sorter')}
              />
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
};
