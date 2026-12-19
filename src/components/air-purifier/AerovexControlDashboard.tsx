import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Cpu,
  Fan,
  Layers,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  AEROVEX_FILTRATION_STAGES,
  AEROVEX_OPERATING_MODES,
  AerovexOperatingModeId,
} from '../../data/airPurifierData';
import { usePrefersReducedMotion } from '../../utils/motion';

export const DASHBOARD_SIMULATION_DISCLAIMER =
  'CONCEPTUAL SOFTWARE SIMULATION — NO PHYSICAL ESP32, SENSORS, OR FANS CONNECTED';

export type FanSpeedLabel = 'Level 1 (35%)' | 'Level 2 (65%)' | 'Level 3 (100%)';

export interface DashboardActivityEntry {
  id: string;
  timestamp: string;
  category: 'PWM Profile' | 'Fan Duty' | 'Input Sim' | 'Status Update';
  message: string;
}

const FAN_OPTIONS: ReadonlyArray<{
  level: 1 | 2 | 3;
  label: string;
  dutyPct: number;
  descriptor: string;
}> = [
  { level: 1, label: 'Level 1', dutyPct: 35, descriptor: 'Conceptual 35% PWM via Dual MOSFETs · Inlet Fan 1 + Booster Fan 2' },
  { level: 2, label: 'Level 2', dutyPct: 65, descriptor: 'Conceptual 65% PWM via Dual MOSFETs · Inlet Fan 1 + Booster Fan 2' },
  { level: 3, label: 'Level 3', dutyPct: 100, descriptor: 'Conceptual 100% PWM via Dual MOSFETs · Inlet Fan 1 + Booster Fan 2' },
];

const MODE_ICON_MAP: Record<AerovexOperatingModeId, React.ReactNode> = {
  auto: <Sparkles size={15} strokeWidth={1.85} aria-hidden="true" />,
  sleep: <Moon size={15} strokeWidth={1.85} aria-hidden="true" />,
  manual: <SlidersHorizontal size={15} strokeWidth={1.85} aria-hidden="true" />,
};

function getFanLabel(level: 1 | 2 | 3): FanSpeedLabel {
  if (level === 1) return 'Level 1 (35%)';
  if (level === 2) return 'Level 2 (65%)';
  return 'Level 3 (100%)';
}

export function formatDashboardTimestamp(): string {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function createInitialDashboardActivity(): DashboardActivityEntry[] {
  return [
    {
      id: 'init-status',
      timestamp: formatDashboardTimestamp(),
      category: 'Status Update',
      message:
        'Conceptual ESP32 PWM simulator initialized at blueprint OLED baseline (32 - NORMAL, Level 2 · 65% PWM).',
    },
  ];
}

interface AerovexControlDashboardProps {
  mode: AerovexOperatingModeId;
  fanLevel: 1 | 2 | 3;
  activity: ReadonlyArray<DashboardActivityEntry>;
  onSelectMode: (mode: AerovexOperatingModeId) => void;
  onSelectFanLevel: (level: 1 | 2 | 3) => void;
  onResetDemo: () => void;
}

export const AerovexControlDashboard: React.FC<AerovexControlDashboardProps> = ({
  mode,
  fanLevel,
  activity,
  onSelectMode,
  onSelectFanLevel,
  onResetDemo,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();

  // Simulated controller input channels matching the blueprint's "INPUTS" box
  const [simPmInput, setSimPmInput] = useState(32);
  const [simMq135Index, setSimMq135Index] = useState(24);
  const [simTempC, setSimTempC] = useState(26);
  const [simHumidityPct, setSimHumidityPct] = useState(48);

  const computedOutput = useMemo(() => {
    const recommendedLevel: 1 | 2 | 3 =
      simPmInput >= 75 || simMq135Index >= 65
        ? 3
        : simPmInput >= 45 || simMq135Index >= 40
          ? 2
          : 1;

    const effectiveLevel =
      mode === 'auto' ? recommendedLevel : mode === 'sleep' ? 1 : fanLevel;
    const duty = FAN_OPTIONS.find((f) => f.level === effectiveLevel)?.dutyPct ?? 65;

    const oledCode = simPmInput;
    const oledState =
      oledCode >= 75 ? 'HIGH' : oledCode >= 45 ? 'ELEVATED' : 'NORMAL';
    const ledColorLabel =
      oledCode >= 75
        ? 'Red / Alert State (Conceptual)'
        : oledCode >= 45
          ? 'Amber / Moderate State (Conceptual)'
          : 'Cyan / Normal State (Conceptual)';

    return {
      effectiveLevel,
      duty,
      oledString: `${oledCode} - ${oledState}`,
      ledColorLabel,
    };
  }, [mode, fanLevel, simPmInput, simMq135Index]);

  const modeLabel =
    AEROVEX_OPERATING_MODES.find((m) => m.id === mode)?.label ?? 'Auto Profile';
  const fanLabel = getFanLabel(fanLevel);

  const handleReset = () => {
    setSimPmInput(32);
    setSimMq135Index(24);
    setSimTempC(26);
    setSimHumidityPct(48);
    onResetDemo();
  };

  const handleModeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = AEROVEX_OPERATING_MODES.findIndex((m) => m.id === mode);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next =
        AEROVEX_OPERATING_MODES[(idx + 1) % AEROVEX_OPERATING_MODES.length];
      onSelectMode(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev =
        AEROVEX_OPERATING_MODES[
          (idx - 1 + AEROVEX_OPERATING_MODES.length) %
            AEROVEX_OPERATING_MODES.length
        ];
      onSelectMode(prev.id);
    }
  };

  const handleFanKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onSelectFanLevel(Math.min(3, fanLevel + 1) as 1 | 2 | 3);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onSelectFanLevel(Math.max(1, fanLevel - 1) as 1 | 2 | 3);
    }
  };

  const barTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div
      id="ap-control-dashboard"
      className="air-panel air-panel-edge rounded-xl overflow-hidden"
      aria-label="AeroSentinel conceptual ESP32 and Dual-Fan PWM simulator"
    >
      <div
        aria-hidden="true"
        className="air-accent-rule absolute top-0 left-0 right-0 opacity-85"
      />

      {/* Dashboard Header */}
      <div className="px-unit-5 sm:px-unit-8 py-unit-5 sm:py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm">
            <span className="air-gradient-accent">Conceptual Edge-AI Loop Simulator</span>
            <span className="text-secondary-text" aria-hidden="true">
              ·
            </span>
            <span className="text-secondary-text">
              Synced with 3D Tower Model
            </span>
          </div>
          <h3 className="font-headline text-headline-md text-primary-text text-balance">
            AeroSentinel ESP32 &amp; Dual-Fan PWM Console
          </h3>
          <p className="font-mono text-[11px] text-[var(--ap-cyan)] tracking-[0.04em]">
            {DASHBOARD_SIMULATION_DISCLAIMER}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-[var(--ap-hairline-strong)] bg-white/[0.04] hover:bg-white/[0.09] hover:border-[var(--ap-cyan)]/55 text-[var(--ap-ice)] inline-flex items-center gap-2 font-mono text-[12px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70"
          >
            <RotateCcw size={14} strokeWidth={1.9} aria-hidden="true" />
            <span>Reset Baseline (32 - NORMAL)</span>
          </button>
        </div>
      </div>

      {/* 1. Blueprint Output Channels Strip */}
      <div className="border-b border-[var(--ap-hairline)] bg-[rgba(4,8,16,0.72)]">
        <dl className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--ap-hairline)]">
          <div className="px-unit-5 sm:px-unit-8 py-unit-4 sm:py-unit-5 space-y-1">
            <dt className="font-mono text-[11px] text-secondary-text flex items-center justify-between gap-2">
              <span>Public AQI Screen (OLED)</span>
              <span className="text-[var(--ap-cyan)]">Simulated</span>
            </dt>
            <dd className="font-headline text-title-lg text-[var(--ap-ice)] tabular-nums">
              {computedOutput.oledString}
            </dd>
            <dd className="font-body text-[13px] text-secondary-text">
              Blueprint shows &quot;0.9I: 32 - NORMAL&quot; · LED Status: {computedOutput.ledColorLabel}
            </dd>
          </div>

          <div className="px-unit-5 sm:px-unit-8 py-unit-4 sm:py-unit-5 space-y-1">
            <dt className="font-mono text-[11px] text-secondary-text flex items-center justify-between gap-2">
              <span>Controller Mode &amp; Stage</span>
              <span className="text-[var(--ap-cyan)]">Conceptual</span>
            </dt>
            <dd className="font-headline text-title-lg text-primary-text">
              {modeLabel}
            </dd>
            <dd className="font-body text-[13px] text-secondary-text">
              ESP32 Predictive Algorithm → Dual MOSFETs
            </dd>
          </div>

          <div className="px-unit-5 sm:px-unit-8 py-unit-4 sm:py-unit-5 space-y-1">
            <dt className="font-mono text-[11px] text-secondary-text flex items-center justify-between gap-2">
              <span>Inlet Fan 1 &amp; Booster Fan 2</span>
              <span className="text-[var(--ap-cyan)]">Simulated PWM</span>
            </dt>
            <dd className="font-headline text-title-lg text-primary-text tabular-nums">
              {computedOutput.duty}% PWM{' '}
              <span className="text-secondary-text text-title-md font-normal">
                · {fanLabel}
              </span>
            </dd>
            <dd className="font-body text-[13px] text-secondary-text">
              Fan RPM, CFM &amp; voltage are not specified in blueprint
            </dd>
          </div>
        </dl>
      </div>

      {/* Main Split: Left PWM Controls | Right Simulated Sensor Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--ap-hairline)]">
        <div className="lg:col-span-5 p-unit-5 sm:p-unit-8 space-y-unit-6">
          <div className="space-y-unit-3">
            <div className="flex items-baseline justify-between gap-2">
              <h4
                id="ap-dash-mode-heading"
                className="font-headline text-title-md text-primary-text"
              >
                ESP32 PWM Profile
              </h4>
              <span className="font-mono text-[11px] text-[var(--ap-cyan)]">
                Simulated Control
              </span>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="ap-dash-mode-heading"
              onKeyDown={handleModeKeyDown}
              className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#050911] border border-[var(--ap-hairline)]"
            >
              {AEROVEX_OPERATING_MODES.map((m) => {
                const isSelected = m.id === mode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => onSelectMode(m.id)}
                    className={`min-h-[42px] px-2.5 py-2 rounded-md inline-flex items-center justify-center gap-1.5 font-headline text-[13px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      isSelected
                        ? 'bg-[var(--ap-electric)]/25 border border-[var(--ap-cyan)]/60 text-white'
                        : 'border border-transparent text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.04]'
                    }`}
                  >
                    {MODE_ICON_MAP[m.id]}
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="font-body text-[13px] text-secondary-text leading-relaxed">
              {AEROVEX_OPERATING_MODES.find((m) => m.id === mode)?.summary}
            </p>
          </div>

          <div className="border-t border-[var(--ap-hairline)]" />

          <div className="space-y-unit-3">
            <div className="flex items-baseline justify-between gap-2">
              <h4
                id="ap-dash-fan-heading"
                className="font-headline text-title-md text-primary-text flex items-center gap-2"
              >
                <Fan size={16} strokeWidth={1.85} aria-hidden="true" className="text-[var(--ap-cyan)]" />
                <span>Dual-Fan PWM Override</span>
              </h4>
              <span className="font-mono text-[11px] text-[var(--ap-cyan)]">
                Fan 1 &amp; Fan 2
              </span>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="ap-dash-fan-heading"
              onKeyDown={handleFanKeyDown}
              className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#050911] border border-[var(--ap-hairline)]"
            >
              {FAN_OPTIONS.map((opt) => {
                const isSelected = fanLevel === opt.level;
                return (
                  <button
                    key={opt.level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => onSelectFanLevel(opt.level)}
                    className={`min-h-[42px] px-3 py-2 rounded-md inline-flex items-center justify-center font-mono text-[12px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      isSelected
                        ? 'bg-[var(--ap-electric)]/25 border border-[var(--ap-cyan)]/60 text-white'
                        : 'border border-transparent text-secondary-text hover:text-[var(--ap-ice)] hover:bg-white/[0.04]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="font-body text-[13px] text-secondary-text">
              {FAN_OPTIONS.find((o) => o.level === fanLevel)?.descriptor}
            </p>
          </div>
        </div>

        {/* Simulated Sensor Inputs (PM2.5/10, MQ-135 Gas, Temp, Humidity) */}
        <div className="lg:col-span-7 p-unit-5 sm:p-unit-8 space-y-unit-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div className="space-y-0.5">
              <h4 className="font-headline text-title-md text-primary-text flex items-center gap-2">
                <Cpu size={16} strokeWidth={1.85} aria-hidden="true" className="text-[var(--ap-cyan)]" />
                <span>Simulated Sensor Input Channels</span>
              </h4>
              <p className="font-body text-[13px] text-secondary-text">
                Mirrors the four blueprint inputs (&quot;PM2.5/10, MQ-135 Gas, Temp, Humidity&quot;) to preview conceptual Auto PWM scaling.
              </p>
            </div>
            <span className="font-mono text-[11px] text-[var(--ap-cyan)] shrink-0">
              All sliders SIMULATED
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <div className="p-unit-4 rounded-lg border border-[var(--ap-hairline)] bg-[#050911] space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-secondary-text">PM2.5 / PM10 Input</span>
                <span className="text-[var(--ap-ice)] tabular-nums">{simPmInput} (Sim)</span>
              </div>
              <input
                type="range"
                min={10}
                max={120}
                value={simPmInput}
                onChange={(e) => setSimPmInput(Number(e.target.value))}
                aria-label="Simulated PM2.5/10 input level"
                className="w-full accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
              />
              <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden" aria-hidden="true">
                <motion.div
                  initial={false}
                  animate={{ scaleX: Math.min(1, simPmInput / 120) }}
                  transition={barTransition}
                  className="h-full w-full origin-left bg-gradient-to-r from-[var(--ap-electric)] to-[var(--ap-cyan)]"
                />
              </div>
            </div>

            <div className="p-unit-4 rounded-lg border border-[var(--ap-hairline)] bg-[#050911] space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-secondary-text">MQ-135 Gas Sensor</span>
                <span className="text-[var(--ap-ice)] tabular-nums">{simMq135Index} (Sim)</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={simMq135Index}
                onChange={(e) => setSimMq135Index(Number(e.target.value))}
                aria-label="Simulated MQ-135 Gas index"
                className="w-full accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
              />
              <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden" aria-hidden="true">
                <motion.div
                  initial={false}
                  animate={{ scaleX: Math.min(1, simMq135Index / 100) }}
                  transition={barTransition}
                  className="h-full w-full origin-left bg-gradient-to-r from-[var(--ap-electric)] to-[var(--ap-cyan)]"
                />
              </div>
            </div>

            <div className="p-unit-4 rounded-lg border border-[var(--ap-hairline)] bg-[#050911] space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-secondary-text">Temp Input Channel</span>
                <span className="text-[var(--ap-ice)] tabular-nums">{simTempC} °C (Sim)</span>
              </div>
              <input
                type="range"
                min={10}
                max={45}
                value={simTempC}
                onChange={(e) => setSimTempC(Number(e.target.value))}
                aria-label="Simulated ambient temperature"
                className="w-full accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
              />
            </div>

            <div className="p-unit-4 rounded-lg border border-[var(--ap-hairline)] bg-[#050911] space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-secondary-text">Humidity Input Channel</span>
                <span className="text-[var(--ap-ice)] tabular-nums">{simHumidityPct}% RH (Sim)</span>
              </div>
              <input
                type="range"
                min={20}
                max={90}
                value={simHumidityPct}
                onChange={(e) => setSimHumidityPct(Number(e.target.value))}
                aria-label="Simulated relative humidity"
                className="w-full accent-[#2f8eff] h-1.5 bg-white/[0.12] rounded-full cursor-pointer"
              />
            </div>
          </div>

          <p className="font-mono text-[11px] text-secondary-text">
            Blueprint note: Exact PM2.5/10 and Temp/Humidity sensor IC part numbers are not specified, and the top-level controller compartment has no drawn air-sampling port.
          </p>
        </div>
      </div>

      {/* Documented 2-Stage H13 HEPA Media Status */}
      <div className="border-t border-[var(--ap-hairline)] p-unit-5 sm:p-unit-8 space-y-unit-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h4 className="font-headline text-title-md text-primary-text flex items-center gap-2">
            <Layers size={16} strokeWidth={1.85} aria-hidden="true" className="text-[var(--ap-cyan)]" />
            <span>Documented Filtration Stages (2-Stage H13 HEPA)</span>
          </h4>
          <span className="font-mono text-[11px] text-[var(--ap-cyan)]">
            No filter-life sensor or access hatch specified on blueprint
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-unit-4">
          {AEROVEX_FILTRATION_STAGES.map((filter) => (
            <div
              key={filter.stage}
              className="rounded-lg border border-[var(--ap-hairline)] bg-[#050911] p-unit-4 sm:p-unit-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[var(--ap-cyan)]">Stage {filter.stage}</span>
                <span className="text-secondary-text">{filter.note}</span>
              </div>
              <h5 className="font-headline text-title-md text-[var(--ap-ice)]">
                {filter.name}
              </h5>
              <p className="font-mono text-[11px] text-secondary-text">
                Blueprint Label: {filter.blueprintLabel}
              </p>
              <p className="font-body text-[13px] text-secondary-text leading-relaxed">
                {filter.role}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Log */}
      <div className="border-t border-[var(--ap-hairline)] bg-[rgba(4,8,16,0.72)] p-unit-5 sm:p-unit-8 space-y-unit-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h4 className="font-headline text-title-md text-primary-text flex items-center gap-2">
            <Activity size={16} strokeWidth={1.85} aria-hidden="true" className="text-[var(--ap-cyan)]" />
            <span>Simulation Session Log</span>
          </h4>
          <span className="font-mono text-[11px] text-secondary-text">
            Session UI log only · Not hardware telemetry
          </span>
        </div>

        <ol className="divide-y divide-[var(--ap-hairline)] border-t border-b border-[var(--ap-hairline)]">
          {activity.slice(0, 8).map((entry) => (
            <li
              key={entry.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 text-[13px]"
            >
              <span className="font-mono text-[11px] text-secondary-text tabular-nums shrink-0 sm:w-20">
                {entry.timestamp}
              </span>
              <span className="font-mono text-[11px] text-[var(--ap-cyan)]/90 shrink-0 sm:w-28">
                {entry.category}
              </span>
              <span className="font-body text-secondary-text leading-snug">
                {entry.message}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
