/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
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
import { LandingPage } from './pages/LandingPage';
import {
  AirPurifierNavSectionId,
  FeatureSpecId,
  InfoSheetId,
  NavSectionId,
  ScrollSectionId,
} from './types/strata';
import { getScrollBehavior } from './utils/motion';

function AppContent() {
  const { user } = useFirebase();
  const { productMode, setProductMode } = useProductMode();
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
  const [navTrigger, setNavTrigger] = useState<{ id: string; seq: number } | null>(null);

  const handleCloseAllOverlays = useCallback(() => {
    setCommandOpen(false);
    setNotesOpen(false);
    setActiveSpecId(null);
    setActiveSheetId(null);
    syncToVisibleSection();
  }, [syncToVisibleSection]);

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
      setProductMode(nextMode);
    },
    [setProductMode]
  );

  useKeyboardShortcut({
    onCommandK: handleToggleCommand,
    onEscape: handleCloseAllOverlays,
  });

  const scrollToSection = useCallback(
    (id: ScrollSectionId) => {
      if (productMode !== 'waste-sorter') return;
      if (isWasteSorterNavId(id)) {
        setActiveSection(id);
      }
      setNavTrigger((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToProductSection('waste-sorter', id, getScrollBehavior());
        });
      });
    },
    [productMode, setActiveSection]
  );

  const handleSelectNavSection = useCallback(
    (id: NavSectionId) => {
      if (productMode !== 'waste-sorter') return;
      setActiveSection(id);
      if (id === 'docs') {
        setActiveSheetId('docs');
        return;
      }
      setNavTrigger((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToProductSection('waste-sorter', id, getScrollBehavior());
        });
      });
    },
    [productMode, setActiveSection]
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

  return (
    <MotionConfig reducedMotion="user">
      <PageLayout
        productMode={productMode}
        onChangeProductMode={handleSwitchProductMode}
        activeSection={activeSection}
        onSelectSection={handleSelectNavSection}
        activeAirSection={activeAirSection}
        onSelectAirSection={handleSelectAirSection}
        onScrollToSection={scrollToSection}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenNotes={() => setNotesOpen(true)}
        signedIn={Boolean(user)}
        onInspectSpec={(specId) => setActiveSpecId(specId)}
        onOpenSheet={(sheetId) => setActiveSheetId(sheetId)}
        wasteSorterContent={
          <LandingPage
            navTrigger={navTrigger}
            onScrollToSection={scrollToSection}
            onInspectSpec={(specId) => setActiveSpecId(specId)}
            onOpenSheet={(sheetId) => setActiveSheetId(sheetId)}
          />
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
          syncToVisibleSection();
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
