/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AirPurifierPage } from './components/air-purifier/AirPurifierPage';
import { AccountNotesModal } from './components/overlays/AccountNotesModal';
import { CommandPaletteModal } from './components/overlays/CommandPaletteModal';
import { InfoModal } from './components/overlays/InfoModal';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { ProductMode, ProductModeProvider, useProductMode } from './context/ProductModeContext';
import {
  isAirPurifierNavId,
  isWasteSorterNavId,
  scrollToProductSection,
} from './data/navigation';
import { useActiveSection } from './hooks/useActiveSection';
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut';
import { PageLayout } from './layouts/PageLayout';
import { ComponentLibraryPage } from './pages/ComponentLibraryPage';
import { LandingPage } from './pages/LandingPage';
import {
  AirPurifierNavSectionId,
  FeatureSpecId,
  InfoSheetId,
  NavSectionId,
  ScrollSectionId,
} from './types/strata';
import { getScrollBehavior } from './utils/motion';

type WasteRoute = '/' | '/component-library';

function getInitialWasteRoute(): WasteRoute {
  if (typeof window === 'undefined') return '/';
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  return normalized === '/component-library' ? '/component-library' : '/';
}

function AppContent() {
  const { user } = useFirebase();
  const { productMode, setProductMode } = useProductMode();
  const [wasteRoute, setWasteRoute] = useState<WasteRoute>(getInitialWasteRoute);
  const {
    activeSection,
    setActiveSection,
    activeAirSection,
    setActiveAirSection,
    syncToVisibleSection,
  } = useActiveSection(productMode, 'hero');
  const [commandOpen, setCommandOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [activeSpecId, setActiveSpecId] = useState<FeatureSpecId | null>(null);
  const [activeSheetId, setActiveSheetId] = useState<InfoSheetId | null>(null);

  // If a user lands directly on /component-library, ensure Waste Sorter mode is active
  useEffect(() => {
    if (getInitialWasteRoute() === '/component-library' && productMode !== 'waste-sorter') {
      setProductMode('waste-sorter');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Support browser Back / Forward navigation between / and /component-library
  useEffect(() => {
    const handlePopState = () => {
      const next = getInitialWasteRoute();
      setWasteRoute(next);
      if (next === '/component-library') {
        setProductMode('waste-sorter');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setProductMode]);

  const navigateWasteRoute = useCallback(
    (nextRoute: WasteRoute, targetSectionId?: ScrollSectionId) => {
      if (typeof window !== 'undefined') {
        const currentNormalized = window.location.pathname.replace(/\/+$/, '') || '/';
        if (currentNormalized !== nextRoute) {
          window.history.pushState({}, '', nextRoute);
        }
      }
      setWasteRoute(nextRoute);
      if (nextRoute === '/component-library') {
        setActiveSection('component-library');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (targetSectionId) {
        if (isWasteSorterNavId(targetSectionId)) {
          setActiveSection(targetSectionId);
        }
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            scrollToProductSection('waste-sorter', targetSectionId, getScrollBehavior());
          });
        });
      } else {
        setActiveSection('hero');
        window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      }
    },
    [setActiveSection]
  );

  const handleCloseAllOverlays = useCallback(() => {
    setCommandOpen(false);
    setNotesOpen(false);
    setActiveSpecId(null);
    setActiveSheetId(null);
    if (wasteRoute === '/') syncToVisibleSection();
  }, [syncToVisibleSection, wasteRoute]);

  const handleToggleCommand = useCallback(() => {
    setNotesOpen(false);
    setActiveSpecId(null);
    setActiveSheetId(null);
    setCommandOpen((prev) => !prev);
  }, []);

  const handleSwitchProductMode = useCallback(
    (nextMode: ProductMode) => {
      setActiveSpecId(null);
      setActiveSheetId(null);
      setCommandOpen(false);
      if (nextMode === 'air-purifier' && wasteRoute === '/component-library') {
        if (typeof window !== 'undefined') {
          window.history.pushState({}, '', '/');
        }
        setWasteRoute('/');
      }
      setProductMode(nextMode);
    },
    [setProductMode, wasteRoute]
  );

  useKeyboardShortcut({
    onCommandK: handleToggleCommand,
    onEscape: handleCloseAllOverlays,
  });

  const scrollToSection = useCallback(
    (id: ScrollSectionId) => {
      if (productMode !== 'waste-sorter') return;
      if (id === 'component-library') {
        navigateWasteRoute('/component-library');
        return;
      }
      if (wasteRoute !== '/') {
        navigateWasteRoute('/', id);
        return;
      }
      if (isWasteSorterNavId(id)) {
        setActiveSection(id);
      }
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToProductSection('waste-sorter', id, getScrollBehavior());
        });
      });
    },
    [navigateWasteRoute, productMode, setActiveSection, wasteRoute]
  );

  const handleSelectNavSection = useCallback(
    (id: NavSectionId) => {
      if (productMode !== 'waste-sorter') return;
      if (id === 'docs') {
        setActiveSheetId('docs');
        return;
      }
      if (id === 'component-library') {
        navigateWasteRoute('/component-library');
        return;
      }
      if (wasteRoute !== '/') {
        navigateWasteRoute('/', id);
        return;
      }
      setActiveSection(id);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToProductSection('waste-sorter', id, getScrollBehavior());
        });
      });
    },
    [navigateWasteRoute, productMode, setActiveSection, wasteRoute]
  );

  const handleSelectAirSection = useCallback(
    (id: AirPurifierNavSectionId) => {
      if (productMode !== 'air-purifier' || !isAirPurifierNavId(id)) return;
      setActiveAirSection(id);
      window.requestAnimationFrame(() => {
        scrollToProductSection('air-purifier', id, getScrollBehavior());
      });
    },
    [productMode, setActiveAirSection]
  );

  const effectiveActiveSection: NavSectionId =
    wasteRoute === '/component-library' ? 'component-library' : activeSection;

  return (
    <MotionConfig reducedMotion="user">
      <PageLayout
        productMode={productMode}
        onChangeProductMode={handleSwitchProductMode}
        activeSection={effectiveActiveSection}
        onSelectSection={handleSelectNavSection}
        activeAirSection={activeAirSection}
        onSelectAirSection={handleSelectAirSection}
        onScrollToSection={scrollToSection}
        onOpenComponentLibrary={() => navigateWasteRoute('/component-library')}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenNotes={() => setNotesOpen(true)}
        signedIn={Boolean(user)}
        onInspectSpec={(specId) => setActiveSpecId(specId)}
        onOpenSheet={(sheetId) => setActiveSheetId(sheetId)}
        wasteSorterContent={
          wasteRoute === '/component-library' ? (
            <ComponentLibraryPage
              onBackToOverview={() => navigateWasteRoute('/')}
            />
          ) : (
            <LandingPage
              onScrollToSection={scrollToSection}
              onOpenComponentLibrary={() => navigateWasteRoute('/component-library')}
              onInspectSpec={(specId) => setActiveSpecId(specId)}
              onOpenSheet={(sheetId) => setActiveSheetId(sheetId)}
            />
          )
        }
        renderAirPurifierContent={(enterKey, isActive) => (
          <AirPurifierPage
            enterKey={enterKey}
            active={isActive}
            onSwitchToWasteSorter={() => handleSwitchProductMode('waste-sorter')}
          />
        )}
      />

      <CommandPaletteModal
        open={commandOpen}
        productMode={productMode}
        onSwitchMode={handleSwitchProductMode}
        onClose={() => {
          setCommandOpen(false);
          if (wasteRoute === '/') syncToVisibleSection();
        }}
        onSelectSection={handleSelectNavSection}
        onScrollToSection={scrollToSection}
        onInspectSpec={(specId) => setActiveSpecId(specId)}
      />

      <AccountNotesModal
        open={notesOpen}
        onClose={() => {
          setNotesOpen(false);
          syncToVisibleSection();
        }}
      />

      <InfoModal
        specId={activeSpecId}
        sheetId={activeSheetId}
        onClose={() => {
          setActiveSpecId(null);
          setActiveSheetId(null);
          syncToVisibleSection();
        }}
      />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <ProductModeProvider>
          <AppContent />
        </ProductModeProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
