import React, { useEffect, useState } from 'react';
import { SystemArchitectureSection } from '../components/architecture/SystemArchitectureSection';
import { CarouselShowcaseSection } from '../components/carousel/CarouselShowcaseSection';
import { TelemetrySection } from '../components/charts/TelemetrySection';
import { EngineeringControlDashboard } from '../components/dashboard/EngineeringControlDashboard';
import { EngineeringDocumentationSection } from '../components/docs/EngineeringDocumentationSection';
import { ComponentLibrarySection } from '../components/library/ComponentLibrarySection';
import { OperatingCycleSection } from '../components/process/OperatingCycleSection';
import { FeatureBentoSection } from '../components/sections/FeatureBentoSection';
import { HeroSection } from '../components/sections/HeroSection';
import { SensorHubSection } from '../components/sensor-hub/SensorHubSection';
import { ObjectStageSection } from '../components/stage/ObjectStageSection';
import { WasteSorterSimProvider } from '../contexts/WasteSorterSimContext';
import { FeatureSpecId, InfoSheetId, ScrollSectionId } from '../types/strata';

interface LandingPageProps {
  navTrigger?: { id: string; seq: number } | null;
  onScrollToSection: (id: ScrollSectionId) => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

type WastePageView = 'all' | 'library' | 'docs';

export const LandingPage: React.FC<LandingPageProps> = ({
  navTrigger,
  onScrollToSection,
  onInspectSpec,
  onOpenSheet,
}) => {
  const [pageView, setPageView] = useState<WastePageView>('all');

  useEffect(() => {
    if (!navTrigger) return;
    if (navTrigger.id === 'component-library') {
      setPageView((prev) => (prev === 'docs' ? 'library' : prev));
    } else if (navTrigger.id === 'engineering-docs') {
      setPageView((prev) => (prev === 'library' ? 'docs' : prev));
    } else {
      setPageView('all');
    }
  }, [navTrigger]);

  const handleOpenView = (view: WastePageView, anchorId?: ScrollSectionId) => {
    setPageView(view);
    if (anchorId) {
      window.requestAnimationFrame(() => {
        onScrollToSection(anchorId);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <WasteSorterSimProvider>
      {/* Clean Dedicated Workspace Switcher Bar for Waste Sorter */}
      <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-secondary-background border border-white/[0.08]">
          {[
            { id: 'all' as const, label: 'Full Overview', icon: 'dashboard' },
            { id: 'library' as const, label: 'CAD Component Library (23)', icon: 'deployed_code' },
            { id: 'docs' as const, label: 'Engineering Docs (WS-01A)', icon: 'description' },
          ].map((tab) => {
            const active = pageView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleOpenView(tab.id)}
                className={`h-8 px-3 rounded-sm font-mono text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#46b980]/55 ${
                  active
                    ? 'bg-[#46b980]/15 border border-[#46b980]/60 text-[#7fe0b2]'
                    : 'text-secondary-text hover:text-primary-text border border-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Keep 3D Viewer mounted at all times so clicking any STL part focuses it instantaneously */}
      <div className={pageView === 'all' ? '' : 'hidden'} aria-hidden={pageView !== 'all'}>
        <HeroSection
          onExploreSystem={() => onScrollToSection('about')}
          onViewEngineeringDesign={() => onScrollToSection('engineering-design')}
        />
        <FeatureBentoSection
          onInspectSpec={onInspectSpec}
          onExploreTopology={() => onScrollToSection('segregation')}
        />
      </div>

      <div className={pageView === 'docs' ? 'hidden' : ''} aria-hidden={pageView === 'docs'}>
        <ObjectStageSection />
      </div>

      <div className={pageView === 'docs' ? 'hidden' : ''} aria-hidden={pageView === 'docs'}>
        <ComponentLibrarySection />
      </div>

      <div className={pageView === 'library' ? 'hidden' : ''} aria-hidden={pageView === 'library'}>
        <EngineeringDocumentationSection />
      </div>

      <div className={pageView === 'all' ? '' : 'hidden'} aria-hidden={pageView !== 'all'}>
        <SensorHubSection />
        <CarouselShowcaseSection />
        <OperatingCycleSection />
        <SystemArchitectureSection />
        <EngineeringControlDashboard />
        <TelemetrySection onOpenSheet={onOpenSheet} />
      </div>
    </WasteSorterSimProvider>
  );
};
