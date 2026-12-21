import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Compass,
  Eye,
  Ruler,
  Scan,
} from 'lucide-react';
import type { AerovexPartId } from './three/aerovexParts';
import type { AerovexCameraPresetId } from './three/aerovexPresets';

export type ExternalElevationView = 'isometric' | 'front' | 'side' | 'rear' | 'top';

type ExternalHotspotId =
  | 'solar-cap'
  | 'cap-notch'
  | 'head-shroud'
  | 'aqi-oled'
  | 'exhaust-vents'
  | 'hex-column'
  | 'intake-louvers'
  | 'base-flange';

interface ExternalHotspotSpec {
  id: ExternalHotspotId;
  num: string;
  name: string;
  blueprintLabel: string;
  blueprintSource: string;
  partId: AerovexPartId;
  surfaceCoverage: string;
  description: string;
  gaps: string;
  coords: Partial<Record<ExternalElevationView, { x: number; y: number }>>;
}

const EXTERNAL_HOTSPOTS: ReadonlyArray<ExternalHotspotSpec> = [
  {
    id: 'solar-cap',
    num: '01',
    name: 'Angled Solar Panel Cap (5V Mini Solar Panel)',
    blueprintLabel: 'ANGLED SOLAR PANEL CAP (5V Mini Solar Panel)',
    blueprintSource: 'Isometric View, Top-Down View & Cross-Section View',
    partId: 'solar-cap',
    surfaceCoverage: 'Top Roof Crown (visible on Isometric, Front, Side, Rear, Top)',
    description:
      'Tilted hexagonal top bezel housing a square multi-cell 5V photovoltaic panel. Protrudes slightly past the main column perimeter as an overhanging top cap.',
    gaps: 'Panel dimensions, power rating (W/mA), tilt angle in degrees, and mounting fasteners are not specified.',
    coords: {
      isometric: { x: 256, y: 66 },
      front: { x: 250, y: 68 },
      side: { x: 256, y: 68 },
      rear: { x: 250, y: 68 },
      top: { x: 250, y: 205 },
    },
  },
  {
    id: 'cap-notch',
    num: '02',
    name: 'Unlabeled Left-Rim Cap Notch',
    blueprintLabel: 'Unlabeled Rectangular Recess (Left Rim)',
    blueprintSource: 'Top-Down View (Solar Cap) & Isometric Top Rim',
    partId: 'solar-cap',
    surfaceCoverage: 'Top Left Rim Bezel (Isometric, Top-Down)',
    description:
      'Small rectangular recessed pocket drawn on the left flat margin of the top hexagonal cap bezel alongside the solar panel.',
    gaps: 'No callout label exists; intended purpose (latch, sensor window, conduit slot, or alignment recess) is unknown.',
    coords: {
      isometric: { x: 170, y: 90 },
      top: { x: 158, y: 205 },
    },
  },
  {
    id: 'head-shroud',
    num: '03',
    name: 'Top-Level Controller Shroud Facets',
    blueprintLabel: 'TOP-LEVEL SLIM AI CONTROLLER COMPARTMENT',
    blueprintSource: 'Isometric View & Cross-Section View',
    partId: 'controller-bay',
    surfaceCoverage: 'Upper Exterior Band (Front-Left, Sides, Rear)',
    description:
      'Solid upper hexagonal enclosure tier isolated from the exhaust plenum below by an internal horizontal partition. Houses electronics inside with smooth unvented exterior faces (except the front-right OLED facet).',
    gaps: 'No external ambient air-sampling hole is drawn for the internal MQ-135 / PM2.5 sensors; access lid latches are omitted.',
    coords: {
      isometric: { x: 198, y: 146 },
      front: { x: 200, y: 142 },
      side: { x: 250, y: 142 },
      rear: { x: 250, y: 142 },
    },
  },
  {
    id: 'aqi-oled',
    num: '04',
    name: 'Public AQI Screen (OLED) & LED Status Bar',
    blueprintLabel: 'PUBLIC AQI SCREEN (0.9I: 32 - NORMAL) & LED STATUS BAR',
    blueprintSource: 'Isometric View (Upper Front-Right Facet)',
    partId: 'aqi-oled',
    surfaceCoverage: 'Front-Right Upper Facet Only',
    description:
      'Recessed rectangular OLED display bezel reading "32 - NORMAL" paired directly below with a slim horizontal LED Status Bar strip.',
    gaps: 'Size label "0.9I:" is distorted (likely 0.91" or 0.96"); screen graphic details are too small to read reliably.',
    coords: {
      isometric: { x: 298, y: 142 },
      front: { x: 296, y: 142 },
    },
  },
  {
    id: 'exhaust-vents',
    num: '05',
    name: 'Clean Air Exhaust Vents',
    blueprintLabel: 'CLEAN AIR EXHAUST VENTS',
    blueprintSource: 'Isometric Upper Sides & Cross-Section View (Conflict in Top-Down)',
    partId: 'exhaust-vents',
    surfaceCoverage: 'Upper Side Bands (~8 Horizontal Louvers below Head)',
    description:
      'Perimeter band of ~8 horizontal louvered slats directly beneath the solid controller partition. Cross-section arrows show clean air exiting horizontally from both side walls.',
    gaps: 'Top-Down View points "Clean Air Exhaust Vents" to the top cap rim, contradicting the upper side louvers drawn in Isometric and Cross-Section views.',
    coords: {
      isometric: { x: 300, y: 215 },
      front: { x: 296, y: 215 },
      side: { x: 250, y: 215 },
      rear: { x: 250, y: 215 },
      top: { x: 318, y: 152 },
    },
  },
  {
    id: 'hex-column',
    num: '06',
    name: 'Hexagonal Column Exterior & Corner Ribs',
    blueprintLabel: 'Hexagonal Structural Enclosure',
    blueprintSource: 'Isometric View & Top-Down View',
    partId: 'hex-enclosure',
    surfaceCoverage: 'Mid Vertical Body (6 Flat Facets + 6 Corner Columns)',
    description:
      'Six-sided vertical prism framed by six corner structural pillars extending between the base flange and top cap. Smooth flat exterior panels enclose the dual fan/HEPA chamber (rendered cutaway on the blueprint left view only for internal visibility).',
    gaps: 'Material specification, panel thickness, surface texture, and removable filter-replacement door are missing.',
    coords: {
      isometric: { x: 248, y: 312 },
      front: { x: 248, y: 312 },
      side: { x: 250, y: 312 },
      rear: { x: 250, y: 312 },
    },
  },
  {
    id: 'intake-louvers',
    num: '07',
    name: 'Air Intake Louver Slots',
    blueprintLabel: 'AIR INTAKE LOUVER SLOTS',
    blueprintSource: 'Isometric Lower Band & Cross-Section Bottom Chamber',
    partId: 'intake-louvers',
    surfaceCoverage: 'Lower Perimeter Band above Base Flange',
    description:
      'Bottom air-entry louvers positioned immediately above the base flange. Isometric shows 5 horizontal louvers per visible face; cross-section shows single open side entries curving upward.',
    gaps: 'Exact number of louvered hexagonal faces (all 6 vs. partial) and internal debris mesh are unspecified.',
    coords: {
      isometric: { x: 298, y: 422 },
      front: { x: 204, y: 422 },
      side: { x: 250, y: 422 },
      rear: { x: 250, y: 422 },
    },
  },
  {
    id: 'base-flange',
    num: '08',
    name: 'Heavy Base Mounting Flange (85mm x 95mm)',
    blueprintLabel: 'HEAVY BASE MOUNTING FLANGE (85mm x 95mm)',
    blueprintSource: 'Isometric Base Callout & Top-Down View Perimeter Ring',
    partId: 'base-flange',
    surfaceCoverage: 'Bottom Anchor Plate (4 Orthogonal Bolt Holes)',
    description:
      'Extended stepped bottom mounting plate with 4 circular bolt holes oriented at 12, 3, 6, and 9 o’clock around the hexagonal base perimeter for surface fastening.',
    gaps: '85mm x 95mm rectangular callout conflicts visually with the hexagonal/chamfered plate profile; flange thickness and hole diameter are omitted.',
    coords: {
      isometric: { x: 250, y: 462 },
      front: { x: 250, y: 462 },
      side: { x: 250, y: 462 },
      rear: { x: 250, y: 462 },
      top: { x: 250, y: 66 },
    },
  },
];

const VIEW_TABS: ReadonlyArray<{
  id: ExternalElevationView;
  label: string;
  preset: AerovexCameraPresetId;
  supportTag: string;
  supportDetail: string;
}> = [
  {
    id: 'isometric',
    label: 'Isometric',
    preset: 'hero',
    supportTag: 'Blueprint Verified · Primary Drawing',
    supportDetail:
      'Matches the blueprint left-hand 3D isometric elevation: central front corner ridge dividing two visible front facets, 220 mm height & 65 mm width lines, OLED/LED on front-right head, 8-slat exhaust, 5-slat intake, and 85mm x 95mm flange.',
  },
  {
    id: 'front',
    label: 'Front',
    preset: 'front',
    supportTag: 'Derived from Isometric Facet Geometry',
    supportDetail:
      'Front elevation facing the central ridge dividing the front-left solid shroud from the front-right Public AQI Screen (OLED) + LED Status Bar facet, with symmetrical intake/exhaust louver bands.',
  },
  {
    id: 'side',
    label: 'Side',
    preset: 'side',
    supportTag: 'Supported by Cross-Section Envelope',
    supportDetail:
      'Orthogonal side profile aligning with the Cross-Section exterior envelope: flat-to-flat column proportion, sloped solar cap wedge, 8-slat upper exhaust band (solid head above), smooth mid panel, and lower air intake.',
  },
  {
    id: 'rear',
    label: 'Rear',
    preset: 'rear',
    supportTag: 'Symmetry Derived · Not Separately Drawn',
    supportDetail:
      'Rear hexagonal faces are not separately illustrated on the blueprint. Derived symmetrically from the hexagonal prism and Top-Down ring: solid upper head (no OLED, no fictional buttons/ports), upper exhaust louvers, mid panels, and lower intake.',
  },
  {
    id: 'top',
    label: 'Top',
    preset: 'top',
    supportTag: 'Blueprint Verified · Top-Down View (Solar Cap)',
    supportDetail:
      'Directly mirrors the blueprint TOP-DOWN VIEW (SOLAR CAP): centered 5V solar panel, left-rim rectangular notch, overhanging hex cap rim, and base mounting flange with 4 orthogonal bolt holes (noting rim exhaust pointer conflict).',
  },
];

const SURFACE_COVERAGE_ROWS: ReadonlyArray<{
  surface: string;
  documentedFeatures: string;
  blueprintStatus: string;
}> = [
  {
    surface: 'Front Surfaces (2 Angled Facets)',
    documentedFeatures:
      'Front-right upper facet houses Public AQI Screen (OLED: "32 - NORMAL") and horizontal LED Status Bar; front-left upper facet is smooth. Below: 8-slat exhaust louver band, smooth vertical panels, 5-slat intake louvers.',
    blueprintStatus: 'Directly Visible in Isometric View',
  },
  {
    surface: 'Side Panels',
    documentedFeatures:
      'Hexagonal side walls enclosed by 6 corner pillars; upper exhaust louvers, smooth central body, lower intake louvers. Cross-section depicts 1 wide bottom intake cutout per side vs. 5 horizontal louvers in isometric.',
    blueprintStatus: 'Isometric + Cross-Section',
  },
  {
    surface: 'Rear Surfaces',
    documentedFeatures:
      'Not shown separately on the blueprint. Inferred hexagonal enclosure symmetry with no secondary screens, ports, handles, or switches invented.',
    blueprintStatus: 'Not Separately Drawn (Symmetric)',
  },
  {
    surface: 'Top Structure',
    documentedFeatures:
      'Angled hexagonal cap mounting centered 5V Mini Solar Panel + small left-rim rectangular recess. Top-Down View arrow points "Clean Air Exhaust Vents" to outer perimeter ring.',
    blueprintStatus: 'Directly Drawn in Top-Down View',
  },
  {
    surface: 'Bottom Structure',
    documentedFeatures:
      'Heavy Base Mounting Flange labeled "85mm x 95mm" with 4 circular bolt holes positioned orthogonally (12, 3, 6, 9 o’clock) in Top-Down View.',
    blueprintStatus: 'Isometric Callout + Top-Down View',
  },
];

interface ExternalStructureSectionProps {
  onFocus3DPart: (partId: AerovexPartId) => void;
  onSet3DCameraPreset: (preset: AerovexCameraPresetId) => void;
}

export const ExternalStructureSection: React.FC<ExternalStructureSectionProps> = ({
  onFocus3DPart,
  onSet3DCameraPreset,
}) => {
  const [activeView, setActiveView] = useState<ExternalElevationView>('isometric');
  const [selectedHotspotId, setSelectedHotspotId] = useState<ExternalHotspotId>('aqi-oled');
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [scaleMode, setScaleMode] = useState<'blueprint' | 'prototype'>('blueprint');

  const activeViewMeta = useMemo(
    () => VIEW_TABS.find((v) => v.id === activeView) ?? VIEW_TABS[0],
    [activeView],
  );

  const visibleHotspots = useMemo(
    () => EXTERNAL_HOTSPOTS.filter((h) => Boolean(h.coords[activeView])),
    [activeView],
  );

  const activeHotspot = useMemo(() => {
    const found = EXTERNAL_HOTSPOTS.find((h) => h.id === selectedHotspotId);
    if (found && found.coords[activeView]) return found;
    return visibleHotspots[0] ?? EXTERNAL_HOTSPOTS[0];
  }, [selectedHotspotId, activeView, visibleHotspots]);

  const dimHeightLabel =
    scaleMode === 'blueprint' ? '220 mm (Blueprint)' : '1,000 mm (100 cm)';
  const dimWidthLabel =
    scaleMode === 'blueprint' ? '65 mm (Blueprint)' : '570 mm (57 cm)';
  const dimSideLabel =
    scaleMode === 'blueprint' ? 'Hex Side: Unspecified' : 'Hex Side: 270 mm';

  // Helper to render evenly spaced louvers inside an exact parallelogram/rectangle without CSS skew origin drift
  const renderLouvers = (
    x: number,
    y: number,
    w: number,
    h: number,
    count: number,
    skew = 0,
  ) => {
    const lines = [];
    const padY = 4;
    const step = (h - padY * 2) / Math.max(1, count - 1);
    for (let i = 0; i < count; i++) {
      const ly = y + padY + i * step;
      lines.push(
        <line
          key={`${x}-${y}-${i}`}
          x1={x + 4}
          y1={ly + (4 / w) * skew}
          x2={x + w - 4}
          y2={ly + ((w - 4) / w) * skew}
          stroke="#48a8ff"
          strokeWidth={1.6}
          strokeOpacity={0.8}
        />,
      );
    }
    const pts = `${x},${y} ${x + w},${y + skew} ${x + w},${y + h + skew} ${x},${y + h}`;
    return (
      <g>
        <polygon
          points={pts}
          fill="#03060c"
          stroke="#35557a"
          strokeWidth={1}
        />
        {lines}
      </g>
    );
  };

  return (
    <section
      id="ap-external"
      aria-label="03 External Structure"
      className="max-w-[1280px] 2xl:max-w-[1360px] mx-auto px-unit-4 md:px-unit-5 lg:px-page-margin py-unit-8 md:py-unit-12 space-y-unit-6"
    >
      <div className="air-panel air-panel-edge rounded-lg overflow-hidden">
        <div
          aria-hidden="true"
          className="air-accent-rule absolute top-0 left-0 right-0 opacity-85"
        />

        {/* Header */}
        <div className="px-unit-5 sm:px-unit-8 py-unit-6 border-b border-[var(--ap-hairline)] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="font-mono text-label-sm air-gradient-accent block">
              03 · External Structure Presentation
            </span>
            <h2 className="font-headline text-headline-md text-primary-text">
              AeroSentinel Exterior Geometry, Elevations &amp; Component Hotspots
            </h2>
            <p className="font-body text-body-md text-secondary-text max-w-[66ch]">
              Strict external architectural study showing only documented blueprint features: hexagonal vertical prism, 5V angled solar cap with left rim notch, front-right OLED/LED interface, upper 8-slat exhaust louvers, lower 5-slat intake louvers, and 4-bolt base mounting flange.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowDimensions((prev) => !prev)}
              aria-pressed={showDimensions}
              className={`h-9 px-3 rounded-sm font-mono text-[11px] inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/60 ${
                showDimensions
                  ? 'border-[var(--ap-cyan)]/70 bg-[var(--ap-electric)]/22 text-white'
                  : 'border-[var(--ap-hairline)] bg-white/[0.03] text-secondary-text hover:text-[var(--ap-ice)]'
              }`}
            >
              <Ruler size={13} aria-hidden="true" />
              <span>{showDimensions ? 'Dimensions: ON' : 'Dimensions: OFF'}</span>
            </button>

            <div
              role="group"
              aria-label="Scale dimension reference"
              className="flex flex-wrap items-center rounded-md border border-[var(--ap-hairline)] bg-[#050911] p-0.5"
            >
              <button
                type="button"
                onClick={() => setScaleMode('blueprint')}
                aria-pressed={scaleMode === 'blueprint'}
                className={`min-h-[36px] sm:min-h-[30px] px-2.5 rounded font-mono text-[11px] transition-colors ${
                  scaleMode === 'blueprint'
                    ? 'bg-[var(--ap-electric)]/25 text-white'
                    : 'text-secondary-text hover:text-[var(--ap-ice)]'
                }`}
              >
                Blueprint (220 mm)
              </button>
              <button
                type="button"
                onClick={() => setScaleMode('prototype')}
                aria-pressed={scaleMode === 'prototype'}
                className={`min-h-[36px] sm:min-h-[30px] px-2.5 rounded font-mono text-[11px] transition-colors ${
                  scaleMode === 'prototype'
                    ? 'bg-[var(--ap-electric)]/25 text-white'
                    : 'text-secondary-text hover:text-[var(--ap-ice)]'
                }`}
              >
                Prototype (1,000 mm)
              </button>
            </div>
          </div>
        </div>

        {/* Multi-View Elevation Toolbar */}
        <div className="px-unit-5 sm:px-unit-8 py-3.5 border-b border-[var(--ap-hairline)] bg-[#050911] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="External elevation views"
            className="flex flex-wrap items-center gap-1.5"
          >
            {VIEW_TABS.map((view) => {
              const isSelected = activeView === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveView(view.id)}
                  className={`min-h-[36px] px-3.5 rounded-md font-mono text-[11px] border transition-colors ${
                    isSelected
                      ? 'border-[var(--ap-cyan)]/75 bg-[var(--ap-electric)]/24 text-white'
                      : 'border-[var(--ap-hairline)] bg-white/[0.02] text-secondary-text hover:text-[var(--ap-ice)]'
                  }`}
                >
                  {view.label} View
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] text-[var(--ap-cyan)]">
              {activeViewMeta.supportTag}
            </span>
            <button
              type="button"
              onClick={() => onSet3DCameraPreset(activeViewMeta.preset)}
              className="min-h-[32px] px-3 rounded-md border border-[var(--ap-hairline-strong)] bg-white/[0.04] hover:border-[var(--ap-cyan)]/60 hover:bg-[var(--ap-electric)]/16 font-mono text-[11px] text-[var(--ap-ice)] inline-flex items-center gap-1.5 transition-colors"
            >
              <Compass size={13} aria-hidden="true" />
              <span>Sync 3D Camera</span>
            </button>
          </div>
        </div>

        {/* Main Elevation Canvas (Left) + Selected External Component Inspector (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--ap-hairline)]">
          {/* Proportional Engineering SVG Viewport with Verified Dimensions & Interactive Hotspots */}
          <div className="lg:col-span-7 p-unit-4 sm:p-unit-6 bg-[#04070d] flex flex-col justify-between gap-4">
            <div className="relative w-full aspect-square max-h-[520px] rounded-lg border border-[var(--ap-hairline)] bg-[radial-gradient(circle_at_center,rgba(26,56,96,0.16),#03060c_72%)] overflow-hidden">
              {/* Architectural CAD Grid Background */}
              <svg
                viewBox="0 0 500 500"
                className="w-full h-full select-none"
                role="img"
                aria-label={`${activeViewMeta.label} external CAD elevation of AeroSentinel with verified dimension lines and component hotspots`}
              >
                <defs>
                  <pattern id="ap-cad-grid" width="25" height="25" patternUnits="userSpaceOnUse">
                    <path
                      d="M 25 0 L 0 0 0 25"
                      fill="none"
                      stroke="rgba(56, 189, 248, 0.06)"
                      strokeWidth="0.75"
                    />
                  </pattern>
                  <linearGradient id="ap-hex-dark" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#121a26" />
                    <stop offset="50%" stopColor="#1a2434" />
                    <stop offset="100%" stopColor="#0f1520" />
                  </linearGradient>
                  <linearGradient id="ap-solar-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0b284d" />
                    <stop offset="100%" stopColor="#154780" />
                  </linearGradient>
                </defs>

                <rect width="500" height="500" fill="url(#ap-cad-grid)" />

                {/* =========================================================
                    ISOMETRIC VIEW (Proportional 220:73 Vertical Hex Tower)
                   ========================================================= */}
                {activeView === 'isometric' && (
                  <g>
                    {/* Heavy Base Mounting Flange */}
                    <polygon
                      points="154,448 250,478 346,448 338,434 250,456 162,434"
                      fill="#1d2736"
                      stroke="#38bdf8"
                      strokeWidth="1.2"
                      strokeOpacity="0.55"
                    />
                    <polygon
                      points="154,448 250,478 250,488 154,458"
                      fill="#101722"
                      stroke="#3b5370"
                      strokeWidth="1"
                    />
                    <polygon
                      points="250,478 346,448 346,458 250,488"
                      fill="#0c111a"
                      stroke="#3b5370"
                      strokeWidth="1"
                    />
                    {/* Bolt Holes visible on isometric flange rim */}
                    <ellipse cx="176" cy="449" rx="5.5" ry="3" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />
                    <ellipse cx="250" cy="472" rx="5.5" ry="3" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />
                    <ellipse cx="324" cy="449" rx="5.5" ry="3" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />

                    {/* Left & Right Visible Hexagonal Front Faces */}
                    <polygon
                      points="178,108 250,124 250,460 178,440"
                      fill="#141c29"
                      stroke="#47668a"
                      strokeWidth="1.3"
                    />
                    <polygon
                      points="250,124 322,108 322,440 250,460"
                      fill="#0f1622"
                      stroke="#47668a"
                      strokeWidth="1.3"
                    />
                    {/* Corner Edge Pillars */}
                    <line x1="178" y1="108" x2="178" y2="440" stroke="#7dd3fc" strokeWidth="1.6" strokeOpacity="0.65" />
                    <line x1="250" y1="124" x2="250" y2="460" stroke="#7dd3fc" strokeWidth="1.8" strokeOpacity="0.8" />
                    <line x1="322" y1="108" x2="322" y2="440" stroke="#7dd3fc" strokeWidth="1.6" strokeOpacity="0.65" />

                    {/* Lower Air Intake Louver Slots (5 horizontal slats aligned to facet slope) */}
                    {renderLouvers(186, 396, 56, 42, 5, 13)}
                    {renderLouvers(258, 409, 56, 42, 5, -13)}

                    {/* Upper Clean Air Exhaust Vents (8 horizontal slats aligned to facet slope) */}
                    {renderLouvers(186, 184, 56, 56, 8, 13)}
                    {renderLouvers(258, 197, 56, 56, 8, -13)}

                    {/* Horizontal Electronics Partition Seam */}
                    <polyline
                      points="178,172 250,188 322,172"
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="1.4"
                      strokeOpacity="0.7"
                    />

                    {/* Upper Front-Right Public AQI OLED Screen + LED Status Bar */}
                    <polygon
                      points="262,130 312,118 312,152 262,164"
                      fill="#040812"
                      stroke="#38bdf8"
                      strokeWidth="1.4"
                    />
                    <g transform="translate(287, 144) skewY(-13.5)">
                      <text
                        x="0"
                        y="0"
                        fill="#67e8f9"
                        fontSize="7.5"
                        fontFamily="monospace"
                        textAnchor="middle"
                      >
                        32 - NORMAL
                      </text>
                    </g>
                    <polygon
                      points="262,168 312,156 312,161 262,173"
                      fill="#22d3ee"
                    />

                    {/* Angled Solar Panel Cap + Left Rim Notch */}
                    <polygon
                      points="166,94 250,114 334,94 316,58 250,48 184,58"
                      fill="#1e293b"
                      stroke="#60a5fa"
                      strokeWidth="1.4"
                    />
                    {/* Sloped 5V Solar Panel Cradle */}
                    <polygon
                      points="204,76 254,94 308,74 260,55"
                      fill="url(#ap-solar-grad)"
                      stroke="#7dd3fc"
                      strokeWidth="1.2"
                    />
                    <line x1="229" y1="66" x2="281" y2="84" stroke="#7dd3fc" strokeWidth="0.8" strokeOpacity="0.45" />
                    <line x1="230" y1="85" x2="284" y2="65" stroke="#7dd3fc" strokeWidth="0.8" strokeOpacity="0.45" />
                    {/* Left-rim rectangular notch */}
                    <polygon
                      points="174,88 188,92 192,84 178,80"
                      fill="#03060c"
                      stroke="#38bdf8"
                      strokeWidth="1"
                    />
                  </g>
                )}

                {/* =========================================================
                    FRONT / REAR ORTHOGRAPHIC ELEVATIONS (Symmetrical 2-Facet 1.732R)
                   ========================================================= */}
                {(activeView === 'front' || activeView === 'rear') && (
                  <g>
                    {/* Base Mounting Flange */}
                    <rect
                      x="156"
                      y="452"
                      width="188"
                      height="14"
                      rx="2"
                      fill="#1a2434"
                      stroke="#38bdf8"
                      strokeWidth="1.3"
                    />
                    <circle cx="176" cy="459" r="3.5" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />
                    <circle cx="250" cy="459" r="3.5" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />
                    <circle cx="324" cy="459" r="3.5" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />

                    {/* Two Symmetrical Hex Faces Dividing Down Center Vertical Ridge */}
                    <rect x="176" y="102" width="74" height="350" fill="#141c29" stroke="#47668a" strokeWidth="1.2" />
                    <rect x="250" y="102" width="74" height="350" fill="#101723" stroke="#47668a" strokeWidth="1.2" />
                    <rect x="173" y="102" width="6" height="350" fill="#233044" stroke="#60a5fa" strokeWidth="0.9" />
                    <rect x="247" y="102" width="6" height="350" fill="#233044" stroke="#7dd3fc" strokeWidth="1" />
                    <rect x="321" y="102" width="6" height="350" fill="#233044" stroke="#60a5fa" strokeWidth="0.9" />

                    {renderLouvers(184, 398, 58, 42, 5)}
                    {renderLouvers(258, 398, 58, 42, 5)}
                    {renderLouvers(184, 184, 58, 56, 8)}
                    {renderLouvers(258, 184, 58, 56, 8)}

                    <line x1="176" y1="174" x2="324" y2="174" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.7" />

                    {activeView === 'front' && (
                      <g>
                        <rect
                          x="261"
                          y="120"
                          width="52"
                          height="30"
                          fill="#040812"
                          stroke="#38bdf8"
                          strokeWidth="1.4"
                        />
                        <text
                          x="287"
                          y="138"
                          fill="#67e8f9"
                          fontSize="7.5"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          32 NORMAL
                        </text>
                        <rect x="261" y="155" width="52" height="5" fill="#22d3ee" />
                      </g>
                    )}

                    <polygon
                      points="170,102 330,102 318,84 182,84"
                      fill="#1e293b"
                      stroke="#60a5fa"
                      strokeWidth="1.3"
                    />
                    <polygon
                      points="196,84 304,84 294,56 206,56"
                      fill="url(#ap-solar-grad)"
                      stroke="#7dd3fc"
                      strokeWidth="1.2"
                    />
                    <line x1="250" y1="56" x2="250" y2="84" stroke="#7dd3fc" strokeWidth="0.9" strokeOpacity="0.45" />
                    <line x1="201" y1="70" x2="299" y2="70" stroke="#7dd3fc" strokeWidth="0.9" strokeOpacity="0.45" />
                  </g>
                )}

                {/* =========================================================
                    SIDE ORTHOGRAPHIC ELEVATION (Exact 2.0R Span: 43 + 85 + 43 px)
                   ========================================================= */}
                {activeView === 'side' && (
                  <g>
                    {/* Base Mounting Flange */}
                    <rect
                      x="154"
                      y="452"
                      width="192"
                      height="14"
                      rx="2"
                      fill="#1a2434"
                      stroke="#38bdf8"
                      strokeWidth="1.3"
                    />
                    <circle cx="168" cy="459" r="3.5" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />
                    <circle cx="332" cy="459" r="3.5" fill="#04070d" stroke="#60a5fa" strokeWidth="1" />

                    {/* Center Full Flat Facet (85px = R) + Flanking Angled Facets (43px = 0.5R each) */}
                    <rect x="164" y="102" width="43" height="350" fill="#0e141f" stroke="#47668a" strokeWidth="1" />
                    <rect x="207" y="102" width="86" height="350" fill="#162030" stroke="#60a5fa" strokeWidth="1.3" />
                    <rect x="293" y="102" width="43" height="350" fill="#0e141f" stroke="#47668a" strokeWidth="1" />

                    {/* Louvers on Center Flat Side Panel & Foreshortened Flanking Edges */}
                    {renderLouvers(170, 398, 31, 42, 5)}
                    {renderLouvers(213, 398, 74, 42, 5)}
                    {renderLouvers(299, 398, 31, 42, 5)}

                    {renderLouvers(170, 184, 31, 56, 8)}
                    {renderLouvers(213, 184, 74, 56, 8)}
                    {renderLouvers(299, 184, 31, 56, 8)}

                    <line x1="164" y1="174" x2="336" y2="174" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.7" />

                    {/* Sloped Solar Cap Wedge Seen From Side */}
                    <polygon
                      points="158,102 342,102 330,86 170,86"
                      fill="#1e293b"
                      stroke="#60a5fa"
                      strokeWidth="1.3"
                    />
                    <polygon
                      points="196,86 304,86 296,54 198,72"
                      fill="url(#ap-solar-grad)"
                      stroke="#7dd3fc"
                      strokeWidth="1.3"
                    />
                  </g>
                )}

                {/* =========================================================
                    TOP-DOWN VIEW (SOLAR CAP + 4 MOUNTING HOLES + LEFT NOTCH)
                   ========================================================= */}
                {activeView === 'top' && (
                  <g>
                    <circle
                      cx="250"
                      cy="250"
                      r="176"
                      fill="#0d131d"
                      stroke="#3b5370"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="250"
                      cy="250"
                      r="164"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="0.9"
                      strokeDasharray="4 4"
                      strokeOpacity="0.45"
                    />
                    {/* 4 Orthogonal Circular Bolt Holes at 12, 3, 6, 9 o'clock */}
                    {[
                      [250, 88],
                      [412, 250],
                      [250, 412],
                      [88, 250],
                    ].map(([cx, cy], idx) => (
                      <g key={idx}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r="10"
                          fill="#03060c"
                          stroke="#60a5fa"
                          strokeWidth="1.6"
                        />
                        <circle cx={cx} cy={cy} r="3" fill="#38bdf8" fillOpacity="0.45" />
                      </g>
                    ))}

                    <polygon
                      points="250,114 368,182 368,318 250,386 132,318 132,182"
                      fill="#182232"
                      stroke="#60a5fa"
                      strokeWidth="2"
                    />
                    <polygon
                      points="250,130 354,190 354,310 250,370 146,310 146,190"
                      fill="#111824"
                      stroke="#38bdf8"
                      strokeWidth="1.1"
                      strokeOpacity="0.7"
                    />

                    {/* Centered Square 5V Mini Solar Panel with Cell Grid */}
                    <rect
                      x="184"
                      y="184"
                      width="132"
                      height="132"
                      rx="4"
                      fill="url(#ap-solar-grad)"
                      stroke="#7dd3fc"
                      strokeWidth="1.8"
                    />
                    {[1, 2, 3, 4].map((i) => (
                      <React.Fragment key={i}>
                        <line
                          x1={184 + (132 / 5) * i}
                          y1="184"
                          x2={184 + (132 / 5) * i}
                          y2="316"
                          stroke="#7dd3fc"
                          strokeWidth="0.9"
                          strokeOpacity="0.4"
                        />
                        <line
                          x1="184"
                          y1={184 + (132 / 5) * i}
                          x2="316"
                          y2={184 + (132 / 5) * i}
                          stroke="#7dd3fc"
                          strokeWidth="0.9"
                          strokeOpacity="0.4"
                        />
                      </React.Fragment>
                    ))}

                    {/* Unlabeled Left-Rim Rectangular Notch */}
                    <rect
                      x="151"
                      y="236"
                      width="16"
                      height="28"
                      rx="1.5"
                      fill="#04070d"
                      stroke="#38bdf8"
                      strokeWidth="1.3"
                    />
                  </g>
                )}

                {/* =========================================================
                    DIMENSION ANNOTATIONS OVERLAY (Verified mm Values)
                   ========================================================= */}
                {showDimensions && activeView !== 'top' && (
                  <g className="pointer-events-none" fontFamily="monospace" fontSize="11">
                    <line
                      x1="78"
                      y1={activeView === 'isometric' ? 48 : 56}
                      x2="200"
                      y2={activeView === 'isometric' ? 48 : 56}
                      stroke="#22d3ee"
                      strokeWidth="0.9"
                      strokeDasharray="3 3"
                      strokeOpacity="0.65"
                    />
                    <line
                      x1="78"
                      y1={activeView === 'isometric' ? 488 : 466}
                      x2="154"
                      y2={activeView === 'isometric' ? 488 : 466}
                      stroke="#22d3ee"
                      strokeWidth="0.9"
                      strokeDasharray="3 3"
                      strokeOpacity="0.65"
                    />
                    <line
                      x1="88"
                      y1={activeView === 'isometric' ? 50 : 58}
                      x2="88"
                      y2={activeView === 'isometric' ? 486 : 464}
                      stroke="#22d3ee"
                      strokeWidth="1.3"
                    />
                    <polygon
                      points={`88,${activeView === 'isometric' ? 48 : 56} 84,${activeView === 'isometric' ? 56 : 64} 92,${activeView === 'isometric' ? 56 : 64}`}
                      fill="#22d3ee"
                    />
                    <polygon
                      points={`88,${activeView === 'isometric' ? 488 : 466} 84,${activeView === 'isometric' ? 480 : 458} 92,${activeView === 'isometric' ? 480 : 458}`}
                      fill="#22d3ee"
                    />
                    <rect x="14" y="242" width="136" height="22" rx="3" fill="#050911" fillOpacity="0.92" stroke="#22d3ee" strokeOpacity="0.5" />
                    <text x="82" y="257" fill="#a5f3fc" textAnchor="middle">
                      H: {dimHeightLabel}
                    </text>

                    {/* Base Width Dimension Line */}
                    <line x1="154" y1="482" x2="154" y2="496" stroke="#38bdf8" strokeWidth="0.9" strokeOpacity="0.7" />
                    <line x1="346" y1="482" x2="346" y2="496" stroke="#38bdf8" strokeWidth="0.9" strokeOpacity="0.7" />
                    <line x1="156" y1="488" x2="344" y2="488" stroke="#38bdf8" strokeWidth="1.2" />
                    <rect x="354" y="476" width="138" height="20" rx="3" fill="#050911" fillOpacity="0.92" stroke="#38bdf8" strokeOpacity="0.5" />
                    <text x="423" y="490" fill="#bae6fd" textAnchor="middle">
                      W: {dimWidthLabel}
                    </text>
                  </g>
                )}

                {showDimensions && activeView === 'top' && (
                  <g className="pointer-events-none" fontFamily="monospace" fontSize="11">
                    <rect x="14" y="16" width="214" height="22" rx="3" fill="#050911" fillOpacity="0.92" stroke="#22d3ee" strokeOpacity="0.5" />
                    <text x="121" y="31" fill="#a5f3fc" textAnchor="middle">
                      Flange: 85mm x 95mm (4 Holes)
                    </text>
                    <rect x="272" y="460" width="214" height="22" rx="3" fill="#050911" fillOpacity="0.92" stroke="#38bdf8" strokeOpacity="0.5" />
                    <text x="379" y="475" fill="#bae6fd" textAnchor="middle">
                      {dimSideLabel}
                    </text>
                  </g>
                )}

                {/* =========================================================
                    INTERACTIVE EXTERNAL COMPONENT HOTSPOTS
                   ========================================================= */}
                {visibleHotspots.map((hotspot) => {
                  const pt = hotspot.coords[activeView]!;
                  const isActive = activeHotspot.id === hotspot.id;
                  return (
                    <g
                      key={hotspot.id}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      onClick={() => setSelectedHotspotId(hotspot.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect external component ${hotspot.num}: ${hotspot.name}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedHotspotId(hotspot.id);
                        }
                      }}
                    >
                      {isActive && (
                        <circle
                          r="18"
                          fill="rgba(34, 211, 238, 0.16)"
                          stroke="#22d3ee"
                          strokeWidth="1.2"
                        />
                      )}
                      <circle
                        r="11"
                        fill={isActive ? '#0ea5e9' : '#060c16'}
                        stroke={isActive ? '#e0f2fe' : '#38bdf8'}
                        strokeWidth={isActive ? 2 : 1.4}
                      />
                      <text
                        x="0"
                        y="3.5"
                        fill={isActive ? '#ffffff' : '#bae6fd'}
                        fontSize="9.5"
                        fontFamily="monospace"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {hotspot.num}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* View Source Watermark Strip */}
              <div className="pointer-events-none absolute top-3 left-3 rounded border border-[var(--ap-hairline)] bg-[rgba(5,9,17,0.88)] px-2.5 py-1 font-mono text-[10px] text-[var(--ap-ice)] inline-flex items-center gap-1.5">
                <Scan size={11} className="text-[var(--ap-cyan)]" aria-hidden="true" />
                <span>{activeViewMeta.label} Elevation · Click any hotspot pin (01–08)</span>
              </div>
            </div>

            <p className="font-body text-[13px] text-secondary-text leading-relaxed">
              {activeViewMeta.supportDetail}
            </p>
          </div>

          {/* Right Panel: Interactive External Component List + Selected Component Description */}
          <div className="lg:col-span-5 p-unit-5 sm:p-unit-6 flex flex-col justify-between gap-unit-5">
            <div className="space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-text block">
                Identifiable External Components in {activeViewMeta.label} View
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                {visibleHotspots.map((hotspot) => {
                  const isActive = activeHotspot.id === hotspot.id;
                  return (
                    <button
                      key={hotspot.id}
                      type="button"
                      onClick={() => setSelectedHotspotId(hotspot.id)}
                      aria-pressed={isActive}
                      className={`px-3 py-2 rounded-md border text-left flex items-center justify-between gap-2 transition-colors ${
                        isActive
                          ? 'border-[var(--ap-cyan)]/75 bg-[var(--ap-electric)]/22 text-white'
                          : 'border-[var(--ap-hairline)] bg-[#050911] text-secondary-text hover:text-[var(--ap-ice)] hover:border-[var(--ap-hairline-strong)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[10px] text-[var(--ap-cyan)] tabular-nums shrink-0">
                          {hotspot.num}
                        </span>
                        <span className="font-mono text-[11px] truncate">
                          {hotspot.name}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Hotspot Description Card */}
            <div className="rounded-lg border border-[var(--ap-hairline-strong)] bg-[#050911] p-unit-4 sm:p-unit-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[var(--ap-cyan)]">
                  Hotspot {activeHotspot.num} · {activeHotspot.surfaceCoverage}
                </span>
              </div>

              <h3 className="font-headline text-title-md text-[var(--ap-ice)]">
                {activeHotspot.name}
              </h3>

              <p className="font-mono text-[10px] text-secondary-text">
                Blueprint Label: &quot;{activeHotspot.blueprintLabel}&quot; ({activeHotspot.blueprintSource})
              </p>

              <p className="font-body text-body-md text-secondary-text leading-relaxed">
                {activeHotspot.description}
              </p>

              <div className="pt-2 border-t border-[var(--ap-hairline)] flex items-start gap-2">
                <AlertTriangle size={13} className="text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-mono text-[11px] text-amber-300/90 leading-relaxed">
                  {activeHotspot.gaps}
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onFocus3DPart(activeHotspot.partId)}
                  className="min-h-[36px] px-3 rounded-md border border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/18 hover:bg-[var(--ap-electric)]/28 font-mono text-[11px] text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <Eye size={13} aria-hidden="true" />
                  <span>Focus Component in 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSet3DCameraPreset(activeViewMeta.preset)}
                  className="min-h-[36px] px-3 rounded-md border border-[var(--ap-hairline-strong)] bg-white/[0.03] hover:border-[var(--ap-cyan)]/55 font-mono text-[11px] text-[var(--ap-ice)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Box size={13} aria-hidden="true" />
                  <span>View {activeViewMeta.label} in 3D</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Surface Verification Summary Table (Front, Sides, Rear, Top, Bottom) */}
        <div className="border-t border-[var(--ap-hairline)] overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--ap-hairline-strong)] bg-[rgba(5,9,17,0.75)] font-mono text-[11px] text-secondary-text">
                <th scope="col" className="py-3 px-unit-5 sm:px-unit-8 font-normal w-[24%]">
                  Exterior Surface Zone
                </th>
                <th scope="col" className="py-3 px-unit-4 font-normal w-[54%]">
                  Documented Exterior Geometry &amp; Visible Openings
                </th>
                <th scope="col" className="py-3 px-unit-5 sm:px-unit-8 font-normal w-[22%] text-right">
                  Blueprint Support
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ap-hairline)]">
              {SURFACE_COVERAGE_ROWS.map((row) => (
                <tr key={row.surface} className="hover:bg-white/[0.02] transition-colors align-top">
                  <th
                    scope="row"
                    className="py-3.5 px-unit-5 sm:px-unit-8 font-body text-body-md font-normal text-primary-text"
                  >
                    {row.surface}
                  </th>
                  <td className="py-3.5 px-unit-4 font-body text-[13px] text-secondary-text leading-relaxed">
                    {row.documentedFeatures}
                  </td>
                  <td className="py-3.5 px-unit-5 sm:px-unit-8 font-mono text-[11px] text-[var(--ap-cyan)] text-right">
                    {row.blueprintStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
