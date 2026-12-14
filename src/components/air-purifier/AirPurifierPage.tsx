import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  Box,
  Layers,
  Shield,
  SlidersHorizontal,
  Wind,
} from 'lucide-react';
import aerovexHeroImg from '../../assets/images/aerovex_ap01_hero_1797223900938.jpg';
import aerovexExplodedImg from '../../assets/images/aerovex_ap01_exploded_1797223900785.jpg';
import { Button } from '../ui/Button';
import { RevealBlock } from '../ui/MotionPrimitives';
import { ResilientImage } from '../ui/ResilientImage';
import { AirflowBackdrop } from './AirflowBackdrop';
import { AerovexControlPreview } from './AerovexControlPreview';
import { AerovexViewerSection } from './AerovexViewerSection';
import {
  AEROVEX_DISCLAIMER,
  AEROVEX_FEATURE_CARDS,
  AEROVEX_FILTRATION_STAGES,
  AEROVEX_HERO_HIGHLIGHTS,
  AEROVEX_IDENTITY,
  AEROVEX_OPERATING_MODES,
  AEROVEX_SPEC_ROWS,
  AEROVEX_WORKING_PROCESS,
  AerovexFeatureCard,
  AerovexOperatingModeId,
} from '../../data/airPurifierData';
import { scrollToProductSection } from '../../data/navigation';
import {
  getScrollBehavior,
  STRATA_EASE_ENTER,
  usePrefersReducedMotion,
} from '../../utils/motion';
import { AirPurifierNavSectionId } from '../../types/strata';

interface AirPurifierPageProps {
  enterKey?: number;
  onSwitchToWasteSorter: () => void;
}

const FEATURE_ICON_MAP: Record<AerovexFeatureCard['icon'], React.ReactNode> = {
  layers: <Layers size={18} strokeWidth={1.75} aria-hidden="true" />,
  sliders: <SlidersHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />,
  wind: <Wind size={18} strokeWidth={1.75} aria-hidden="true" />,
  shield: <Shield size={18} strokeWidth={1.75} aria-hidden="true" />,
};

function scrollToAirSection(id: AirPurifierNavSectionId) {
  scrollToProductSection('air-purifier', id, getScrollBehavior());
}

export const AirPurifierPage: React.FC<AirPurifierPageProps> = ({
  enterKey = 0,
  onSwitchToWasteSorter,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [operatingMode, setOperatingMode] = useState<AerovexOperatingModeId>('auto');
  const [fanLevel, setFanLevel] = useState<1 | 2 | 3>(2);

  const handleSelectMode = (nextMode: AerovexOperatingModeId) => {
    setOperatingMode(nextMode);
    const meta = AEROVEX_OPERATING_MODES.find((m) => m.id === nextMode);
    if (meta) {
      setFanLevel(meta.defaultFanLevel);
    }
  };

  const handleSelectFanLevel = (level: 1 | 2 | 3) => {
    setOperatingMode('manual');
    setFanLevel(level);
  };

  const heroInitial = (y: number, scale?: number) =>
    prefersReducedMotion
      ? { opacity: 1, y: 0, ...(scale !== undefined ? { scale: 1 } : {}) }
      : { opacity: 0, y, ...(scale !== undefined ? { scale } : {}) };

  const heroTransition = (delay: number, duration = 0.48) =>
    prefersReducedMotion
      ? { duration: 0 }
      : { duration, delay, ease: STRATA_EASE_ENTER };

  return (
    <div className="air-canvas text-primary-text transition-colors duration-300 overflow-x-clip">
      {/* 01 · Overview */}
      <section
        id="ap-overview"
        aria-label="AEROVEX AP-01 overview"
        className="relative border-b border-[var(--ap-hairline)]"
      >
        <AirflowBackdrop className="opacity-80" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[min(780px,120vw)] h-[360px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(47,142,255,0.16),rgba(34,211,238,0.05)_48%,transparent_75%)] blur-2xl"
        />

        <div className="relative max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-12 md:pt-unit-16 pb-unit-12 md:pb-unit-16">
          {/* Mandatory Concept Disclaimer Strip */}
          <motion.div
            key={`ap-hero-disclaimer-${enterKey}`}
            initial={heroInitial(6)}
            animate={{ opacity: 1, y: 0 }}
            transition={heroTransition(0.01, 0.36)}
            className="mb-unit-6 md:mb-unit-8 border-l-2 border-[var(--ap-cyan)] pl-unit-3 py-1"
            role="note"
            aria-label="Concept model notice"
          >
            <p className="font-mono text-[11px] sm:text-label-sm tracking-[0.06em] text-[var(--ap-ice)]/95">
              {AEROVEX_DISCLAIMER}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-8 lg:gap-unit-12 items-center">
            <div
              key={`ap-hero-copy-${enterKey}`}
              className="lg:col-span-7 space-y-unit-5 md:space-y-unit-6"
            >
              <motion.div
                initial={heroInitial(8)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.04, 0.4)}
                className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-label-sm"
              >
                <span className="air-gradient-accent">
                  {AEROVEX_IDENTITY.brand}
                </span>
                <span className="text-secondary-text" aria-hidden="true">
                  ·
                </span>
                <span className="text-secondary-text tabular-nums">
                  Model {AEROVEX_IDENTITY.modelNumber}
                </span>
                <span className="text-secondary-text" aria-hidden="true">
                  ·
                </span>
                <span className="text-secondary-text">
                  {AEROVEX_IDENTITY.productType}
                </span>
              </motion.div>

              <motion.div
                initial={heroInitial(12)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.09, 0.52)}
                className="space-y-unit-2"
              >
                <h1 className="font-headline text-display-lg-mobile md:text-display-lg air-gradient-text text-balance">
                  {AEROVEX_IDENTITY.productName}
                </h1>
                <p className="font-headline text-title-lg text-[var(--ap-ice)]/90 font-normal">
                  {AEROVEX_IDENTITY.designCategory}
                </p>
              </motion.div>

              <motion.p
                initial={heroInitial(10)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.14, 0.48)}
                className="font-body text-body-lg text-secondary-text max-w-[58ch] leading-relaxed"
              >
                {AEROVEX_IDENTITY.positioning} Combining a matte black and graphite cylindrical enclosure with electric-blue cyan illumination, a conceptual three-stage filtration stack, and a {AEROVEX_IDENTITY.controlInterface.toLowerCase()} offering {AEROVEX_IDENTITY.operatingModesLabel} modes.
              </motion.p>

              <motion.div
                initial={heroInitial(8)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.19, 0.44)}
                className="pt-unit-1 flex flex-wrap items-center gap-unit-3"
              >
                <Button
                  variant="primary"
                  onClick={() => scrollToAirSection('ap-product-design')}
                  className="h-11 px-unit-5 text-label-lg whitespace-nowrap shrink-0 w-full sm:w-auto"
                >
                  <Box size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span>Explore product design</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => scrollToAirSection('ap-specifications')}
                  className="h-11 px-unit-5 text-label-lg whitespace-nowrap shrink-0 w-full sm:w-auto"
                >
                  <span>Sample specifications</span>
                  <ArrowDown size={15} strokeWidth={2} aria-hidden="true" />
                </Button>
              </motion.div>

              <motion.div
                initial={heroInitial(6)}
                animate={{ opacity: 1, y: 0 }}
                transition={heroTransition(0.24, 0.44)}
                className="pt-unit-4 space-y-unit-4 max-w-xl"
              >
                <div className="air-accent-rule-left" aria-hidden="true" />
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-unit-4 sm:gap-unit-5">
                  {AEROVEX_HERO_HIGHLIGHTS.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <dt className="font-mono text-[11px] text-secondary-text">
                        {item.label}
                      </dt>
                      <dd className="font-headline text-title-md text-primary-text tabular-nums">
                        {item.value}
                      </dd>
                      <dd className="font-mono text-[10px] text-[var(--ap-cyan)]/80">
                        {item.note}
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </div>

            {/* Hero Studio Concept Render */}
            <motion.div
              key={`ap-hero-visual-${enterKey}`}
              initial={heroInitial(14, 0.985)}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={heroTransition(0.11, 0.56)}
              className="lg:col-span-5"
            >
              <div className="air-panel air-panel-edge rounded-xl overflow-hidden max-w-[460px] mx-auto lg:max-w-none flex flex-col">
                <div
                  aria-hidden="true"
                  className="air-accent-rule absolute top-0 left-0 right-0 z-10 opacity-85"
                />
                <div className="relative aspect-square w-full bg-[#04070D]">
                  <ResilientImage
                    src={aerovexHeroImg}
                    alt="AEROVEX AP-01 concept smart air purifier in matte black and graphite with glowing electric-blue cyan crown ring"
                    fallbackLabel="AEROVEX // AP-01"
                    className="w-full h-full object-cover"
                    loading="eager"
                    fetchPriority="high"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050911]/90 via-[#050911]/30 to-transparent"
                  />
                </div>
                <div className="px-unit-4 sm:px-unit-5 py-unit-3 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.88)] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-[var(--ap-ice)]/90 tabular-nums">
                    AEROVEX AP-01 · Concept Render
                  </span>
                  <span className="text-secondary-text">
                    Illustrative only
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 02 · Product Design & Feature Cards */}
      <section
        id="ap-product-design"
        aria-label="AEROVEX AP-01 product design and key features"
        className="relative max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-12 md:pt-unit-16 pb-unit-8 md:pb-unit-12 space-y-unit-8 md:space-y-unit-12"
      >
        <RevealBlock yOffset={12}>
          <AerovexViewerSection
            mode={operatingMode}
            fanLevel={fanLevel}
            onSelectMode={handleSelectMode}
          />
        </RevealBlock>

        <RevealBlock yOffset={12}>
          <div className="air-panel rounded-xl overflow-hidden">
            <div
              aria-hidden="true"
              className="air-accent-rule absolute top-0 left-0 right-0 opacity-85"
            />

            <div className="px-unit-5 sm:px-unit-8 py-unit-5 border-b border-[var(--ap-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="font-mono text-label-sm air-gradient-accent block">
                  Companion Concept Illustration
                </span>
                <h3 className="font-headline text-title-lg text-primary-text">
                  Exploded Concept Architecture
                </h3>
              </div>
              <span className="font-mono text-[11px] text-secondary-text">
                Concept illustration · Not final CAD
              </span>
            </div>

            <div className="relative aspect-[16/9] w-full bg-[#04070D]">
              <ResilientImage
                src={aerovexExplodedImg}
                alt="Exploded isometric concept illustration of AEROVEX AP-01 showing outer perforated graphite enclosure, conceptual Pre-filter mesh, pleated HEPA-type filter, Activated Carbon filter, lower fan base, and illuminated cyan top crown"
                fallbackLabel="AEROVEX // AP-01"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="px-unit-5 sm:px-unit-8 py-unit-4 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.72)] flex flex-col md:flex-row md:items-center justify-between gap-2">
              <p className="font-body text-body-md text-secondary-text">
                Visualizes the proposed stacked enclosure separating the outer intake shell, three conceptual filter layers, drive base, and top control bezel.
              </p>
              <span className="font-mono text-[10px] sm:text-[11px] text-[var(--ap-cyan)]/90 shrink-0">
                {AEROVEX_DISCLAIMER}
              </span>
            </div>
          </div>
        </RevealBlock>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-4 sm:gap-unit-5">
          {AEROVEX_FEATURE_CARDS.map((card, idx) => (
            <RevealBlock key={card.index} delay={idx * 0.05} yOffset={10}>
              <article className="air-panel air-panel-edge rounded-xl p-unit-5 sm:p-unit-6 h-full flex flex-col justify-between gap-unit-4">
                <div className="space-y-unit-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg border border-[var(--ap-hairline-strong)] bg-[rgba(10,18,30,0.85)] flex items-center justify-center text-[var(--ap-cyan)]">
                      {FEATURE_ICON_MAP[card.icon]}
                    </div>
                    <span className="font-mono text-[11px] text-secondary-text tabular-nums">
                      {card.index} · {card.category}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-lg text-primary-text">
                    {card.title}
                  </h3>
                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="air-accent-rule-left w-24 opacity-70" aria-hidden="true" />
              </article>
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* 03 · Technology & Conceptual Controls */}
      <section
        id="ap-technology"
        aria-label="AEROVEX AP-01 conceptual filtration and digital control panel"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
          <RevealBlock yOffset={10} className="lg:col-span-7">
            <div className="air-panel rounded-xl overflow-hidden h-full flex flex-col">
              <div className="px-unit-5 sm:px-unit-8 pt-unit-6 pb-unit-5 border-b border-[var(--ap-hairline)] space-y-unit-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm">
                  <span className="air-gradient-accent">03 · Technology</span>
                  <span className="text-secondary-text" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-secondary-text">
                    Conceptual filtration stack
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-primary-text text-balance">
                  Three-Stage Filtration Concept
                </h2>
                <p className="font-body text-body-md text-secondary-text max-w-[58ch] leading-relaxed">
                  Conceptual air treatment architecture pairing three sequential filter stages with a top-mounted digital status display. These stages are demonstration placeholders and have not been lab-tested or certified.
                </p>
              </div>

              <ol className="divide-y divide-[var(--ap-hairline)] flex-1">
                {AEROVEX_FILTRATION_STAGES.map((item) => (
                  <li
                    key={item.stage}
                    className="px-unit-5 sm:px-unit-8 py-unit-5 flex flex-col sm:flex-row sm:items-start gap-unit-3 sm:gap-unit-5"
                  >
                    <span className="font-mono text-label-lg air-gradient-accent tabular-nums shrink-0 sm:w-8">
                      {item.stage}
                    </span>
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-headline text-title-md text-primary-text">
                          {item.name}
                        </h3>
                        <span className="font-mono text-[11px] text-secondary-text">
                          {item.note}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-secondary-text leading-relaxed">
                        {item.role}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="px-unit-5 sm:px-unit-8 py-unit-4 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.68)] font-mono text-[11px] text-secondary-text flex flex-wrap items-center justify-between gap-2">
                <span>Display: {AEROVEX_IDENTITY.display}</span>
                <span>Modes: {AEROVEX_IDENTITY.operatingModesLabel}</span>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.06} yOffset={10} className="lg:col-span-5">
            <AerovexControlPreview
              mode={operatingMode}
              fanLevel={fanLevel}
              onSelectMode={handleSelectMode}
              onSelectFanLevel={handleSelectFanLevel}
            />
          </RevealBlock>
        </div>
      </section>

      {/* 04 · Working Process */}
      <section
        id="ap-working-process"
        aria-label="AEROVEX AP-01 conceptual working process"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12"
      >
        <RevealBlock yOffset={10}>
          <div className="air-panel rounded-xl overflow-hidden">
            <div className="px-unit-5 sm:px-unit-8 py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="space-y-unit-2">
                <span className="font-mono text-label-sm air-gradient-accent block">
                  04 · Working Process
                </span>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Conceptual Airflow Sequence
                </h2>
              </div>
              <span className="font-mono text-[11px] text-secondary-text">
                Illustrative operating cycle · Not validated
              </span>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--ap-hairline)]">
              {AEROVEX_WORKING_PROCESS.map((item, idx) => (
                <li
                  key={item.step}
                  className={`p-unit-5 sm:p-unit-6 space-y-unit-3 ${
                    idx >= 2 ? 'sm:border-t sm:border-[var(--ap-hairline)] lg:border-t-0' : ''
                  } ${
                    idx % 2 === 1 ? 'sm:border-l sm:border-[var(--ap-hairline)] lg:border-l-0' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-label-sm air-gradient-accent tabular-nums">
                      Step {item.step}
                    </span>
                    <span className="air-accent-rule-left flex-1 opacity-55" aria-hidden="true" />
                  </div>
                  <h3 className="font-headline text-title-md text-primary-text">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </RevealBlock>
      </section>

      {/* 05 · Technical Specifications Table */}
      <section
        id="ap-specifications"
        aria-label="AEROVEX AP-01 sample technical specifications"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12"
      >
        <RevealBlock yOffset={10}>
          <div className="air-panel air-panel-edge rounded-xl overflow-hidden">
            <div
              aria-hidden="true"
              className="air-accent-rule absolute top-0 left-0 right-0 opacity-85"
            />

            <div className="px-unit-5 sm:px-unit-8 py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-unit-2">
                <span className="font-mono text-label-sm air-gradient-accent block">
                  05 · Specifications
                </span>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Sample Technical Specification Table
                </h2>
                <p className="font-body text-body-md text-secondary-text max-w-[64ch] leading-relaxed">
                  All values below are fictional placeholders created solely for website demonstration. They are not tested, certified, verified, or final product specifications.
                </p>
              </div>
              <div
                role="note"
                className="border-l-2 border-[var(--ap-cyan)] pl-unit-3 py-1 shrink-0"
              >
                <span className="font-mono text-[11px] tracking-[0.06em] text-[var(--ap-ice)] block">
                  {AEROVEX_DISCLAIMER}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--ap-hairline-strong)] bg-[rgba(5,9,17,0.75)] font-mono text-[11px] text-secondary-text">
                    <th scope="col" className="py-unit-3 px-unit-5 sm:px-unit-8 font-normal w-[36%]">
                      Parameter
                    </th>
                    <th scope="col" className="py-unit-3 px-unit-4 font-normal w-[42%]">
                      Sample Value
                    </th>
                    <th scope="col" className="py-unit-3 px-unit-5 sm:px-unit-8 font-normal w-[22%] text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ap-hairline)]">
                  {AEROVEX_SPEC_ROWS.map((row) => (
                    <tr
                      key={row.parameter}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <th
                        scope="row"
                        className="py-3.5 px-unit-5 sm:px-unit-8 font-body text-body-md font-normal text-secondary-text"
                      >
                        {row.parameter}
                      </th>
                      <td
                        className={`py-3.5 px-unit-4 font-body text-body-md text-[var(--ap-ice)] ${
                          row.tabular ? 'tabular-nums font-mono text-[13px]' : ''
                        }`}
                      >
                        {row.value}
                      </td>
                      <td className="py-3.5 px-unit-5 sm:px-unit-8 font-mono text-[11px] text-[var(--ap-cyan)]/85 text-right whitespace-nowrap">
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-unit-5 sm:px-unit-8 py-unit-4 border-t border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.65)] font-mono text-[11px] text-secondary-text">
              Notice: {AEROVEX_IDENTITY.productName} ({AEROVEX_IDENTITY.brand}) is a conceptual demonstration model. Actual engineering specs, dimensions, electrical ratings, and test results are not yet supplied.
            </div>
          </div>
        </RevealBlock>
      </section>

      {/* Quiet Mode Return Strip */}
      <section
        aria-label="Switch back to Waste Sorter"
        className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin pt-unit-6 pb-unit-12 md:pb-unit-16"
      >
        <div className="air-panel air-panel-edge rounded-xl p-unit-5 sm:p-unit-6 flex flex-col sm:flex-row sm:items-center justify-between gap-unit-4">
          <div className="space-y-1">
            <span className="font-mono text-label-sm text-secondary-text block">
              Product Mode 01
            </span>
            <p className="font-headline text-title-md text-primary-text">
              Hexagonal Waste Separator System (WS-01A)
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={onSwitchToWasteSorter}
            className="h-10 px-unit-4 text-label-lg shrink-0 whitespace-nowrap"
          >
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>Back to Waste Sorter</span>
          </Button>
        </div>
      </section>
    </div>
  );
};
