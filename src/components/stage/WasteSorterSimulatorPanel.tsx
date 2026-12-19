import React from 'react';
import type { WasteSorterBackendState } from '../../hooks/useWasteSorterBackend';
import { WasteSorterBackendStrip } from './WasteSorterBackendStrip';
import {
  SampleObjectShape,
  SimulatorEvent,
  SimulatorStage,
  StlMotionTelemetry,
} from './WasteSorterStlCanvas';

export interface WasteSorterSimulatorPanelProps {
  telemetry: StlMotionTelemetry;
  events: SimulatorEvent[];
  backend?: WasteSorterBackendState;
  fallbackActive: boolean;
  sampleShape: SampleObjectShape;
  onSelectSampleShape: (shape: SampleObjectShape) => void;
  selectedBinIndex: number;
  onSelectBinIndex: (index: number) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  indexStepDeg: number;
  onIndexStepChange: (deg: number) => void;
  trapdoorLimitDeg: number;
  onTrapdoorLimitChange: (deg: number) => void;
  onStartCycle: () => void;
  onPauseCycle: () => void;
  onResumeCycle: () => void;
  onEmergencyStop: () => void;
  onReset: () => void;
  onClearLog: () => void;
}

const SAMPLE_OBJECTS: ReadonlyArray<{
  id: SampleObjectShape;
  label: string;
  icon: string;
}> = [
  { id: 'cube', label: 'Sample Cube', icon: 'deployed_code' },
  { id: 'cylinder', label: 'Sample Cylinder', icon: 'database' },
  { id: 'packet', label: 'Sample Packet', icon: 'inventory_2' },
  { id: 'sphere', label: 'Sample Sphere', icon: 'circle' },
];

const GENERIC_BINS: ReadonlyArray<{ index: number; label: string; angleLabel: string }> = [
  { index: 0, label: 'Bin 1', angleLabel: '270°' },
  { index: 1, label: 'Bin 2', angleLabel: '180°' },
  { index: 2, label: 'Bin 3', angleLabel: '90°' },
  { index: 3, label: 'Bin 4', angleLabel: '0°' },
];

const SEQUENCE_STAGES: ReadonlyArray<{
  id: SimulatorStage;
  step: number;
  label: string;
}> = [
  { id: 'waste_input', step: 1, label: 'Waste Input' },
  { id: 'inspection', step: 2, label: 'Inspection' },
  { id: 'classification', step: 3, label: 'Classification' },
  { id: 'positioning', step: 4, label: 'Positioning' },
  { id: 'discharge', step: 5, label: 'Discharge' },
  { id: 'complete', step: 6, label: 'Complete' },
];

function formatStageBadge(stage: SimulatorStage): { text: string; tone: string } {
  switch (stage) {
    case 'standby':
      return {
        text: 'STANDBY',
        tone: 'bg-elevated-surface border-white/[0.1] text-secondary-text',
      };
    case 'waste_input':
      return {
        text: '1 · WASTE INPUT',
        tone: 'bg-primary/15 border-primary/50 text-primary',
      };
    case 'inspection':
      return {
        text: '2 · INSPECTION',
        tone: 'bg-primary/15 border-primary/50 text-primary',
      };
    case 'classification':
      return {
        text: '3 · CLASSIFICATION',
        tone: 'bg-primary/15 border-primary/50 text-primary',
      };
    case 'positioning':
      return {
        text: '4 · POSITIONING',
        tone: 'bg-primary/15 border-primary/50 text-primary',
      };
    case 'discharge':
      return {
        text: '5 · DISCHARGE',
        tone: 'bg-primary/15 border-primary/50 text-primary',
      };
    case 'complete':
      return {
        text: '6 · CYCLE COMPLETE',
        tone: 'bg-primary/20 border-primary text-primary font-medium',
      };
    case 'paused':
      return {
        text: 'PAUSED',
        tone: 'bg-[#2a2417] border-[#c9a35b]/60 text-[#f0d9a4]',
      };
    case 'estopped':
      return {
        text: 'E-STOP ACTIVE',
        tone: 'bg-[#2d1717] border-[#d66666]/70 text-[#f3b1b1] font-medium',
      };
  }
}

export const WasteSorterSimulatorPanel: React.FC<WasteSorterSimulatorPanelProps> = ({
  telemetry,
  events,
  backend,
  fallbackActive,
  sampleShape,
  onSelectSampleShape,
  selectedBinIndex,
  onSelectBinIndex,
  speed,
  onSpeedChange,
  indexStepDeg,
  onIndexStepChange,
  trapdoorLimitDeg,
  onTrapdoorLimitChange,
  onStartCycle,
  onPauseCycle,
  onResumeCycle,
  onEmergencyStop,
  onReset,
  onClearLog,
}) => {
  const stage = telemetry.cycleStage;
  const effectiveStage = stage === 'paused' ? (telemetry.pausedFromStage ?? 'standby') : stage;
  const isCycleRunning =
    stage === 'waste_input' ||
    stage === 'inspection' ||
    stage === 'classification' ||
    stage === 'positioning' ||
    stage === 'discharge';
  const isPaused = stage === 'paused';
  const isEstopped = stage === 'estopped';
  const isComplete = stage === 'complete';

  const activeSequenceIdx = SEQUENCE_STAGES.findIndex((s) => s.id === effectiveStage);
  const badge = formatStageBadge(stage);

  const trapdoorBadgeTone =
    telemetry.trapdoorState === 'interlocked'
      ? 'text-[#f0d9a4]'
      : telemetry.trapdoorState === 'open' || telemetry.trapdoorState === 'opening'
        ? 'text-primary'
        : 'text-primary-text';

  return (
    <div className="space-y-3 pt-2 border-t border-white/[0.06]">
      {/* Real Backend Proxy Connectivity & Live Status Strip */}
      {backend ? <WasteSorterBackendStrip backend={backend} /> : null}

      {/* Honest Software-Only Simulation Banner */}
      <div className="rounded border border-[#c9a35b]/35 bg-[#221d14] px-2.5 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-[#e8cf9b] leading-snug">
          SOFTWARE SIMULATION ONLY — No physical sensors, motors, recognition models, or safety
          interlocks are connected.
        </span>
        <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded border w-fit shrink-0 ${badge.tone}`}>
          {badge.text}
        </span>
      </div>

      {/* 6-Stage Sequence Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
        {SEQUENCE_STAGES.map((s, idx) => {
          const isCurrent = effectiveStage === s.id && stage !== 'estopped';
          const isDone = activeSequenceIdx > idx || (stage === 'complete' && idx <= 5);
          return (
            <div
              key={s.id}
              className={`rounded border px-2 py-1.5 transition-colors ${
                isCurrent
                  ? 'border-primary bg-primary/15 text-primary'
                  : isDone
                    ? 'border-primary/35 bg-primary/[0.06] text-primary-text'
                    : 'border-white/[0.08] bg-elevated-surface/50 text-secondary-text'
              }`}
            >
              <span className="font-mono text-[9px] uppercase block opacity-80">
                Stage {s.step}
              </span>
              <span className="font-mono text-[10px] block truncate">{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Cycle Complete Summary Banner */}
      {isComplete ? (
        <div className="rounded border border-primary/50 bg-primary/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <span className="font-mono text-[11px] text-primary font-medium block">
              Cycle Complete — Delivered to Bin {telemetry.selectedBinIndex + 1}
            </span>
            <span className="font-mono text-[10px] text-primary-text tabular-nums">
              Simulation duration: {telemetry.simDurationSec.toFixed(1)}s · Completed cycles:{' '}
              {telemetry.cycleCount} · Software simulation only
            </span>
          </div>
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onStartCycle}
            className="h-8 px-3 rounded border border-primary bg-primary text-primary-background font-mono text-[11px] font-medium hover:opacity-90 disabled:opacity-40"
          >
            Run Another Cycle
          </button>
        </div>
      ) : null}

      {/* Emergency Stop Banner */}
      {isEstopped ? (
        <div className="rounded border border-[#d66666]/65 bg-[#2a1515] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <span className="font-mono text-[11px] text-[#f3b1b1] font-medium block">
              Emergency Stop Simulation Active
            </span>
            <span className="font-mono text-[10px] text-[#e0b8b8]">
              Software simulation halted immediately. This is NOT a physical safety interlock. Press
              Reset to clear and return to standby.
            </span>
          </div>
          <button
            type="button"
            disabled={fallbackActive}
            onClick={onReset}
            className="h-8 px-3 rounded border border-[#d66666]/60 bg-[#3a1d1d] text-[#f5c7c7] font-mono text-[11px] hover:bg-[#4b2525] disabled:opacity-40"
          >
            Clear &amp; Reset
          </button>
        </div>
      ) : null}

      {/* Input & Classification Controls Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {/* Stage 1: Generic Sample Object Input */}
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              1 · Sample Object Input
            </span>
            <span className="font-mono text-[9px] text-secondary-text">GENERIC / SIMULATED</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {SAMPLE_OBJECTS.map((obj) => {
              const selected = sampleShape === obj.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  disabled={fallbackActive || isCycleRunning}
                  aria-pressed={selected}
                  onClick={() => onSelectSampleShape(obj.id)}
                  className={`h-8 px-2 rounded border font-mono text-[10px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 ${
                    selected
                      ? 'bg-primary/15 border-primary/60 text-primary'
                      : 'bg-primary-background border-white/[0.08] text-secondary-text hover:text-primary-text'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {obj.icon}
                  </span>
                  <span className="truncate">{obj.label}</span>
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[9px] text-secondary-text leading-snug">
            No waste recognition or material classification is claimed. Objects feed into
            Hopper.stl.
          </p>
        </div>

        {/* Stage 3: Manual Generic Destination Bin Selection */}
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              3 · Destination Bin (Manual)
            </span>
            <span className="font-mono text-[9px] text-primary">
              TARGET: Bin {selectedBinIndex + 1}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {GENERIC_BINS.map((bin) => {
              const selected = selectedBinIndex === bin.index;
              const alignedNow = telemetry.activeDropBinIndex === bin.index;
              return (
                <button
                  key={bin.index}
                  type="button"
                  disabled={fallbackActive || isCycleRunning}
                  aria-pressed={selected}
                  onClick={() => onSelectBinIndex(bin.index)}
                  className={`h-11 px-1 rounded border font-mono transition-colors disabled:opacity-50 flex flex-col items-center justify-center leading-tight ${
                    selected
                      ? 'bg-primary/15 border-primary text-primary'
                      : 'bg-primary-background border-white/[0.08] text-secondary-text hover:text-primary-text'
                  }`}
                >
                  <span className="text-[11px] font-medium">{bin.label}</span>
                  <span className="text-[9px] opacity-75">
                    {alignedNow ? 'At Hopper' : bin.angleLabel}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="font-mono text-[9px] text-secondary-text leading-snug">
            Generic labels Bin 1–Bin 4 used until physical waste categories are confirmed.
          </p>
        </div>
      </div>

      {/* Primary Transport Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 rounded bg-elevated-surface/50 border border-white/[0.07] p-2.5">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={fallbackActive || isCycleRunning || isPaused || isEstopped}
            onClick={onStartCycle}
            className="h-9 sm:h-8 px-3 rounded border border-primary bg-primary text-primary-background font-mono text-[11px] font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              play_arrow
            </span>
            <span>Start Cycle</span>
          </button>

          <button
            type="button"
            disabled={fallbackActive || !isCycleRunning}
            onClick={onPauseCycle}
            className="h-9 sm:h-8 px-2.5 rounded border border-white/[0.14] bg-primary-background text-primary-text font-mono text-[11px] inline-flex items-center justify-center gap-1 hover:border-primary/45 disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              pause
            </span>
            <span>Pause</span>
          </button>

          <button
            type="button"
            disabled={fallbackActive || !isPaused}
            onClick={onResumeCycle}
            className="h-9 sm:h-8 px-2.5 rounded border border-primary/50 bg-primary/15 text-primary font-mono text-[11px] inline-flex items-center justify-center gap-1 hover:bg-primary/25 disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              resume
            </span>
            <span>Resume</span>
          </button>

          <button
            type="button"
            disabled={fallbackActive}
            onClick={onReset}
            className="h-9 sm:h-8 px-2.5 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[11px] inline-flex items-center justify-center disabled:opacity-40 sm:order-last"
          >
            Reset
          </button>

          <button
            type="button"
            disabled={fallbackActive || isEstopped}
            onClick={onEmergencyStop}
            title="Halts software simulation immediately (not a physical safety interlock)"
            className="col-span-2 sm:col-span-1 h-9 sm:h-8 px-2.5 rounded border border-[#d66666]/65 bg-[#311818] text-[#f3b1b1] font-mono text-[11px] inline-flex items-center justify-center gap-1 hover:bg-[#442121] disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              stop_circle
            </span>
            <span>Emergency Stop Simulation</span>
          </button>
        </div>

        {/* Speed + Config Assumptions */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06] xl:pt-0 xl:border-t-0">
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <label
              htmlFor="ws-sim-speed"
              className="font-mono text-[10px] uppercase text-secondary-text"
            >
              Speed
            </label>
            <input
              id="ws-sim-speed"
              type="range"
              min={0.25}
              max={3}
              step={0.25}
              value={speed}
              onChange={(e) => onSpeedChange(Number.parseFloat(e.target.value))}
              className="flex-1 sm:w-20 accent-[#46b980] cursor-pointer"
            />
            <span className="font-mono text-[10px] text-primary tabular-nums w-8 text-right">
              {speed.toFixed(2).replace(/\.00$/, '')}×
            </span>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Configurable indexing step assumption"
              value={indexStepDeg}
              onChange={(e) => onIndexStepChange(Number(e.target.value))}
              className="h-8 sm:h-7 px-2 rounded bg-primary-background border border-white/[0.12] font-mono text-[10px] text-primary-text"
            >
              <option value={45}>Index 45° (sim)</option>
              <option value={60}>Index 60° (sim)</option>
              <option value={90}>Index 90° (sim)</option>
              <option value={120}>Index 120° (sim)</option>
            </select>

            <select
              aria-label="Trapdoor opening limit angle"
              value={trapdoorLimitDeg}
              onChange={(e) => onTrapdoorLimitChange(Number(e.target.value))}
              className="h-8 sm:h-7 px-2 rounded bg-primary-background border border-white/[0.12] font-mono text-[10px] text-primary-text"
            >
              <option value={45}>Door 45°</option>
              <option value={60}>Door 60°</option>
              <option value={75}>Door 75°</option>
              <option value={85}>Door 85°</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Status Readout Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
        <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
          <span className="text-[9px] uppercase text-secondary-text block">Sim State</span>
          <span className="text-primary-text uppercase block truncate">{stage.replace('_', ' ')}</span>
          <span className="text-[9px] text-secondary-text tabular-nums">
            t = {telemetry.simDurationSec.toFixed(1)}s · #{telemetry.cycleCount}
          </span>
        </div>

        <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
          <span className="text-[9px] uppercase text-secondary-text block">Carousel Pos → Target</span>
          <span className="text-primary-text tabular-nums block">
            {telemetry.carouselAngleDeg}° → {telemetry.carouselTargetDeg}°
          </span>
          <span className="text-[9px] text-secondary-text">
            Aligned: Bin {telemetry.activeDropBinIndex + 1}
          </span>
        </div>

        <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
          <span className="text-[9px] uppercase text-secondary-text block">Trapdoor / Interlock</span>
          <span className={`uppercase block ${trapdoorBadgeTone}`}>
            {telemetry.trapdoorState}
          </span>
          <span className="text-[9px] text-secondary-text tabular-nums">
            {telemetry.trapdoorAngleDeg.toFixed(1)}° ·{' '}
            {telemetry.interlockEngaged ? 'LOCKED' : 'RELEASED'}
          </span>
        </div>

        <div className="rounded bg-elevated-surface/70 border border-white/[0.06] px-2.5 py-1.5">
          <span className="text-[9px] uppercase text-secondary-text block">Destination</span>
          <span className="text-primary block">Bin {selectedBinIndex + 1}</span>
          <span className="text-[9px] text-secondary-text">
            {telemetry.interlockEngaged ? 'Waiting alignment' : 'Ready / Aligned'}
          </span>
        </div>
      </div>

      {/* Stage 2 Conceptual Inspection Readings + Event Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        {/* Conceptual Sensors Card */}
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              2 · Conceptual Inspection Elements
            </span>
            <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-primary-background border border-white/[0.1] text-[#e8cf9b]">
              NOT IN STL · SIMULATED
            </span>
          </div>
          <div className="space-y-1.5 font-mono text-[10px]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 border-b border-white/[0.05] pb-1.5 sm:pb-1">
              <span className="text-secondary-text">Camera (conceptual)</span>
              <span className="text-primary-text sm:text-right break-words">
                {telemetry.simulatedSensors?.camera ?? 'Awaiting input · SIMULATED'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 border-b border-white/[0.05] pb-1.5 sm:pb-1">
              <span className="text-secondary-text">Moisture Detection</span>
              <span className="text-primary-text sm:text-right break-words">
                {telemetry.simulatedSensors?.moisture ?? 'Awaiting input · SIMULATED'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2">
              <span className="text-secondary-text">Metal Detection</span>
              <span className="text-primary-text sm:text-right break-words">
                {telemetry.simulatedSensors?.metal ?? 'Awaiting input · SIMULATED'}
              </span>
            </div>
          </div>
          <p className="font-mono text-[9px] text-secondary-text leading-snug">
            Camera, moisture, and metal sensors are not physically modeled in the STL assembly. No
            accuracy or real measurement values are claimed.
          </p>
        </div>

        {/* Step-by-Step Event Log */}
        <div className="rounded bg-elevated-surface/55 border border-white/[0.07] p-2.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-primary-text">
              Event Log ({events.length})
            </span>
            {events.length > 0 ? (
              <button
                type="button"
                onClick={onClearLog}
                className="font-mono text-[9px] text-secondary-text hover:text-primary-text"
              >
                Clear
              </button>
            ) : null}
          </div>
          <div className="max-h-28 overflow-y-auto space-y-1 pr-1 font-mono text-[10px]">
            {events.length === 0 ? (
              <p className="text-secondary-text text-[10px] py-2">
                Select a generic sample object and destination bin, then click Start Cycle.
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
                  <div key={ev.id} className="flex items-start gap-1.5 leading-snug">
                    <span className="text-secondary-text/80 tabular-nums shrink-0 w-9">
                      {ev.timeSec.toFixed(1)}s
                    </span>
                    <span className={`${tone} shrink-0 uppercase text-[9px] mt-0.5 w-16 truncate`}>
                      [{ev.stage}]
                    </span>
                    <span className="text-primary-text/90 flex-1">{ev.message}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
