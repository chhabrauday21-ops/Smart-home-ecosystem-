import React, { useState } from 'react';
import { InfoSheetId } from '../../types/strata';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import {
  DEVELOPMENT_STAGES,
  KEY_ENGINEERING_DECISIONS,
  type DevelopmentStatus,
} from './engineeringDevelopmentData';

interface EngineeringDevelopmentSectionProps {
  onOpenSheet: (sheetId: InfoSheetId) => void;
}

const getStatusTextClass = (status: DevelopmentStatus): string => {
  switch (status) {
    case 'CONFIRMED BLUEPRINT':
      return 'text-primary';
    case 'PROPOSED WORK':
      return 'text-[#7CC4FA]';
    case 'UNRESOLVED DECISION':
      return 'text-[#E5A93C]';
    case 'VALIDATION REQUIRED':
      return 'text-[#B8C2D1]';
  }
};

const StageTechnicalDiagram: React.FC<{ stageNumber: number }> = ({ stageNumber }) => {
  return (
    <svg
      viewBox="0 0 640 310"
      className="w-full h-auto select-none"
      role="img"
      aria-label={`Technical development diagram for stage 0${stageNumber}`}
    >
      <defs>
        <pattern id="devGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="1"
          />
        </pattern>
        <marker
          id="devArrowGreen"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#46B980" />
        </marker>
        <marker
          id="devArrowAmber"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#E5A93C" />
        </marker>
        <marker
          id="devArrowBlue"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#7CC4FA" />
        </marker>
      </defs>

      <rect x="0" y="0" width="640" height="310" fill="url(#devGrid)" />

      {/* STAGE 01: Established Blueprint Architecture */}
      {stageNumber === 1 ? (
        <g>
          <text x="24" y="26" fill="#46B980" className="font-mono text-[10px]">
            CONFIRMED STRUCTURAL &amp; SUBSYSTEM BASELINE (DWG WS-01A)
          </text>
          <rect
            x="170"
            y="48"
            width="140"
            height="232"
            rx="4"
            fill="rgba(22,26,36,0.65)"
            stroke="#46B980"
            strokeWidth="1.4"
          />
          <line x1="142" y1="48" x2="142" y2="280" stroke="#9A9DA8" strokeWidth="1" />
          <line x1="136" y1="48" x2="148" y2="48" stroke="#9A9DA8" strokeWidth="1" />
          <line x1="136" y1="280" x2="148" y2="280" stroke="#9A9DA8" strokeWidth="1" />
          <text x="128" y="168" textAnchor="end" fill="#F5F5F7" className="font-mono text-[11px]">
            1490 mm
          </text>
          <rect x="196" y="54" width="88" height="26" rx="2" fill="#232938" stroke="#8D98A6" />
          <text x="240" y="71" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            CIRCULAR INPUT
          </text>
          <rect x="184" y="102" width="112" height="34" rx="2" fill="rgba(70,185,128,0.14)" stroke="#46B980" />
          <text x="240" y="123" textAnchor="middle" fill="#46B980" className="font-mono text-[9px]">
            FIXED SENSOR HUB
          </text>
          <line x1="194" y1="168" x2="286" y2="168" stroke="#AEB7C4" strokeWidth="3" />
          <text x="240" y="160" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            SERVO HOLDING GATE
          </text>
          <rect x="182" y="206" width="116" height="58" rx="3" fill="#1C2230" stroke="#648CA8" />
          <text x="240" y="232" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            5-BIN CAROUSEL
          </text>
          <text x="240" y="248" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            STEPPER + CENTRAL SHAFT
          </text>

          {/* Right confirmation callouts */}
          <rect x="356" y="64" width="250" height="44" rx="4" fill="#171C27" stroke="rgba(70,185,128,0.4)" />
          <text x="372" y="83" fill="#46B980" className="font-mono text-[10px]">
            ALUMINIUM + CLEAR ACRYLIC
          </text>
          <text x="372" y="98" fill="#9A9DA8" className="font-mono text-[9px]">
            Six-sided 60° side-angle geometry
          </text>

          <rect x="356" y="128" width="250" height="44" rx="4" fill="#171C27" stroke="rgba(70,185,128,0.4)" />
          <text x="372" y="147" fill="#46B980" className="font-mono text-[10px]">
            TRI-MODAL HUB + LED ARRAY
          </text>
          <text x="372" y="162" fill="#9A9DA8" className="font-mono text-[9px]">
            Camera, capacitive moisture, inductive coil
          </text>

          <rect x="356" y="192" width="250" height="44" rx="4" fill="#171C27" stroke="rgba(70,185,128,0.4)" />
          <text x="372" y="211" fill="#46B980" className="font-mono text-[10px]">
            LAPTOP-BASED AI HOST
          </text>
          <text x="372" y="226" fill="#9A9DA8" className="font-mono text-[9px]">
            External classification into 5 waste bins
          </text>
        </g>
      ) : null}

      {/* STAGE 02: Proposed Engineering Improvements */}
      {stageNumber === 2 ? (
        <g>
          <text x="24" y="26" fill="#7CC4FA" className="font-mono text-[10px]">
            PROPOSED ENGINEERING ARCHITECTURE · NOT YET IMPLEMENTED
          </text>
          <rect
            x="36"
            y="64"
            width="160"
            height="72"
            rx="4"
            fill="#171C27"
            stroke="rgba(255,255,255,0.2)"
          />
          <text x="116" y="95" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            LAPTOP AI HOST
          </text>
          <text x="116" y="114" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Category Selection
          </text>

          <rect
            x="240"
            y="54"
            width="168"
            height="92"
            rx="4"
            fill="rgba(124,196,250,0.08)"
            stroke="#7CC4FA"
            strokeWidth="1.5"
            strokeDasharray="5 3"
          />
          <text x="324" y="76" textAnchor="middle" fill="#7CC4FA" className="font-mono text-[9px]">
            PROPOSED CONTROLLER
          </text>
          <text x="324" y="98" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            State &amp; Indexing Logic
          </text>
          <text x="324" y="116" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Handshake + Release Gate
          </text>
          <text x="324" y="132" textAnchor="middle" fill="#7CC4FA" className="font-mono text-[8px]">
            (Hardware Unselected)
          </text>

          <rect
            x="452"
            y="64"
            width="156"
            height="72"
            rx="4"
            fill="rgba(124,196,250,0.08)"
            stroke="#7CC4FA"
            strokeDasharray="5 3"
          />
          <text x="530" y="94" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            CAROUSEL HOMING
          </text>
          <text x="530" y="112" textAnchor="middle" fill="#7CC4FA" className="font-mono text-[9px]">
            Zero-Reference Index
          </text>

          <rect
            x="240"
            y="190"
            width="368"
            height="74"
            rx="4"
            fill="#171C27"
            stroke="rgba(124,196,250,0.4)"
            strokeDasharray="4 3"
          />
          <text x="424" y="216" textAnchor="middle" fill="#7CC4FA" className="font-mono text-[10px]">
            PROPOSED 5-BIN SECTOR TARGETING (5 × 72°)
          </text>
          <text x="424" y="236" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Verify aligned compartment index before opening servo trapdoor
          </text>

          <line
            x1="196"
            y1="100"
            x2="236"
            y2="100"
            stroke="#7CC4FA"
            strokeWidth="1.6"
            strokeDasharray="5 3"
            markerEnd="url(#devArrowBlue)"
          />
          <line
            x1="408"
            y1="100"
            x2="448"
            y2="100"
            stroke="#7CC4FA"
            strokeWidth="1.6"
            strokeDasharray="5 3"
            markerEnd="url(#devArrowBlue)"
          />
          <line
            x1="324"
            y1="146"
            x2="324"
            y2="186"
            stroke="#7CC4FA"
            strokeWidth="1.6"
            strokeDasharray="5 3"
            markerEnd="url(#devArrowBlue)"
          />
        </g>
      ) : null}

      {/* STAGE 03: Unresolved Mechanical Specifications */}
      {stageNumber === 3 ? (
        <g>
          <text x="24" y="26" fill="#E5A93C" className="font-mono text-[10px]">
            UNRESOLVED MECHANICAL DIMENSIONS · REQUIRES CAD RESOLUTION
          </text>
          {/* Hexagonal plan view contrasting flat-to-flat vs corner-to-corner 700 mm */}
          <polygon
            points="175,64 247,106 247,190 175,232 103,190 103,106"
            fill="rgba(229,169,60,0.06)"
            stroke="#E5A93C"
            strokeWidth="1.6"
          />
          {/* Flat-to-flat horizontal arrow */}
          <line x1="103" y1="148" x2="247" y2="148" stroke="#E5A93C" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="175" y="140" textAnchor="middle" fill="#E5A93C" className="font-mono text-[9px]">
            700 mm FLAT-TO-FLAT?
          </text>
          {/* Corner-to-corner vertical arrow */}
          <line x1="175" y1="64" x2="175" y2="232" stroke="#7CC4FA" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="175" y="254" textAnchor="middle" fill="#7CC4FA" className="font-mono text-[9px]">
            OR CORNER-TO-CORNER?
          </text>
          <text x="175" y="274" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            60° HEXAGONAL SIDE ANGLES
          </text>

          {/* Right: 5-Bin Carousel Envelope Questions */}
          <circle cx="466" cy="148" r="78" fill="rgba(23,28,39,0.9)" stroke="#E5A93C" strokeDasharray="5 3" />
          <line x1="466" y1="148" x2="466" y2="70" stroke="rgba(255,255,255,0.22)" />
          <line x1="466" y1="148" x2="540" y2="124" stroke="rgba(255,255,255,0.22)" />
          <line x1="466" y1="148" x2="512" y2="211" stroke="rgba(255,255,255,0.22)" />
          <line x1="466" y1="148" x2="420" y2="211" stroke="rgba(255,255,255,0.22)" />
          <line x1="466" y1="148" x2="392" y2="124" stroke="rgba(255,255,255,0.22)" />
          <circle cx="466" cy="148" r="10" fill="#AEB7C4" />
          <text x="466" y="252" textAnchor="middle" fill="#E5A93C" className="font-mono text-[9px]">
            CAROUSEL DIAMETER &amp; BIN VOLUMES TBD
          </text>
          <text x="466" y="272" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Drive gear ratio &amp; shaft bearings unspecified
          </text>
        </g>
      ) : null}

      {/* STAGE 04: Unresolved Electronics Specifications */}
      {stageNumber === 4 ? (
        <g>
          <text x="24" y="26" fill="#E5A93C" className="font-mono text-[10px]">
            UNRESOLVED ELECTRICAL &amp; INTERFACE BOUNDARIES
          </text>
          <rect x="36" y="64" width="160" height="196" rx="4" fill="#171C27" stroke="rgba(255,255,255,0.18)" />
          <text x="116" y="88" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            SENSOR SUITE
          </text>
          <text x="116" y="114" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Vision Camera (TBD)
          </text>
          <text x="116" y="140" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Moisture Probes (TBD)
          </text>
          <text x="116" y="166" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Inductive Coil (TBD)
          </text>
          <text x="116" y="192" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            LED Array Driver (TBD)
          </text>

          <rect
            x="244"
            y="84"
            width="156"
            height="140"
            rx="4"
            fill="rgba(229,169,60,0.08)"
            stroke="#E5A93C"
            strokeDasharray="5 3"
          />
          <text x="322" y="116" textAnchor="middle" fill="#E5A93C" className="font-mono text-[10px]">
            CONTROLLER &amp; PSU
          </text>
          <text x="322" y="142" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            MCU Unselected
          </text>
          <text x="322" y="164" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            Voltage Rails TBD
          </text>
          <text x="322" y="186" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            Host Protocol TBD
          </text>

          <rect x="448" y="64" width="156" height="196" rx="4" fill="#171C27" stroke="rgba(255,255,255,0.18)" />
          <text x="526" y="88" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            ACTUATOR DRIVERS
          </text>
          <text x="526" y="126" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Stepper Driver (TBD)
          </text>
          <text x="526" y="156" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Trapdoor Servo (TBD)
          </text>
          <text x="526" y="186" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Homing Sensor (TBD)
          </text>

          <line
            x1="196"
            y1="154"
            x2="240"
            y2="154"
            stroke="#E5A93C"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            markerEnd="url(#devArrowAmber)"
          />
          <line
            x1="400"
            y1="154"
            x2="444"
            y2="154"
            stroke="#E5A93C"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            markerEnd="url(#devArrowAmber)"
          />
        </g>
      ) : null}

      {/* STAGE 05: AI Development Requirements */}
      {stageNumber === 5 ? (
        <g>
          <text x="24" y="26" fill="#B8C2D1" className="font-mono text-[10px]">
            MUTUALLY EXCLUSIVE TAXONOMY &amp; MULTI-MODAL DATASET SCOPE
          </text>
          <rect x="34" y="58" width="176" height="196" rx="4" fill="#171C27" stroke="rgba(255,255,255,0.18)" />
          <text x="122" y="82" textAnchor="middle" fill="#46B980" className="font-mono text-[10px]">
            CHAMBER INPUTS
          </text>
          <text x="122" y="114" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            1. Optical Frame (LED Lit)
          </text>
          <text x="122" y="148" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            2. Moisture Signature
          </text>
          <text x="122" y="182" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[9px]">
            3. Inductive Metal Flag
          </text>
          <text x="122" y="220" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Labeled Evaluation Split
          </text>

          <rect x="244" y="88" width="144" height="132" rx="4" fill="#1B2230" stroke="#46B980" />
          <text x="316" y="120" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            BOUNDARY RULES
          </text>
          <text x="316" y="144" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Mutually Exclusive
          </text>
          <text x="316" y="162" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Category Definitions
          </text>
          <text x="316" y="190" textAnchor="middle" fill="#E5A93C" className="font-mono text-[9px]">
            Resolve Composite Items
          </text>

          <rect x="424" y="54" width="182" height="206" rx="4" fill="#171C27" stroke="rgba(255,255,255,0.18)" />
          <text x="515" y="78" textAnchor="middle" fill="#F5F5F7" className="font-mono text-[10px]">
            5 TARGET CLASSES
          </text>
          {['01 · Plastic', '02 · Dry Waste', '03 · Wet Organic', '04 · Metallic', '05 · Non-Metallic'].map(
            (cat, i) => (
              <g key={cat}>
                <rect
                  x="440"
                  y={92 + i * 32}
                  width="150"
                  height="24"
                  rx="2"
                  fill="#222836"
                  stroke="rgba(70,185,128,0.35)"
                />
                <text x="452" y={108 + i * 32} fill="#F5F5F7" className="font-mono text-[9px]">
                  {cat}
                </text>
              </g>
            ),
          )}

          <line x1="210" y1="154" x2="240" y2="154" stroke="#46B980" strokeWidth="1.6" markerEnd="url(#devArrowGreen)" />
          <line x1="388" y1="154" x2="420" y2="154" stroke="#46B980" strokeWidth="1.6" markerEnd="url(#devArrowGreen)" />
        </g>
      ) : null}

      {/* STAGE 06: Safety Considerations */}
      {stageNumber === 6 ? (
        <g>
          <text x="24" y="26" fill="#E5A93C" className="font-mono text-[10px]">
            PROPOSED SAFETY INTERLOCK PERMISSION CHAIN
          </text>
          {[
            { x: 34, title: 'ACRYLIC PANELS', sub: 'Enclosure Closed' },
            { x: 186, title: 'CAROUSEL HOMED', sub: 'Bin Index Verified' },
            { x: 338, title: 'GATE INTERLOCK', sub: 'No Jam / Fault' },
            { x: 490, title: 'SAFE RELEASE', sub: 'Trapdoor Permitted' },
          ].map((node, idx) => (
            <g key={node.title}>
              <rect
                x={node.x}
                y="96"
                width="124"
                height="86"
                rx="4"
                fill="#171C27"
                stroke={idx === 3 ? '#46B980' : '#E5A93C'}
                strokeDasharray={idx === 3 ? undefined : '4 3'}
              />
              <text
                x={node.x + 62}
                y="130"
                textAnchor="middle"
                fill={idx === 3 ? '#46B980' : '#F5F5F7'}
                className="font-mono text-[9px]"
              >
                {node.title}
              </text>
              <text x={node.x + 62} y="152" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
                {node.sub}
              </text>
              {idx < 3 ? (
                <line
                  x1={node.x + 124}
                  y1="139"
                  x2={node.x + 148}
                  y2="139"
                  stroke="#E5A93C"
                  strokeWidth="1.6"
                  markerEnd="url(#devArrowAmber)"
                />
              ) : null}
            </g>
          ))}
          <text x="320" y="232" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Any failed interlock holds servo gate closed and halts stepper rotation
          </text>
        </g>
      ) : null}

      {/* STAGE 07: Testing & Validation Requirements */}
      {stageNumber === 7 ? (
        <g>
          <text x="24" y="26" fill="#B8C2D1" className="font-mono text-[10px]">
            STAGED VERIFICATION PROGRAM · PRE-PROTOTYPE STATUS
          </text>
          {[
            { x: 38, y: 196, w: 128, label: '01 · MECHANICS', desc: 'Homing & 72° Index' },
            { x: 186, y: 152, w: 128, label: '02 · SENSORS', desc: 'Moisture & Coil Cal' },
            { x: 334, y: 108, w: 128, label: '03 · AI MODEL', desc: 'Confusion Matrix' },
            { x: 482, y: 64, w: 128, label: '04 · FULL CYCLE', desc: 'Endurance & Safety' },
          ].map((step, i) => (
            <g key={step.label}>
              <rect
                x={step.x}
                y={step.y}
                width={step.w}
                height="62"
                rx="4"
                fill="#171C27"
                stroke="rgba(184,194,209,0.45)"
              />
              <text x={step.x + 14} y={step.y + 24} fill="#46B980" className="font-mono text-[9px]">
                {step.label}
              </text>
              <text x={step.x + 14} y={step.y + 44} fill="#F5F5F7" className="font-mono text-[9px]">
                {step.desc}
              </text>
              {i < 3 ? (
                <path
                  d={`M ${step.x + step.w} ${step.y + 31} L ${step.x + step.w + 18} ${step.y - 13}`}
                  fill="none"
                  stroke="#46B980"
                  strokeWidth="1.5"
                  markerEnd="url(#devArrowGreen)"
                />
              ) : null}
            </g>
          ))}
          <text x="320" y="286" textAnchor="middle" fill="#9A9DA8" className="font-mono text-[9px]">
            Physical validation tests pending hardware fabrication &amp; assembly
          </text>
        </g>
      ) : null}
    </svg>
  );
};

export const EngineeringDevelopmentSection: React.FC<EngineeringDevelopmentSectionProps> = ({
  onOpenSheet,
}) => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const activeStage = DEVELOPMENT_STAGES[activeStageIdx];

  return (
    <section
      id="development"
      aria-label="Engineering development status, unresolved decisions, and validation roadmap"
      className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6 scroll-mt-20"
    >
      {/* Header + Maturity Distinction */}
      <RevealBlock delay={0.02}>
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
          <div className="space-y-unit-2 max-w-2xl">
            <span className="font-mono text-label-sm uppercase text-primary block">
              10 · ENGINEERING DEVELOPMENT · DESIGN MATURITY &amp; ROADMAP
            </span>
            <HeadingReveal delay={0.04} yOffset={8}>
              <h2 className="font-headline text-headline-md text-primary-text">
                Development Status, Open Decisions &amp; Validation Path
              </h2>
            </HeadingReveal>
            <p className="font-body text-body-md text-secondary-text">
              Transparent engineering separation between the confirmed WS-01A blueprint baseline, proposed architectural improvements, unresolved hardware specifications, and required testing before prototype commissioning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-unit-4 shrink-0 px-4 py-2.5 rounded-md bg-primary-background border border-white/[0.08] font-mono text-[11px]">
            <span className="text-primary">Stage 01: Confirmed</span>
            <span aria-hidden="true" className="text-secondary-text">·</span>
            <span className="text-[#7CC4FA]">Stage 02: Proposed</span>
            <span aria-hidden="true" className="text-secondary-text">·</span>
            <span className="text-[#E5A93C]">Stages 03–07: Open / Required</span>
          </div>
        </header>
      </RevealBlock>

      {/* Interactive 7-Stage Engineering Timeline Rail */}
      <div
        role="tablist"
        aria-label="Seven engineering development stages"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2"
      >
        {DEVELOPMENT_STAGES.map((stage, idx) => {
          const isActive = idx === activeStageIdx;
          const statusClass = getStatusTextClass(stage.status);
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStageIdx(idx)}
              className={`text-left p-3 rounded-md border flex flex-col justify-between gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                isActive
                  ? 'bg-elevated-surface border-primary/60'
                  : 'bg-primary-background/70 border-white/[0.08] hover:border-white/[0.2]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] text-primary tabular-nums">
                  0{stage.number}
                </span>
                <span className={`font-mono text-[9px] uppercase truncate ${statusClass}`}>
                  {stage.status === 'CONFIRMED BLUEPRINT'
                    ? 'Confirmed'
                    : stage.status === 'PROPOSED WORK'
                      ? 'Proposed'
                      : stage.status === 'UNRESOLVED DECISION'
                        ? 'Unresolved'
                        : 'Validation'}
                </span>
              </div>
              <span
                className={`font-body text-[12px] leading-snug ${
                  isActive ? 'text-primary-text font-medium' : 'text-secondary-text'
                }`}
              >
                {stage.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Synchronized Stage Diagram + Detailed Engineering Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
        {/* Left 6 Cols: Informative Technical Stage Diagram */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="w-full rounded-lg bg-primary-background border border-white/[0.08] p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between px-1 pb-2 border-b border-white/[0.06] font-mono text-[11px] text-secondary-text">
              <span>{activeStage.code} TECHNICAL VIEW</span>
              <span className={getStatusTextClass(activeStage.status)}>{activeStage.status}</span>
            </div>

            <StageTechnicalDiagram stageNumber={activeStage.number} />

            <div className="px-1 pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-secondary-text">
              <span>{activeStage.gateCriterion}</span>
            </div>
          </div>
        </div>

        {/* Right 6 Cols: Active Stage Topics & Deliverables */}
        <div className="lg:col-span-6 flex flex-col">
          <div
            aria-live="polite"
            className="flex-1 p-unit-5 sm:p-unit-6 rounded-lg bg-elevated-surface border border-white/[0.1] flex flex-col justify-between gap-unit-4"
          >
            <div className="space-y-unit-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-mono text-[11px] uppercase ${getStatusTextClass(activeStage.status)}`}>
                  {activeStage.code} · {activeStage.status}
                </span>
                <span className="font-mono text-[11px] text-secondary-text tabular-nums">
                  0{activeStage.number} / 0{DEVELOPMENT_STAGES.length}
                </span>
              </div>

              <div className="space-y-unit-2">
                <h3 className="font-headline text-headline-md text-primary-text">
                  {activeStage.title}
                </h3>
                <p className="font-body text-body-md text-secondary-text leading-relaxed">
                  {activeStage.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4 pt-unit-3 border-t border-white/[0.08]">
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase text-secondary-text block">
                    Engineering Focus Areas
                  </span>
                  <ul className="space-y-1.5 font-body text-body-md text-primary-text">
                    {activeStage.keyTopics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2">
                        <span className="font-mono text-primary text-[11px] mt-0.5 shrink-0">·</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase text-secondary-text block">
                    Stage Outputs &amp; Artifacts
                  </span>
                  <ul className="space-y-1.5 font-body text-body-md text-secondary-text">
                    {activeStage.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="font-mono text-secondary-text text-[11px] mt-0.5 shrink-0">→</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-unit-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeStageIdx === 0}
                  onClick={() => setActiveStageIdx((prev) => Math.max(0, prev - 1))}
                  className="inline-flex items-center gap-1 h-9 px-3 rounded-md border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    chevron_left
                  </span>
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={activeStageIdx === DEVELOPMENT_STAGES.length - 1}
                  onClick={() =>
                    setActiveStageIdx((prev) => Math.min(DEVELOPMENT_STAGES.length - 1, prev + 1))
                  }
                  className="inline-flex items-center gap-1 h-9 px-3 rounded-md border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/50 disabled:opacity-40 disabled:pointer-events-none font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>Next</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenSheet('privacy')}
                className="font-mono text-label-sm uppercase text-primary hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-xs"
              >
                Read scope governance →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Key Unresolved & Proposed Engineering Decisions Register */}
      <div className="pt-unit-4 border-t border-white/[0.08] space-y-unit-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-label-sm uppercase text-secondary-text">
            CRITICAL ENGINEERING DECISIONS MATRIX (CLICK TO INSPECT STAGE)
          </span>
          <span className="font-mono text-[11px] text-secondary-text tabular-nums">
            {KEY_ENGINEERING_DECISIONS.length} Tracked Engineering Topics
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {KEY_ENGINEERING_DECISIONS.map((dec) => {
            const targetIdx = dec.stageNumber - 1;
            const isSelectedStage = activeStageIdx === targetIdx;
            const badgeColor =
              dec.status === 'UNRESOLVED'
                ? 'text-[#E5A93C]'
                : dec.status === 'PROPOSED'
                  ? 'text-[#7CC4FA]'
                  : 'text-[#B8C2D1]';
            return (
              <button
                key={dec.id}
                type="button"
                onClick={() => setActiveStageIdx(targetIdx)}
                className={`text-left p-3.5 rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                  isSelectedStage
                    ? 'bg-elevated-surface border-primary/50'
                    : 'bg-primary-background border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[10px] text-secondary-text tabular-nums">
                    STAGE 0{dec.stageNumber}
                  </span>
                  <span className={`font-mono text-[10px] ${badgeColor}`}>{dec.status}</span>
                </div>
                <p className="font-body text-body-md text-primary-text font-medium mb-1">
                  {dec.topic}
                </p>
                <p className="font-body text-[12px] text-secondary-text">{dec.summary}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
