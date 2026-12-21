export type AerovexViewMode = 'external' | 'internal' | 'component';

export type AerovexPartId =
  | 'base-flange'
  | 'intake-louvers'
  | 'hex-enclosure'
  | 'internal-supports'
  | 'inlet-fan-1'
  | 'lower-hepa-1'
  | 'booster-fan-2'
  | 'upper-hepa-2'
  | 'exhaust-vents'
  | 'controller-bay'
  | 'wiring-harness'
  | 'aqi-oled'
  | 'solar-cap';

export type PartVerificationStatus =
  | 'Verified'
  | 'Partially verified'
  | 'Unclear'
  | 'Conceptual / Estimated';

export type InfoVerificationState = 'Verified' | 'Inferred' | 'Unavailable';

export interface AerovexPartMeta {
  id: AerovexPartId;
  index: string;
  label: string;
  category: string;
  axisLabel: string;
  isInternal: boolean;
  functionSummary: string;
  functionStatus: InfoVerificationState;
  dimensions: string;
  dimensionsStatus: InfoVerificationState;
  infoClassification: InfoVerificationState;
  blueprintReference: string;
  verificationStatus: PartVerificationStatus;
  geometryFidelity: string;
  summary: string;
  note: string;
  focusPosition: [number, number, number];
  focusTarget: [number, number, number];
  explodedFocusPosition: [number, number, number];
  explodedFocusTarget: [number, number, number];
  requiresExplode?: boolean;
}

export const AEROVEX_PARTS: Readonly<Record<AerovexPartId, AerovexPartMeta>> = {
  'solar-cap': {
    id: 'solar-cap',
    index: '01',
    label: 'Angled Solar Panel Cap',
    category: 'Power · 5V Mini Solar Panel',
    axisLabel: '+Y Crown',
    isInternal: false,
    functionSummary:
      'Tilted hexagonal top enclosure cap carrying a 5V mini photovoltaic solar panel that feeds the system power stage in the wiring schematic.',
    functionStatus: 'Verified',
    dimensions:
      'Peak height aligned to 220.0 mm datum (Verified); outer rim 69.0 mm & slope ~9.7° (Estimated); PV wattage/dimensions not specified.',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Inferred',
    blueprintReference: 'Isometric Callout, Top-Down View (Solar Cap) & Cross-Section View',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual procedural representation — solar panel wattage, cell dimensions, tilt angle, and left-rim notch function are unspecified.',
    summary:
      'Overhanging hexagonal top cap mounting a flush wedge-supported 5V Mini Solar Panel and an unlabeled left-rim rectangular notch shown in Top-Down View.',
    note: 'Blueprint Partially Verified · Peak 220.0 mm · Wattage unspecified',
    focusPosition: [1.4, 2.95, 1.8],
    focusTarget: [0, 2.12, 0],
    explodedFocusPosition: [2.05, 4.65, 2.35],
    explodedFocusTarget: [0, 4.16, 0],
  },
  'controller-bay': {
    id: 'controller-bay',
    index: '02',
    label: 'Top-Level AI Controller & Sensors',
    category: 'Electronics · ESP32 · TinyML · MQ-135 / PM2.5',
    axisLabel: 'Upper Bay (+Y)',
    isInternal: true,
    functionSummary:
      'Houses the ESP32 predictive TinyML controller PCB and environmental sensors (PM2.5/10, MQ-135 gas, Temp, Humidity) driving dual-fan PWM, OLED readout, and LED status outputs.',
    functionStatus: 'Verified',
    dimensions:
      'Compartment height ~32.0 mm (Estimated within 220.0 mm height); PCB & sensor dimensions not specified on blueprint.',
    dimensionsStatus: 'Unavailable',
    infoClassification: 'Inferred',
    blueprintReference:
      'Isometric Cutaway, Cross-Section View ("Compact AI Controller Compartment & OLED") & AI Controller Architecture',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual representation — PCB layout, TinyML IC package, MQ-135 cylinder, and PM2.5 block sizes are visually inferred rather than exact CAD parts.',
    summary:
      'Partitioned upper hexagonal compartment housing the ESP32 microcontroller PCB, TinyML chip package, MQ-135 gas cap, and PM2.5 sensor module.',
    note: 'Conceptual Electronics Layout · Physical Battery/MOSFET locations unspecified',
    focusPosition: [1.55, 2.28, 1.85],
    focusTarget: [0, 1.89, 0],
    explodedFocusPosition: [1.95, 3.98, 2.25],
    explodedFocusTarget: [0, 3.63, 0],
    requiresExplode: true,
  },
  'wiring-harness': {
    id: 'wiring-harness',
    index: '03',
    label: 'Schematic Power & PWM Links',
    category: 'Wiring · Conceptual Interconnects',
    axisLabel: 'Upper Bay → Fan Stack',
    isInternal: true,
    functionSummary:
      'Represents the documented schematic links: 5V Solar Panel power feed to ESP32, bidirectional ESP32-to-OLED bus, and dual-fan PWM drive leads to Inlet Fan 1 & Booster Fan 2.',
    functionStatus: 'Inferred',
    dimensions: 'Wire gauge, connector pinouts, and internal chase path not specified on blueprint.',
    dimensionsStatus: 'Unavailable',
    infoClassification: 'Unavailable',
    blueprintReference: 'Wiring & System Schematic ("Solar Panel → Battery/Pewar → ESP32 → OLED / Dual MOSFETs → Fan 1 & Fan 2")',
    verificationStatus: 'Conceptual / Estimated',
    geometryFidelity:
      'Conceptual representation only — schematic links are verified, but physical wire channel routing, Battery/Pewar, and Dual MOSFET placements are omitted from mechanical views.',
    summary:
      'Conceptual interconnect harness tracing the schematic links between the 5V solar cap, ESP32 PCB, front OLED module, and dual DC brushless fans.',
    note: 'Conceptual Schematic Representation · Not physical wire CAD',
    focusPosition: [-1.55, 1.65, 1.75],
    focusTarget: [-0.08, 1.25, -0.04],
    explodedFocusPosition: [-1.95, 2.45, 2.45],
    explodedFocusTarget: [-0.08, 2.25, -0.04],
    requiresExplode: true,
  },
  'aqi-oled': {
    id: 'aqi-oled',
    index: '04',
    label: 'Public AQI Screen & LED Status Bar',
    category: 'Interface · OLED + LEDs',
    axisLabel: 'Front-Right Facet',
    isInternal: false,
    functionSummary:
      'Displays live public air-quality status ("32 - NORMAL" shown on blueprint) and illuminates the horizontal status LED bar via ESP32 outputs.',
    functionStatus: 'Verified',
    dimensions:
      'Bezel ~21.5 × 11.8 mm (Estimated from Isometric); printed size string "0.9I:" unclear / not specified.',
    dimensionsStatus: 'Unavailable',
    infoClassification: 'Inferred',
    blueprintReference: 'Isometric Front-Right Upper Facet, Cross-Section Compartment & Wiring Schematic ("OLED")',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual screen housing — exact OLED diagonal ("0.9I:") and LED diffuser geometry are not dimensioned.',
    summary:
      'Recessed front-right OLED panel labeled "PUBLIC AQI SCREEN (0.9I: 32 - NORMAL)" paired with a horizontal LED Status Bar immediately below.',
    note: 'Blueprint Partially Verified · Size string "0.9I:" ambiguous',
    focusPosition: [1.3, 2.05, 2.0],
    focusTarget: [0.14, 1.86, 0.24],
    explodedFocusPosition: [1.95, 3.95, 2.65],
    explodedFocusTarget: [0.36, 3.7, 0.64],
  },
  'exhaust-vents': {
    id: 'exhaust-vents',
    index: '05',
    label: 'Clean Air Exhaust Vents & Plenum',
    category: 'Outlet · Upper Louver Chamber',
    axisLabel: 'Radial Exit',
    isInternal: false,
    functionSummary:
      'Discharge chamber above Upper HEPA Disc 2 deflecting upward clean airflow radially outward beneath the solid electronics partition.',
    functionStatus: 'Verified',
    dimensions:
      '~41.0 mm vertical band height & 8 slats/facet (~4.1 mm pitch) estimated from Isometric & Cross-Section.',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Inferred',
    blueprintReference: 'Isometric Upper Faces & Cross-Section Side Walls (Top-Down points to cap rim)',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual louvered apertures — slat pitch and plenum height are proportionally estimated from Isometric & Cross-Section views.',
    summary:
      'Upper perimeter band of 8 horizontal louver slats across open apertures directly below the horizontal electronics partition.',
    note: 'Top-Down View points label to cap rim (view conflict noted)',
    focusPosition: [1.8, 1.65, 2.0],
    focusTarget: [0, 1.5, 0],
    explodedFocusPosition: [2.35, 3.15, 2.65],
    explodedFocusTarget: [0, 2.855, 0],
  },
  'upper-hepa-2': {
    id: 'upper-hepa-2',
    index: '06',
    label: 'Upper Filter Stage (H13 HEPA 2)',
    category: 'Filtration · Stage 02 + Housing Collar',
    axisLabel: 'Upper Shaft (+Y)',
    isInternal: true,
    functionSummary:
      'Second coaxial cylindrical pleated H13 HEPA particulate filtration stage seated downstream of Booster Fan 2 prior to clean-air exhaust.',
    functionStatus: 'Verified',
    dimensions:
      '~49.0 mm Ø × 25.0 mm height (Estimated proportionally inside 65.0 mm column; exact mm not specified on sheet).',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Verified',
    blueprintReference: 'Isometric Cutaway ("UPPER FILTER STAGE (H13 HEPA Filter Disc 2)") & Cross-Section View',
    verificationStatus: 'Verified',
    geometryFidelity:
      'Conceptual filter mesh — pleated star geometry and end-cap collars reflect the blueprint visual without undisclosed pleat counts or gasket specs.',
    summary:
      'Second cylindrical pleated H13 HEPA filter disc with upper/lower housing end-cap collars seated coaxially on stepped interior ledges above Booster Fan 2.',
    note: 'Blueprint Verified H13 Stage 2 · Disc mm estimated',
    focusPosition: [1.75, 1.38, 1.95],
    focusTarget: [0, 1.15, 0],
    explodedFocusPosition: [2.1, 2.55, 2.4],
    explodedFocusTarget: [0, 2.245, 0],
    requiresExplode: true,
  },
  'booster-fan-2': {
    id: 'booster-fan-2',
    index: '07',
    label: 'Booster Fan 2 (Upper DC Fan & Motor)',
    category: 'Air Mover · Inter-Stage Axial',
    axisLabel: 'Mid Shaft (+Y)',
    isInternal: true,
    functionSummary:
      'Draws filtered air upward out of Lower HEPA Disc 1 and boosts vertical inter-stage pressure into Upper HEPA Disc 2 under Dual MOSFET PWM drive.',
    functionStatus: 'Verified',
    dimensions:
      '~38.0 × 38.0 × 14.0 mm frame (Estimated proportionally inside 50.8 mm internal bore; voltage, RPM & CFM not specified).',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Verified',
    blueprintReference: 'Isometric Cutaway ("UPPER DC BRUSHLESS FAN (Booster Fan 2)"), Cross-Section & Wiring Schematic',
    verificationStatus: 'Verified',
    geometryFidelity:
      'Conceptual axial fan & central DC motor stator — square mounting frame and 7-blade impeller follow blueprint proportions; blade profile is illustrative.',
    summary:
      'Second horizontal square-framed DC brushless axial fan with central motor hub and support struts seated between Lower and Upper H13 HEPA discs.',
    note: 'Blueprint Verified Fan 2 · Voltage & CFM unspecified',
    focusPosition: [1.75, 1.1, 1.95],
    focusTarget: [0, 0.9, 0],
    explodedFocusPosition: [2.05, 2.08, 2.35],
    explodedFocusTarget: [0, 1.765, 0],
    requiresExplode: true,
  },
  'lower-hepa-1': {
    id: 'lower-hepa-1',
    index: '08',
    label: 'Lower Filter Stage (H13 HEPA 1)',
    category: 'Filtration · Stage 01 + Housing Collar',
    axisLabel: 'Lower Shaft (+Y)',
    isInternal: true,
    functionSummary:
      'First coaxial cylindrical pleated H13 HEPA particulate filtration stage receiving ambient airflow driven upward by Inlet Fan 1.',
    functionStatus: 'Verified',
    dimensions:
      '~49.0 mm Ø × 25.0 mm height (Estimated proportionally inside 65.0 mm column; exact mm not specified on sheet).',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Verified',
    blueprintReference: 'Isometric Cutaway ("LOWER FILTER STAGE (H13 HEPA Filter Disc 1)") & Cross-Section View',
    verificationStatus: 'Verified',
    geometryFidelity:
      'Conceptual filter mesh — pleated media and end-cap housing collars match drawing proportions; exact pleat density and seals are unspecified.',
    summary:
      'First cylindrical pleated H13 HEPA filter disc with upper/lower housing end-cap collars seated coaxially on stepped interior ledges above Inlet Fan 1.',
    note: 'Blueprint Verified H13 Stage 1 · No pre-filter or carbon shown',
    focusPosition: [1.75, 0.85, 1.95],
    focusTarget: [0, 0.66, 0],
    explodedFocusPosition: [2.05, 1.62, 2.35],
    explodedFocusTarget: [0, 1.285, 0],
    requiresExplode: true,
  },
  'inlet-fan-1': {
    id: 'inlet-fan-1',
    index: '09',
    label: 'Inlet Fan 1 (Lower DC Fan & Motor)',
    category: 'Air Mover · Intake Axial',
    axisLabel: 'Lower Bay (+Y)',
    isInternal: true,
    functionSummary:
      'Primary upward-blowing DC brushless axial fan drawing ambient air from the lower intake plenum into the 2-stage H13 HEPA stack.',
    functionStatus: 'Verified',
    dimensions:
      '~38.0 × 38.0 × 14.0 mm frame (Estimated proportionally inside 50.8 mm internal bore; voltage, RPM & CFM not specified).',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Verified',
    blueprintReference: 'Isometric Cutaway ("LOWER DC BRUSHLESS FAN (Inlet Fan 1)"), Cross-Section & Wiring Schematic',
    verificationStatus: 'Verified',
    geometryFidelity:
      'Conceptual axial fan & central DC motor stator — square mounting frame and 7-blade impeller follow blueprint proportions; blade profile is illustrative.',
    summary:
      'Primary horizontal square-framed DC brushless axial fan with central motor hub and support struts seated above the lower air intake cavity.',
    note: 'Blueprint Verified Fan 1 · Driven via Dual MOSFETs',
    focusPosition: [1.75, 0.6, 1.95],
    focusTarget: [0, 0.42, 0],
    explodedFocusPosition: [1.95, 1.15, 2.25],
    explodedFocusTarget: [0, 0.805, 0],
    requiresExplode: true,
  },
  'internal-supports': {
    id: 'internal-supports',
    index: '10',
    label: 'Internal Supports, Shelves & Partition',
    category: 'Structure · Corner Pillars & Ledges',
    axisLabel: 'Full Shaft Frame',
    isInternal: true,
    functionSummary:
      'Six vertical corner columns, four stepped interior mounting ledges seating the fans and HEPA discs coaxially, and the solid horizontal divider sealing the AI controller head.',
    functionStatus: 'Verified',
    dimensions:
      'Column span ~200.5 mm between flange & cap; shelf height ~1.4 mm & partition ~3.0 mm (Estimated from Cross-Section).',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Inferred',
    blueprintReference: 'Cross-Section View (stepped internal shelves & horizontal divider) & Isometric Cutaway corners',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual structural framing — locations and functions are directly visible in Cross-Section, while thickness and fasteners are unspecified.',
    summary:
      'Structural internal frame comprising 6 corner pillars, 4 stepped seating ledges for the dual-fan/HEPA stack, and the horizontal electronics partition wall.',
    note: 'Cross-Section Verified Layout · Wall & shelf mm estimated',
    focusPosition: [2.15, 1.55, 2.55],
    focusTarget: [0, 1.05, 0],
    explodedFocusPosition: [2.65, 2.15, 2.65],
    explodedFocusTarget: [0, 1.5, 0],
  },
  'intake-louvers': {
    id: 'intake-louvers',
    index: '11',
    label: 'Air Intake Louver Slots & Plenum',
    category: 'Inlet · Lower Chamber',
    axisLabel: 'Radial Intake',
    isInternal: false,
    functionSummary:
      'Draws ambient ("Dirty Air") radially into the open bottom plenum above the base floor before turning 90° upward into Inlet Fan 1.',
    functionStatus: 'Verified',
    dimensions:
      '~27.0 mm band height & 5 horizontal slats/face (~4.2 mm pitch) estimated from Isometric view.',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Inferred',
    blueprintReference: 'Isometric Lower Band ("AIR INTAKE LOUVER SLOTS") & Cross-Section Bottom Chamber',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual louvered apertures — Isometric shows 5 slats/face whereas Cross-Section depicts 1 open slot per side.',
    summary:
      'Bottom perimeter open louver apertures drawing ambient air horizontally into the lower intake plenum.',
    note: 'Isometric (5 slats) vs. Cross-Section (1 slot/side) noted',
    focusPosition: [1.85, 0.5, 2.05],
    focusTarget: [0, 0.22, 0],
    explodedFocusPosition: [1.95, 0.72, 2.25],
    explodedFocusTarget: [0, 0.36, 0],
  },
  'hex-enclosure': {
    id: 'hex-enclosure',
    index: '12',
    label: 'Hexagonal Exterior Shroud Panels',
    category: 'Exterior Shell · 65 mm Width',
    axisLabel: 'Outer Housing',
    isInternal: false,
    functionSummary:
      'Six-sided vertical outer enclosure panels enclosing the mid filtration shaft and top electronics compartment (hidden in Internal View to expose internal stack).',
    functionStatus: 'Verified',
    dimensions:
      '65.0 mm corner-to-corner width (Estimated convention; reference vertices ambiguous on sheet) · 220.0 mm overall tower height (Verified) · ~2.8 mm wall thickness (Estimated).',
    dimensionsStatus: 'Inferred',
    infoClassification: 'Inferred',
    blueprintReference: 'Isometric View (WIDTH: 65 mm) & Top-Down View hexagonal boundary',
    verificationStatus: 'Partially verified',
    geometryFidelity:
      'Conceptual modular panels — overall 65.0 mm callout is printed, though corner-to-corner convention, material, panel seam lines, and filter service hatch are unspecified.',
    summary:
      'Vertical 6-sided exterior wall panels enclosing the mid filtration/fan column and upper controller compartment.',
    note: '65.0 mm callout printed (axis ambiguous) · Service latch omitted',
    focusPosition: [2.35, 1.72, 2.9],
    focusTarget: [0, 1.08, 0],
    explodedFocusPosition: [3.65, 2.35, 4.45],
    explodedFocusTarget: [0, 1.95, 0],
  },
  'base-flange': {
    id: 'base-flange',
    index: '13',
    label: 'Heavy Base Mounting Flange',
    category: 'Foundation · 85mm x 95mm',
    axisLabel: 'Datum (0,0,0)',
    isInternal: false,
    functionSummary:
      'Structural mounting base anchoring the hexagonal tower to a tabletop or outdoor station via 4 perimeter bolt holes and supporting the sealed bottom plenum floor.',
    functionStatus: 'Verified',
    dimensions:
      '85.0 mm × 95.0 mm outer footprint (Verified callout) · ~6.5 mm thickness & ~4.8 mm Ø bolt holes (Estimated).',
    dimensionsStatus: 'Verified',
    infoClassification: 'Verified',
    blueprintReference: 'Isometric Callout ("HEAVY BASE MOUNTING FLANGE (85mm x 95mm)") & Top-Down View',
    verificationStatus: 'Verified',
    geometryFidelity:
      'Conceptual 4-lobed chamfered base plate matching Top-Down bolt positions and Isometric rim profile.',
    summary:
      'Bottom 4-lobed chamfered mounting flange measuring 85.0 mm × 95.0 mm with 4 through-cut circular bolt holes at 12, 3, 6, and 9 o’clock.',
    note: 'Blueprint Verified 85mm x 95mm · Thickness estimated',
    focusPosition: [1.75, 0.54, 2.05],
    focusTarget: [0, 0.06, 0],
    explodedFocusPosition: [1.85, 0.58, 2.15],
    explodedFocusTarget: [0, 0.05, 0],
  },
};

export const AEROVEX_PART_ORDER: ReadonlyArray<AerovexPartId> = [
  'solar-cap',
  'controller-bay',
  'wiring-harness',
  'aqi-oled',
  'exhaust-vents',
  'upper-hepa-2',
  'booster-fan-2',
  'lower-hepa-1',
  'inlet-fan-1',
  'internal-supports',
  'intake-louvers',
  'hex-enclosure',
  'base-flange',
];
