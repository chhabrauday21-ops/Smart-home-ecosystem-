import React from 'react';
import { EngineeringDevelopmentSection } from '../components/development/EngineeringDevelopmentSection';
import { EngineeringDocumentationSection } from '../components/docs/EngineeringDocumentationSection';
import { FeatureBentoSection } from '../components/sections/FeatureBentoSection';
import { HeroSection } from '../components/sections/HeroSection';
import { SensorHubSection } from '../components/sensor-hub/SensorHubSection';
import { TechnicalSpecificationsSection } from '../components/specs/TechnicalSpecificationsSection';
import { SimpleCadViewerSection } from '../components/stage/SimpleCadViewerSection';
import { Button } from '../components/ui/Button';
import { HeadingReveal, RevealBlock } from '../components/ui/MotionPrimitives';
import { FeatureSpecId, InfoSheetId, ScrollSectionId } from '../types/strata';

interface LandingPageProps {
  onScrollToSection: (id: ScrollSectionId) => void;
  onOpenComponentLibrary: () => void;
  onInspectSpec: (specId: FeatureSpecId) => void;
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onScrollToSection,
  onOpenComponentLibrary,
  onInspectSpec,
  onOpenSheet,
}) => {
  return (
    <div className="w-full">
      {/* 1. Intro / Hero */}
      <HeroSection
        onExploreSystem={() => onScrollToSection('platform')}
        onViewEngineeringDesign={() => onScrollToSection('specifications')}
      />

      {/* 2. Simplified Interactive 3D CAD Viewer */}
      <SimpleCadViewerSection onOpenComponentLibrary={onOpenComponentLibrary} />

      {/* 3. Retained Overview & Technical Content */}
      <FeatureBentoSection
        onInspectSpec={onInspectSpec}
        onExploreTopology={() => onScrollToSection('specifications')}
      />

      <SensorHubSection />

      <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8">
        <TechnicalSpecificationsSection />
      </div>

      {/* 4. Engineering Development & Design Maturity and Roadmap (preserved) */}
      <div className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pb-unit-8 md:pb-unit-12">
        <EngineeringDevelopmentSection onOpenSheet={onOpenSheet} />
      </div>

      {/* 5. Engineering Documentation (streamlined to real working docs & downloads) */}
      <EngineeringDocumentationSection />

      {/* 6. Project Information (preserved) */}
      <section
        aria-label="Project information"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-4 pb-unit-12 md:pb-unit-16 lg:pb-unit-24"
      >
        <RevealBlock delay={0.08}>
          <article
            id="project-info"
            className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-5 sm:p-unit-6 lg:p-unit-8 flex flex-col lg:flex-row lg:items-center justify-between gap-unit-5 lg:gap-unit-6 scroll-mt-20"
          >
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                Project Information · Document Registry
              </span>
              <HeadingReveal delay={0.06} yOffset={8}>
                <h3 className="font-headline text-title-lg text-primary-text">
                  Verified Mechanical CAD Record — 23 Unique Components
                </h3>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Verified mechanical record for the Hexagonal Waste Separator System covering exact CAD dimensions (450 × 250 × 216.51 mm), four-bin layout (84° arc), and top-mounted compound gear train. Materials, electronics, sensors, and bin categories are unverified.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-unit-3 shrink-0">
              <div className="px-unit-4 py-2.5 rounded-sm bg-primary-background border border-white/[0.08]">
                <span className="font-mono text-label-sm text-secondary-text block">DRAWING ID</span>
                <span className="font-mono text-title-md text-primary-text">WS-01A</span>
              </div>
              <Button
                variant="secondary"
                onClick={() => onOpenSheet('docs')}
                className="h-11 px-unit-4 text-label-lg border-white/[0.12] hover:!border-primary/45"
              >
                <span>Blueprint summary</span>
              </Button>
            </div>
          </article>
        </RevealBlock>
      </section>
    </div>
  );
};
