import React, { useState } from 'react';
import { HeadingReveal, RevealBlock } from '../ui/MotionPrimitives';
import { SENSOR_HUB_COMPONENTS, SENSOR_HUB_MAP, type SensorId } from './sensorHubData';

export const SensorHubSection: React.FC = () => {
  const [selectedSensorId, setSelectedSensorId] = useState<SensorId>('camera');
  const [hoveredSensorId, setHoveredSensorId] = useState<SensorId | null>(null);

  const activeId = hoveredSensorId ?? selectedSensorId;
  const activeSensor = SENSOR_HUB_MAP[activeId];

  const isFocused = (id: SensorId) => activeId === id;
  const sensorOpacity = (id: SensorId) => (isFocused(id) ? 1 : 0.36);

  return (
    <section
      id="sensor-hub"
      aria-label="Fixed integrated sensor hub technical presentation"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-6 md:py-unit-8 scroll-mt-16"
    >
      <RevealBlock yOffset={12}>
        <div className="rounded-lg bg-secondary-background border border-white/[0.08] p-unit-4 sm:p-unit-6 lg:p-unit-8 space-y-unit-5 lg:space-y-unit-6">
          {/* Header */}
          <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-unit-4 pb-unit-4 border-b border-white/[0.08]">
            <div className="space-y-unit-2 max-w-2xl">
              <span className="font-mono text-label-sm uppercase text-[#E5A93C] block">
                04 · CONCEPTUAL ONLY · NOT PRESENT IN SUPPLIED STL FILES
              </span>
              <HeadingReveal delay={0.04} yOffset={8}>
                <h2 className="font-headline text-headline-md text-primary-text">
                  Conceptual Future Inspection Bay
                </h2>
              </HeadingReveal>
              <p className="font-body text-body-md text-secondary-text">
                No camera, moisture probes, metal detector coil, LED array, or sensor brackets exist in the supplied 24 binary STL files. This schematic documents conceptual sensing elements proposed for future evaluation above Hopper.stl / _trapdoor.stl — no sensor models or readings are verified.
              </p>
            </div>

            <div className="flex items-center gap-unit-3 shrink-0 px-3.5 py-2 rounded-md bg-[#221d14] border border-[#c9a35b]/45">
              <span className="material-symbols-outlined text-[18px] text-[#E5A93C]" aria-hidden="true">
                info
              </span>
              <div className="flex flex-col">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#f0d9a4]">
                  CAD REPO STATUS
                </span>
                <span className="font-mono text-label-sm text-[#e8cf9b] whitespace-nowrap">
                  Not in STL · To Be Confirmed
                </span>
              </div>
            </div>
          </header>

          {/* 12-Column Interactive Technical Schematic + Sensor Detail Console */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-5 lg:gap-unit-6 items-stretch">
            {/* Left 7 Cols: Detailed Dark Technical Vector Schematic */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="relative w-full rounded-lg bg-primary-background border border-white/[0.08] overflow-hidden p-2 sm:p-4 flex-1 flex flex-col justify-between">
                {/* Schematic Top Corner Engineering Header */}
                <div className="flex items-center justify-between px-2 pt-1 pb-2 border-b border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  <span>CHAMBER CROSS-SECTION · DWG WS-01A</span>
                  <span className="text-primary">{activeSensor.index} · {activeSensor.shortLabel}</span>
                </div>

                <svg
                  viewBox="0 0 820 530"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="Conceptual cross-sectional schematic illustrating proposed future inspection elements (camera, moisture probes, inductive coil, LED array) not physically present in the supplied WS-01A STL files"
                >
                  <defs>
                    <pattern id="hubGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(255,255,255,0.03)"
                        strokeWidth="1"
                      />
                    </pattern>
                    <linearGradient id="aluFrameGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#657080" />
                      <stop offset="50%" stopColor="#A3AEBD" />
                      <stop offset="100%" stopColor="#657080" />
                    </linearGradient>
                    <linearGradient id="hubBodyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#242B3A" />
                      <stop offset="100%" stopColor="#141822" />
                    </linearGradient>
                    <linearGradient id="ledConeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(70,185,128,0.28)" />
                      <stop offset="100%" stopColor="rgba(70,185,128,0.02)" />
                    </linearGradient>
                    <linearGradient id="camConeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(70,185,128,0.26)" />
                      <stop offset="100%" stopColor="rgba(70,185,128,0.04)" />
                    </linearGradient>
                  </defs>

                  {/* Precision CAD Grid Background */}
                  <rect x="0" y="0" width="820" height="530" fill="url(#hubGrid)" />

                  {/* Vertical Chamber Centerline */}
                  <line
                    x1="410"
                    y1="18"
                    x2="410"
                    y2="495"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1"
                    strokeDasharray="6 6"
                  />

                  {/* Outer Hexagonal Structural Frame (Aluminium Posts + Acrylic Panels + Top Deck) */}
                  <g aria-hidden="true">
                    {/* Left & Right Acrylic Chamber Walls */}
                    <rect
                      x="224"
                      y="58"
                      width="8"
                      height="418"
                      fill="rgba(155,178,191,0.14)"
                      stroke="rgba(184,204,216,0.24)"
                      strokeWidth="1"
                    />
                    <rect
                      x="588"
                      y="58"
                      width="8"
                      height="418"
                      fill="rgba(155,178,191,0.14)"
                      stroke="rgba(184,204,216,0.24)"
                      strokeWidth="1"
                    />
                    {/* Left & Right Extruded Aluminium Corner Posts */}
                    <rect
                      x="208"
                      y="36"
                      width="16"
                      height="456"
                      rx="2"
                      fill="url(#aluFrameGrad)"
                      opacity="0.72"
                    />
                    <rect
                      x="596"
                      y="36"
                      width="16"
                      height="456"
                      rx="2"
                      fill="url(#aluFrameGrad)"
                      opacity="0.72"
                    />
                    {/* Upper Deck Plate */}
                    <rect
                      x="224"
                      y="42"
                      width="82"
                      height="14"
                      rx="1"
                      fill="#1D2330"
                      stroke="rgba(255,255,255,0.14)"
                    />
                    <rect
                      x="514"
                      y="42"
                      width="82"
                      height="14"
                      rx="1"
                      fill="#1D2330"
                      stroke="rgba(255,255,255,0.14)"
                    />
                  </g>

                  {/* Upper Circular Input & Funnel Throat Context */}
                  <g aria-hidden="true">
                    <path
                      d="M 294 34 L 526 34 L 468 124 L 352 124 Z"
                      fill="rgba(144,154,168,0.12)"
                      stroke="#8D98A6"
                      strokeWidth="1.5"
                    />
                    <ellipse
                      cx="410"
                      cy="34"
                      rx="116"
                      ry="9"
                      fill="rgba(174,183,196,0.16)"
                      stroke="#AEB7C4"
                      strokeWidth="1.5"
                    />
                    <text
                      x="410"
                      y="20"
                      textAnchor="middle"
                      fill="#9A9DA8"
                      className="font-mono text-[10px]"
                    >
                      UPPER INPUT FUNNEL THROAT
                    </text>
                  </g>

                  {/* Fixed Structural Mounting Struts (Anchored to Aluminium Frame) */}
                  <g aria-hidden="true">
                    <rect
                      x="224"
                      y="174"
                      width="72"
                      height="14"
                      rx="1"
                      fill="url(#aluFrameGrad)"
                      opacity="0.88"
                    />
                    <rect
                      x="524"
                      y="174"
                      width="72"
                      height="14"
                      rx="1"
                      fill="url(#aluFrameGrad)"
                      opacity="0.88"
                    />
                    {/* Mounting anchor rivets */}
                    <circle cx="236" cy="181" r="2.5" fill="#161A24" />
                    <circle cx="584" cy="181" r="2.5" fill="#161A24" />
                  </g>

                  {/* FIXED INTEGRATED SENSOR HUB ANNULAR CROSS-SECTION */}
                  <g aria-hidden="true">
                    {/* Left & Right Annular Ring Housing Cross-Section */}
                    <rect
                      x="292"
                      y="156"
                      width="56"
                      height="74"
                      rx="4"
                      fill="url(#hubBodyGrad)"
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="1.4"
                    />
                    <rect
                      x="472"
                      y="156"
                      width="56"
                      height="74"
                      rx="4"
                      fill="url(#hubBodyGrad)"
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="1.4"
                    />
                    {/* Top Structural Ring Bridge Hint (Back Arc) */}
                    <path
                      d="M 348 164 C 378 150, 442 150, 472 164"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="3"
                    />
                    <text
                      x="410"
                      y="148"
                      textAnchor="middle"
                      fill="#9A9DA8"
                      className="font-mono text-[10px]"
                    >
                      CONCEPTUAL BAY (NOT IN STL)
                    </text>
                  </g>

                  {/* Lower Inspection Chamber & Closed Servo Holding Trapdoor */}
                  <g aria-hidden="true">
                    {/* Trapdoor Plate */}
                    <rect
                      x="320"
                      y="430"
                      width="180"
                      height="12"
                      rx="2"
                      fill="url(#aluFrameGrad)"
                      stroke="rgba(255,255,255,0.25)"
                      strokeWidth="1"
                    />
                    {/* Left Servo Actuator Link Context */}
                    <rect
                      x="236"
                      y="424"
                      width="44"
                      height="24"
                      rx="2"
                      fill="#161A24"
                      stroke="rgba(255,255,255,0.18)"
                    />
                    <rect x="280" y="433" width="40" height="6" rx="1" fill="#8B93A0" />

                    {/* Held Waste Sample Silhouette resting on closed trapdoor */}
                    <path
                      d="M 384 430 L 388 400 L 406 392 L 430 398 L 436 430 Z"
                      fill="rgba(70,185,128,0.14)"
                      stroke="rgba(70,185,128,0.45)"
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                    />
                    <text
                      x="410"
                      y="462"
                      textAnchor="middle"
                      fill="#9A9DA8"
                      className="font-mono text-[10px]"
                    >
                      _TRAPDOOR.STL (CONCEPTUAL INSPECTION ZONE)
                    </text>
                  </g>

                  {/* =========================================================== */}
                  {/* SENSOR 04: HIGH-INTENSITY LED ARRAY (Hub Underside Ring)    */}
                  {/* =========================================================== */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Select High-Intensity LED Array"
                    aria-pressed={selectedSensorId === 'led_array'}
                    onClick={() => setSelectedSensorId('led_array')}
                    onMouseEnter={() => setHoveredSensorId('led_array')}
                    onMouseLeave={() => setHoveredSensorId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSensorId('led_array');
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: sensorOpacity('led_array'), transition: 'opacity 180ms ease' }}
                  >
                    {/* Illumination Beam Cone onto Trapdoor (prominent when active) */}
                    {isFocused('led_array') ? (
                      <polygon
                        points="304,242 516,242 482,428 338,428"
                        fill="url(#ledConeGrad)"
                      />
                    ) : null}

                    {/* Left & Right LED Diffuser Channels + Emitter Nodes */}
                    <rect
                      x="298"
                      y="230"
                      width="42"
                      height="11"
                      rx="3"
                      fill={isFocused('led_array') ? '#46B980' : '#2C6A4C'}
                      stroke="#6AD19E"
                      strokeWidth={isFocused('led_array') ? '1.5' : '0.8'}
                    />
                    <rect
                      x="480"
                      y="230"
                      width="42"
                      height="11"
                      rx="3"
                      fill={isFocused('led_array') ? '#46B980' : '#2C6A4C'}
                      stroke="#6AD19E"
                      strokeWidth={isFocused('led_array') ? '1.5' : '0.8'}
                    />
                    {[307, 319, 331, 489, 501, 513].map((cx) => (
                      <circle
                        key={cx}
                        cx={cx}
                        cy="241"
                        r="3"
                        fill={isFocused('led_array') ? '#A8F0CA' : '#46B980'}
                      />
                    ))}

                    {/* Fine Connector Leader Line (Left Upper) */}
                    <polyline
                      points="298,234 254,176 162,176"
                      fill="none"
                      stroke={isFocused('led_array') ? '#46B980' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isFocused('led_array') ? '1.5' : '1'}
                    />
                    <circle
                      cx="298"
                      cy="234"
                      r="3"
                      fill={isFocused('led_array') ? '#46B980' : '#9A9DA8'}
                    />
                  </g>

                  {/* =========================================================== */}
                  {/* SENSOR 03: INDUCTIVE METAL DETECTOR COIL (Inner Bore Ring)  */}
                  {/* =========================================================== */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Select Inductive Metal Detector Coil"
                    aria-pressed={selectedSensorId === 'metal_coil'}
                    onClick={() => setSelectedSensorId('metal_coil')}
                    onMouseEnter={() => setHoveredSensorId('metal_coil')}
                    onMouseLeave={() => setHoveredSensorId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSensorId('metal_coil');
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: sensorOpacity('metal_coil'), transition: 'opacity 180ms ease' }}
                  >
                    {/* Magnetic Flux Field Lines inside Bore when active */}
                    {isFocused('metal_coil') ? (
                      <g fill="none" stroke="#46B980" strokeDasharray="4 3" strokeWidth="1.2">
                        <ellipse cx="410" cy="201" rx="52" ry="18" opacity="0.7" />
                        <ellipse cx="410" cy="201" rx="34" ry="11" opacity="0.5" />
                      </g>
                    ) : null}

                    {/* Dual-turn coaxial copper windings lining inner bore wall */}
                    <rect
                      x="344"
                      y="184"
                      width="14"
                      height="11"
                      rx="4"
                      fill="#C07A48"
                      stroke={isFocused('metal_coil') ? '#46B980' : '#E3A474'}
                      strokeWidth={isFocused('metal_coil') ? '1.8' : '1'}
                    />
                    <rect
                      x="344"
                      y="202"
                      width="14"
                      height="11"
                      rx="4"
                      fill="#C07A48"
                      stroke={isFocused('metal_coil') ? '#46B980' : '#E3A474'}
                      strokeWidth={isFocused('metal_coil') ? '1.8' : '1'}
                    />
                    <rect
                      x="462"
                      y="184"
                      width="14"
                      height="11"
                      rx="4"
                      fill="#C07A48"
                      stroke={isFocused('metal_coil') ? '#46B980' : '#E3A474'}
                      strokeWidth={isFocused('metal_coil') ? '1.8' : '1'}
                    />
                    <rect
                      x="462"
                      y="202"
                      width="14"
                      height="11"
                      rx="4"
                      fill="#C07A48"
                      stroke={isFocused('metal_coil') ? '#46B980' : '#E3A474'}
                      strokeWidth={isFocused('metal_coil') ? '1.8' : '1'}
                    />
                    {/* Coaxial connecting back arc */}
                    <path
                      d="M 358 189 Q 410 176 462 189 M 358 208 Q 410 195 462 208"
                      fill="none"
                      stroke="#C07A48"
                      strokeWidth="2.2"
                      opacity="0.75"
                    />

                    {/* Fine Connector Leader Line (Right Upper) */}
                    <polyline
                      points="476,190 564,132 658,132"
                      fill="none"
                      stroke={isFocused('metal_coil') ? '#46B980' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isFocused('metal_coil') ? '1.5' : '1'}
                    />
                    <circle
                      cx="476"
                      cy="190"
                      r="3"
                      fill={isFocused('metal_coil') ? '#46B980' : '#9A9DA8'}
                    />
                  </g>

                  {/* =========================================================== */}
                  {/* SENSOR 02: CAPACITIVE MOISTURE PROBES (Left Inner Block)    */}
                  {/* =========================================================== */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Select Capacitive Moisture Probes"
                    aria-pressed={selectedSensorId === 'moisture'}
                    onClick={() => setSelectedSensorId('moisture')}
                    onMouseEnter={() => setHoveredSensorId('moisture')}
                    onMouseLeave={() => setHoveredSensorId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSensorId('moisture');
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: sensorOpacity('moisture'), transition: 'opacity 180ms ease' }}
                  >
                    {/* Dielectric sensing arcs when active */}
                    {isFocused('moisture') ? (
                      <g fill="none" stroke="#46B980" strokeDasharray="3 3" strokeWidth="1.3">
                        <path d="M 332 290 Q 368 320 388 360" opacity="0.85" />
                        <path d="M 346 286 Q 378 312 396 350" opacity="0.55" />
                      </g>
                    ) : null}

                    {/* Probe insulator housing */}
                    <rect
                      x="306"
                      y="236"
                      width="26"
                      height="24"
                      rx="3"
                      fill="#1D2230"
                      stroke={isFocused('moisture') ? '#46B980' : '#AEB7C4'}
                      strokeWidth={isFocused('moisture') ? '1.6' : '1.1'}
                    />
                    {/* Twin stainless electrode pins angled toward inspection zone */}
                    <line
                      x1="316"
                      y1="260"
                      x2="332"
                      y2="294"
                      stroke={isFocused('moisture') ? '#46B980' : '#CBD3DF'}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="326"
                      y1="260"
                      x2="344"
                      y2="290"
                      stroke={isFocused('moisture') ? '#46B980' : '#CBD3DF'}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />

                    {/* Fine Connector Leader Line (Left Lower) */}
                    <polyline
                      points="324,274 254,336 162,336"
                      fill="none"
                      stroke={isFocused('moisture') ? '#46B980' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isFocused('moisture') ? '1.5' : '1'}
                    />
                    <circle
                      cx="324"
                      cy="274"
                      r="3"
                      fill={isFocused('moisture') ? '#46B980' : '#9A9DA8'}
                    />
                  </g>

                  {/* =========================================================== */}
                  {/* SENSOR 01: AI VISION CAMERA (Right Angled Optical Module)   */}
                  {/* =========================================================== */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Select AI Vision Camera"
                    aria-pressed={selectedSensorId === 'camera'}
                    onClick={() => setSelectedSensorId('camera')}
                    onMouseEnter={() => setHoveredSensorId('camera')}
                    onMouseLeave={() => setHoveredSensorId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSensorId('camera');
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                    style={{ opacity: sensorOpacity('camera'), transition: 'opacity 180ms ease' }}
                  >
                    {/* Optical Field-of-View Cone down to trapdoor sample when active */}
                    {isFocused('camera') ? (
                      <g>
                        <polygon
                          points="476,272 486,278 446,428 366,428"
                          fill="url(#camConeGrad)"
                        />
                        <line
                          x1="481"
                          y1="275"
                          x2="408"
                          y2="424"
                          stroke="#46B980"
                          strokeWidth="1.2"
                          strokeDasharray="4 4"
                          opacity="0.85"
                        />
                      </g>
                    ) : null}

                    {/* Canted camera barrel & lens assembly */}
                    <g transform="translate(492, 248) rotate(24)">
                      <rect
                        x="-14"
                        y="-18"
                        width="28"
                        height="34"
                        rx="3"
                        fill="#1D2230"
                        stroke={isFocused('camera') ? '#46B980' : '#AEB7C4'}
                        strokeWidth={isFocused('camera') ? '1.6' : '1.1'}
                      />
                      <rect
                        x="-11"
                        y="16"
                        width="22"
                        height="8"
                        rx="1.5"
                        fill="#8B93A0"
                      />
                      <ellipse
                        cx="0"
                        cy="26"
                        rx="8"
                        ry="4"
                        fill="#1B4332"
                        stroke="#46B980"
                        strokeWidth="1.2"
                      />
                    </g>

                    {/* Fine Connector Leader Line (Right Lower) */}
                    <polyline
                      points="504,252 564,264 658,264"
                      fill="none"
                      stroke={isFocused('camera') ? '#46B980' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isFocused('camera') ? '1.5' : '1'}
                    />
                    <circle
                      cx="504"
                      cy="252"
                      r="3"
                      fill={isFocused('camera') ? '#46B980' : '#9A9DA8'}
                    />
                  </g>

                  {/* =========================================================== */}
                  {/* COMPONENT IDENTIFICATION LABELS (Interactive Callouts)      */}
                  {/* =========================================================== */}
                  {SENSOR_HUB_COMPONENTS.map((sensor) => {
                    const active = isFocused(sensor.id);
                    const { labelX, labelY, align } = sensor.calloutCoords;
                    const words = sensor.shortLabel.split(' ');
                    const splitIdx = Math.ceil(words.length / 2);
                    const line1 = words.slice(0, splitIdx).join(' ');
                    const line2 = words.slice(splitIdx).join(' ');

                    return (
                      <g
                        key={sensor.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${sensor.name}`}
                        onClick={() => setSelectedSensorId(sensor.id)}
                        onMouseEnter={() => setHoveredSensorId(sensor.id)}
                        onMouseLeave={() => setHoveredSensorId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedSensorId(sensor.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <text
                          x={labelX}
                          y={labelY - 12}
                          textAnchor={align}
                          fill={active ? '#46B980' : '#9A9DA8'}
                          className="font-mono text-[10px]"
                        >
                          {sensor.index}
                        </text>
                        <text
                          x={labelX}
                          y={labelY + 2}
                          textAnchor={align}
                          fill={active ? '#F5F5F7' : '#C2C6D1'}
                          className="font-mono text-[11px] font-medium"
                        >
                          {line1}
                        </text>
                        <text
                          x={labelX}
                          y={labelY + 16}
                          textAnchor={align}
                          fill={active ? '#F5F5F7' : '#C2C6D1'}
                          className="font-mono text-[11px] font-medium"
                        >
                          {line2}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Schematic Legend Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 border-t border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  <span>Click any sensor node or callout label to inspect</span>
                  <span>Conceptual proposal · Absent from WS-01A STL files</span>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Sensor Selector Matrix + Active Component Inspector */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-unit-4">
              {/* 4 Sensor Selection Controls */}
              <div className="space-y-unit-2">
                <span className="font-mono text-label-sm uppercase text-primary block">
                  Integrated Hub Sensors (Select to Inspect)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {SENSOR_HUB_COMPONENTS.map((sensor) => {
                    const isSelected = selectedSensorId === sensor.id;
                    const isActive = activeId === sensor.id;
                    return (
                      <button
                        key={sensor.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedSensorId(sensor.id)}
                        onMouseEnter={() => setHoveredSensorId(sensor.id)}
                        onMouseLeave={() => setHoveredSensorId(null)}
                        className={`w-full text-left px-4 py-3 rounded-md border flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                          isSelected
                            ? 'bg-primary/[0.09] border-primary/60'
                            : isActive
                              ? 'bg-elevated-surface border-primary/40'
                              : 'bg-elevated-surface/65 border-white/[0.08] hover:border-white/[0.2]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono text-label-sm tabular-nums shrink-0 ${
                              isActive ? 'text-primary' : 'text-secondary-text'
                            }`}
                          >
                            {sensor.index}
                          </span>
                          <div className="min-w-0">
                            <p className="font-headline text-title-md text-primary-text truncate">
                              {sensor.name}
                            </p>
                            <p className="font-mono text-[11px] text-secondary-text truncate">
                              {sensor.chamberZoneTag}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`material-symbols-outlined text-[18px] shrink-0 transition-colors ${
                            isActive ? 'text-primary' : 'text-secondary-text/60'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected ? 'radio_button_checked' : 'chevron_right'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Component Identification & Purpose Readout */}
              <div
                aria-live="polite"
                className="p-unit-5 rounded-md bg-elevated-surface border border-primary/35 space-y-unit-4"
              >
                <div className="space-y-1">
                  <span className="font-mono text-label-sm uppercase text-primary block">
                    Component {activeSensor.index} · Fixed Hub Instrumentation
                  </span>
                  <h3 className="font-headline text-title-lg text-primary-text">
                    {activeSensor.name}
                  </h3>
                </div>

                <div className="space-y-3 pt-unit-3 border-t border-white/[0.08]">
                  <div>
                    <span className="font-mono text-[11px] uppercase text-secondary-text block mb-0.5">
                      Primary Purpose
                    </span>
                    <p className="font-body text-body-md text-primary-text">
                      {activeSensor.purpose}
                    </p>
                  </div>

                  <div>
                    <span className="font-mono text-[11px] uppercase text-secondary-text block mb-0.5">
                      Position Within Inspection Chamber
                    </span>
                    <p className="font-body text-body-md text-secondary-text">
                      {activeSensor.chamberPosition}
                    </p>
                  </div>

                  <div>
                    <span className="font-mono text-[11px] uppercase text-secondary-text block mb-0.5">
                      Classification Workflow Role
                    </span>
                    <p className="font-body text-body-md text-secondary-text">
                      {activeSensor.signalRole}
                    </p>
                  </div>
                </div>

                <p className="pt-unit-3 border-t border-white/[0.06] font-mono text-[11px] text-secondary-text">
                  Accuracy note: Sensor models, physical dimensions, detection ranges, and electrical ratings are unspecified in DWG WS-01A.
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
