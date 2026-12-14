import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { STRATA_EASE_ENTER, useIsMobileViewport } from '../../utils/motion';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import { OPERATING_CYCLE_STEPS } from './operatingCycleData';

export const OperatingCycleSection: React.FC = () => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const isMobile = useIsMobileViewport();

  const currentStep = OPERATING_CYCLE_STEPS[stepIndex];
  const totalSteps = OPERATING_CYCLE_STEPS.length;
  const progressFraction = (stepIndex + 1) / totalSteps;

  useEffect(() => {
    if (!isPlaying) return;
    const timerId = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);
    return () => window.clearInterval(timerId);
  }, [isPlaying, totalSteps]);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  }, [totalSteps]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (prev) return false;
      setStepIndex((curr) => (curr >= totalSteps - 1 ? 0 : curr));
      return true;
    });
  }, [totalSteps]);

  const handleSelectStep = useCallback((idx: number) => {
    setIsPlaying(false);
    setStepIndex(idx);
  }, []);

  const hasHighlight = (
    id: 'input' | 'hub' | 'sensors' | 'laptop' | 'drive' | 'trapdoor' | 'bin',
  ) => currentStep.highlightIds.includes(id);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev],
  );

  // Synchronized waste item vertical & horizontal position inside SVG schematic
  const itemPos =
    stepIndex === 0
      ? { x: 255, y: 66, scale: 1 } // Step 01: Entering top funnel port
      : stepIndex >= 1 && stepIndex <= 4
        ? { x: 255, y: 274, scale: 1 } // Steps 02-05: Resting on closed holding gate
        : stepIndex === 5
          ? { x: 255, y: 318, scale: 1 } // Step 06: Gate pivots open, item begins drop
          : { x: 255, y: 404, scale: 0.96 }; // Step 07: Landed inside aligned PVC bin

  const gateOpen = stepIndex >= 5;
  const carouselOffsetX = stepIndex >= 4 ? 0 : 28; // Shifts target compartment cleanly into drop center on Step 05+

  return (
    <section
      id="operating-cycle"
      onKeyDown={handleKeyDown}
      aria-label="Conceptual operating cycle step-by-step demonstration"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Header & Complete-Process Playback Controls */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                07 · WORKING PROCESS · CONCEPTUAL OPERATING SEQUENCE
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Seven-Stage Segregation Operating Cycle
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Step through the intended end-to-end sorting cycle from circular waste drop and fixed-hub acquisition to laptop AI classification, carousel indexing, and controlled release.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-unit-2 shrink-0">
              <button
                type="button"
                aria-pressed={isPlaying}
                onClick={handleTogglePlay}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md border font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  isPlaying
                    ? 'bg-primary text-primary-background border-primary font-medium'
                    : 'bg-elevated-surface text-primary-text border-white/[0.12] hover:border-primary/50'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isPlaying ? 'pause' : stepIndex === totalSteps - 1 ? 'replay' : 'play_arrow'}
                </span>
                <span>
                  {isPlaying
                    ? 'Pause Playback'
                    : stepIndex === totalSteps - 1
                      ? 'Replay Cycle'
                      : 'Play Full Cycle'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrev}
                disabled={stepIndex === 0}
                aria-label="Previous operating step"
                className="inline-flex items-center justify-center gap-1 h-10 px-3.5 rounded-md border border-white/[0.12] bg-elevated-surface text-primary-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  arrow_back
                </span>
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={stepIndex === totalSteps - 1}
                aria-label="Next operating step"
                className="inline-flex items-center justify-center gap-1 h-10 px-3.5 rounded-md border border-white/[0.12] bg-elevated-surface text-primary-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span>Next</span>
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </header>

          {/* 7-Step Progress Bar & Selectable Sequence Rail */}
          <div className="space-y-unit-3">
            <div className="flex items-center justify-between font-mono text-label-sm">
              <span className="text-primary tabular-nums">
                {currentStep.indexLabel} / 0{totalSteps} · {currentStep.title}
              </span>
              <span className="text-secondary-text tabular-nums">
                {Math.round(progressFraction * 100)}% Sequence
              </span>
            </div>

            <div
              className="h-1.5 w-full rounded-full bg-primary-background border border-white/[0.06] overflow-hidden"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={totalSteps}
              aria-valuenow={currentStep.stepNumber}
              aria-label="Operating cycle step progress"
            >
              <div
                className="h-full w-full bg-primary origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `scaleX(${progressFraction})` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {OPERATING_CYCLE_STEPS.map((step, idx) => {
                const isCurrent = idx === stepIndex;
                const isPast = idx < stepIndex;
                return (
                  <button
                    key={step.indexLabel}
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => handleSelectStep(idx)}
                    className={`text-left px-3 py-2 rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                      isCurrent
                        ? 'bg-primary/[0.1] border-primary/60'
                        : isPast
                          ? 'bg-elevated-surface/70 border-primary/25 hover:border-primary/45'
                          : 'bg-primary-background/70 border-white/[0.08] hover:border-white/[0.2]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] tabular-nums block ${
                        isCurrent || isPast ? 'text-primary' : 'text-secondary-text'
                      }`}
                    >
                      0{step.stepNumber}
                    </span>
                    <span
                      className={`font-mono text-[11px] block truncate ${
                        isCurrent ? 'text-primary-text font-medium' : 'text-secondary-text'
                      }`}
                    >
                      {step.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 12-Column Synchronized Machine Schematic + Individual Step Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
            {/* Left 7 Cols: Synchronized WS-01A Machine & Laptop Flow Diagram */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="relative w-full rounded-lg bg-primary-background border border-white/[0.08] p-2 sm:p-4 flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex items-center justify-between px-2 pt-1 pb-2 border-b border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  <span>SYNCHRONIZED PROCESS DIAGRAM · WS-01A</span>
                  <span className="text-primary">{currentStep.indexLabel}</span>
                </div>

                <svg
                  viewBox="0 0 760 490"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label={`Synchronized machine schematic for ${currentStep.indexLabel}: ${currentStep.title}`}
                >
                  <defs>
                    <pattern id="cycleGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(255,255,255,0.03)"
                        strokeWidth="1"
                      />
                    </pattern>
                    <marker
                      id="greenArrow"
                      viewBox="0 0 10 10"
                      refX="7"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#46B980" />
                    </marker>
                  </defs>

                  <rect x="0" y="0" width="760" height="490" fill="url(#cycleGrid)" />

                  {/* Vertical Hexagonal Enclosure Outline */}
                  <g aria-hidden="true">
                    <rect
                      x="118"
                      y="52"
                      width="274"
                      height="404"
                      rx="6"
                      fill="rgba(22,26,36,0.5)"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="1.5"
                    />
                    {/* Left & right aluminium posts */}
                    <rect x="114" y="48" width="10" height="412" rx="1" fill="#6D7787" opacity="0.7" />
                    <rect x="386" y="48" width="10" height="412" rx="1" fill="#6D7787" opacity="0.7" />
                    <text x="132" y="446" fill="#9A9DA8" className="font-mono text-[10px]">
                      HEXAGONAL ENCLOSURE
                    </text>
                  </g>

                  {/* 1. UPPER CIRCULAR INPUT & FUNNEL */}
                  <g>
                    <path
                      d="M 180 48 L 330 48 L 288 112 L 222 112 Z"
                      fill={hasHighlight('input') ? 'rgba(70,185,128,0.16)' : 'rgba(144,154,168,0.12)'}
                      stroke={hasHighlight('input') ? '#46B980' : '#8D98A6'}
                      strokeWidth={hasHighlight('input') ? '2' : '1.4'}
                      style={{ transition: 'stroke 180ms ease, fill 180ms ease' }}
                    />
                    <ellipse
                      cx="255"
                      cy="48"
                      rx="75"
                      ry="8"
                      fill="rgba(174,183,196,0.18)"
                      stroke={hasHighlight('input') ? '#46B980' : '#AEB7C4'}
                      strokeWidth={hasHighlight('input') ? '2' : '1.4'}
                    />
                    <text
                      x="255"
                      y="28"
                      textAnchor="middle"
                      fill={hasHighlight('input') ? '#46B980' : '#9A9DA8'}
                      className="font-mono text-[10px]"
                    >
                      UPPER CIRCULAR INPUT PORT
                    </text>
                  </g>

                  {/* 2. FIXED INTEGRATED SENSOR HUB */}
                  <g>
                    <rect x="124" y="156" width="60" height="10" fill="#7D8796" opacity="0.8" />
                    <rect x="326" y="156" width="60" height="10" fill="#7D8796" opacity="0.8" />
                    <rect
                      x="184"
                      y="138"
                      width="142"
                      height="52"
                      rx="4"
                      fill={hasHighlight('hub') || hasHighlight('sensors') ? 'rgba(70,185,128,0.12)' : '#171C27'}
                      stroke={hasHighlight('hub') || hasHighlight('sensors') ? '#46B980' : 'rgba(255,255,255,0.22)'}
                      strokeWidth={hasHighlight('hub') || hasHighlight('sensors') ? '2' : '1.4'}
                      style={{ transition: 'stroke 180ms ease, fill 180ms ease' }}
                    />
                    {/* Sensor sub-elements inside hub */}
                    <rect
                      x="202"
                      y="174"
                      width="22"
                      height="16"
                      rx="2"
                      fill={hasHighlight('sensors') ? '#46B980' : '#8B93A0'}
                    />
                    <rect
                      x="244"
                      y="150"
                      width="22"
                      height="12"
                      rx="2"
                      fill={hasHighlight('sensors') ? '#C07A48' : '#9A704C'}
                    />
                    <rect
                      x="286"
                      y="174"
                      width="22"
                      height="16"
                      rx="2"
                      fill={hasHighlight('sensors') ? '#46B980' : '#8B93A0'}
                    />
                    <text
                      x="104"
                      y="156"
                      textAnchor="end"
                      fill={hasHighlight('hub') || hasHighlight('sensors') ? '#46B980' : '#9A9DA8'}
                      className="font-mono text-[10px]"
                    >
                      <tspan x="104" dy="0">FIXED</tspan>
                      <tspan x="104" dy="13">SENSOR HUB</tspan>
                    </text>

                    {/* Active scan field cone on Steps 02-03 */}
                    {stepIndex === 1 || stepIndex === 2 ? (
                      <polygon
                        points="204,192 306,192 288,284 222,284"
                        fill="rgba(70,185,128,0.14)"
                        stroke="rgba(70,185,128,0.35)"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                    ) : null}
                  </g>

                  {/* 3. SERVO-CONTROLLED HOLDING TRAPDOOR */}
                  <g>
                    {/* Servo actuator housing */}
                    <rect
                      x="132"
                      y="272"
                      width="38"
                      height="24"
                      rx="2"
                      fill="#1B212E"
                      stroke={hasHighlight('trapdoor') ? '#46B980' : 'rgba(255,255,255,0.22)'}
                      strokeWidth={hasHighlight('trapdoor') ? '1.8' : '1.2'}
                    />
                    <line
                      x1="170"
                      y1="284"
                      x2="196"
                      y2="284"
                      stroke={hasHighlight('trapdoor') ? '#46B980' : '#8B93A0'}
                      strokeWidth="3"
                    />
                    {/* Pivoting trapdoor gate plate anchored explicitly at hinge (196, 284) */}
                    <g transform="translate(196, 284)">
                      <motion.g
                        initial={false}
                        animate={{ rotate: gateOpen ? 54 : 0 }}
                        transition={{
                          duration: isMobile ? 0.22 : 0.42,
                          ease: STRATA_EASE_ENTER,
                        }}
                      >
                        <rect
                          x="0"
                          y="-5"
                          width="118"
                          height="10"
                          rx="2"
                          fill={hasHighlight('trapdoor') ? '#46B980' : '#AEB7C4'}
                        />
                      </motion.g>
                    </g>
                    <text
                      x="104"
                      y="280"
                      textAnchor="end"
                      fill={hasHighlight('trapdoor') ? '#46B980' : '#9A9DA8'}
                      className="font-mono text-[10px]"
                    >
                      <tspan x="104" dy="0">HOLDING</tspan>
                      <tspan x="104" dy="13">GATE</tspan>
                    </text>
                  </g>

                  {/* 4. COLLECTION CAROUSEL, STEPPER MOTOR & DRIVE GEAR */}
                  <g>
                    {/* Central shaft */}
                    <rect x="250" y="346" width="10" height="86" fill="#AEB7C4" />
                    {/* Stepper + drive gear assembly */}
                    <rect
                      x="300"
                      y="336"
                      width="44"
                      height="32"
                      rx="2"
                      fill="#1B212E"
                      stroke={hasHighlight('drive') ? '#46B980' : 'rgba(255,255,255,0.22)'}
                      strokeWidth={hasHighlight('drive') ? '1.8' : '1.2'}
                    />
                    <circle
                      cx="286"
                      cy="352"
                      r="11"
                      fill="#C07A48"
                      stroke={hasHighlight('drive') ? '#46B980' : '#E3A474'}
                      strokeWidth={hasHighlight('drive') ? '2' : '1'}
                    />
                    <rect
                      x="236"
                      y="347"
                      width="38"
                      height="10"
                      rx="2"
                      fill={hasHighlight('drive') ? '#46B980' : '#AEB7C4'}
                    />

                    {/* Rotating platform + bins sliding smoothly on Step 05+ */}
                    <motion.g
                      initial={false}
                      animate={{ x: carouselOffsetX }}
                      transition={{
                        duration: isMobile ? 0.22 : 0.48,
                        ease: STRATA_EASE_ENTER,
                      }}
                    >
                      {/* Adjacent bin left */}
                      <rect
                        x="146"
                        y="376"
                        width="56"
                        height="48"
                        rx="3"
                        fill="#1E2431"
                        stroke="rgba(255,255,255,0.16)"
                      />
                      {/* Target indexed collection bin */}
                      <rect
                        x="220"
                        y="374"
                        width="70"
                        height="50"
                        rx="3"
                        fill={hasHighlight('bin') ? 'rgba(70,185,128,0.18)' : '#222834'}
                        stroke={hasHighlight('bin') ? '#46B980' : '#648CA8'}
                        strokeWidth={hasHighlight('bin') ? '2.2' : '1.5'}
                      />
                      <text
                        x="255"
                        y="367"
                        textAnchor="middle"
                        fill={hasHighlight('bin') ? '#46B980' : '#9A9DA8'}
                        className="font-mono text-[9px]"
                      >
                        TARGET BIN
                      </text>
                      {/* Adjacent bin right */}
                      <rect
                        x="306"
                        y="376"
                        width="56"
                        height="48"
                        rx="3"
                        fill="#1E2431"
                        stroke="rgba(255,255,255,0.16)"
                      />
                      {/* Rotating circular platform */}
                      <rect
                        x="138"
                        y="424"
                        width="234"
                        height="10"
                        rx="2"
                        fill={hasHighlight('drive') ? '#46B980' : '#8B93A0'}
                      />
                    </motion.g>

                    {/* Carousel rotation directional arc on Step 05 */}
                    {stepIndex === 4 ? (
                      <path
                        d="M 190 448 Q 255 462 320 448"
                        fill="none"
                        stroke="#46B980"
                        strokeWidth="1.8"
                        markerEnd="url(#greenArrow)"
                      />
                    ) : null}
                  </g>

                  {/* 5. EXTERNAL LAPTOP-BASED AI SYSTEM */}
                  <g>
                    <rect
                      x="516"
                      y="148"
                      width="196"
                      height="112"
                      rx="6"
                      fill={hasHighlight('laptop') ? 'rgba(70,185,128,0.12)' : '#141822'}
                      stroke={hasHighlight('laptop') ? '#46B980' : 'rgba(255,255,255,0.2)'}
                      strokeWidth={hasHighlight('laptop') ? '2' : '1.4'}
                      style={{ transition: 'stroke 180ms ease, fill 180ms ease' }}
                    />
                    {/* Laptop base */}
                    <path
                      d="M 500 264 L 728 264 L 740 278 L 488 278 Z"
                      fill="#1D2230"
                      stroke={hasHighlight('laptop') ? '#46B980' : 'rgba(255,255,255,0.18)'}
                    />
                    <text
                      x="614"
                      y="174"
                      textAnchor="middle"
                      fill={hasHighlight('laptop') ? '#46B980' : '#F5F5F7'}
                      className="font-mono text-[11px] font-medium"
                    >
                      LAPTOP AI SYSTEM
                    </text>
                    <text
                      x="614"
                      y="196"
                      textAnchor="middle"
                      fill="#9A9DA8"
                      className="font-mono text-[10px]"
                    >
                      {stepIndex === 2
                        ? 'RECEIVING SENSOR INPUTS'
                        : stepIndex === 3
                          ? 'EVALUATING CATEGORY'
                          : stepIndex >= 4
                            ? 'CATEGORY ASSIGNED'
                            : 'STANDBY'}
                    </text>
                    {/* Minimal evaluation bars on screen */}
                    <rect x="542" y="214" width="144" height="6" rx="2" fill="#232938" />
                    <motion.rect
                      x="542"
                      y="214"
                      height="6"
                      rx="2"
                      initial={false}
                      animate={{ width: stepIndex >= 3 ? 144 : stepIndex === 2 ? 84 : 28 }}
                      transition={{ duration: isMobile ? 0.18 : 0.28, ease: STRATA_EASE_ENTER }}
                      fill={hasHighlight('laptop') ? '#46B980' : '#586274'}
                    />
                    <rect x="542" y="228" width="144" height="6" rx="2" fill="#232938" />
                    <motion.rect
                      x="542"
                      y="228"
                      height="6"
                      rx="2"
                      initial={false}
                      animate={{ width: stepIndex >= 3 ? 116 : stepIndex === 2 ? 62 : 18 }}
                      transition={{ duration: isMobile ? 0.18 : 0.28, ease: STRATA_EASE_ENTER }}
                      fill={hasHighlight('laptop') ? '#46B980' : '#4A5466'}
                    />
                  </g>

                  {/* 6. MATERIAL FLOW & SIGNAL FLOW ARROWS */}
                  {/* Top Material Drop Arrow (Step 01) */}
                  {stepIndex === 0 ? (
                    <line
                      x1="255"
                      y1="76"
                      x2="255"
                      y2="132"
                      stroke="#46B980"
                      strokeWidth="2.2"
                      markerEnd="url(#greenArrow)"
                    />
                  ) : null}

                  {/* Sensor Data Flow Arrow: Hub -> Laptop (Step 03) */}
                  <path
                    d="M 326 162 L 508 162"
                    fill="none"
                    stroke={stepIndex === 2 ? '#46B980' : 'rgba(255,255,255,0.16)'}
                    strokeWidth={stepIndex === 2 ? '2' : '1.2'}
                    strokeDasharray={stepIndex === 2 ? 'none' : '4 4'}
                    markerEnd={stepIndex === 2 ? 'url(#greenArrow)' : undefined}
                  />
                  {stepIndex === 2 ? (
                    <text x="418" y="152" textAnchor="middle" fill="#46B980" className="font-mono text-[10px]">
                      OBSERVATIONS
                    </text>
                  ) : null}

                  {/* Control Dispatch Arrow: Laptop -> Stepper / Trapdoor (Steps 04-06) */}
                  <path
                    d="M 614 278 L 614 352 L 352 352"
                    fill="none"
                    stroke={stepIndex === 3 || stepIndex === 4 || stepIndex === 5 ? '#46B980' : 'rgba(255,255,255,0.14)'}
                    strokeWidth={stepIndex === 3 || stepIndex === 4 || stepIndex === 5 ? '2' : '1.2'}
                    strokeDasharray={stepIndex >= 3 && stepIndex <= 5 ? 'none' : '4 4'}
                    markerEnd={stepIndex === 3 || stepIndex === 4 || stepIndex === 5 ? 'url(#greenArrow)' : undefined}
                  />
                  {stepIndex === 3 || stepIndex === 4 ? (
                    <text x="484" y="342" textAnchor="middle" fill="#46B980" className="font-mono text-[10px]">
                      {stepIndex === 3 ? 'CATEGORY COMMAND' : 'INDEX CAROUSEL'}
                    </text>
                  ) : null}
                  {stepIndex === 5 ? (
                    <line
                      x1="255"
                      y1="296"
                      x2="255"
                      y2="342"
                      stroke="#46B980"
                      strokeWidth="2.2"
                      markerEnd="url(#greenArrow)"
                    />
                  ) : null}
                  {stepIndex === 6 ? (
                    <line
                      x1="255"
                      y1="308"
                      x2="255"
                      y2="372"
                      stroke="#46B980"
                      strokeWidth="2.2"
                      markerEnd="url(#greenArrow)"
                    />
                  ) : null}

                  {/* 7. SYNCHRONIZED WASTE ITEM TOKEN */}
                  <motion.g
                    initial={false}
                    animate={{ x: itemPos.x, y: itemPos.y, scale: itemPos.scale }}
                    transition={{
                      duration: isMobile ? 0.24 : 0.45,
                      ease: STRATA_EASE_ENTER,
                    }}
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r="11"
                      fill="#46B980"
                      fillOpacity="0.22"
                      stroke="#46B980"
                      strokeWidth="1.8"
                    />
                    <circle cx="0" cy="0" r="4.5" fill="#46B980" />
                  </motion.g>
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 border-t border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  <span>Green arrows indicate active material or signal flow</span>
                  <span className="tabular-nums">Step 0{currentStep.stepNumber} of 0{totalSteps}</span>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Active Individual Step Presentation */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-unit-4">
              <div
                aria-live="polite"
                className="flex-1 p-unit-5 sm:p-unit-6 rounded-lg bg-elevated-surface border border-primary/35 flex flex-col justify-between gap-unit-5"
              >
                <div className="space-y-unit-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-label-sm uppercase text-primary tabular-nums">
                      {currentStep.indexLabel} OF 0{totalSteps}
                    </span>
                    <span className="font-mono text-label-sm text-secondary-text">
                      {isPlaying ? 'Auto-Playing' : 'Manual Inspection'}
                    </span>
                  </div>

                  <div className="space-y-unit-2">
                    <h3 className="font-headline text-headline-md text-primary-text">
                      {currentStep.title}
                    </h3>
                    <p className="font-body text-body-lg text-primary-text leading-relaxed">
                      {currentStep.description}
                    </p>
                  </div>

                  <div className="space-y-unit-3 pt-unit-4 border-t border-white/[0.08]">
                    <div>
                      <span className="font-mono text-[11px] uppercase text-secondary-text block mb-0.5">
                        Highlighted Machine Component
                      </span>
                      <p className="font-body text-body-md text-primary">
                        {currentStep.activeComponent}
                      </p>
                    </div>

                    <div>
                      <span className="font-mono text-[11px] uppercase text-secondary-text block mb-0.5">
                        Stage Flow State
                      </span>
                      <p className="font-body text-body-md text-secondary-text">
                        {currentStep.flowSummary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Step-by-Step Navigation Inside Card */}
                <div className="pt-unit-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={stepIndex === 0}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-md border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      chevron_left
                    </span>
                    <span>Previous Step</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={stepIndex === totalSteps - 1}
                    className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-md border border-primary/45 bg-primary/15 text-primary hover:bg-primary hover:text-primary-background disabled:opacity-40 disabled:pointer-events-none font-mono text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                  >
                    <span>Next Step</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>

              {/* Explicit Conceptual Sequence Notice */}
              <div className="p-unit-4 rounded-md bg-primary-background border border-white/[0.08]">
                <span className="font-mono text-[11px] uppercase text-primary block mb-1">
                  Conceptual Sequence Notice
                </span>
                <p className="font-body text-body-md text-secondary-text">
                  This is a conceptual demonstration of the intended WS-01A operating sequence, not a claim that the physical machine has already been tested or commissioned.
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
