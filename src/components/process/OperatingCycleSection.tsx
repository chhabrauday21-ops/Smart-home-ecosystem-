import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gauge,
  Info,
  Layers,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { WORKING_PRINCIPLE_STAGES } from './operatingCycleData';
import {
  MechanicalStateReadout,
  WorkingPrincipleStlViewer,
} from './WorkingPrincipleStlViewer';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

const BIN_OPTIONS = [
  { index: 0, label: 'Bin 1', angleLabel: '270° ref' },
  { index: 1, label: 'Bin 2', angleLabel: '180° ref' },
  { index: 2, label: 'Bin 3', angleLabel: '90° ref' },
  { index: 3, label: 'Bin 4', angleLabel: '0° ref' },
] as const;

const INITIAL_MECH_STATE: MechanicalStateReadout = {
  carouselAngleDeg: 0,
  targetAngleDeg: 270,
  alignedBinIndex: 3,
  trapdoorAngleDeg: 0,
  trapdoorStatus: 'Closed',
  gearTrainMoving: false,
  shaftMoving: false,
  sampleStatus: 'Entering Hopper.stl',
  stageProgress: 0,
};

export const OperatingCycleSection: React.FC = () => {
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [selectedBinIndex, setSelectedBinIndex] = useState<number>(0);
  const [replayToken, setReplayToken] = useState(0);
  const [mechState, setMechState] = useState<MechanicalStateReadout>(INITIAL_MECH_STATE);
  const [stlLoaded, setStlLoaded] = useState(false);
  const [stlError, setStlError] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const overviewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentStage = WORKING_PRINCIPLE_STAGES[stageIndex] ?? WORKING_PRINCIPLE_STAGES[0];
  const isAtLastStage = stageIndex === WORKING_PRINCIPLE_STAGES.length - 1;

  const handleLoadProgress = useCallback((loaded: boolean, error?: string) => {
    setStlLoaded(loaded);
    setStlError(error ?? null);
  }, []);

  const handleStageAdvance = useCallback((nextIndex: number) => {
    setStageIndex(nextIndex);
  }, []);

  const handleSequenceComplete = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handlePlay = useCallback(() => {
    if (isAtLastStage && mechState.stageProgress >= 0.99) {
      setStageIndex(0);
      setReplayToken((t) => t + 1);
    }
    setIsPlaying(true);
  }, [isAtLastStage, mechState.stageProgress]);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleReplay = useCallback(() => {
    setStageIndex(0);
    setReplayToken((t) => t + 1);
    setIsPlaying(true);
  }, []);

  const handlePrevStage = useCallback(() => {
    setIsPlaying(false);
    setStageIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNextStage = useCallback(() => {
    setIsPlaying(false);
    setStageIndex((prev) => Math.min(WORKING_PRINCIPLE_STAGES.length - 1, prev + 1));
  }, []);

  const handleSelectStage = useCallback((index: number) => {
    setIsPlaying(false);
    setStageIndex(index);
  }, []);

  // Keyboard navigation when focus is inside the Working Principle section
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || !sectionRef.current?.contains(target)) return;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextStage();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevStage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextStage, handlePrevStage]);

  const overallProgress =
    ((stageIndex + mechState.stageProgress) / WORKING_PRINCIPLE_STAGES.length) * 100;

  return (
    <section
      id="operating-cycle"
      ref={sectionRef}
      aria-labelledby="working-principle-heading"
      className="relative w-full bg-[#090d10] border-t border-white/[0.08] py-16 md:py-24 px-4 sm:px-6 lg:px-10 text-[#edf1f3]"
    >
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Header & Simulation Notice */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono tracking-[0.14em] uppercase">
              <span className="text-[#46b980] font-semibold">WS-01A · Working Principle</span>
              <span className="text-white/25">/</span>
              <span className="text-white/60">23 Original STL Components</span>
            </div>
            <h2
              id="working-principle-heading"
              className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-white"
            >
              Working Principle — Mechanical Sequence
            </h2>
            <p className="text-sm sm:text-[15px] text-white/65 leading-relaxed">
              Interactive 6-stage animation built directly from the original Hexagonal Waste Separator
              CAD assembly. Inspect how a generic sample moves from <span className="text-white/90 font-mono text-xs">Hopper.stl</span>{' '}
              through the hinged <span className="text-white/90 font-mono text-xs">_trapdoor.stl</span> into any of the four
              generic bins (<span className="text-white/90">Bin 1–Bin 4</span>).
            </p>
          </div>

          <div
            role="note"
            className="flex items-start gap-2.5 bg-amber-500/[0.08] border border-amber-400/25 rounded-lg px-3.5 py-2.5 max-w-md shrink-0"
          >
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-[11px] leading-relaxed text-amber-100/90">
              <div className="font-mono uppercase tracking-[0.1em] text-amber-300 font-semibold">
                Conceptual Software Simulation
              </div>
              <p className="text-amber-100/75 mt-0.5">
                Not validated physical operation. Timing, interlocks, and illustrative motion assume
                no unverified sensors, motors, electronics, or AI subsystems.
              </p>
            </div>
          </div>
        </div>

        {/* Playback Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0e1419] border border-white/[0.08] rounded-xl px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {!isPlaying ? (
              <button
                type="button"
                onClick={handlePlay}
                disabled={Boolean(stlError)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#46b980] hover:bg-[#53c88e] disabled:opacity-45 text-[#06110c] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                title="Play complete 6-stage sequence"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play Complete Sequence</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePause}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                title="Pause sequence"
              >
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>Pause</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReplay}
              disabled={Boolean(stlError)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] disabled:opacity-45 border border-white/[0.08] text-white/85 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              title="Replay sequence from Stage 1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <div className="h-5 w-px bg-white/10 mx-1 hidden sm:block" aria-hidden="true" />

            <button
              type="button"
              onClick={handlePrevStage}
              disabled={stageIndex === 0}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] disabled:opacity-35 border border-white/[0.08] text-white/85 text-xs font-medium transition-colors cursor-pointer"
              title="Previous stage (Left Arrow)"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNextStage}
              disabled={isAtLastStage}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] disabled:opacity-35 border border-white/[0.08] text-white/85 text-xs font-medium transition-colors cursor-pointer"
              title="Next stage (Right Arrow)"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Animation Speed */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-white/50">
              <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
              Speed
            </span>
            <div className="inline-flex items-center bg-[#090d10] border border-white/[0.08] rounded-lg p-0.5">
              {SPEED_OPTIONS.map((opt) => {
                const active = speed === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpeed(opt)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#46b980]/20 text-[#6fe0a8] border border-[#46b980]/40'
                        : 'text-white/55 hover:text-white/90 border border-transparent'
                    }`}
                  >
                    {opt.toFixed(1)}×
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 6-Stage Progress Rail */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {WORKING_PRINCIPLE_STAGES.map((stage, idx) => {
              const isActive = idx === stageIndex;
              const isDone = idx < stageIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#46b980]/[0.14] border-[#46b980]/60 text-white'
                      : isDone
                        ? 'bg-[#0e1419] border-[#46b980]/25 text-white/80 hover:border-[#46b980]/45'
                        : 'bg-[#0e1419] border-white/[0.07] text-white/55 hover:text-white/85 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono tracking-wider uppercase">
                    <span className={isActive ? 'text-[#6fe0a8]' : isDone ? 'text-[#46b980]/80' : 'text-white/40'}>
                      {stage.indexLabel}
                    </span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6fe0a8]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="text-xs font-semibold mt-0.5 truncate">{stage.shortTitle}</div>
                </button>
              );
            })}
          </div>
          <div className="h-1 w-full bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#46b980] transition-[width] duration-150"
              style={{ width: `${Math.min(100, Math.max(0, overallProgress))}%` }}
            />
          </div>
        </div>

        {/* Main Dual-Viewport Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Larger Detailed 3D Viewport */}
          <div className="lg:col-span-8 flex flex-col bg-[#090e12] border border-white/[0.09] rounded-xl overflow-hidden min-h-[420px] sm:min-h-[500px] lg:min-h-[580px] relative">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0d1318] border-b border-white/[0.08] text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Compass className="w-3.5 h-3.5 text-[#46b980] shrink-0" aria-hidden="true" />
                <span className="font-mono uppercase tracking-wider text-white/85 truncate">
                  Detailed 3D Viewport — {currentStage.indexLabel}: {currentStage.title}
                </span>
              </div>
              <span className="hidden sm:inline text-[11px] font-mono text-white/45 shrink-0 ml-2">
                Drag to orbit · Scroll to zoom
              </span>
            </div>

            <div className="relative flex-1 w-full min-h-[370px] sm:min-h-[450px]">
              <WorkingPrincipleStlViewer
                stageIndex={stageIndex}
                isPlaying={isPlaying}
                speed={speed}
                selectedBinIndex={selectedBinIndex}
                replayToken={replayToken}
                onSequenceComplete={handleSequenceComplete}
                onStageAdvance={handleStageAdvance}
                onMechanicalState={setMechState}
                onLoadProgress={handleLoadProgress}
                overviewCanvasRef={overviewCanvasRef}
              />

              {!stlLoaded && !stlError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#090e12] text-white/75 z-10">
                  <Loader2 className="w-6 h-6 animate-spin text-[#46b980]" aria-hidden="true" />
                  <span className="text-xs font-mono tracking-wider uppercase">
                    Loading 23 original STL parts…
                  </span>
                </div>
              )}

              {stlError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#090e12] px-6 text-center z-10">
                  <AlertTriangle className="w-6 h-6 text-amber-300" aria-hidden="true" />
                  <p className="text-sm font-medium text-white">Unable to render 3D simulation</p>
                  <p className="text-xs text-white/60 max-w-sm">{stlError}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#0d1318] border-t border-white/[0.08] text-[11px] font-mono text-white/55">
              <span>{currentStage.mechanicalSummary}</span>
              <span className="text-[#6fe0a8]">
                {Math.round(mechState.stageProgress * 100)}% stage progress
              </span>
            </div>
          </div>

          {/* Right: Synchronized Overview + Destination Selector + Stage Details + Live State */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            {/* Small Synchronized 3D Overview */}
            <div className="bg-[#0d1318] border border-white/[0.09] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/[0.08]">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-white/80">
                  <Layers className="w-3.5 h-3.5 text-[#46b980]" aria-hidden="true" />
                  Synchronized 3D Overview
                </span>
                <span className="text-[10px] font-mono text-white/45 uppercase">Full Assembly</span>
              </div>
              <div className="relative w-full aspect-[16/9] bg-[#090e12] overflow-hidden">
                <canvas
                  ref={overviewCanvasRef}
                  aria-label="Synchronized full assembly 3D overview"
                  className="absolute inset-0 w-full h-full block"
                />
              </div>
            </div>

            {/* Interactive Destination Bin Selector */}
            <div className="bg-[#0e1419] border border-white/[0.08] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-mono uppercase tracking-wider text-white/60">
                  Destination Bin (Generic · Categories TBD)
                </h3>
                <span className="text-[11px] font-mono text-[#6fe0a8]">
                  Selected: Bin {selectedBinIndex + 1}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {BIN_OPTIONS.map((bin) => {
                  const active = selectedBinIndex === bin.index;
                  return (
                    <button
                      key={bin.index}
                      type="button"
                      onClick={() => setSelectedBinIndex(bin.index)}
                      aria-pressed={active}
                      className={`py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#46b980]/20 border-[#46b980] text-white'
                          : 'bg-[#090d10] border-white/[0.08] text-white/65 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-semibold">{bin.label}</div>
                      <div className="text-[10px] font-mono text-white/45 mt-0.5">
                        {bin.angleLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage Explanation Card */}
            <div className="bg-[#0e1419] border border-white/[0.08] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#6fe0a8]">
                  {currentStage.indexLabel} · Step {currentStage.stepNumber} of{' '}
                  {WORKING_PRINCIPLE_STAGES.length}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white">{currentStage.title}</h3>
              <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed">
                {currentStage.description}
              </p>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/45">
                  Active STL Components
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentStage.activeParts.map((part) => (
                    <span
                      key={part}
                      className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.08] text-[10px] font-mono text-white/80"
                    >
                      {part}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 pt-2 border-t border-white/[0.07] text-[11px] text-white/55 leading-relaxed">
                <Info className="w-3.5 h-3.5 text-[#46b980] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{currentStage.note}</span>
              </div>
            </div>

            {/* Current Mechanical State Readout */}
            <div className="bg-[#0e1419] border border-white/[0.08] rounded-xl p-4 space-y-3">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-white/60">
                Current Mechanical State (Simulated)
              </h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div className="bg-[#090d10] border border-white/[0.06] rounded-lg px-2.5 py-2">
                  <dt className="text-[10px] font-mono uppercase text-white/40">Carousel Angle</dt>
                  <dd className="font-mono text-sm text-white mt-0.5">
                    {mechState.carouselAngleDeg}°{' '}
                    <span className="text-[10px] text-white/40">/ {mechState.targetAngleDeg}°</span>
                  </dd>
                </div>
                <div className="bg-[#090d10] border border-white/[0.06] rounded-lg px-2.5 py-2">
                  <dt className="text-[10px] font-mono uppercase text-white/40">Aligned Bin</dt>
                  <dd className="font-mono text-sm text-[#6fe0a8] mt-0.5">
                    Bin {mechState.alignedBinIndex + 1}
                  </dd>
                </div>
                <div className="bg-[#090d10] border border-white/[0.06] rounded-lg px-2.5 py-2">
                  <dt className="text-[10px] font-mono uppercase text-white/40">Trapdoor</dt>
                  <dd className="font-mono text-xs text-white mt-0.5">
                    {mechState.trapdoorAngleDeg.toFixed(1)}° · {mechState.trapdoorStatus}
                  </dd>
                </div>
                <div className="bg-[#090d10] border border-white/[0.06] rounded-lg px-2.5 py-2">
                  <dt className="text-[10px] font-mono uppercase text-white/40">Gear / Shaft</dt>
                  <dd
                    className={`font-mono text-xs mt-0.5 ${
                      mechState.gearTrainMoving || mechState.shaftMoving
                        ? 'text-[#6fe0a8]'
                        : 'text-white/65'
                    }`}
                  >
                    {mechState.gearTrainMoving || mechState.shaftMoving ? 'Rotating' : 'Stationary'}
                  </dd>
                </div>
                <div className="col-span-2 bg-[#090d10] border border-white/[0.06] rounded-lg px-2.5 py-2">
                  <dt className="text-[10px] font-mono uppercase text-white/40">Sample Object</dt>
                  <dd className="font-mono text-xs text-white/90 mt-0.5">{mechState.sampleStatus}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
