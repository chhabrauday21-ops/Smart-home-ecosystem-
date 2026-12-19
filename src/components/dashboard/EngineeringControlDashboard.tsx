import React, { useMemo, useState } from 'react';
import {
  STL_MODEL_MANIFEST,
  WASTE_SORTER_SUBSYSTEMS,
  WASTE_SORTER_VERIFIED_FACTS,
} from '../../config/stlModels';
import {
  deriveMachineStatus,
  formatSimStepLabel,
  MachineSimStatus,
  useWasteSorterSim,
} from '../../contexts/WasteSorterSimContext';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';

const STATUS_BADGE_STYLES: Record<MachineSimStatus, string> = {
  Idle: 'bg-elevated-surface border-white/[0.12] text-secondary-text',
  Running: 'bg-primary/15 border-primary/60 text-primary',
  Paused: 'bg-[#2a2417] border-[#c9a35b]/60 text-[#f0d9a4]',
  Completed: 'bg-primary/20 border-primary text-primary font-medium',
  Stopped: 'bg-[#2d1717] border-[#d66666]/70 text-[#f3b1b1] font-medium',
};

const ABSENT_FROM_STL: ReadonlyArray<{ item: string; detail: string }> = [
  {
    item: 'Drive Motor & Stepper Controller',
    detail: 'No motor body, shaft coupling, RPM, torque, voltage, or current data in STL repo.',
  },
  {
    item: 'Trapdoor Servo Actuator',
    detail: 'No servo model, horn geometry, or mounting bracket included in STL files.',
  },
  {
    item: 'Sensors & Electronics',
    detail: 'Camera, moisture probe, metal detector, wiring harness, PCB, and power supply absent.',
  },
  {
    item: 'Fasteners, Bearings & Seals',
    detail: 'No screws, nuts, bearings, bushings, or retention clips present in the repository.',
  },
];

const SIM_ASSUMPTIONS: ReadonlyArray<string> = [
  'Carousel indexing step is a configurable software assumption (default 90°), not a verified motor spec.',
  'Top gear train directions alternate illustratively; exact tooth counts and reduction ratios are unverified.',
  'No RPM, torque, voltage, temperature, power consumption, or real sensor telemetry is measured or implied.',
  'Stop Simulation freezes software motion only and is NOT a physical safety interlock.',
];

export const EngineeringControlDashboard: React.FC = () => {
  const ctx = useWasteSorterSim();
  const [diagTab, setDiagTab] = useState<'loaded' | 'errors' | 'missing' | 'assumptions'>('loaded');

  const manifestFiles = useMemo(() => {
    const names = new Set<string>();
    const preview = STL_MODEL_MANIFEST['waste-sorter'].assemblyPreviewFile;
    if (preview) names.add(preview);
    for (const p of STL_MODEL_MANIFEST['waste-sorter'].parts) {
      names.add(p.file);
    }
    return Array.from(names).sort();
  }, []);

  const snapshot = ctx?.snapshot ?? null;
  const actions = ctx?.actions;
  const telemetry = snapshot?.telemetry;
  const loadStatus = snapshot?.loadStatus;
  const events = snapshot?.events ?? [];
  const visibleSubsystems = snapshot?.visibleSubsystems;

  const machineStatus = deriveMachineStatus(telemetry?.cycleStage);
  const autoCycleActive = machineStatus === 'Running' || machineStatus === 'Paused';
  const canManualActuate = Boolean(snapshot?.sceneConnected && !snapshot.fallbackActive && !autoCycleActive && machineStatus !== 'Stopped');
  const currentStepLabel = formatSimStepLabel(telemetry?.cycleStage, telemetry?.pausedFromStage);

  const loadedSet = useMemo(() => new Set(loadStatus?.loadedFiles ?? []), [loadStatus?.loadedFiles]);
  const errorMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const err of loadStatus?.errors ?? []) {
      m.set(err.file, err.message);
    }
    return m;
  }, [loadStatus?.errors]);

  const loadedCount = loadStatus?.loadedCount ?? 0;
  const totalCount = loadStatus?.totalCount ?? WASTE_SORTER_VERIFIED_FACTS.fileCount;
  const errorCount = loadStatus?.errors.length ?? 0;

  return (
    <section
      id="demo-dashboard"
      aria-label="Engineering control dashboard synchronized with the Waste Sorter 3D simulation"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={10}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5">
          {/* Header */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-1.5 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                08 · Engineering Control Dashboard · Synchronized with 3D Viewer
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-display-md md:text-[32px] leading-tight text-primary-text">
                  Live 3D Simulation State &amp; STL Diagnostics
                </h2>
              </HeadingReveal>
              <p className="font-body text-[13px] text-secondary-text leading-relaxed">
                Directly connected to the active Three.js STL simulation loop above. Displays real
                loaded file diagnostics and strictly software-simulated states — zero fictional RPM,
                torque, voltage, temperature, or sensor readings.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span
                className={`font-mono text-[11px] uppercase px-3 py-1.5 rounded border ${STATUS_BADGE_STYLES[machineStatus]}`}
              >
                {machineStatus} · SIMULATED
              </span>
              <button
                type="button"
                onClick={() => actions?.jumpToViewer()}
                className="h-8 px-3 rounded border border-primary/45 bg-primary/[0.08] text-primary font-mono text-[11px] hover:bg-primary/[0.16] inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  view_in_ar
                </span>
                <span>Jump to 3D Scene</span>
              </button>
            </div>
          </header>

          {/* Primary KPI Readout Grid (every simulated metric clearly marked SIMULATED) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-md bg-primary-background border border-white/[0.08] p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] uppercase text-secondary-text">
                  Machine Status
                </span>
                <span className="font-mono text-[9px] text-primary">SIMULATED</span>
              </div>
              <p className="font-headline text-[20px] text-primary-text leading-tight">
                {machineStatus}
              </p>
              <p className="font-mono text-[10px] text-secondary-text truncate">
                {currentStepLabel}
              </p>
            </div>

            <div className="rounded-md bg-primary-background border border-white/[0.08] p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] uppercase text-secondary-text">
                  Carousel Position
                </span>
                <span className="font-mono text-[9px] text-primary">SIMULATED</span>
              </div>
              <p className="font-mono text-[20px] text-primary-text tabular-nums leading-tight">
                {telemetry ? `${telemetry.carouselAngleDeg}°` : '—'}
                <span className="text-[12px] text-secondary-text font-normal ml-1.5">
                  → {telemetry ? `${telemetry.carouselTargetDeg}°` : '—'}
                </span>
              </p>
              <p className="font-mono text-[10px] text-secondary-text">
                Aligned: Bin {telemetry ? telemetry.activeDropBinIndex + 1 : '—'} · Target: Bin{' '}
                {(snapshot?.selectedBinIndex ?? 0) + 1}
              </p>
            </div>

            <div className="rounded-md bg-primary-background border border-white/[0.08] p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] uppercase text-secondary-text">
                  Trapdoor State
                </span>
                <span className="font-mono text-[9px] text-primary">SIMULATED</span>
              </div>
              <p className="font-headline text-[20px] text-primary-text capitalize leading-tight">
                {telemetry?.trapdoorState ?? 'Closed'}
              </p>
              <p className="font-mono text-[10px] text-secondary-text tabular-nums">
                {telemetry ? `${telemetry.trapdoorAngleDeg.toFixed(1)}°` : '0.0°'} /{' '}
                {snapshot?.trapdoorLimitDeg ?? 60}° ·{' '}
                {telemetry?.interlockEngaged ? 'INTERLOCKED' : 'RELEASED'}
              </p>
            </div>

            <div className="rounded-md bg-primary-background border border-white/[0.08] p-3 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] uppercase text-secondary-text">
                  Gear Train &amp; Cycles
                </span>
                <span className="font-mono text-[9px] text-primary">SIMULATED</span>
              </div>
              <p className="font-headline text-[20px] text-primary-text leading-tight">
                {snapshot?.gearTrainEnabled ? 'Enabled' : 'Disabled'}
              </p>
              <p className="font-mono text-[10px] text-secondary-text tabular-nums">
                Cycles completed: {telemetry?.cycleCount ?? 0} · Illustrative ratio
              </p>
            </div>
          </div>

          {/* Middle Row: Controls + Component Visibility */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 7 Cols: Cycle Controls + Manual Actuators */}
            <div className="lg:col-span-7 rounded-md bg-primary-background border border-white/[0.08] p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase text-primary">
                  Simulation Controls (Live 3D Sync)
                </span>
                <span className="font-mono text-[10px] text-secondary-text">
                  {snapshot?.sceneConnected ? 'Connected to active STL canvas' : 'Waiting for viewer…'}
                </span>
              </div>

              {/* Cycle Transport Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!snapshot?.sceneConnected || snapshot.fallbackActive || autoCycleActive || machineStatus === 'Stopped'}
                  onClick={() => actions?.startSimulation()}
                  className="h-9 px-3.5 rounded border border-primary bg-primary text-primary-background font-mono text-[11px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>Start Simulation</span>
                </button>
                <button
                  type="button"
                  disabled={!snapshot?.sceneConnected || machineStatus !== 'Running'}
                  onClick={() => actions?.pauseSimulation()}
                  className="h-9 px-3 rounded border border-white/[0.14] bg-elevated-surface text-primary-text font-mono text-[11px] inline-flex items-center gap-1 hover:border-primary/45 disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    pause
                  </span>
                  <span>Pause</span>
                </button>
                <button
                  type="button"
                  disabled={!snapshot?.sceneConnected || machineStatus !== 'Paused'}
                  onClick={() => actions?.resumeSimulation()}
                  className="h-9 px-3 rounded border border-primary/50 bg-primary/15 text-primary font-mono text-[11px] inline-flex items-center gap-1 hover:bg-primary/25 disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    resume
                  </span>
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  disabled={!snapshot?.sceneConnected || machineStatus === 'Stopped'}
                  onClick={() => actions?.stopSimulation()}
                  className="h-9 px-3 rounded border border-[#d66666]/60 bg-[#2d1717] text-[#f3b1b1] font-mono text-[11px] inline-flex items-center gap-1 hover:bg-[#3f2020] disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    stop_circle
                  </span>
                  <span>Stop Simulation</span>
                </button>
                <button
                  type="button"
                  disabled={!snapshot?.sceneConnected}
                  onClick={() => actions?.resetSimulation()}
                  className="h-9 px-3 rounded border border-white/[0.12] bg-elevated-surface text-secondary-text hover:text-primary-text font-mono text-[11px] disabled:opacity-40"
                >
                  Reset Simulation
                </button>
              </div>

              {/* Manual Controls (only enabled when automatic cycle is inactive) */}
              <div className="pt-3 border-t border-white/[0.06] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase text-secondary-text">
                    Manual Actuation {autoCycleActive ? '(Locked while cycle active)' : '(Ready)'}
                  </span>
                  <button
                    type="button"
                    disabled={!snapshot?.sceneConnected}
                    aria-pressed={snapshot?.gearTrainEnabled ?? true}
                    onClick={() => actions?.toggleGearAnimation()}
                    className={`h-7 px-2.5 rounded border font-mono text-[10px] transition-colors ${
                      snapshot?.gearTrainEnabled
                        ? 'bg-primary/15 border-primary/50 text-primary'
                        : 'bg-elevated-surface border-white/[0.12] text-secondary-text'
                    }`}
                  >
                    Gear Animation: {snapshot?.gearTrainEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Destination Bin + Manual Rotate */}
                  <div className="rounded bg-elevated-surface/60 border border-white/[0.07] p-2.5 space-y-2">
                    <span className="font-mono text-[10px] uppercase text-primary-text block">
                      Carousel Position (SIMULATED)
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {[0, 1, 2, 3].map((idx) => {
                        const isTarget = (snapshot?.selectedBinIndex ?? 0) === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={!snapshot?.sceneConnected || autoCycleActive}
                            onClick={() => {
                              actions?.selectDestinationBin(idx);
                              if (canManualActuate) {
                                actions?.rotateCarouselToBin(idx);
                              }
                            }}
                            className={`h-8 rounded border font-mono text-[10px] transition-colors disabled:opacity-40 ${
                              isTarget
                                ? 'bg-primary/15 border-primary text-primary'
                                : 'bg-primary-background border-white/[0.08] text-secondary-text hover:text-primary-text'
                            }`}
                          >
                            Bin {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canManualActuate}
                        onClick={() => actions?.stepCarouselBackward()}
                        className="flex-1 h-7 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] disabled:opacity-40"
                      >
                        −{snapshot?.indexStepDeg ?? 90}° Step
                      </button>
                      <button
                        type="button"
                        disabled={!canManualActuate}
                        onClick={() => actions?.stepCarouselForward()}
                        className="flex-1 h-7 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] disabled:opacity-40"
                      >
                        +{snapshot?.indexStepDeg ?? 90}° Step
                      </button>
                    </div>
                  </div>

                  {/* Manual Trapdoor Control */}
                  <div className="rounded bg-elevated-surface/60 border border-white/[0.07] p-2.5 space-y-2 flex flex-col justify-between">
                    <span className="font-mono text-[10px] uppercase text-primary-text block">
                      Trapdoor Control (SIMULATED)
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={!canManualActuate || Boolean(telemetry?.interlockEngaged)}
                        onClick={() => actions?.openTrapdoorManual()}
                        className="h-8 rounded border border-primary/50 bg-primary/15 text-primary font-mono text-[10px] hover:bg-primary/25 disabled:opacity-40"
                      >
                        Open Trapdoor
                      </button>
                      <button
                        type="button"
                        disabled={!canManualActuate}
                        onClick={() => actions?.closeTrapdoorManual()}
                        className="h-8 rounded border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/45 font-mono text-[10px] disabled:opacity-40"
                      >
                        Close Trapdoor
                      </button>
                    </div>
                    <p className="font-mono text-[9px] text-secondary-text leading-snug">
                      {telemetry?.interlockEngaged
                        ? 'Software interlock active: trapdoor blocked until carousel stops.'
                        : 'Interlock released. Manual open/close acts on _trapdoor.stl hinge.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Real Component Visibility Toggles */}
            <div className="lg:col-span-5 rounded-md bg-primary-background border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase text-primary">
                  Component Visibility
                </span>
                <button
                  type="button"
                  onClick={() => actions?.showAllSubsystems()}
                  className="font-mono text-[10px] text-secondary-text hover:text-primary"
                >
                  Show All
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {WASTE_SORTER_SUBSYSTEMS.map((sub) => {
                  const isOn = visibleSubsystems ? visibleSubsystems[sub.id] !== false : true;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      disabled={!snapshot?.sceneConnected}
                      aria-pressed={isOn}
                      onClick={() => actions?.toggleSubsystemVisibility(sub.id)}
                      className={`h-9 px-2.5 rounded border font-mono text-[10px] flex items-center gap-2 transition-colors disabled:opacity-40 ${
                        isOn
                          ? 'bg-elevated-surface border-primary/40 text-primary-text'
                          : 'bg-elevated-surface/40 border-white/[0.07] text-secondary-text line-through opacity-60'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: sub.color }}
                      />
                      <span className="truncate">{sub.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p className="font-mono text-[9px] text-secondary-text leading-snug pt-1 border-t border-white/[0.06]">
                Toggles directly update mesh visibility in the 3D scene above. Only original STL
                subsystems are listed.
              </p>
            </div>
          </div>

          {/* Bottom Row: Event History + STL Diagnostics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Event History */}
            <div className="lg:col-span-5 rounded-md bg-primary-background border border-white/[0.08] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase text-primary">
                  Event History ({events.length})
                </span>
                {events.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => actions?.clearEvents()}
                    className="font-mono text-[10px] text-secondary-text hover:text-primary-text"
                  >
                    Clear Log
                  </button>
                ) : null}
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 font-mono text-[10px]">
                {events.length === 0 ? (
                  <p className="text-secondary-text py-4">
                    No simulation events yet. Start a cycle or operate manual controls to log real
                    state transitions from the 3D scene.
                  </p>
                ) : (
                  events.map((ev) => {
                    const tone =
                      ev.severity === 'fault'
                        ? 'text-[#f3b1b1]'
                        : ev.severity === 'warning'
                          ? 'text-[#f0d9a4]'
                          : ev.severity === 'active'
                            ? 'text-primary'
                            : 'text-secondary-text';
                    return (
                      <div
                        key={ev.id}
                        className="flex items-start gap-2 rounded bg-elevated-surface/50 border border-white/[0.05] px-2 py-1.5 leading-snug"
                      >
                        <span className="text-secondary-text tabular-nums shrink-0 w-9">
                          {ev.timeSec.toFixed(1)}s
                        </span>
                        <span className={`${tone} uppercase text-[9px] shrink-0 w-16 truncate mt-0.5`}>
                          [{ev.stage}]
                        </span>
                        <span className="text-primary-text/90 flex-1">{ev.message}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Real STL & Simulation Diagnostics */}
            <div className="lg:col-span-7 rounded-md bg-primary-background border border-white/[0.08] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase text-primary">
                    STL &amp; Simulation Diagnostics
                  </span>
                  <span className="font-mono text-[10px] text-secondary-text tabular-nums">
                    {loadedCount} / {totalCount} files · {errorCount} errors
                  </span>
                </div>
                <div className="inline-flex flex-wrap rounded border border-white/[0.1] bg-elevated-surface p-0.5">
                  {(
                    [
                      { id: 'loaded', label: `Loaded (${loadedCount})` },
                      { id: 'errors', label: `Errors (${errorCount})` },
                      { id: 'missing', label: 'Unavailable / Unid.' },
                      { id: 'assumptions', label: 'Assumptions' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDiagTab(t.id)}
                      className={`h-6 px-2 rounded-xs font-mono text-[10px] transition-colors ${
                        diagTab === t.id
                          ? 'bg-primary text-primary-background font-medium'
                          : 'text-secondary-text hover:text-primary-text'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {diagTab === 'loaded' ? (
                <div className="max-h-52 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1 font-mono text-[10px]">
                  {manifestFiles.map((file) => {
                    const loaded = loadedSet.has(file);
                    const hasErr = errorMap.has(file);
                    const tris = loadStatus?.triangleCounts[file];
                    return (
                      <div
                        key={file}
                        className={`rounded border px-2 py-1.5 flex items-center justify-between gap-2 ${
                          hasErr
                            ? 'bg-[#2a1515] border-[#d66666]/50 text-[#f3b1b1]'
                            : loaded
                              ? 'bg-elevated-surface/55 border-primary/25 text-primary-text'
                              : 'bg-elevated-surface/35 border-white/[0.06] text-secondary-text'
                        }`}
                      >
                        <span className="truncate">{file}</span>
                        <span className="text-[9px] tabular-nums shrink-0 opacity-85">
                          {hasErr ? 'FAILED' : loaded ? (tris ? `${tris.toLocaleString()} tris` : 'OK') : 'PENDING'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {diagTab === 'errors' ? (
                <div className="max-h-52 overflow-y-auto space-y-1.5 font-mono text-[10px]">
                  {errorCount === 0 ? (
                    <div className="rounded border border-primary/30 bg-primary/[0.06] px-3 py-3 text-primary">
                      Zero STL loading errors reported by the active Three.js STLLoader.
                    </div>
                  ) : (
                    (loadStatus?.errors ?? []).map((err) => (
                      <div
                        key={`${err.file}-${err.message}`}
                        className="rounded border border-[#d66666]/50 bg-[#2a1515] px-3 py-2 space-y-0.5"
                      >
                        <span className="text-[#f3b1b1] font-medium block">{err.file}</span>
                        <span className="text-[#e2b9b9] block">{err.message}</span>
                      </div>
                    ))
                  )}
                </div>
              ) : null}

              {diagTab === 'missing' ? (
                <div className="max-h-52 overflow-y-auto space-y-1.5 font-mono text-[10px]">
                  <div className="rounded border border-[#c4836e]/45 bg-[#1e1613] px-3 py-2 space-y-0.5">
                    <span className="text-[#e6b3a0] font-medium block">
                      Unidentified Role: pivot_pin.stl (present in STL repo)
                    </span>
                    <span className="text-[#d9bfb4] block leading-snug">
                      18.00 × 15.59 × 18.35 mm located beneath platform.stl (Z = 6.15–24.50 mm). Exact
                      mechanical function and mating hardware are unconfirmed.
                    </span>
                  </div>
                  {ABSENT_FROM_STL.map((entry) => (
                    <div
                      key={entry.item}
                      className="rounded border border-white/[0.08] bg-elevated-surface/55 px-3 py-2 space-y-0.5"
                    >
                      <span className="text-primary-text font-medium block">{entry.item}</span>
                      <span className="text-secondary-text block leading-snug">{entry.detail}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              {diagTab === 'assumptions' ? (
                <ul className="max-h-52 overflow-y-auto space-y-1.5 font-mono text-[10px] list-disc list-inside text-secondary-text">
                  {SIM_ASSUMPTIONS.map((item) => (
                    <li
                      key={item}
                      className="rounded border border-white/[0.06] bg-elevated-surface/45 px-3 py-2 text-primary-text/90 leading-snug"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
