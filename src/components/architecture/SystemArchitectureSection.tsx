import React, { useMemo, useState } from 'react';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import {
  ARCHITECTURE_COMPONENT_MAP,
  ARCHITECTURE_FLOW_LINKS,
  ARCHITECTURE_SUBSYSTEM_MAP,
  ARCHITECTURE_SUBSYSTEMS,
  FLOW_TYPE_MAP,
  FLOW_TYPE_SPECS,
  type FlowTypeId,
  type SubsystemId,
} from './systemArchitectureData';

interface NodeLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  cy: number;
}

const NODE_LAYOUTS: Record<string, NodeLayout> = {
  // Subsystem A: Detection (x=42..386)
  'det-camera': { x: 42, y: 74, w: 344, h: 38, cy: 93 },
  'det-moisture': { x: 42, y: 120, w: 344, h: 38, cy: 139 },
  'det-metal': { x: 42, y: 166, w: 344, h: 38, cy: 185 },
  'det-led': { x: 42, y: 212, w: 344, h: 38, cy: 231 },

  // Subsystem B: AI Processing (x=494..838)
  'ai-image': { x: 494, y: 74, w: 344, h: 38, cy: 93 },
  'ai-sensor-proc': { x: 494, y: 120, w: 344, h: 38, cy: 139 },
  'ai-classify': { x: 494, y: 166, w: 344, h: 38, cy: 185 },
  'ai-result': { x: 494, y: 212, w: 344, h: 38, cy: 231 },

  // Subsystem C: Machine Control — Proposed (x=42..386)
  'ctrl-mcu': { x: 42, y: 348, w: 344, h: 32, cy: 364 },
  'ctrl-acq': { x: 42, y: 386, w: 344, h: 32, cy: 402 },
  'ctrl-carousel': { x: 42, y: 424, w: 344, h: 32, cy: 440 },
  'ctrl-gate': { x: 42, y: 462, w: 344, h: 32, cy: 478 },
  'ctrl-state': { x: 42, y: 500, w: 344, h: 32, cy: 516 },

  // Subsystem D: Mechanical (x=494..838)
  'mech-stepper': { x: 494, y: 348, w: 344, h: 32, cy: 364 },
  'mech-gear': { x: 494, y: 386, w: 344, h: 32, cy: 402 },
  'mech-shaft': { x: 494, y: 424, w: 344, h: 32, cy: 440 },
  'mech-carousel': { x: 494, y: 462, w: 344, h: 32, cy: 478 },
  'mech-trapdoor': { x: 494, y: 500, w: 344, h: 32, cy: 516 },
};

const LINK_PATHS: Record<string, string> = {
  // Sensor information (Solid Green)
  'link-cam-img': 'M 386 93 L 490 93',
  'link-moist-acq': 'M 42 139 L 18 139 L 18 398 L 38 398',
  'link-metal-acq': 'M 42 185 L 22 185 L 22 406 L 38 406',
  'link-acq-ai': 'M 386 402 L 454 402 L 454 139 L 490 139',

  // Classification data (Long-Dashed Ice Blue)
  'link-img-classify': 'M 838 93 L 856 93 L 856 181 L 842 181',
  'link-sensor-classify': 'M 838 139 L 850 139 L 850 189 L 842 189',
  'link-classify-result': 'M 666 204 L 666 209',
  'link-result-mcu': 'M 494 231 L 424 231 L 424 364 L 390 364',

  // Control commands (Short-Dashed Amber)
  'link-state-led': 'M 42 516 L 10 516 L 10 231 L 38 231',
  'link-mcu-carousel': 'M 386 368 L 404 368 L 404 436 L 390 436',
  'link-mcu-state': 'M 386 360 L 412 360 L 412 512 L 390 512',
  'link-state-gate': 'M 386 520 L 404 520 L 404 482 L 390 482',
  'link-carousel-stepper': 'M 386 442 L 470 442 L 470 364 L 490 364',
  'link-gate-trapdoor': 'M 386 478 L 444 478 L 444 516 L 490 516',

  // Mechanical actions (Dash-Dot Steel)
  'link-stepper-gear': 'M 666 380 L 666 384',
  'link-gear-shaft': 'M 666 418 L 666 422',
  'link-shaft-carousel': 'M 666 456 L 666 460',
  'link-trapdoor-carousel': 'M 838 516 L 858 516 L 858 478 L 842 478',
};

export const SystemArchitectureSection: React.FC = () => {
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<SubsystemId>('machine-control');
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>('ctrl-mcu');
  const [hoveredComponentId, setHoveredComponentId] = useState<string | null>(null);
  const [activeFlowFilter, setActiveFlowFilter] = useState<FlowTypeId | 'all'>('all');

  const focusedComponentId = hoveredComponentId ?? selectedComponentId;
  const focusedComponent = focusedComponentId ? ARCHITECTURE_COMPONENT_MAP[focusedComponentId] : null;
  const focusedSubsystem = focusedComponent
    ? ARCHITECTURE_SUBSYSTEM_MAP[focusedComponent.subsystemId]
    : ARCHITECTURE_SUBSYSTEM_MAP[selectedSubsystemId];

  const connectedLinks = useMemo(() => {
    if (focusedComponentId) {
      return ARCHITECTURE_FLOW_LINKS.filter(
        (link) =>
          link.fromComponentId === focusedComponentId || link.toComponentId === focusedComponentId,
      );
    }
    return ARCHITECTURE_FLOW_LINKS.filter(
      (link) =>
        link.fromSubsystem === selectedSubsystemId || link.toSubsystem === selectedSubsystemId,
    );
  }, [focusedComponentId, selectedSubsystemId]);

  const connectedComponentIds = useMemo(() => {
    const ids = new Set<string>();
    if (focusedComponentId) {
      ids.add(focusedComponentId);
      connectedLinks.forEach((link) => {
        ids.add(link.fromComponentId);
        ids.add(link.toComponentId);
      });
    } else {
      ARCHITECTURE_SUBSYSTEM_MAP[selectedSubsystemId].components.forEach((c) => ids.add(c.id));
    }
    return ids;
  }, [focusedComponentId, connectedLinks, selectedSubsystemId]);

  const isLinkEmphasized = (link: (typeof ARCHITECTURE_FLOW_LINKS)[number]) => {
    if (activeFlowFilter !== 'all') {
      return link.flowType === activeFlowFilter;
    }
    if (focusedComponentId) {
      return link.fromComponentId === focusedComponentId || link.toComponentId === focusedComponentId;
    }
    return link.fromSubsystem === selectedSubsystemId || link.toSubsystem === selectedSubsystemId;
  };

  const isNodeEmphasized = (compId: string, subId: SubsystemId) => {
    if (activeFlowFilter !== 'all') {
      return ARCHITECTURE_FLOW_LINKS.some(
        (l) =>
          l.flowType === activeFlowFilter &&
          (l.fromComponentId === compId || l.toComponentId === compId),
      );
    }
    if (focusedComponentId) {
      return connectedComponentIds.has(compId);
    }
    return subId === selectedSubsystemId;
  };

  const handleSelectSubsystem = (subId: SubsystemId) => {
    setActiveFlowFilter('all');
    setSelectedSubsystemId(subId);
    setSelectedComponentId(null);
  };

  const handleSelectComponent = (compId: string, subId: SubsystemId) => {
    setActiveFlowFilter('all');
    setSelectedSubsystemId(subId);
    setSelectedComponentId(compId);
  };

  return (
    <section
      id="system-architecture"
      aria-label="Interactive system architecture diagram for WS-01A"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Header & Subsystem Quick Selector */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-primary block">
                08 · SYSTEM ARCHITECTURE · LOGICAL SUBSYSTEM BOUNDARIES
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  WS-01A System Architecture &amp; Signal Topology
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                Interactive architectural map distinguishing the verified WS-01A mechanical STL baseline from conceptual sensing, AI classification, and proposed machine-control layers not present in the supplied CAD files.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-md bg-primary-background border border-white/[0.08] shrink-0"
              role="group"
              aria-label="Filter logical flow line styles"
            >
              <button
                type="button"
                aria-pressed={activeFlowFilter === 'all'}
                onClick={() => setActiveFlowFilter('all')}
                className={`h-8 px-3 rounded-sm font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  activeFlowFilter === 'all'
                    ? 'bg-elevated-surface text-primary-text border border-white/[0.14]'
                    : 'text-secondary-text hover:text-primary-text'
                }`}
              >
                All Flows
              </button>
              {FLOW_TYPE_SPECS.map((flow) => {
                const active = activeFlowFilter === flow.id;
                return (
                  <button
                    key={flow.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFlowFilter(flow.id)}
                    className={`h-8 px-2.5 rounded-sm font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                      active
                        ? 'bg-elevated-surface text-primary-text border border-primary/50'
                        : 'text-secondary-text hover:text-primary-text'
                    }`}
                  >
                    {flow.label}
                  </button>
                );
              })}
            </div>
          </header>

          {/* Distinct Visual Line Style Legend */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
            aria-label="Communication and action line style legend"
          >
            {FLOW_TYPE_SPECS.map((flow) => {
              const isSelectedFlow = activeFlowFilter === flow.id;
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() =>
                    setActiveFlowFilter((prev) => (prev === flow.id ? 'all' : flow.id))
                  }
                  className={`text-left px-3.5 py-2.5 rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    isSelectedFlow
                      ? 'bg-elevated-surface border-primary/55'
                      : 'bg-primary-background border-white/[0.08] hover:border-white/[0.18]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[11px] font-medium text-primary-text">
                      {flow.label}
                    </span>
                    <span className="font-mono text-[10px] text-secondary-text">
                      {flow.lineStyleName}
                    </span>
                  </div>
                  <svg viewBox="0 0 180 12" className="w-full h-3" aria-hidden="true">
                    <line
                      x1="2"
                      y1="6"
                      x2="170"
                      y2="6"
                      stroke={flow.stroke}
                      strokeWidth="2.2"
                      strokeDasharray={flow.dashArray}
                    />
                    <polygon points="168,2.5 177,6 168,9.5" fill={flow.stroke} />
                  </svg>
                </button>
              );
            })}
          </div>

          {/* 12-Column Interactive Block Diagram + Engineering Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
            {/* Left 8 Cols: Interactive SVG Architecture Block Schematic */}
            <div className="lg:col-span-8 flex flex-col">
              <div className="relative w-full rounded-lg bg-primary-background border border-white/[0.08] p-2 sm:p-4 flex-1 flex flex-col justify-between overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 pb-2 border-b border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  <span>SYSTEM BLOCK ARCHITECTURE · WS-01A</span>
                  <span>
                    {focusedComponent
                      ? `${focusedComponent.code} · ${focusedComponent.name.toUpperCase()}`
                      : `${focusedSubsystem.letter} · ${focusedSubsystem.name}`}
                  </span>
                </div>

                <svg
                  viewBox="0 0 880 572"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="Interactive system architecture diagram displaying conceptual Detection and AI Processing layers, Proposed Machine Control, and the verified Mechanical STL subsystem"
                >
                  <defs>
                    <pattern id="archGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(255,255,255,0.03)"
                        strokeWidth="1"
                      />
                    </pattern>
                    {FLOW_TYPE_SPECS.map((flow) => (
                      <marker
                        key={flow.id}
                        id={`arrow-${flow.id}`}
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5.5"
                        markerHeight="5.5"
                        orient="auto"
                      >
                        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={flow.stroke} />
                      </marker>
                    ))}
                  </defs>

                  <rect x="0" y="0" width="880" height="572" fill="url(#archGrid)" />

                  {/* Top Interface Governance Note (clear of vertical flow corridors) */}
                  <text
                    x="440"
                    y="14"
                    textAnchor="middle"
                    fill="#9A9DA8"
                    className="font-mono text-[9px]"
                  >
                    LOGICAL FLOWS ONLY · PHYSICAL INTERFACES &amp; PROTOCOLS UNCONFIRMED
                  </text>

                  {/* SUBSYSTEM CONTAINERS */}
                  {(
                    [
                      { id: 'detection', x: 30, y: 24, w: 368, h: 238 },
                      { id: 'ai-processing', x: 482, y: 24, w: 368, h: 238 },
                      { id: 'machine-control', x: 30, y: 298, w: 368, h: 250 },
                      { id: 'mechanical', x: 482, y: 298, w: 368, h: 250 },
                    ] as const
                  ).map((box) => {
                    const sub = ARCHITECTURE_SUBSYSTEM_MAP[box.id];
                    const isProposed = sub.architectureStatus === 'PROPOSED ENGINEERING ARCHITECTURE';
                    const isSubActive = selectedSubsystemId === box.id && !focusedComponentId;

                    return (
                      <g key={box.id}>
                        <rect
                          x={box.x}
                          y={box.y}
                          width={box.w}
                          height={box.h}
                          rx="6"
                          fill={
                            isProposed
                              ? 'rgba(229,169,60,0.04)'
                              : isSubActive
                                ? 'rgba(70,185,128,0.05)'
                                : 'rgba(20,24,33,0.72)'
                          }
                          stroke={
                            isSubActive
                              ? isProposed
                                ? '#E5A93C'
                                : '#46B980'
                              : isProposed
                                ? 'rgba(229,169,60,0.5)'
                                : 'rgba(255,255,255,0.14)'
                          }
                          strokeWidth={isSubActive ? '1.8' : '1.2'}
                          strokeDasharray={isProposed ? '6 4' : undefined}
                        />

                        {/* Clickable Subsystem Header Strip */}
                        <g
                          role="button"
                          tabIndex={0}
                          aria-label={`Select subsystem ${sub.letter}: ${sub.name}`}
                          onClick={() => handleSelectSubsystem(box.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectSubsystem(box.id);
                            }
                          }}
                          className="cursor-pointer"
                        >
                          <rect
                            x={box.x + 1}
                            y={box.y + 1}
                            width={box.w - 2}
                            height="38"
                            rx="5"
                            fill={
                              isProposed
                                ? 'rgba(229,169,60,0.1)'
                                : 'rgba(255,255,255,0.03)'
                            }
                          />
                          <text
                            x={box.x + 14}
                            y={box.y + 20}
                            fill={isProposed ? '#E5A93C' : '#F5F5F7'}
                            className="font-mono text-[11px] font-medium"
                          >
                            {sub.letter}. {sub.name}
                          </text>
                          <text
                            x={box.x + box.w - 14}
                            y={box.y + 20}
                            textAnchor="end"
                            fill={isProposed ? '#E5A93C' : '#9A9DA8'}
                            className="font-mono text-[9px]"
                          >
                            {isProposed ? 'PROPOSED ENGINEERING ARCHITECTURE' : 'CONFIRMED BASELINE'}
                          </text>
                          <text
                            x={box.x + 14}
                            y={box.y + 34}
                            fill="#9A9DA8"
                            className="font-mono text-[9px]"
                          >
                            {sub.domainClassification}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                  {/* LOGICAL FLOW CONNECTIONS (rendered underneath node cards where intersecting edges, crisp above background) */}
                  <g>
                    {ARCHITECTURE_FLOW_LINKS.map((link) => {
                      const d = LINK_PATHS[link.id];
                      const spec = FLOW_TYPE_MAP[link.flowType];
                      const emphasized = isLinkEmphasized(link);
                      return (
                        <path
                          key={link.id}
                          d={d}
                          fill="none"
                          stroke={spec.stroke}
                          strokeWidth={emphasized ? '2.2' : '1.2'}
                          strokeDasharray={spec.dashArray}
                          opacity={emphasized ? 0.96 : 0.16}
                          markerEnd={`url(#arrow-${link.flowType})`}
                          className="transition-opacity duration-150"
                        />
                      );
                    })}
                  </g>

                  {/* COMPONENT NODES */}
                  {ARCHITECTURE_SUBSYSTEMS.flatMap((sub) =>
                    sub.components.map((comp) => {
                      const layout = NODE_LAYOUTS[comp.id];
                      const isSelected = selectedComponentId === comp.id;
                      const isHovered = hoveredComponentId === comp.id;
                      const emphasized = isNodeEmphasized(comp.id, sub.id);
                      const isProposed = comp.architectureStatus === 'PROPOSED ENGINEERING ARCHITECTURE';
                      const accentStroke = isProposed ? '#E5A93C' : '#46B980';

                      return (
                        <g
                          key={comp.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={isSelected}
                          aria-label={`${comp.code}: ${comp.name} (${sub.name})`}
                          onClick={() => handleSelectComponent(comp.id, sub.id)}
                          onMouseEnter={() => setHoveredComponentId(comp.id)}
                          onMouseLeave={() => setHoveredComponentId(null)}
                          onFocus={() => setHoveredComponentId(comp.id)}
                          onBlur={() => setHoveredComponentId(null)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectComponent(comp.id, sub.id);
                            }
                          }}
                          className="cursor-pointer focus:outline-none transition-opacity duration-150"
                          opacity={emphasized ? 1 : 0.34}
                        >
                          <rect
                            x={layout.x}
                            y={layout.y}
                            width={layout.w}
                            height={layout.h}
                            rx="4"
                            fill={
                              isSelected || isHovered
                                ? isProposed
                                  ? 'rgba(229,169,60,0.16)'
                                  : 'rgba(70,185,128,0.14)'
                                : '#171C27'
                            }
                            stroke={
                              isSelected || isHovered
                                ? accentStroke
                                : isProposed
                                  ? 'rgba(229,169,60,0.38)'
                                  : 'rgba(255,255,255,0.16)'
                            }
                            strokeWidth={isSelected || isHovered ? '1.8' : '1'}
                            strokeDasharray={isProposed && !isSelected ? '4 2' : undefined}
                          />
                          <text
                            x={layout.x + 12}
                            y={layout.cy + 4}
                            fill={isSelected || isHovered ? accentStroke : '#9A9DA8'}
                            className="font-mono text-[10px]"
                          >
                            {comp.code}
                          </text>
                          <text
                            x={layout.x + 36}
                            y={layout.cy + 4}
                            fill="#F5F5F7"
                            className="font-body text-[12px]"
                          >
                            {comp.name}
                          </text>
                        </g>
                      );
                    }),
                  )}
                </svg>

                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 border-t border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  <span>Click any subsystem header or node to isolate its logical paths</span>
                  <span>Dashed Amber Enclosure = Proposed Architecture</span>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Engineering Boundary & Signal Inspector */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-unit-4">
              <div
                aria-live="polite"
                className="flex-1 p-unit-5 rounded-lg bg-elevated-surface border border-white/[0.1] flex flex-col justify-between gap-unit-4"
              >
                <div className="space-y-unit-4">
                  <div className="space-y-1">
                    <span
                      className={`font-mono text-[11px] uppercase block ${
                        (focusedComponent?.architectureStatus ?? focusedSubsystem.architectureStatus) ===
                        'PROPOSED ENGINEERING ARCHITECTURE'
                          ? 'text-[#E5A93C]'
                          : 'text-primary'
                      }`}
                    >
                      {focusedComponent
                        ? `${focusedSubsystem.letter}. ${focusedSubsystem.shortTitle} · ${focusedComponent.architectureStatus}`
                        : `${focusedSubsystem.letter}. ${focusedSubsystem.architectureStatus}`}
                    </span>
                    <h3 className="font-headline text-title-lg text-primary-text">
                      {focusedComponent
                        ? `${focusedComponent.code} — ${focusedComponent.name}`
                        : focusedSubsystem.name}
                    </h3>
                  </div>

                  <p className="font-body text-body-md text-secondary-text leading-relaxed">
                    {focusedComponent ? focusedComponent.roleSummary : focusedSubsystem.summary}
                  </p>

                  {focusedComponent ? (
                    <dl className="space-y-unit-3 pt-unit-3 border-t border-white/[0.08] font-body text-body-md">
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-secondary-text mb-0.5">
                          Logical Inputs
                        </dt>
                        <dd className="text-primary-text">{focusedComponent.logicalInputs}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-secondary-text mb-0.5">
                          Logical Outputs
                        </dt>
                        <dd className="text-primary-text">{focusedComponent.logicalOutputs}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase text-secondary-text mb-0.5">
                          Blueprint Boundary Note
                        </dt>
                        <dd className="text-secondary-text">{focusedComponent.boundaryNote}</dd>
                      </div>
                    </dl>
                  ) : (
                    <div className="pt-unit-3 border-t border-white/[0.08] space-y-2">
                      <span className="font-mono text-[10px] uppercase text-secondary-text block">
                        Subsystem Elements
                      </span>
                      <ul className="space-y-1.5">
                        {focusedSubsystem.components.map((c) => (
                          <li key={c.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectComponent(c.id, focusedSubsystem.id)}
                              className="w-full text-left px-3 py-2 rounded-sm bg-primary-background border border-white/[0.08] hover:border-primary/45 font-body text-body-md text-primary-text flex items-center justify-between gap-2 transition-colors"
                            >
                              <span>
                                <span className="font-mono text-[11px] text-secondary-text mr-2">
                                  {c.code}
                                </span>
                                {c.name}
                              </span>
                              <span
                                className="material-symbols-outlined text-[16px] text-secondary-text"
                                aria-hidden="true"
                              >
                                arrow_forward
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Active Logical Links List */}
                  <div className="pt-unit-3 border-t border-white/[0.08] space-y-2">
                    <span className="font-mono text-[10px] uppercase text-secondary-text block">
                      Connected Logical Flows ({connectedLinks.length})
                    </span>
                    <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {connectedLinks.map((link) => {
                        const spec = FLOW_TYPE_MAP[link.flowType];
                        const flowTextColor =
                          link.flowType === 'sensor-info'
                            ? 'text-[#46B980]'
                            : link.flowType === 'classification-data'
                              ? 'text-[#7CC4FA]'
                              : link.flowType === 'control-commands'
                                ? 'text-[#E5A93C]'
                                : 'text-[#B8C2D1]';
                        return (
                          <li
                            key={link.id}
                            className="px-2.5 py-1.5 rounded-sm bg-primary-background border border-white/[0.06] font-mono text-[11px] flex items-center justify-between gap-2"
                          >
                            <span className="text-primary-text truncate">{link.label}</span>
                            <span className={`shrink-0 text-[10px] ${flowTextColor}`}>
                              {spec.label}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Subsystem Quick Switcher */}
                <div className="pt-unit-3 border-t border-white/[0.08] grid grid-cols-2 gap-2">
                  {ARCHITECTURE_SUBSYSTEMS.map((sub) => {
                    const active = focusedSubsystem.id === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleSelectSubsystem(sub.id)}
                        className={`px-3 py-2 rounded-sm border font-mono text-[11px] text-left whitespace-nowrap truncate transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                          active
                            ? sub.architectureStatus === 'PROPOSED ENGINEERING ARCHITECTURE'
                              ? 'bg-[#E5A93C]/15 border-[#E5A93C]/60 text-primary-text'
                              : 'bg-primary/15 border-primary/60 text-primary-text'
                            : 'bg-primary-background border-white/[0.08] text-secondary-text hover:text-primary-text'
                        }`}
                      >
                        {sub.letter}. {sub.shortTitle}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Explicit Architectural Governance Notice */}
              <div className="p-unit-4 rounded-md bg-primary-background border border-[#E5A93C]/35">
                <span className="font-mono text-[11px] uppercase text-[#E5A93C] block mb-1">
                  Proposed Engineering Architecture Notice
                </span>
                <p className="font-body text-body-md text-secondary-text">
                  The Machine Control Subsystem (embedded controller, acquisition logic, and host/actuator links) represents proposed engineering architecture. Specific controller hardware, electrical wiring, and communication protocols are not confirmed in Drawing WS-01A.
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
