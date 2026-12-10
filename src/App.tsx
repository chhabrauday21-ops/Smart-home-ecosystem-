/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AccessRequestModal } from './components/overlays/AccessRequestModal';
import { CommandPaletteModal } from './components/overlays/CommandPaletteModal';
import { InfoModal } from './components/overlays/InfoModal';
import { CustomCursorMount } from './components/cursor/CustomCursorMount';
import { useActiveSection } from './hooks/useActiveSection';
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut';
import { PageLayout } from './layouts/PageLayout';
import { LandingPage } from './pages/LandingPage';
import { FeatureSpecId, InfoSheetId, NavSectionId, ScrollSectionId } from './types/strata';
import { getScrollBehavior } from './utils/motion';

export default function App() {
  const { activeSection, setActiveSection, syncToVisibleSection } = useActiveSection('architecture');
  const [commandOpen, setCommandOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [activeSpecId, setActiveSpecId] = useState<FeatureSpecId | null>(null);
  const [activeSheetId, setActiveSheetId] = useState<InfoSheetId | null>(null);

  const handleCloseAllOverlays = useCallback(() => {
    setCommandOpen(false);
    setAccessOpen(false);
    setActiveSpecId(null);
    setActiveSheetId(null);
    syncToVisibleSection();
  }, [syncToVisibleSection]);

  const handleToggleCommand = useCallback(() => {
    setAccessOpen(false);
    setActiveSpecId(null);
    setActiveSheetId(null);
    setCommandOpen((prev) => !prev);
  }, []);

  useKeyboardShortcut({
    onCommandK: handleToggleCommand,
    onEscape: handleCloseAllOverlays,
  });

  const scrollToSection = useCallback(
    (id: ScrollSectionId) => {
      setActiveSection(id);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
        }
      });
    },
    [setActiveSection]
  );

  const handleSelectNavSection = (id: NavSectionId) => {
    setActiveSection(id);
    if (id === 'pricing') {
      setActiveSheetId('pricing');
      return;
    }
    if (id === 'docs') {
      setActiveSheetId('docs');
      return;
    }
    scrollToSection(id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <PageLayout
        activeSection={activeSection}
        onSelectSection={handleSelectNavSection}
        onScrollToSection={scrollToSection}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenAccess={() => setAccessOpen(true)}
        onInspectSpec={(specId) => setActiveSpecId(specId)}
        onOpenSheet={(sheetId) => setActiveSheetId(sheetId)}
      >
        <LandingPage
          onDeployCluster={() => setAccessOpen(true)}
          onScrollToSection={scrollToSection}
          onInspectSpec={(specId) => setActiveSpecId(specId)}
        />
      </PageLayout>

      <CommandPaletteModal
        open={commandOpen}
        onClose={() => {
          setCommandOpen(false);
          syncToVisibleSection();
        }}
        onSelectSection={handleSelectNavSection}
        onOpenAccess={() => setAccessOpen(true)}
        onInspectSpec={(specId) => setActiveSpecId(specId)}
      />

      <AccessRequestModal
        open={accessOpen}
        onClose={() => {
          setAccessOpen(false);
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
        onDeployCluster={() => setAccessOpen(true)}
      />

      <CustomCursorMount />
    </MotionConfig>
  );
}
