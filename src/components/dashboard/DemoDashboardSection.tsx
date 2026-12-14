import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import {
  type ActivityLogEntry,
  type ActivityLogFilter,
  type ActivitySeverity,
  type DashboardTabKey,
  DEMO_WASTE_SCENARIOS,
  type DemoWasteScenario,
  GATE_STATUS_SEQUENCE,
  type GateStatusKey,
  INITIAL_ACTIVITY_LOG,
  SYSTEM_STATUS_SEQUENCE,
  type SystemStatusKey,
} from './demoDashboardData';

const DASHBOARD_TABS: ReadonlyArray<{
  key: DashboardTabKey;
  label: string;
}> = [
  { key: 'overview', label: 'Overview' },
  { key: 'classification', label: 'Classification & Sensors' },
  { key: 'mechanics', label: 'Carousel & Gate' },
  { key: 'log', label: 'Activity Log' },
];

type CarouselPositionState =
  | 'Referenced'
  | 'Holding'
  | 'Positioning'
  | 'Aligned'
  | 'Halted (Fault)';

interface CycleFrame {
  systemStatus: SystemStatusKey;
  gateStatus: GateStatusKey;
  carouselState: CarouselPositionState;
  classificationDone: boolean;
  delayMs: number;
  category: 'cycle' | 'sensors';
  severity: ActivitySeverity;
  subsystem: string;
  buildMessage: (scenario: DemoWasteScenario, alreadyAligned: boolean) => string;
}

const CYCLE_SEQUENCE: readonly CycleFrame[] = [
  {
    systemStatus: 'inspecting',
    gateStatus: 'closed',
    carouselState: 'Referenced',
    classificationDone: false,
    delayMs: 1100,
    category: 'sensors',
    severity: 'active',
    subsystem: 'Sensor Hub',
    buildMessage: (s) =>
      `Simulated inspection started for ${s.categoryLabel}; LED illumination, vision frame, moisture, and inductive coil active.`,
  },
  {
    systemStatus: 'classified',
    gateStatus: 'closed',
    carouselState: 'Referenced',
    classificationDone: true,
    delayMs: 1000,
    category: 'cycle',
    severity: 'active',
    subsystem: 'AI Classification',
    buildMessage: (s) =>
      `Simulated classification complete: ${s.categoryLabel} (${s.simulatedConfidence} simulated confidence).`,
  },
  {
    systemStatus: 'positioning',
    gateStatus: 'closed',
    carouselState: 'Positioning',
    classificationDone: true,
    delayMs: 1150,
    category: 'cycle',
    severity: 'active',
    subsystem: 'Carousel Drive',
    buildMessage: (s, alreadyAligned) =>
      alreadyAligned
        ? `Simulated carousel already aligned at ${s.compartmentLabel} (conceptual ${s.conceptualAngleDeg}° position).`
        : `Simulated carousel indexing to ${s.compartmentLabel} (conceptual ${s.conceptualAngleDeg}° position).`,
  },
  {
    systemStatus: 'releasing',
    gateStatus: 'opening',
    carouselState: 'Aligned',
    classificationDone: true,
    delayMs: 650,
    category: 'cycle',
    severity: 'active',
    subsystem: 'Holding Gate',
    buildMessage: (s) =>
      `Compartment ${s.index} aligned (Simulated); servo gate status set to Opening.`,
  },
  {
    systemStatus: 'releasing',
    gateStatus: 'open',
    carouselState: 'Aligned',
    classificationDone: true,
    delayMs: 800,
    category: 'cycle',
    severity: 'active',
    subsystem: 'Holding Gate',
    buildMessage: (s) =>
      `Simulated gate Open; item released into ${s.compartmentLabel}.`,
  },
  {
    systemStatus: 'releasing',
    gateStatus: 'closing',
    carouselState: 'Aligned',
    classificationDone: true,
    delayMs: 650,
    category: 'cycle',
    severity: 'info',
    subsystem: 'Holding Gate',
    buildMessage: () => 'Simulated release complete; servo gate status set to Closing.',
  },
  {
    systemStatus: 'ready',
    gateStatus: 'closed',
    carouselState: 'Aligned',
    classificationDone: true,
    delayMs: 0,
    category: 'cycle',
    severity: 'info',
    subsystem: 'Demo Runtime',
    buildMessage: () =>
      'Gate Closed; simulated cycle finished and dashboard returned to System ready.',
  },
];

function formatSimTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderSpecimenSilhouette(kind: DemoWasteScenario['schematicKind']) {
  switch (kind) {
    case 'bottle':
      return (
        <g stroke="#46B980" strokeWidth="1.5" fill="rgba(70,185,128,0.1)">
          <rect x="142" y="72" width="16" height="10" rx="2" />
          <path d="M140 82 L160 82 L168 100 L168 148 Q168 154 162 154 L138 154 Q132 154 132 148 L132 100 Z" />
          <line x1="134" y1="112" x2="166" y2="112" strokeOpacity="0.45" strokeDasharray="3 2" />
        </g>
      );
    case 'carton':
      return (
        <g stroke="#8B93A0" strokeWidth="1.5" fill="rgba(139,147,160,0.12)">
          <rect x="120" y="84" width="60" height="62" rx="3" />
          <line x1="120" y1="100" x2="180" y2="100" strokeOpacity="0.6" />
          <line x1="136" y1="118" x2="164" y2="118" strokeOpacity="0.45" />
          <line x1="136" y1="128" x2="156" y2="128" strokeOpacity="0.45" />
        </g>
      );
    case 'organic':
      return (
        <g stroke="#46B980" strokeWidth="1.5" fill="rgba(70,185,128,0.14)">
          <path d="M124 128 C118 104 138 78 164 82 C182 85 184 114 172 134 C160 152 130 148 124 128 Z" />
          <path d="M144 92 Q152 114 148 134" fill="none" strokeOpacity="0.55" />
        </g>
      );
    case 'can':
      return (
        <g stroke="#B8864C" strokeWidth="1.5" fill="rgba(184,134,76,0.14)">
          <ellipse cx="150" cy="84" rx="22" ry="7" />
          <path d="M128 84 L128 144 A22 7 0 0 0 172 144 L172 84" />
          <line x1="128" y1="104" x2="172" y2="104" strokeOpacity="0.45" />
          <line x1="128" y1="124" x2="172" y2="124" strokeOpacity="0.45" />
        </g>
      );
    case 'fragment':
    default:
      return (
        <g stroke="#949BA8" strokeWidth="1.5" fill="rgba(148,155,168,0.12)">
          <polygon points="150,78 180,98 170,144 132,148 118,110" />
          <line x1="136" y1="108" x2="164" y2="126" strokeOpacity="0.45" />
        </g>
      );
  }
}

export const DemoDashboardSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTabKey>('overview');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [systemStatus, setSystemStatus] = useState<SystemStatusKey>('ready');
  const [gateStatus, setGateStatus] = useState<GateStatusKey>('closed');
  const [carouselState, setCarouselState] = useState<CarouselPositionState>('Referenced');
  const [alignedIndex, setAlignedIndex] = useState(0);
  const [classificationDone, setClassificationDone] = useState(false);
  const [cycleRunning, setCycleRunning] = useState(false);
  const [manualStepIdx, setManualStepIdx] = useState<number>(-1);
  const [logFilter, setLogFilter] = useState<ActivityLogFilter>('all');
  const [logs, setLogs] = useState<ActivityLogEntry[]>(() => [...INITIAL_ACTIVITY_LOG]);

  const timersRef = useRef<number[]>([]);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cycleRunningRef = useRef(false);
  const simSecondsRef = useRef(2);
  const nextLogIdRef = useRef(INITIAL_ACTIVITY_LOG.length + 1);
  const scenario = DEMO_WASTE_SCENARIOS[selectedIndex];

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const appendLog = useCallback(
    (
      category: ActivityLogEntry['category'],
      severity: ActivitySeverity,
      subsystem: string,
      message: string,
    ) => {
      simSecondsRef.current += 2;
      const entry: ActivityLogEntry = {
        id: nextLogIdRef.current,
        timestamp: formatSimTime(simSecondsRef.current),
        category,
        severity,
        subsystem,
        message,
      };
      nextLogIdRef.current += 1;
      setLogs((prev) => [entry, ...prev].slice(0, 40));
    },
    [],
  );

  const applyFrame = useCallback(
    (
      frame: CycleFrame,
      activeScenario: DemoWasteScenario,
      targetScenarioIdx: number,
      alreadyAligned: boolean,
    ) => {
      setSystemStatus(frame.systemStatus);
      setGateStatus(frame.gateStatus);
      setCarouselState(
        frame.carouselState === 'Referenced' && targetScenarioIdx !== alignedIndex && alignedIndex !== 0
          ? 'Holding'
          : frame.carouselState,
      );
      setClassificationDone(frame.classificationDone);
      if (frame.carouselState === 'Positioning' || frame.carouselState === 'Aligned') {
        setAlignedIndex(targetScenarioIdx);
      }
      appendLog(
        frame.category,
        frame.severity,
        frame.subsystem,
        frame.buildMessage(activeScenario, alreadyAligned),
      );
    },
    [alignedIndex, appendLog],
  );

  const handleSelectCategory = useCallback(
    (idx: number) => {
      if (cycleRunningRef.current || cycleRunning) return;
      const nextScenario = DEMO_WASTE_SCENARIOS[idx];
      setSelectedIndex(idx);
      setManualStepIdx(-1);
      if (systemStatus !== 'fault') {
        setSystemStatus('ready');
        setGateStatus('closed');
        setCarouselState(alignedIndex === 0 ? 'Referenced' : 'Holding');
        setClassificationDone(false);
      }
      appendLog(
        'cycle',
        'info',
        'Demo Selection',
        `Simulated sample category set to ${nextScenario.categoryLabel} (target ${nextScenario.compartmentLabel}).`,
      );
    },
    [alignedIndex, appendLog, cycleRunning, systemStatus],
  );

  const handleRunCycle = useCallback(() => {
    if (cycleRunningRef.current || cycleRunning) return;
    if (systemStatus === 'fault') {
      appendLog(
        'fault',
        'warning',
        'Safety Check',
        'Clear the simulated System fault before running a simulated sorting cycle.',
      );
      return;
    }

    clearScheduledTimers();
    const targetIdx = selectedIndex;
    const wasAlreadyAligned = alignedIndex === targetIdx;
    const activeScenario = DEMO_WASTE_SCENARIOS[targetIdx];
    cycleRunningRef.current = true;
    setCycleRunning(true);
    setManualStepIdx(-1);

    let elapsed = 0;
    CYCLE_SEQUENCE.forEach((frame, stepIdx) => {
      const tid = window.setTimeout(() => {
        applyFrame(frame, activeScenario, targetIdx, wasAlreadyAligned);
        if (stepIdx === CYCLE_SEQUENCE.length - 1) {
          cycleRunningRef.current = false;
          setCycleRunning(false);
        }
      }, elapsed);
      timersRef.current.push(tid);
      elapsed += frame.delayMs;
    });
  }, [alignedIndex, appendLog, applyFrame, clearScheduledTimers, cycleRunning, selectedIndex, systemStatus]);

  const handleStepNext = useCallback(() => {
    if (cycleRunningRef.current || cycleRunning) return;
    if (systemStatus === 'fault') {
      appendLog(
        'fault',
        'warning',
        'Safety Check',
        'Clear the simulated System fault before stepping through the demonstration.',
      );
      return;
    }
    const nextIdx = (manualStepIdx + 1) % CYCLE_SEQUENCE.length;
    setManualStepIdx(nextIdx);
    applyFrame(CYCLE_SEQUENCE[nextIdx], scenario, selectedIndex, alignedIndex === selectedIndex);
    if (nextIdx === CYCLE_SEQUENCE.length - 1) {
      setManualStepIdx(-1);
    }
  }, [alignedIndex, appendLog, applyFrame, cycleRunning, manualStepIdx, scenario, selectedIndex, systemStatus]);

  const handleToggleFault = useCallback(() => {
    clearScheduledTimers();
    cycleRunningRef.current = false;
    setCycleRunning(false);
    setManualStepIdx(-1);

    if (systemStatus === 'fault') {
      setSystemStatus('ready');
      setGateStatus('closed');
      setCarouselState(alignedIndex === 0 ? 'Referenced' : 'Holding');
      setClassificationDone(false);
      appendLog(
        'fault',
        'info',
        'Fault Recovery',
        'Simulated fault cleared; dashboard restored to System ready with Gate Closed.',
      );
    } else {
      setSystemStatus('fault');
      setGateStatus('closed');
      setCarouselState('Halted (Fault)');
      setClassificationDone(false);
      appendLog(
        'fault',
        'fault',
        'Fault Simulation',
        'Simulated fault injected: holding gate kept Closed, carousel positioning halted, awaiting operator reset.',
      );
    }
  }, [alignedIndex, appendLog, clearScheduledTimers, systemStatus]);

  const handleResetDemo = useCallback(() => {
    clearScheduledTimers();
    cycleRunningRef.current = false;
    setCycleRunning(false);
    setManualStepIdx(-1);
    setSelectedIndex(0);
    setAlignedIndex(0);
    setSystemStatus('ready');
    setGateStatus('closed');
    setCarouselState('Referenced');
    setClassificationDone(false);
    appendLog(
      'cycle',
      'info',
      'Demo Reset',
      'Demonstration reset to System ready, Gate Closed, Compartment 01 · Plastic (Simulated).',
    );
  }, [appendLog, clearScheduledTimers]);

  const sensorCards = useMemo(() => {
    if (systemStatus === 'fault') {
      return [
        {
          id: 'camera',
          name: 'AI Vision Camera',
          status: 'Simulated Fault Interlock',
          reading: 'Capture suspended (Simulated)',
          tone: 'fault' as const,
        },
        {
          id: 'moisture',
          name: 'Moisture Sensor',
          status: 'Simulated Fault Interlock',
          reading: 'Probe sampling paused (Simulated)',
          tone: 'fault' as const,
        },
        {
          id: 'metal',
          name: 'Metal Detector',
          status: 'Simulated Fault Interlock',
          reading: 'Coil scan halted (Simulated)',
          tone: 'fault' as const,
        },
        {
          id: 'led',
          name: 'LED Array',
          status: 'Standby (Simulated)',
          reading: 'Chamber illumination off (Simulated)',
          tone: 'idle' as const,
        },
      ];
    }

    if (systemStatus === 'inspecting') {
      return [
        {
          id: 'camera',
          name: 'AI Vision Camera',
          status: 'Capturing (Simulated)',
          reading: 'Acquiring optical frame (Simulated)',
          tone: 'active' as const,
        },
        {
          id: 'moisture',
          name: 'Moisture Sensor',
          status: 'Sampling (Simulated)',
          reading: 'Evaluating capacitive probes (Simulated)',
          tone: 'active' as const,
        },
        {
          id: 'metal',
          name: 'Metal Detector',
          status: 'Scanning (Simulated)',
          reading: 'Polling inductive coil (Simulated)',
          tone: 'active' as const,
        },
        {
          id: 'led',
          name: 'LED Array',
          status: 'Illuminating (Simulated)',
          reading: 'Inspection chamber lit (Simulated)',
          tone: 'active' as const,
        },
      ];
    }

    if (classificationDone) {
      return [
        {
          id: 'camera',
          name: 'AI Vision Camera',
          status: 'Frame Evaluated (Simulated)',
          reading: scenario.cameraReading,
          tone: 'ok' as const,
        },
        {
          id: 'moisture',
          name: 'Moisture Sensor',
          status: 'Observation Ready (Simulated)',
          reading: scenario.moistureReading,
          tone: 'ok' as const,
        },
        {
          id: 'metal',
          name: 'Metal Detector',
          status: 'Observation Ready (Simulated)',
          reading: scenario.metalReading,
          tone: 'ok' as const,
        },
        {
          id: 'led',
          name: 'LED Array',
          status: systemStatus === 'classified' ? 'Active (Simulated)' : 'Standby (Simulated)',
          reading:
            systemStatus === 'classified'
              ? scenario.ledReading
              : 'Chamber illumination off — standby (Simulated)',
          tone: systemStatus === 'classified' ? ('active' as const) : ('idle' as const),
        },
      ];
    }

    return [
      {
        id: 'camera',
        name: 'AI Vision Camera',
        status: 'Standby (Simulated)',
        reading: 'Awaiting waste drop trigger (Simulated)',
        tone: 'idle' as const,
      },
      {
        id: 'moisture',
        name: 'Moisture Sensor',
        status: 'Standby (Simulated)',
        reading: 'Baseline capacitive idle (Simulated)',
        tone: 'idle' as const,
      },
      {
        id: 'metal',
        name: 'Metal Detector',
        status: 'Standby (Simulated)',
        reading: 'Inductive coil standby (Simulated)',
        tone: 'idle' as const,
      },
      {
        id: 'led',
        name: 'LED Array',
        status: 'Standby (Simulated)',
        reading: 'Chamber illumination ready (Simulated)',
        tone: 'idle' as const,
      },
    ];
  }, [classificationDone, scenario, systemStatus]);

  const activeSystemMeta =
    SYSTEM_STATUS_SEQUENCE.find((s) => s.key === systemStatus) ?? SYSTEM_STATUS_SEQUENCE[0];
  const activeGateMeta =
    GATE_STATUS_SEQUENCE.find((g) => g.key === gateStatus) ?? GATE_STATUS_SEQUENCE[0];
  const alignedScenario = DEMO_WASTE_SCENARIOS[alignedIndex];

  const filteredLogs = useMemo(() => {
    if (logFilter === 'all') return logs;
    return logs.filter((entry) => entry.category === logFilter);
  }, [logFilter, logs]);

  const showClassification = activeTab === 'overview' || activeTab === 'classification';
  const showSensors = activeTab === 'overview' || activeTab === 'classification';
  const showCarousel = activeTab === 'overview' || activeTab === 'mechanics';
  const showGate = activeTab === 'overview' || activeTab === 'mechanics';
  const showLog = activeTab === 'overview' || activeTab === 'log';

  return (
    <section
      id="demo-dashboard"
      aria-label="WS-01A interactive demonstration dashboard using simulated data"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Header & Simulation Tab Strip */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-label-sm uppercase">
                <span className="text-primary">08B · DEMONSTRATION DASHBOARD</span>
                <span className="text-secondary-text" aria-hidden="true">·</span>
                <span className="text-secondary-text">SIMULATED DATA ONLY</span>
              </div>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text text-balance">
                  Interactive Sorting Demonstration Console
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Step through simulated WS-01A operating states across inspection, laptop-based AI classification, five-bin carousel alignment, holding gate actuation, and chronological activity logging.
              </p>
            </div>

            {/* Dashboard Tab Navigation */}
            <div
              role="tablist"
              aria-label="Demonstration dashboard views"
              onKeyDown={(e) => {
                const currentIdx = DASHBOARD_TABS.findIndex((t) => t.key === activeTab);
                let nextIdx = -1;
                if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % DASHBOARD_TABS.length;
                else if (e.key === 'ArrowLeft')
                  nextIdx = (currentIdx - 1 + DASHBOARD_TABS.length) % DASHBOARD_TABS.length;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = DASHBOARD_TABS.length - 1;
                if (nextIdx >= 0) {
                  e.preventDefault();
                  setActiveTab(DASHBOARD_TABS[nextIdx].key);
                  tabRefs.current[nextIdx]?.focus();
                }
              }}
              className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-primary-background border border-white/[0.08] shrink-0 self-start lg:self-end"
            >
              {DASHBOARD_TABS.map((tab, idx) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`demo-tab-${tab.key}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="demo-dashboard-tabpanel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.key)}
                    className={`h-9 px-3 rounded-sm font-mono text-[12px] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                      isActive
                        ? 'bg-primary text-primary-background font-medium'
                        : 'text-secondary-text hover:text-primary-text hover:bg-white/[0.04]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </header>

          {/* Explicit Frontend-Only Simulation Disclosure */}
          <div
            role="note"
            aria-label="Simulated demonstration disclaimer"
            className="rounded-md bg-primary-background border border-white/[0.1] px-unit-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <span
                className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5"
                aria-hidden="true"
              >
                info
              </span>
              <p className="font-body text-body-md text-secondary-text">
                <span className="text-primary-text font-medium">Frontend Demonstration Only:</span>{' '}
                All readings, confidence figures, sensor states, carousel positions, and gate transitions below are simulated UI states. No physical sensors, motors, or prototype hardware are connected or remotely controllable.
              </p>
            </div>
            <span className="font-mono text-[11px] uppercase text-primary whitespace-nowrap shrink-0">
              Mode: UI Simulation
            </span>
          </div>

          {/* Interactive Controls: Waste Category Selector + Cycle Actions */}
          <div className="rounded-md bg-primary-background border border-white/[0.08] p-unit-4 space-y-unit-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-unit-4">
              {/* Category Selection */}
              <div className="space-y-2">
                <span className="font-mono text-label-sm uppercase text-secondary-text block">
                  Select Simulated Waste Category
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {DEMO_WASTE_SCENARIOS.map((item, idx) => {
                    const isSelected = selectedIndex === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={cycleRunning}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectCategory(idx)}
                        className={`h-10 px-3.5 rounded-md border inline-flex items-center gap-2 font-mono text-[12px] whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                          isSelected
                            ? 'bg-primary/[0.12] border-primary text-primary-text'
                            : 'bg-elevated-surface border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-white/[0.2]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: item.swatchHex }}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums opacity-75">{item.index}</span>
                        <span>{item.categoryLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cycle Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={cycleRunning}
                  onClick={handleRunCycle}
                  className="h-10 px-4 rounded-md bg-primary text-primary-background font-mono text-[12px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>{cycleRunning ? 'Simulating Cycle…' : 'Run Simulated Cycle'}</span>
                </button>

                <button
                  type="button"
                  disabled={cycleRunning}
                  onClick={handleStepNext}
                  className="h-10 px-3.5 rounded-md bg-elevated-surface border border-white/[0.12] text-primary-text hover:border-primary/50 font-mono text-[12px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    skip_next
                  </span>
                  <span>Step Phase</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleFault}
                  className={`h-10 px-3.5 rounded-md border font-mono text-[12px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    systemStatus === 'fault'
                      ? 'bg-[#EF4444]/15 border-[#EF4444]/60 text-[#FCA5A5]'
                      : 'bg-elevated-surface border-white/[0.12] text-secondary-text hover:text-primary-text hover:border-[#F59E0B]/50'
                  }`}
                >
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    {systemStatus === 'fault' ? 'build' : 'warning'}
                  </span>
                  <span>{systemStatus === 'fault' ? 'Clear Fault' : 'Simulate Fault'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="h-10 px-3.5 rounded-md bg-elevated-surface border border-white/[0.12] text-secondary-text hover:text-primary-text hover:border-white/[0.24] font-mono text-[12px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                >
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    restart_alt
                  </span>
                  <span>Reset Demo</span>
                </button>
              </div>
            </div>
          </div>

          {/* 1. SYSTEM STATUS (Always Visible Header Anchor Across Overview & Focus Tabs) */}
          <section
            aria-label="Simulated system status"
            className="rounded-md bg-primary-background border border-white/[0.08] p-unit-4 space-y-unit-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-label-sm uppercase text-primary">
                  01 · System Status
                </span>
                <span className="text-secondary-text" aria-hidden="true">·</span>
                <span className="font-mono text-[11px] text-secondary-text">
                  Simulated State Machine
                </span>
              </div>
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 font-mono text-[12px]"
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    systemStatus === 'fault' ? 'text-[#F87171]' : 'text-primary'
                  }`}
                  aria-hidden="true"
                >
                  {activeSystemMeta.icon}
                </span>
                <span
                  className={
                    systemStatus === 'fault' ? 'text-[#FCA5A5] font-medium' : 'text-primary-text font-medium'
                  }
                >
                  {activeSystemMeta.label}
                </span>
                <span className="text-secondary-text">(Simulated)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {SYSTEM_STATUS_SEQUENCE.map((stateItem) => {
                const isCurrent = systemStatus === stateItem.key;
                const isFault = stateItem.key === 'fault';
                return (
                  <div
                    key={stateItem.key}
                    className={`rounded-sm border px-3 py-2.5 flex items-center gap-2 transition-colors duration-150 ${
                      isCurrent
                        ? isFault
                          ? 'bg-[#EF4444]/15 border-[#EF4444]/60 text-[#FCA5A5]'
                          : 'bg-primary/[0.12] border-primary/60 text-primary-text'
                        : 'bg-elevated-surface/40 border-white/[0.06] text-secondary-text'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[16px] shrink-0 ${
                        isCurrent
                          ? isFault
                            ? 'text-[#F87171]'
                            : 'text-primary'
                          : 'text-secondary-text/60'
                      }`}
                      aria-hidden="true"
                    >
                      {stateItem.icon}
                    </span>
                    <span className="font-mono text-[11px] leading-tight">{stateItem.label}</span>
                  </div>
                );
              })}
            </div>

            <p className="font-body text-body-md text-secondary-text">
              {activeSystemMeta.shortDesc}
            </p>
          </section>

          {/* Main Dashboard 12-Column Panels */}
          <div
            id="demo-dashboard-tabpanel"
            role="tabpanel"
            aria-labelledby={`demo-tab-${activeTab}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-unit-4 md:gap-unit-5"
          >
            {/* 2. WASTE CLASSIFICATION */}
            {showClassification && (
              <section
                aria-label="Simulated waste classification"
                className={`${
                  activeTab === 'classification' ? 'lg:col-span-6' : 'lg:col-span-7'
                } rounded-md bg-primary-background border border-white/[0.08] p-unit-4 sm:p-unit-5 flex flex-col justify-between gap-unit-4`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    02 · Waste Classification
                  </span>
                  <span className="font-mono text-[11px] text-secondary-text">
                    Simulated Output
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-unit-4 items-stretch">
                  {/* Camera Preview Placeholder */}
                  <div className="sm:col-span-6 rounded-md bg-[#050609] border border-white/[0.08] p-3 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-secondary-text uppercase">
                      <span>Camera Preview Placeholder</span>
                      <span className="text-primary">
                        {systemStatus === 'inspecting'
                          ? 'Sampling'
                          : systemStatus === 'fault'
                            ? 'Halted'
                            : 'Simulated'}
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 300 185"
                      role="img"
                      aria-label={`Simulated optical chamber preview placeholder for ${scenario.categoryLabel}`}
                      className="w-full h-auto rounded-xs bg-[#080A0F] border border-white/[0.06]"
                    >
                      {/* Subtle Grid */}
                      <defs>
                        <pattern id="dashCamGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path
                            d="M 20 0 L 0 0 0 20"
                            fill="none"
                            stroke="rgba(255,255,255,0.04)"
                            strokeWidth="1"
                          />
                        </pattern>
                      </defs>
                      <rect width="300" height="185" fill="url(#dashCamGrid)" />

                      {/* Overhead LED illumination beam during inspection / classified */}
                      {(systemStatus === 'inspecting' || classificationDone) &&
                        systemStatus !== 'fault' && (
                          <polygon
                            points="115,14 185,14 238,162 62,162"
                            fill="rgba(70, 185, 128, 0.08)"
                          />
                        )}

                      {/* Chamber Holding Plate Base */}
                      <line
                        x1="44"
                        y1="160"
                        x2="256"
                        y2="160"
                        stroke="rgba(148, 155, 168, 0.45)"
                        strokeWidth="2"
                      />

                      {/* Specimen Silhouette */}
                      {systemStatus === 'fault' ? (
                        <text
                          x="150"
                          y="102"
                          textAnchor="middle"
                          fill="#FCA5A5"
                          fontSize="11"
                          fontFamily="monospace"
                        >
                          SIMULATED FAULT — NO FRAME
                        </text>
                      ) : (
                        renderSpecimenSilhouette(scenario.schematicKind)
                      )}

                      {/* Optical Bounding Reticle */}
                      <g
                        stroke={classificationDone ? '#46B980' : 'rgba(148, 155, 168, 0.55)'}
                        strokeWidth="1.25"
                        fill="none"
                      >
                        <polyline points="96,74 96,62 110,62" />
                        <polyline points="190,62 204,62 204,74" />
                        <polyline points="96,144 96,156 110,156" />
                        <polyline points="190,156 204,156 204,144" />
                      </g>

                      <text
                        x="10"
                        y="177"
                        fill="rgba(148,155,168,0.8)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        SIMULATED PREVIEW · NO LIVE HARDWARE FEED
                      </text>
                    </svg>

                    <span className="font-mono text-[11px] text-secondary-text truncate">
                      {scenario.simulatedSpecimenName}
                    </span>
                  </div>

                  {/* Classification Readouts */}
                  <div className="sm:col-span-6 flex flex-col justify-between gap-3">
                    <dl className="divide-y divide-white/[0.06]">
                      <div className="py-2 flex items-center justify-between gap-2">
                        <dt className="font-mono text-[11px] uppercase text-secondary-text">
                          Waste Category
                        </dt>
                        <dd className="font-headline text-title-md text-primary-text">
                          {scenario.categoryLabel}
                        </dd>
                      </div>

                      <div className="py-2 flex items-center justify-between gap-2">
                        <dt className="font-mono text-[11px] uppercase text-secondary-text">
                          Confidence (Sim.)
                        </dt>
                        <dd className="font-mono text-title-md text-primary tabular-nums">
                          {systemStatus === 'fault'
                            ? 'Halted'
                            : classificationDone
                              ? `${scenario.simulatedConfidence} (Sim)`
                              : systemStatus === 'inspecting'
                                ? 'Evaluating…'
                                : 'Standby'}
                        </dd>
                      </div>

                      <div className="py-2 space-y-1">
                        <dt className="font-mono text-[11px] uppercase text-secondary-text">
                          Classification Result
                        </dt>
                        <dd className="font-body text-body-md text-primary-text leading-relaxed">
                          {systemStatus === 'fault'
                            ? 'Simulated classification paused while System fault interlock is active.'
                            : classificationDone
                              ? scenario.classificationResult
                              : systemStatus === 'inspecting'
                                ? 'Collecting simulated optical frame, moisture, and metal signals before classification.'
                                : `Ready to run simulated classification for ${scenario.categoryLabel}.`}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>
            )}

            {/* 3. SENSOR MONITORING */}
            {showSensors && (
              <section
                aria-label="Simulated sensor monitoring"
                className={`${
                  activeTab === 'classification' ? 'lg:col-span-6' : 'lg:col-span-5'
                } rounded-md bg-primary-background border border-white/[0.08] p-unit-4 sm:p-unit-5 flex flex-col justify-between gap-unit-3`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    03 · Sensor Monitoring
                  </span>
                  <span className="font-mono text-[11px] text-secondary-text">
                    Simulated States
                  </span>
                </div>

                <dl className="divide-y divide-white/[0.06]">
                  {sensorCards.map((sensor) => (
                    <div key={sensor.id} className="py-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="font-body text-body-md font-medium text-primary-text">
                          {sensor.name}
                        </dt>
                        <dd
                          className={`font-mono text-[11px] whitespace-nowrap ${
                            sensor.tone === 'fault'
                              ? 'text-[#FCA5A5]'
                              : sensor.tone === 'active' || sensor.tone === 'ok'
                                ? 'text-primary'
                                : 'text-secondary-text'
                          }`}
                        >
                          {sensor.status}
                        </dd>
                      </div>
                      <p className="font-mono text-[11px] text-secondary-text">
                        {sensor.reading}
                      </p>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* 4. CAROUSEL STATUS */}
            {showCarousel && (
              <section
                aria-label="Simulated carousel status"
                className={`${
                  activeTab === 'mechanics' ? 'lg:col-span-7' : 'lg:col-span-6'
                } rounded-md bg-primary-background border border-white/[0.08] p-unit-4 sm:p-unit-5 space-y-unit-4`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    04 · Carousel Status
                  </span>
                  <span className="font-mono text-[11px] text-secondary-text">
                    Conceptual 72° Indexing (Sim.)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-unit-4 items-center">
                  {/* Conceptual 5-Bin Radial Indicator */}
                  <div className="sm:col-span-5 flex flex-col items-center justify-center">
                    <svg
                      viewBox="0 0 180 180"
                      role="img"
                      aria-label={`Conceptual five-compartment carousel schematic showing ${alignedScenario.compartmentLabel}`}
                      className="w-40 h-40"
                    >
                      {/* Fixed Release Point Indicator at Top (12 o'clock) */}
                      <polygon points="90,10 84,22 96,22" fill="#46B980" />
                      <circle
                        cx="90"
                        cy="94"
                        r="68"
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="1"
                      />

                      {/* Rotating Platform */}
                      <g
                        className="transition-transform duration-[480ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                        style={{
                          transform: `rotate(${-alignedScenario.conceptualAngleDeg}deg)`,
                          transformOrigin: '90px 94px',
                          transformBox: 'view-box',
                        }}
                      >
                        {DEMO_WASTE_SCENARIOS.map((bin, i) => {
                          const rad = ((i * 72 - 90) * Math.PI) / 180;
                          const cx = 90 + Math.cos(rad) * 44;
                          const cy = 94 + Math.sin(rad) * 44;
                          const isAlignedBin = alignedIndex === i;
                          return (
                            <g key={bin.id}>
                              <circle
                                cx={cx}
                                cy={cy}
                                r={isAlignedBin ? 17 : 14}
                                fill={
                                  isAlignedBin
                                    ? 'rgba(70, 185, 128, 0.2)'
                                    : 'rgba(22, 27, 38, 0.9)'
                                }
                                stroke={isAlignedBin ? '#46B980' : 'rgba(255,255,255,0.16)'}
                                strokeWidth={isAlignedBin ? 1.75 : 1}
                              />
                              <text
                                x={cx}
                                y={cy + 3.5}
                                textAnchor="middle"
                                fill={isAlignedBin ? '#F5F5F7' : '#949BA8'}
                                fontSize="10"
                                fontFamily="monospace"
                                className="transition-transform duration-[480ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                                style={{
                                  transform: `rotate(${alignedScenario.conceptualAngleDeg}deg)`,
                                  transformOrigin: `${cx}px ${cy}px`,
                                  transformBox: 'view-box',
                                }}
                              >
                                {bin.index}
                              </text>
                            </g>
                          );
                        })}
                        {/* Central Shaft Hub */}
                        <circle
                          cx="90"
                          cy="94"
                          r="12"
                          fill="#161B26"
                          stroke="rgba(148,155,168,0.5)"
                          strokeWidth="1.25"
                        />
                      </g>
                    </svg>
                    <span className="font-mono text-[10px] text-secondary-text">
                      Release Marker (Top · Simulated)
                    </span>
                  </div>

                  {/* Carousel Status Readouts */}
                  <dl className="sm:col-span-7 divide-y divide-white/[0.06]">
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-secondary-text">
                        Selected Category
                      </dt>
                      <dd className="font-body text-body-md font-medium text-primary-text">
                        {scenario.categoryLabel}
                      </dd>
                    </div>
                    {selectedIndex !== alignedIndex && (
                      <div className="py-2 flex items-center justify-between gap-2">
                        <dt className="font-mono text-[11px] uppercase text-secondary-text">
                          Target Compartment
                        </dt>
                        <dd className="font-mono text-label-sm text-primary tabular-nums">
                          {scenario.compartmentLabel}
                        </dd>
                      </div>
                    )}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-secondary-text">
                        Aligned Compartment
                      </dt>
                      <dd className="font-mono text-label-sm text-primary-text tabular-nums">
                        {alignedScenario.compartmentLabel}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-secondary-text">
                        Positioning Status
                      </dt>
                      <dd
                        className={`font-mono text-label-sm ${
                          carouselState === 'Halted (Fault)'
                            ? 'text-[#FCA5A5]'
                            : carouselState === 'Aligned' || carouselState === 'Positioning'
                              ? 'text-primary'
                              : 'text-secondary-text'
                        }`}
                      >
                        {carouselState} (Simulated)
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="font-mono text-[11px] uppercase text-secondary-text">
                        Conceptual Angle
                      </dt>
                      <dd className="font-mono text-label-sm text-secondary-text tabular-nums">
                        {alignedScenario.conceptualAngleDeg}° (Illustrative)
                      </dd>
                    </div>
                  </dl>
                </div>
              </section>
            )}

            {/* 5. GATE STATUS */}
            {showGate && (
              <section
                aria-label="Simulated gate status"
                className={`${
                  activeTab === 'mechanics' ? 'lg:col-span-5' : 'lg:col-span-6'
                } rounded-md bg-primary-background border border-white/[0.08] p-unit-4 sm:p-unit-5 flex flex-col justify-between gap-unit-4`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                  <span className="font-mono text-label-sm uppercase text-primary">
                    05 · Gate Status
                  </span>
                  <span className="font-mono text-[11px] text-secondary-text">
                    Servo Holding Gate (Sim.)
                  </span>
                </div>

                {/* 4 Gate States Ladder */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GATE_STATUS_SEQUENCE.map((gState) => {
                    const isActive = gateStatus === gState.key;
                    return (
                      <div
                        key={gState.key}
                        className={`rounded-sm border px-3 py-2.5 text-center transition-colors duration-150 ${
                          isActive
                            ? 'bg-primary/[0.12] border-primary/60 text-primary-text'
                            : 'bg-elevated-surface/40 border-white/[0.06] text-secondary-text'
                        }`}
                      >
                        <span className="font-mono text-[12px] font-medium block">
                          {gState.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Gate Aperture Schematic */}
                <div className="rounded-sm bg-elevated-surface/50 border border-white/[0.06] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-secondary-text uppercase">Holding Plate Position</span>
                    <span className="text-primary font-medium">
                      {activeGateMeta.label} (Simulated)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-primary-background border border-white/[0.08] overflow-hidden flex items-center">
                    <div
                      className="h-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
                      style={{ width: `${Math.round(activeGateMeta.apertureRatio * 100)}%` }}
                    />
                  </div>
                  <p className="font-body text-body-md text-secondary-text">
                    {systemStatus === 'fault'
                      ? 'Held closed by simulated fault interlock — clear fault before resuming (Simulated)'
                      : activeGateMeta.detail}
                  </p>
                </div>
              </section>
            )}

            {/* 6. ACTIVITY LOG */}
            {showLog && (
              <section
                aria-label="Simulated demonstration activity log"
                className="lg:col-span-12 rounded-md bg-primary-background border border-white/[0.08] p-unit-4 sm:p-unit-5 space-y-unit-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-label-sm uppercase text-primary">
                      06 · Activity Log
                    </span>
                    <span className="text-secondary-text" aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-secondary-text tabular-nums">
                      {filteredLogs.length} Simulated Events
                    </span>
                  </div>

                  {/* Log Filter Buttons */}
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'cycle', label: 'Cycle' },
                        { id: 'sensors', label: 'Sensors' },
                        { id: 'fault', label: 'Faults' },
                      ] as const
                    ).map((f) => {
                      const active = logFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setLogFilter(f.id)}
                          className={`h-8 px-2.5 rounded-sm font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                            active
                              ? 'bg-elevated-surface text-primary border border-primary/50'
                              : 'text-secondary-text border border-transparent hover:text-primary-text'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredLogs.length === 0 ? (
                  <p className="py-4 text-center font-mono text-[12px] text-secondary-text">
                    No simulated events match this filter yet.
                  </p>
                ) : (
                  <div className="max-h-64 overflow-y-auto divide-y divide-white/[0.06] pr-1">
                    {filteredLogs.map((entry) => (
                      <div
                        key={entry.id}
                        className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4"
                      >
                        <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
                          <span className="text-secondary-text">{entry.timestamp}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-xs border uppercase text-[10px] ${
                              entry.severity === 'fault'
                                ? 'border-[#EF4444]/50 text-[#FCA5A5] bg-[#EF4444]/10'
                                : entry.severity === 'warning'
                                  ? 'border-[#F59E0B]/50 text-[#FCD34D] bg-[#F59E0B]/10'
                                  : entry.severity === 'active'
                                    ? 'border-primary/45 text-primary bg-primary/10'
                                    : 'border-white/[0.1] text-secondary-text bg-elevated-surface'
                            }`}
                          >
                            {entry.subsystem}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-primary-text">
                          {entry.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
