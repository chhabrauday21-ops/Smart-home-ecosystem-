import React from 'react';
import { TelemetrySection } from '../components/charts/TelemetrySection';
import { FeatureBentoSection } from '../components/sections/FeatureBentoSection';
import { HeroSection } from '../components/sections/HeroSection';
import { ObjectStageSection } from '../components/stage/ObjectStageSection';
import { FeatureSpecId, ScrollSectionId } from '../types/strata';

interface LandingPageProps {
  onDeployCluster: () => void;
  onScrollToSection: (id: ScrollSectionId) => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onDeployCluster,
  onScrollToSection,
  onInspectSpec,
}) => {
  return (
    <>
      <HeroSection
        onDeployCluster={onDeployCluster}
        onReadArchitecture={() => onScrollToSection('architecture')}
      />
      <FeatureBentoSection
        onInspectSpec={onInspectSpec}
        onExploreTopology={() => onScrollToSection('telemetry')}
      />
      <ObjectStageSection />
      <TelemetrySection />
    </>
  );
};
