import React from 'react';
import { motion } from 'motion/react';
import { FeatureSpecId, InfoSheetId, NavSectionId, ScrollSectionId } from '../types/strata';
import { STRATA_EASE_ENTER } from '../utils/motion';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface PageLayoutProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  onScrollToSection: (id: ScrollSectionId) => void;
  onOpenCommand: () => void;
  onOpenAccess: () => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
  onOpenSheet: (sheetId: InfoSheetId) => void;
  children: React.ReactNode;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  activeSection,
  onSelectSection,
  onScrollToSection,
  onOpenCommand,
  onOpenAccess,
  onInspectSpec,
  onOpenSheet,
  children,
}) => {
  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-primary-background text-primary-text font-body antialiased flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-sm focus:bg-primary focus:text-on-primary focus:font-body focus:text-label-lg focus:font-medium focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      <Navbar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        onOpenCommand={onOpenCommand}
        onOpenAccess={onOpenAccess}
      />

      <motion.main
        id="main-content"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28, ease: STRATA_EASE_ENTER }}
      >
        {children}
      </motion.main>

      <Footer
        onScrollToSection={onScrollToSection}
        onInspectSpec={onInspectSpec}
        onOpenSheet={onOpenSheet}
      />
    </div>
  );
};
