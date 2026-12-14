import React from 'react';
import { SystemArchitectureSection } from '../components/architecture/SystemArchitectureSection';
import { CarouselShowcaseSection } from '../components/carousel/CarouselShowcaseSection';
import { TelemetrySection } from '../components/charts/TelemetrySection';
import { DemoDashboardSection } from '../components/dashboard/DemoDashboardSection';
import { OperatingCycleSection } from '../components/process/OperatingCycleSection';
import { FeatureBentoSection } from '../components/sections/FeatureBentoSection';
import { HeroSection } from '../components/sections/HeroSection';
import { SensorHubSection } from '../components/sensor-hub/SensorHubSection';
import { ObjectStageSection } from '../components/stage/ObjectStageSection';
import { FeatureSpecId, InfoSheetId, ScrollSectionId } from '../types/strata';

interface LandingPageProps {
  onScrollToSection: (id: ScrollSectionId) => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onScrollToSection,
  onInspectSpec,
  onOpenSheet,
}) => {
  return (
    <>
      <HeroSection
        onExploreSystem={() => onScrollToSection('about')}
        onViewEngineeringDesign={() => onScrollToSection('engineering-design')}
      />
      <FeatureBentoSection
        onInspectSpec={onInspectSpec}
        onExploreTopology={() => onScrollToSection('segregation')}
      />
      <ObjectStageSection />
      <SensorHubSection />
      <CarouselShowcaseSection />
      <OperatingCycleSection />
      <SystemArchitectureSection />
      <DemoDashboardSection />
      <TelemetrySection onOpenSheet={onOpenSheet} />
    </>
  );
};
