export const AEROSENTINEL_BLUEPRINT_PATH =
  '/assets/aistudio/aerosentinel_blueprint.jpeg';

export const AEROVEX_DISCLAIMER =
  'BLUEPRINT CONCEPT MODEL — SINGLE-SHEET STRUCTURAL DRAWING — NOT LAB VALIDATED';

export const AEROVEX_IDENTITY = {
  productName: 'AeroSentinel',
  shortName: 'AeroSentinel',
  blueprintTitle: 'AEROSENTINEL - COMPACT TABLETOP WORKING MODEL',
  modelClassification: 'Hexagonal 2-Stage H13 HEPA Structural Blueprint',
  brand: 'PROJECT: AEROSENTINEL',
  companyHost: 'NEXA HOME · powered by NEXA ai',
  operatingModesLabel: 'Dual Fan PWM Control (Auto Profile / Low PWM / Manual PWM)',
  controlInterface: 'Top-Level Slim AI Controller Compartment (ESP32 & OLED)',
  display: 'Public AQI Screen (OLED, 32 - NORMAL shown; size string "0.9I:" ambiguous)',
} as const;

export type BlueprintVerificationStatus =
  | 'Verified'
  | 'Partially verified'
  | 'Unclear'
  | 'Not specified';

export interface AerovexHighlight {
  label: string;
  value: string;
  note: string;
}

export const AEROVEX_HERO_HIGHLIGHTS: ReadonlyArray<AerovexHighlight> = [
  {
    label: 'Blueprint Height',
    value: '220 mm',
    note: 'Base flange to solar cap peak',
  },
  {
    label: 'Filtration Stages',
    value: '2-Stage H13 HEPA',
    note: 'Lower Disc 1 + Upper Disc 2',
  },
  {
    label: 'Air Movers & Power',
    value: 'Dual DC Fans + 5V PV',
    note: 'Inlet Fan 1 · Booster Fan 2',
  },
  {
    label: 'Controller Stack',
    value: 'ESP32 · OLED · LED',
    note: 'TinyML / Edge AI architecture',
  },
];

export interface PrototypeScaleDimensionNote {
  parameter: string;
  blueprintValue: string;
  prototypeScaleValue: string;
  notes: string;
}

export const PROTOTYPE_SCALE_COMPARISON: ReadonlyArray<PrototypeScaleDimensionNote> = [
  {
    parameter: 'Overall Height',
    blueprintValue: '220 mm (labeled "Compact Tablalop Model")',
    prototypeScaleValue: '1,000 mm (100 cm)',
    notes: 'Blueprint depicts tabletop working scale; user-supplied prototype scale is full-height.',
  },
  {
    parameter: 'Enclosure Width',
    blueprintValue: '65 mm (reference vertices ambiguous)',
    prototypeScaleValue: '570 mm (57 cm)',
    notes: 'Blueprint 65 mm conflicts with 85mm x 95mm flange callout without orthogonal axis specs.',
  },
  {
    parameter: 'Hexagonal Panel Side Width',
    blueprintValue: 'Not specified on blueprint',
    prototypeScaleValue: '270 mm (27 cm)',
    notes: 'Regular 270 mm hexagon yields 540 mm corner-to-corner and 467.65 mm flat-to-flat.',
  },
  {
    parameter: 'Base Mounting Flange',
    blueprintValue: '85mm x 95mm (4 mounting holes)',
    prototypeScaleValue: 'Not specified for 1,000 mm scale',
    notes: 'Blueprint draws hexagonal/chamfered flange with 4 holes despite rectangular dimensions.',
  },
];

export interface ExternalStructureItem {
  id: string;
  label: string;
  blueprintSource: string;
  verifiedDetail: string;
  partId:
    | 'solar-cap'
    | 'controller-bay'
    | 'aqi-oled'
    | 'led-status-bar'
    | 'exhaust-vents'
    | 'hex-enclosure'
    | 'intake-louvers'
    | 'base-flange';
  missingOrUnclear: string;
}

export const EXTERNAL_STRUCTURE_ITEMS: ReadonlyArray<ExternalStructureItem> = [
  {
    id: 'ext-cap',
    label: 'Angled Solar Panel Cap (5V Mini Solar Panel)',
    blueprintSource: 'Isometric Callout, Top-Down View & Cross-Section',
    verifiedDetail:
      'Sloped hexagonal roof cap carrying a multi-cell 5V photovoltaic panel. A small rectangular notch appears on the left rim beside the panel.',
    partId: 'solar-cap',
    missingOrUnclear: 'Panel wattage, mA rating, tilt angle, dimensions, and left-rim notch function are unspecified.',
  },
  {
    id: 'ext-oled',
    label: 'Public AQI Screen & LED Status Bar',
    blueprintSource: 'Isometric Callout ("0.9I: 32 - NORMAL") & Architecture Outputs',
    verifiedDetail:
      'Recessed rectangular OLED module mounted on an upper front hexagonal facet with a horizontal LED status bar immediately beneath it.',
    partId: 'aqi-oled',
    missingOrUnclear: 'Size string "0.9I:" is garbled (likely 0.91" or 0.96"); artwork drawn inside screen is unreadable.',
  },
  {
    id: 'ext-exhaust',
    label: 'Clean Air Exhaust Vents',
    blueprintSource: 'Isometric Upper Faces & Cross-Section Side Walls',
    verifiedDetail:
      'Upper band of horizontal louvered vents (~8 slots high) positioned directly beneath the electronics partition and above Upper HEPA Filter.',
    partId: 'exhaust-vents',
    missingOrUnclear: 'View discrepancy: Top-Down View points "Clean Air Exhaust Vents" to the outer perimeter ring of the top cap.',
  },
  {
    id: 'ext-body',
    label: 'Hexagonal Column Enclosure',
    blueprintSource: 'Isometric Cutaway & Top-Down View',
    verifiedDetail:
      'Vertical 6-sided structural prism with corner ribs framing the lower intake, filter/fan shaft, upper exhaust band, and controller head.',
    partId: 'hex-enclosure',
    missingOrUnclear: 'Enclosure material, wall thickness, fastener types, and filter-replacement access hatch are omitted.',
  },
  {
    id: 'ext-intake',
    label: 'Air Intake Louver Slots',
    blueprintSource: 'Isometric Lower Band & Cross-Section Bottom Chamber',
    verifiedDetail:
      'Lower perimeter intake openings positioned above the base flange. Isometric shows 5 horizontal louvers per visible face; cross-section shows 1 open slot per side.',
    partId: 'intake-louvers',
    missingOrUnclear: 'Exact count of vented faces (all 6 vs. partial) and internal dust screen are unspecified.',
  },
  {
    id: 'ext-flange',
    label: 'Heavy Base Mounting Flange (85mm x 95mm)',
    blueprintSource: 'Isometric Bottom Callout & Top-Down View',
    verifiedDetail:
      'Bottom mounting base with 4 circular bolt holes (arranged at orthogonal 12, 3, 6, 9 o’clock positions in Top-Down View) for anchoring.',
    partId: 'base-flange',
    missingOrUnclear: 'Rectangular 85mm x 95mm callout conflicts visually with the 6-sided chamfered flange outline.',
  },
];

export interface InternalStackItem {
  level: string;
  name: string;
  blueprintLabels: string;
  positionRole: string;
  partId:
    | 'base-flange'
    | 'inlet-fan-1'
    | 'lower-hepa-1'
    | 'booster-fan-2'
    | 'upper-hepa-2'
    | 'exhaust-vents'
    | 'controller-bay';
  missingDetails: string;
}

export const INTERNAL_STACK_SEQUENCE: ReadonlyArray<InternalStackItem> = [
  {
    level: 'Level 01 (Base)',
    name: 'Lower Air Intake Plenum',
    blueprintLabels: 'Dirty Air / Air Intake · AIR INTAKE LOUVER SLOTS',
    positionRole:
      'Open chamber above the base flange where horizontal ambient intake air converges before curving upward into Inlet Fan 1.',
    partId: 'base-flange',
    missingDetails: 'No internal flow guide vanes or pre-filter mesh shown.',
  },
  {
    level: 'Level 02',
    name: 'Inlet Fan 1 (Lower DC Brushless Fan)',
    blueprintLabels: 'LOWER DC BRUSHLESS FAN (Inlet Fan 1)',
    positionRole:
      'Horizontal square-framed axial brushless fan mounted inside the lower hexagonal column to draw ambient air upward.',
    partId: 'inlet-fan-1',
    missingDetails: 'Rated voltage, RPM, CFM, static pressure, and frame thickness unspecified.',
  },
  {
    level: 'Level 03',
    name: 'H13 HEPA Filter Disc 1 (Stage 1)',
    blueprintLabels: 'LOWER FILTER STAGE (H13 HEPA Filter Disc 1) / Lower HEPA Filter',
    positionRole:
      'First cylindrical pleated H13 HEPA disc seated coaxially above Inlet Fan 1.',
    partId: 'lower-hepa-1',
    missingDetails: 'Outer diameter, height, sealing gasket, and arrow between Fan 1 and Disc 1 missing.',
  },
  {
    level: 'Level 04',
    name: 'Booster Fan 2 (Upper DC Brushless Fan)',
    blueprintLabels: 'UPPER DC BRUSHLESS FAN (Booster Fan 2)',
    positionRole:
      'Second horizontal square-framed axial fan positioned between Lower and Upper HEPA discs to boost vertical inter-stage pressure.',
    partId: 'booster-fan-2',
    missingDetails: 'Fan size, power draw, PWM spec, and structural seat details unspecified.',
  },
  {
    level: 'Level 05',
    name: 'H13 HEPA Filter Disc 2 (Stage 2)',
    blueprintLabels: 'UPPER FILTER STAGE (H13 HEPA Filter Disc 2) / Upper HEPA Filter',
    positionRole:
      'Second cylindrical pleated H13 HEPA disc seated coaxially above Booster Fan 2.',
    partId: 'upper-hepa-2',
    missingDetails: 'Media surface area, pressure drop, and replaceable service latch mechanism omitted.',
  },
  {
    level: 'Level 06',
    name: 'Upper Exhaust Plenum',
    blueprintLabels: 'CLEAN AIR EXHAUST VENTS',
    positionRole:
      'Chamber above Upper HEPA Filter bounded on top by a solid partition wall, redirecting vertical clean air horizontally out side louvers.',
    partId: 'exhaust-vents',
    missingDetails: 'Plenum height and baffle geometry omitted; Top-Down View leader points to cap rim.',
  },
  {
    level: 'Level 07 (Head)',
    name: 'Top-Level Slim AI Controller Compartment',
    blueprintLabels: 'Compact AI Controller Compartment & OLED · ESP32 · TinyML Chip · MQ-135 / PM2.5',
    positionRole:
      'Isolated upper head housing MCU PCB, air-quality sensors, OLED display, and status LED strip beneath the 5V solar cap.',
    partId: 'controller-bay',
    missingDetails: 'Battery/Power module, Dual MOSFETs, wire routing channel, and sensor air-sampling port not drawn.',
  },
];

export type InternalArchitectureGroup =
  | 'Controller & Partition'
  | 'Filtration & Dual-Fan Stack'
  | 'Plenum & Structural Supports';

export interface InternalComponentSpec {
  id:
    | 'controller-bay'
    | 'wiring-harness'
    | 'exhaust-plenum'
    | 'upper-hepa-2'
    | 'booster-fan-2'
    | 'lower-hepa-1'
    | 'inlet-fan-1'
    | 'intake-plenum'
    | 'structural-frame';
  num: string;
  group: InternalArchitectureGroup;
  partId:
    | 'controller-bay'
    | 'wiring-harness'
    | 'exhaust-vents'
    | 'upper-hepa-2'
    | 'booster-fan-2'
    | 'lower-hepa-1'
    | 'inlet-fan-1'
    | 'intake-louvers'
    | 'internal-supports';
  name: string;
  blueprintLabel: string;
  blueprintSource: string;
  verificationStatus: BlueprintVerificationStatus | 'Conceptual / Estimated';
  functionSummary: string;
  conceptualNotice: string;
  dimensions: string;
  description: string;
  placementAndOrientation: string;
  mountingAndConnections: string;
  housingAndSupports: string;
  missingInfo: string;
}

export const INTERNAL_COMPONENTS_INVENTORY: ReadonlyArray<InternalComponentSpec> = [
  {
    id: 'controller-bay',
    num: '07',
    group: 'Controller & Partition',
    partId: 'controller-bay',
    name: 'Top-Level Slim AI Controller Compartment',
    blueprintLabel:
      'TOP-LEVEL SLIM AI CONTROLLER COMPARTMENT · ESP32 · TinyML Chip · Sensors: MQ-135 / PM2.5, · Compact AI Controller Compartment & OLED',
    blueprintSource: 'Isometric Cutaway, Cross-Section View & Wiring Schematic',
    verificationStatus: 'Partially verified',
    functionSummary:
      'Processes PM2.5/10, MQ-135 gas, temperature, and humidity inputs via ESP32 TinyML predictive logic to regulate Dual-Fan PWM speed, OLED display, and LED status outputs.',
    conceptualNotice:
      'Conceptual representation — PCB dimensions, TinyML package footprint, and MQ-135 / PM2.5 block sizes are visually approximated.',
    dimensions:
      'Bay height ~32.0 mm (estimated within 220 mm blueprint height / 1,000 mm full scale). Exact PCB & sensor dimensions unspecified.',
    description:
      'Sealed uppermost electronics enclosure containing the low-profile microcontroller PCB, TinyML predictive chip block, MQ-135 gas and PM2.5/10 sensor modules, and recessed front-right OLED / LED Status Bar assembly.',
    placementAndOrientation:
      'Mounted horizontally at the top of the hexagonal tower directly beneath the 5V Angled Solar Panel Cap and immediately above the solid electronics partition wall; OLED panel faces outward on the upper front-right facet.',
    mountingAndConnections:
      'PCB rests horizontally inside the head bay. Wiring & System Schematic shows block links: Solar Panel → Battery/Pewar [sic] → ESP32 ↔ OLED and ESP32 → Dual MOSFETs → Fan 1 & Fan 2.',
    housingAndSupports:
      'Fully enclosed hexagonal upper compartment isolated from the airflow exhaust stream below by the horizontal divider shelf.',
    missingInfo:
      'Bay height, PCB dimensions, fastener/standoff details, physical location of Battery/Pewar and Dual MOSFETs, and ambient air-sampling port for MQ-135/PM2.5 are not drawn.',
  },
  {
    id: 'wiring-harness',
    num: '09',
    group: 'Controller & Partition',
    partId: 'wiring-harness',
    name: 'Schematic Power & Dual-Fan PWM Wiring Links',
    blueprintLabel: 'Solar Panel → Battery/Pewar [sic] → ESP32 ↔ OLED · ESP32 → Dual MOSFETs → Fan 1 & Fan 2',
    blueprintSource: 'Wiring & System Schematic (Lower-Right Blueprint Block)',
    verificationStatus: 'Conceptual / Estimated',
    functionSummary:
      'Delivers 5V solar power to the controller stage, links ESP32 to the front OLED readout, and distributes dual-fan PWM control down to Inlet Fan 1 & Booster Fan 2.',
    conceptualNotice:
      'Conceptual schematic representation — wiring topology is verified in the block schematic, but physical conduit routing, Battery/Pewar, and Dual MOSFET housings are not shown in structural drawings.',
    dimensions: 'Wire gauge, pinouts, and internal conduit geometry are unspecified on blueprint.',
    description:
      'Conceptual internal interconnect harness tracing the schematic signal and power links from the 5V solar roof cap to the ESP32 PCB, out to the OLED bezel, and vertically along the back-left corner pillar to both fans.',
    placementAndOrientation:
      'Upper leads bridge the solar cap, ESP32 PCB, and OLED inside the top bay; vertical PWM spine runs inside the back-left structural corner to branch into Booster Fan 2 and Inlet Fan 1.',
    mountingAndConnections:
      'Links the solar panel input, ESP32 PCB, OLED module, and the stationary motor hubs of Fan 1 and Fan 2.',
    housingAndSupports:
      'Routed conceptually along the interior hexagonal corner column to clear the cylindrical H13 HEPA filter discs.',
    missingInfo:
      'Physical placement of Battery/Pewar and Dual MOSFET modules, connector types, wire chase geometry, and retention clips are omitted from mechanical views.',
  },
  {
    id: 'exhaust-plenum',
    num: '06',
    group: 'Controller & Partition',
    partId: 'exhaust-vents',
    name: 'Upper Exhaust Plenum & Partition Wall',
    blueprintLabel: 'CLEAN AIR EXHAUST VENTS (side walls) + Solid Horizontal Divider Shelf',
    blueprintSource: 'Cross-Section View (Updated Stack Sequence) & Isometric Upper Faces',
    verificationStatus: 'Partially verified',
    functionSummary:
      'Collects upward filtered airflow exiting Upper HEPA Disc 2 and directs clean air radially out through upper 8-slat louvered vents beneath the sealed controller deck.',
    conceptualNotice:
      'Conceptual louver geometry — plenum height (41.0 mm) and 8-slat spacing (~4.1 mm) are proportionally estimated; Top-Down View points Exhaust Vents to the cap rim.',
    dimensions:
      'Plenum chamber ~41.0 mm tall (estimated); exact vertical clearance and slat thickness not printed on blueprint.',
    description:
      'Open hexagonal discharge chamber directly above Upper HEPA Filter Disc 2 where upward filtered airflow strikes the solid electronics partition wall and exits radially through side louvers.',
    placementAndOrientation:
      'Positioned axially between Upper HEPA Filter (below) and Top-Level Slim AI Controller Compartment (above); exhaust louvers span horizontally around the upper perimeter.',
    mountingAndConnections:
      'Sealed overhead by the solid horizontal structural partition dividing clean exhaust air from the electronics bay; radial exit slots align with the upper louver band (8 horizontal slats in Isometric).',
    housingAndSupports:
      'Framed by the upper hexagonal enclosure ring and corner columns; lacks drawn internal flow-turning baffles.',
    missingInfo:
      'Exact plenum vertical clearance, partition thickness/material, and Top-Down View conflict (leader points "Clean Air Exhaust Vents" to the outer cap rim).',
  },
  {
    id: 'upper-hepa-2',
    num: '05',
    group: 'Filtration & Dual-Fan Stack',
    partId: 'upper-hepa-2',
    name: 'H13 HEPA Filter Disc 2 (Upper Stage)',
    blueprintLabel: 'UPPER FILTER STAGE (H13 HEPA Filter Disc 2) · Upper HEPA Filter',
    blueprintSource: 'Isometric Cutaway & Cross-Section View (Updated Stack Sequence)',
    verificationStatus: 'Verified',
    functionSummary:
      'Provides Stage 02 high-efficiency particulate filtration downstream of Booster Fan 2 before air enters the upper exhaust plenum.',
    conceptualNotice:
      'Conceptual filter mesh & end-cap collars — pleated disc placement is verified, while exact diameter (~49.0 mm), height (~25.0 mm), pleat count, and gaskets are estimated.',
    dimensions:
      '~49.0 mm Ø × 25.0 mm height (proportionally estimated within 65 mm blueprint tower); exact disc dimensions unspecified.',
    description:
      'Second cylindrical pleated H13 HEPA filter cartridge with upper/lower housing end-cap collars providing the upper particulate filtration stage prior to clean-air discharge.',
    placementAndOrientation:
      'Seated horizontally and coaxially (+Y upward flow axis) inside the upper-mid shaft directly above Booster Fan 2 and below the Upper Exhaust Plenum.',
    mountingAndConnections:
      'Cross-Section View depicts the cylindrical housing resting across horizontal stepped interior wall ledges/shelves without visible latches or fasteners.',
    housingAndSupports:
      'Enclosed within the hexagonal main column filter chamber; seated in series directly downstream of Booster Fan 2.',
    missingInfo:
      'No disc millimeter dimensions, rubber sealing gasket, differential pressure sensor, or removable service panel/access hatch for cartridge replacement is documented.',
  },
  {
    id: 'booster-fan-2',
    num: '04',
    group: 'Filtration & Dual-Fan Stack',
    partId: 'booster-fan-2',
    name: 'Booster Fan 2 (Upper DC Brushless Fan)',
    blueprintLabel: 'UPPER DC BRUSHLESS FAN (Booster Fan 2)',
    blueprintSource: 'Isometric Cutaway, Cross-Section View & Wiring Schematic',
    verificationStatus: 'Verified',
    functionSummary:
      'Draws filtered air upward from Lower HEPA Disc 1 and increases static pressure to drive flow through Upper HEPA Disc 2 via Dual MOSFET PWM control.',
    conceptualNotice:
      'Conceptual axial fan & motor stator — square mounting frame (~38 × 38 × 14 mm) is proportionally estimated inside the 50.8 mm bore; blade pitch, stator diameter, RPM, and CFM are unspecified.',
    dimensions:
      '~38.0 × 38.0 × 14.0 mm frame (proportionally estimated inside 50.8 mm internal bore); voltage, RPM, and static pressure / CFM ratings unspecified.',
    description:
      'Second square-framed DC brushless axial fan with stationary central motor hub and support struts acting as an inter-stage booster between Lower HEPA Disc 1 and Upper HEPA Disc 2.',
    placementAndOrientation:
      'Mounted horizontally across the center of the filtration shaft (rotational axis vertical +Y, blowing straight upward from Lower HEPA into Upper HEPA).',
    mountingAndConnections:
      'Square cornered frame engages interior horizontal support ledges inside the hexagonal shaft; electrically driven via Dual MOSFETs from the ESP32 PWM stage per schematic.',
    housingAndSupports:
      'Contained inside its dedicated mid-column fan bay separating the lower and upper filter housings.',
    missingInfo:
      'Exact fan frame size (mm), screw/anti-vibration mounting hardware, power lead channel, and static-pressure curve are missing.',
  },
  {
    id: 'lower-hepa-1',
    num: '03',
    group: 'Filtration & Dual-Fan Stack',
    partId: 'lower-hepa-1',
    name: 'H13 HEPA Filter Disc 1 (Lower Stage)',
    blueprintLabel: 'LOWER FILTER STAGE (H13 HEPA Filter Disc 1) · Lower HEPA Filter',
    blueprintSource: 'Isometric Cutaway & Cross-Section View (Updated Stack Sequence)',
    verificationStatus: 'Verified',
    functionSummary:
      'Captures airborne particulates in Stage 01 immediately downstream of Inlet Fan 1 prior to inter-stage boosting.',
    conceptualNotice:
      'Conceptual filter mesh & end-cap collars — pleated disc sequence is verified, while exact diameter (~49.0 mm), height (~25.0 mm), pleat density, and seals are estimated.',
    dimensions:
      '~49.0 mm Ø × 25.0 mm height (proportionally estimated within main hexagonal column); exact dimensions unspecified.',
    description:
      'First cylindrical pleated H13 HEPA filter disc with upper/lower housing end-cap collars capturing particulates immediately downstream of Inlet Fan 1.',
    placementAndOrientation:
      'Seated horizontally and coaxially (+Y upward flow axis) above Inlet Fan 1 and directly beneath Booster Fan 2.',
    mountingAndConnections:
      'Cross-Section View shows stepped interior wall ledges supporting the filter rim; seals vertically between the lower fan chamber and inter-stage fan chamber.',
    housingAndSupports:
      'Housed inside the lower-mid hexagonal filter bay directly below Booster Fan 2; no pre-filter or activated carbon stage is present.',
    missingInfo:
      'Disc dimensions, sealing gasket/foam collar, filter retention clips, service hatch, and flow arrow across the Fan 1 → HEPA 1 gap are omitted.',
  },
  {
    id: 'inlet-fan-1',
    num: '02',
    group: 'Filtration & Dual-Fan Stack',
    partId: 'inlet-fan-1',
    name: 'Inlet Fan 1 (Lower DC Brushless Fan)',
    blueprintLabel: 'LOWER DC BRUSHLESS FAN (Inlet Fan 1)',
    blueprintSource: 'Isometric Cutaway, Cross-Section View & Wiring Schematic',
    verificationStatus: 'Verified',
    functionSummary:
      'Creates primary upward suction from the lower air intake plenum to push ambient air vertically into the 2-stage H13 HEPA filtration stack.',
    conceptualNotice:
      'Conceptual axial fan & motor stator — square mounting frame (~38 × 38 × 14 mm) is proportionally estimated inside the 50.8 mm bore; rated DC voltage, RPM, and CFM are unspecified.',
    dimensions:
      '~38.0 × 38.0 × 14.0 mm frame (proportionally estimated inside 50.8 mm internal bore); bore diameter, DC voltage, wattage, and airflow CFM unspecified.',
    description:
      'Primary square-framed DC brushless axial fan with stationary central motor stator and radial struts generating upward suction from the lower intake chamber.',
    placementAndOrientation:
      'Mounted horizontally at the bottom of the filtration shaft directly above the open intake plenum (blowing vertically upward along +Y).',
    mountingAndConnections:
      'Seated on horizontal internal structural shelves shown in Cross-Section View; wired to Dual MOSFET PWM output stage per schematic.',
    housingAndSupports:
      'Forms the mechanical divider between the lower ambient intake plenum and the pressurized filtration column above.',
    missingInfo:
      'Fan millimeter size, operating voltage, fastener callouts, and vertical power wire routing channel past the lower intake are unspecified.',
  },
  {
    id: 'intake-plenum',
    num: '01',
    group: 'Plenum & Structural Supports',
    partId: 'intake-louvers',
    name: 'Lower Air Intake Plenum & Base Floor',
    blueprintLabel: 'Dirty Air / Air Intake · AIR INTAKE LOUVER SLOTS · Heavy Base Mounting Flange (85mm x 95mm)',
    blueprintSource: 'Cross-Section View Bottom Chamber & Isometric Lower Band',
    verificationStatus: 'Partially verified',
    functionSummary:
      'Admits radial ambient airflow through perimeter intake louvers into an unobstructed lower mixing chamber before turning 90° upward into Inlet Fan 1.',
    conceptualNotice:
      'Conceptual louvered plenum — 85 × 95 mm base flange is verified; plenum height (~27.0 mm) and Isometric (5 slats) vs. Cross-Section (1 slot) slat details are estimated.',
    dimensions:
      'Base mounting flange 85mm x 95mm (Verified); intake band ~27.0 mm tall (Estimated within 65 mm tower).',
    description:
      'Unobstructed bottom mixing chamber above the solid base plate where horizontal ambient air enters through perimeter intake slots and turns 90° upward into Inlet Fan 1.',
    placementAndOrientation:
      'Located at the lowest internal tier directly above the base flange floor and below Inlet Fan 1; lateral openings face radially outward.',
    mountingAndConnections:
      'Floor integrates with the Heavy Base Mounting Flange featuring 4 circular anchoring bolt holes; feeds directly upward into Inlet Fan 1 bore.',
    housingAndSupports:
      'Open hexagonal cavity bounded by the bottom base floor and louvered outer perimeter walls.',
    missingInfo:
      'Internal intake plenum height, turning vanes, debris/insect pre-screen mesh, and Isometric (5 slats) vs. Cross-Section (1 cutout/side) intake discrepancy.',
  },
  {
    id: 'structural-frame',
    num: '08',
    group: 'Plenum & Structural Supports',
    partId: 'internal-supports',
    name: 'Internal Supports, Corner Pillars & Partition',
    blueprintLabel: 'Hexagonal Corner Columns · Interior Stepped Support Shelves & Electronics Partition',
    blueprintSource: 'Isometric Cutaway, Top-Down View & Cross-Section View',
    verificationStatus: 'Partially verified',
    functionSummary:
      'Aligns the vertical dual-fan / dual-HEPA column coaxially on four stepped interior shelves and seals the upper AI electronics bay with a solid horizontal partition.',
    conceptualNotice:
      'Conceptual structural framing — corner column alignment, stepped seating ledges, and horizontal divider match Cross-Section View; wall thickness (~2.8 mm) and shelf heights are estimated.',
    dimensions:
      'Spans ~200.5 mm between flange and cap within 220 mm blueprint height (65 mm width); wall thickness ~2.8 mm & shelf height ~1.4 mm (Estimated).',
    description:
      'Internal load-bearing structural frame comprising 6 vertical hexagonal corner pillars, 4 stepped interior seating ledges for the dual fans and HEPA discs, and the solid horizontal electronics partition.',
    placementAndOrientation:
      'Vertical hexagonal framework spanning full tower shaft (+Y axis) from the 4-bolt Heavy Base Mounting Flange to the Angled Solar Panel Cap.',
    mountingAndConnections:
      'Base anchors via 4 orthogonal flange bolt holes; stepped interior ledges seat Inlet Fan 1, HEPA 1, Booster Fan 2, and HEPA 2 coaxially while the horizontal partition isolates the upper controller bay.',
    housingAndSupports:
      'Separated cleanly in the 3D twin from the outer hexagonal shroud panels so internal structure remains visible when exterior walls are hidden.',
    missingInfo:
      'Structural material (polymer vs. sheet metal), exact wall/shelf thicknesses, rib dimensions, fasteners/adhesives, and removable filter access panel are not documented.',
  },
];

export interface AerovexFiltrationStage {
  stage: string;
  name: string;
  blueprintLabel: string;
  role: string;
  note: string;
}

export const AEROVEX_FILTRATION_STAGES: ReadonlyArray<AerovexFiltrationStage> = [
  {
    stage: '01',
    name: 'Lower H13 HEPA Filter Disc 1',
    blueprintLabel: 'LOWER FILTER STAGE (H13 HEPA Filter Disc 1)',
    role: 'First horizontal cylindrical pleated H13 HEPA filtration disc positioned immediately above Inlet Fan 1 in the Updated Stack Sequence.',
    note: 'Verified H13 HEPA callout · Dimensions unspecified',
  },
  {
    stage: '02',
    name: 'Upper H13 HEPA Filter Disc 2',
    blueprintLabel: 'UPPER FILTER STAGE (H13 HEPA Filter Disc 2)',
    role: 'Second horizontal cylindrical pleated H13 HEPA filtration disc positioned above Booster Fan 2 prior to radial clean-air exhaust.',
    note: 'Verified H13 HEPA callout · No pre-filter or carbon stage shown',
  },
];

export interface SubsystemTabItem {
  id: 'architecture' | 'wiring' | 'power';
  title: string;
  sourceLabel: string;
  summary: string;
  nodes: ReadonlyArray<{ label: string; detail: string; status: string }>;
  discrepancies: string;
}

export const ELECTRONICS_SUBSYSTEMS: ReadonlyArray<SubsystemTabItem> = [
  {
    id: 'architecture',
    title: 'AI Controller Architecture (TinyML / Edge AI)',
    sourceLabel: 'Blueprint Diagram: AI CONTROLLER ARCHITECTURE (TinyML / EDGE AI)',
    summary:
      'Sensor inputs feed an ESP32 predictive algorithm block that drives dual-fan PWM control, the OLED display, and status LEDs.',
    nodes: [
      { label: 'Inputs', detail: 'PM2.5/10, MQ-135 Gas, Temp, Humidity', status: 'Documented in diagram' },
      { label: 'Compute', detail: 'ESP32 Predictive Algorithm (TinyML / Edge AI)', status: 'TinyML Chip also listed as bullet' },
      { label: 'Outputs', detail: 'Dual Fan PWM Control · OLED Display · Status LEDs', status: 'Documented in diagram' },
    ],
    discrepancies:
      'Exact PM2.5/10 and Temp/Humidity sensor part numbers are omitted; compartment bullet cuts off with "Sensors: MQ-135 / PM2.5,". No air-sampling duct into the sealed bay is drawn.',
  },
  {
    id: 'wiring',
    title: 'Wiring & System Schematic',
    sourceLabel: 'Blueprint Diagram: WIRING & SYSTEM SCHEMATIC',
    summary:
      'Direct block interconnection from the 5V Mini Solar Panel through battery storage to ESP32, OLED, and Dual MOSFETs driving Fan 1 and Fan 2.',
    nodes: [
      { label: 'Energy Path', detail: 'Solar Panel → Battery/Pewar [sic] → ESP32', status: 'Shown in schematic' },
      { label: 'Display Link', detail: 'ESP32 ↔ OLED (bidirectional communication line)', status: 'Shown in schematic' },
      { label: 'Actuation', detail: 'ESP32 → Dual MOSFETs → Fan 1 & Fan 2', status: 'PWM power stage' },
    ],
    discrepancies:
      'Sensors (MQ-135, PM2.5/10, Temp, Humidity), Status LEDs, and a separate TinyML Chip are absent from the schematic; physical mounting of Battery/Pewar and Dual MOSFETs is not shown in structural views.',
  },
  {
    id: 'power',
    title: 'Power, Solar & Dual-Fan Hardware',
    sourceLabel: 'Isometric & Cross-Section Hardware Callouts',
    summary:
      'Combines a roof-mounted 5V Mini Solar Panel with two vertically stacked DC brushless axial fans inside square-cornered frames.',
    nodes: [
      { label: 'Solar Cap', detail: 'ANGLED SOLAR PANEL CAP (5V Mini Solar Panel)', status: '5V verified · Wattage unspecified' },
      { label: 'Inlet Fan 1', detail: 'LOWER DC BRUSHLESS FAN (Inlet Fan 1)', status: 'Voltage / CFM unspecified' },
      { label: 'Booster Fan 2', detail: 'UPPER DC BRUSHLESS FAN (Booster Fan 2)', status: 'Voltage / CFM unspecified' },
    ],
    discrepancies:
      'Battery chemistry/voltage/capacity, charge-controller IC, fan operating voltage, and vertical cable routing down past both HEPA stages are missing.',
  },
];

export type AerovexOperatingModeId = 'auto' | 'sleep' | 'manual';

export interface AerovexOperatingMode {
  id: AerovexOperatingModeId;
  label: string;
  summary: string;
  fanBehavior: string;
  defaultFanLevel: 1 | 2 | 3;
}

export const AEROVEX_OPERATING_MODES: ReadonlyArray<AerovexOperatingMode> = [
  {
    id: 'auto',
    label: 'Auto Profile',
    summary:
      'Conceptual ESP32 predictive PWM response driven by simulated PM2.5/10 and MQ-135 inputs.',
    fanBehavior: 'Simulated PWM · Adaptive',
    defaultFanLevel: 2,
  },
  {
    id: 'sleep',
    label: 'Low PWM',
    summary:
      'Conceptual reduced dual-fan PWM duty cycle lowering fan speed and dimming LED status output.',
    fanBehavior: 'Simulated PWM · Low Duty',
    defaultFanLevel: 1,
  },
  {
    id: 'manual',
    label: 'Manual PWM',
    summary:
      'Direct conceptual operator override across three stepped PWM levels driving Fan 1 and Fan 2.',
    fanBehavior: 'Simulated PWM · Manual Step',
    defaultFanLevel: 3,
  },
];

export const AEROVEX_FAN_LEVELS: ReadonlyArray<{ level: 1 | 2 | 3; label: string; pwmLabel: string }> = [
  { level: 1, label: 'Level 1', pwmLabel: '35% PWM (Conceptual)' },
  { level: 2, label: 'Level 2', pwmLabel: '65% PWM (Conceptual)' },
  { level: 3, label: 'Level 3', pwmLabel: '100% PWM (Conceptual)' },
];

export interface AerovexProcessStep {
  step: string;
  title: string;
  blueprintSupport: string;
  description: string;
  gapNote: string;
}

export const AEROVEX_WORKING_PROCESS: ReadonlyArray<AerovexProcessStep> = [
  {
    step: '01',
    title: 'Horizontal Base Intake',
    blueprintSupport: 'CROSS-SECTION VIEW: Dirty Air / Air Intake arrows → Inlet Fan 1',
    description:
      'Ambient air enters horizontally through the lower AIR INTAKE LOUVER SLOTS into the base plenum and curves upward into Inlet Fan 1.',
    gapNote: 'No internal louver guide vanes or pre-filter screen shown.',
  },
  {
    step: '02',
    title: 'Dual-Fan PWM Stage 1 & Disc 1',
    blueprintSupport: 'UPDATED STACK SEQUENCE + WIRING & SYSTEM SCHEMATIC (Dual MOSFETs)',
    description:
      'Inlet Fan 1 drives air upward toward Lower H13 HEPA Filter Disc 1 under ESP32 Dual Fan PWM Control.',
    gapNote: 'Short gap between Inlet Fan 1 and Lower HEPA lacks a drawn arrow in cross-section.',
  },
  {
    step: '03',
    title: 'Inter-Stage Boost & Disc 2',
    blueprintSupport: 'CROSS-SECTION VIEW: Arrows across Booster Fan 2 → Upper HEPA Filter',
    description:
      'Booster Fan 2 draws air out of Lower HEPA Disc 1 and drives it upward through Upper H13 HEPA Filter Disc 2.',
    gapNote: 'Pressure drop and combined fan static pressure are not specified.',
  },
  {
    step: '04',
    title: 'Horizontal Clean Exhaust & OLED Readout',
    blueprintSupport: 'CROSS-SECTION VIEW Exhaust Arrows + AI CONTROLLER ARCHITECTURE',
    description:
      'Filtered air exits radially through upper CLEAN AIR EXHAUST VENTS below the partitioned head while ESP32 updates the OLED Public AQI Screen and LED Status Bar.',
    gapNote: 'Top-Down View points Exhaust Vents to the top cap rim (view conflict).',
  },
];

export interface BlueprintVerificationRow {
  parameter: string;
  blueprintReference: string;
  extractedInfo: string;
  status: BlueprintVerificationStatus;
  group: 'dimensions' | 'structure' | 'filtration' | 'electronics';
  notes: string;
  tabular?: boolean;
}

export const AEROVEX_SPEC_ROWS: ReadonlyArray<BlueprintVerificationRow> = [
  {
    parameter: 'Project Name & Model',
    blueprintReference: 'Top-Left Header & Project Bar',
    extractedInfo: 'PROJECT: AEROSENTINEL',
    status: 'Verified',
    group: 'dimensions',
    notes: 'Top-left isometric heading reads "AEROSENTINEL - COMPACT TABLETOP WORKING MODEL".',
  },
  {
    parameter: 'Overall Height',
    blueprintReference: 'Left Vertical Dimension Line',
    extractedInfo: '220 mm (labeled "Compact Tablalop Model")',
    status: 'Partially verified',
    group: 'dimensions',
    notes: 'Spans base flange bottom line to solar cap peak; label has typo "Tablalop".',
    tabular: true,
  },
  {
    parameter: 'Enclosure / Base Width',
    blueprintReference: 'Bottom-Left Dimension Line',
    extractedInfo: '65 mm',
    status: 'Unclear',
    group: 'dimensions',
    notes: 'Projected across front-left base/flange edge; conflicts with 85mm x 95mm flange dimensions.',
    tabular: true,
  },
  {
    parameter: 'Base Mounting Flange',
    blueprintReference: 'Isometric Callout & Top-Down View',
    extractedInfo: '85mm x 95mm · 4 circular bolt holes',
    status: 'Partially verified',
    group: 'dimensions',
    notes: 'Rectangular dimensions vs. hexagonal/chamfered plate outline; hole diameter & thickness omitted.',
    tabular: true,
  },
  {
    parameter: 'Enclosure Geometry',
    blueprintReference: 'Isometric & Top-Down View',
    extractedInfo: 'Vertical 6-sided hexagonal prism',
    status: 'Verified',
    group: 'structure',
    notes: 'Wall thickness, enclosure material, and service access hatches are not specified.',
  },
  {
    parameter: 'Air Intake Vents',
    blueprintReference: 'Isometric Lower Band & Cross-Section',
    extractedInfo: 'AIR INTAKE LOUVER SLOTS (5 slats/face isometric; 1 cutout/side section)',
    status: 'Partially verified',
    group: 'structure',
    notes: 'Exact number of louvered faces around hexagon not shown.',
  },
  {
    parameter: 'Clean Air Exhaust Vents',
    blueprintReference: 'Isometric, Cross-Section & Top-Down',
    extractedInfo: 'CLEAN AIR EXHAUST VENTS (~8 horizontal slats below head)',
    status: 'Partially verified',
    group: 'structure',
    notes: 'Top-Down View leader points to top cap perimeter ring, conflicting with side louvers.',
  },
  {
    parameter: 'Filtration Stages',
    blueprintReference: 'Isometric & Cross-Section',
    extractedInfo: '2-Stage: H13 HEPA Filter Disc 1 + H13 HEPA Filter Disc 2',
    status: 'Verified',
    group: 'filtration',
    notes: 'No pre-filter or activated carbon stage is shown or labeled; disc dimensions omitted.',
  },
  {
    parameter: 'Air Movers (×2)',
    blueprintReference: 'Isometric, Cross-Section & Schematic',
    extractedInfo: 'Inlet Fan 1 + Booster Fan 2 (DC Brushless Fans)',
    status: 'Verified',
    group: 'filtration',
    notes: 'Square-framed axial fans blowing upward; voltage, CFM, and RPM unspecified.',
  },
  {
    parameter: 'Solar Power Cap',
    blueprintReference: 'Isometric, Cross-Section & Top-Down',
    extractedInfo: 'ANGLED SOLAR PANEL CAP (5V Mini Solar Panel)',
    status: 'Partially verified',
    group: 'electronics',
    notes: '5V rating shown; wattage, tilt angle, dimensions, and left-rim notch are unspecified.',
    tabular: true,
  },
  {
    parameter: 'Microcontroller & Edge AI',
    blueprintReference: 'Compartment Callout, Architecture & Schematic',
    extractedInfo: 'ESP32 · TinyML Chip · ESP32 Predictive Algorithm',
    status: 'Partially verified',
    group: 'electronics',
    notes: 'Unclear whether TinyML Chip is a separate IC or firmware on ESP32.',
  },
  {
    parameter: 'Sensors & Telemetry Inputs',
    blueprintReference: 'Compartment Callout & AI Controller Architecture',
    extractedInfo: 'PM2.5/10, MQ-135 Gas, Temp, Humidity',
    status: 'Partially verified',
    group: 'electronics',
    notes: 'Omitted from wiring schematic; sensor part numbers and ambient sampling port missing.',
  },
  {
    parameter: 'Display & Status UI',
    blueprintReference: 'Isometric Front-Right Upper Face & Outputs',
    extractedInfo: 'PUBLIC AQI SCREEN (0.9I: 32 - NORMAL) · LED STATUS BAR',
    status: 'Partially verified',
    group: 'electronics',
    notes: 'Size string "0.9I:" garbled; graphic inside OLED artwork is unreadable.',
  },
  {
    parameter: 'Battery & Motor Drivers',
    blueprintReference: 'Wiring & System Schematic',
    extractedInfo: 'Battery/Pewar [sic] · Dual MOSFETs',
    status: 'Unclear',
    group: 'electronics',
    notes: 'Appear only in schematic; missing electrical ratings and physical tower placement.',
  },
  {
    parameter: 'Lab Airflow / CADR / Noise',
    blueprintReference: 'Entire Blueprint Sheet',
    extractedInfo: 'Not specified on blueprint',
    status: 'Not specified',
    group: 'filtration',
    notes: 'Zero volumetric airflow (m³/h), CADR, dBA, or room-area claims appear on drawing.',
  },
];

export interface BlueprintFocusRegion {
  id: 'full' | 'isometric' | 'top-down' | 'cross-section' | 'diagrams';
  label: string;
  description: string;
  objectPosition: string;
  scale: number;
}

export const BLUEPRINT_FOCUS_REGIONS: ReadonlyArray<BlueprintFocusRegion> = [
  {
    id: 'full',
    label: 'Full Sheet',
    description: 'Complete single-page AeroSentinel Structural Blueprint with all orthographic, cutaway, and block views.',
    objectPosition: '50% 50%',
    scale: 1,
  },
  {
    id: 'isometric',
    label: 'Cutaway Isometric',
    description: 'Primary left-side view showing the hexagonal column, base flange, 220 mm × 65 mm dimensions, dual fans, dual H13 HEPA discs, OLED, and solar cap.',
    objectPosition: '24% 48%',
    scale: 1.75,
  },
  {
    id: 'top-down',
    label: 'Top-Down (Solar Cap)',
    description: 'Upper-right orthographic view showing the solar cap, hexagonal rim, 4 mounting holes, unlabeled left notch, and perimeter exhaust vent pointer.',
    objectPosition: '78% 14%',
    scale: 2.35,
  },
  {
    id: 'cross-section',
    label: 'Cross-Section Stack',
    description: 'Middle-right vertical section ("UPDATED STACK SEQUENCE") detailing bottom intake, Inlet Fan 1, Lower HEPA, Booster Fan 2, Upper HEPA, exhaust louvers, and partitioned head.',
    objectPosition: '78% 42%',
    scale: 2.15,
  },
  {
    id: 'diagrams',
    label: 'AI, Wiring & Network',
    description: 'Lower-right blocks: AI Controller Architecture (TinyML / Edge AI), Wiring & System Schematic, and School Zone Network Deployment Diagram.',
    objectPosition: '76% 74%',
    scale: 2.1,
  },
];

export const MISSING_INFO_REGISTER: ReadonlyArray<{
  category: string;
  items: string;
}> = [
  {
    category: 'Dimensional & Packaging Conflicts',
    items:
      '65 mm labeled width conflicts with 85mm x 95mm flange; wall thickness, flange thickness, bolt hole diameter, HEPA disc dimensions, and fan sizes are missing.',
  },
  {
    category: 'Drawing Discrepancies & Typos',
    items:
      'Text artifacts ("Compact Tablalop Model", "0.9I:", "Battery/Pewar", "Schoo! Gute", "TraRic Signal", trailing comma "PM2.5,"); Top-Down View points Exhaust Vents to cap rim instead of upper side louvers.',
  },
  {
    category: 'Serviceability & Materials',
    items:
      'No enclosure material specs, fastener callouts, gaskets, exploded view, or removable panel/access latch for replacing H13 HEPA Filter Discs 1 and 2.',
  },
  {
    category: 'Electrical & Sensor Ducting',
    items:
      'No battery capacity/voltage/chemistry, solar panel wattage, fan voltage/RPM/CFM, MOSFET/sensor part numbers, wire chase routing, or air-sampling port to the sealed controller bay.',
  },
];

export interface ModelDimensionComparisonRow {
  feature: string;
  originalBlueprintDimension: string;
  currentModelDimension: string;
  difference: string;
  status: 'Verified' | 'Estimated';
  notes: string;
}

export const MODEL_DIMENSION_COMPARISON_REPORT: ReadonlyArray<ModelDimensionComparisonRow> = [
  {
    feature: 'Overall Tower Height (Base bottom to Solar Cap peak)',
    originalBlueprintDimension: '220.0 mm',
    currentModelDimension: '220.0 mm (2.200 units)',
    difference: '0.0 mm',
    status: 'Verified',
    notes: 'Matches vertical left-side dimension line from mounting flange datum y = 0 to angled solar frame peak.',
  },
  {
    feature: 'Main Hexagonal Column Width (Corner-to-Corner)',
    originalBlueprintDimension: '65.0 mm (reference vertices ambiguous)',
    currentModelDimension: '65.0 mm (0.650 units, R = 32.5 mm)',
    difference: '0.0 mm (assumed convention)',
    status: 'Estimated',
    notes: 'Matches Isometric bottom-left WIDTH: 65 mm callout; corner-to-corner interpretation is inferred (reference vertices conflict with 85 × 95 mm flange callout). Yields 32.5 mm facet width.',
  },
  {
    feature: 'Main Hexagonal Column Depth (Flat-to-Flat)',
    originalBlueprintDimension: 'Not separately printed (65 mm hex derived)',
    currentModelDimension: '56.3 mm (0.563 units)',
    difference: 'Derived (65 × cos 30°)',
    status: 'Estimated',
    notes: 'Mathematically derived from regular 65.0 mm hexagonal column geometry shown in Top-Down View.',
  },
  {
    feature: 'Heavy Base Mounting Flange Footprint (W × D)',
    originalBlueprintDimension: '85 mm × 95 mm (4 bolt holes)',
    currentModelDimension: '85.0 mm × 95.0 mm (0.850 × 0.950 units)',
    difference: '0.0 mm',
    status: 'Verified',
    notes: 'Built as 4-lobed chamfered base plate with through-cut bolt holes at 12, 3, 6, and 9 o’clock (blueprint draws chamfered/hex outline despite rectangular callout).',
  },
  {
    feature: 'Base Mounting Flange Thickness',
    originalBlueprintDimension: 'Unspecified on sheet',
    currentModelDimension: '6.5 mm (0.065 units)',
    difference: 'Proportional estimate (~3.0% H)',
    status: 'Estimated',
    notes: 'Proportionally measured from Cross-Section View base flange height relative to 220 mm total.',
  },
  {
    feature: 'Enclosure Panel & Wall Thickness',
    originalBlueprintDimension: 'Unspecified on sheet',
    currentModelDimension: '2.8 mm (0.028 units)',
    difference: 'Proportional estimate',
    status: 'Estimated',
    notes: 'Proportionally estimated from Cross-Section sidewall thickness across 6 individual side panels.',
  },
  {
    feature: 'Lower Air Intake Louver Band (5 Slats / Face)',
    originalBlueprintDimension: 'Position & 5 slats/face drawn; mm omitted',
    currentModelDimension: '27.0 mm tall (y: 6.5–33.5 mm), 4.2 mm slat pitch',
    difference: 'Proportional estimate (~12.3% H)',
    status: 'Estimated',
    notes: 'Open 3D rectangular window apertures with 5 angled slats per face positioned directly above base flange.',
  },
  {
    feature: 'Mid Filtration / Dual-Fan Shaft & Stepped Ledges',
    originalBlueprintDimension: 'Stack order drawn; disc/fan mm omitted',
    currentModelDimension: '97.5 mm span (38 mm fans × 14 mm H; 49 mm Ø HEPA × 25 mm H)',
    difference: 'Proportional estimate (~44.3% H)',
    status: 'Estimated',
    notes: 'Sized inside 56.3 mm flat-to-flat internal bore with 4 stepped support shelf rings matching Cross-Section.',
  },
  {
    feature: 'Upper Clean Air Exhaust Band (8 Slats / Face)',
    originalBlueprintDimension: 'Position & 8 slats/face drawn; mm omitted',
    currentModelDimension: '41.0 mm tall (y: 131.0–172.0 mm), 4.1 mm slat pitch',
    difference: 'Proportional estimate (~18.6% H)',
    status: 'Estimated',
    notes: 'Open 3D radial apertures below electronics partition matching taller 8-slat Isometric & Cross-Section proportion.',
  },
  {
    feature: 'Electronics Partition & AI Controller Compartment',
    originalBlueprintDimension: 'Upper compartment drawn; mm omitted',
    currentModelDimension: '3.0 mm partition + 32.0 mm bay (y: 172.0–207.0 mm)',
    difference: 'Proportional estimate (~15.9% H)',
    status: 'Estimated',
    notes: 'Sealed upper hexagonal bay carrying recessed front-right Public AQI OLED (21.5 × 11.8 mm) and LED bar.',
  },
  {
    feature: 'Angled Solar Panel Cap (Overhang, Wedge & 5V PV)',
    originalBlueprintDimension: '5V panel & left notch drawn; angle/mm omitted',
    currentModelDimension: '69.0 mm outer rim (y: 207.0–220.0 mm, ~9.7° slope)',
    difference: 'Proportional estimate (~5.9% H)',
    status: 'Estimated',
    notes: 'Overhanging 2 mm rim, flush tapered wedge pedestal (zero gap), left-rim notch, peaking at exact 220.0 mm.',
  },
];

