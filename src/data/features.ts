import {
  FeatureSpecDetail,
  FeatureSpecId,
  InfoSheetDetail,
  InfoSheetId,
} from '../types/strata';

export const STRATA_IMAGES = {
  heroDesktop: '/src/assets/images/hero_hex_separator_1796888046183.jpg',
  heroMobile: '/src/assets/images/hero_hex_separator_1796888046183.jpg',
  fiberOptics: '/src/assets/images/sensor_hub_macro_1796888046516.jpg',
  core3dStage: '/src/assets/images/hero_hex_separator_1796888046183.jpg',
} as const;

export const FEATURE_SPECS: Record<FeatureSpecId, FeatureSpecDetail> = {
  orchestration: {
    id: 'orchestration',
    kicker: '03 · VERIFIED CAD ENCLOSURE',
    title: 'Hexagonal Frame, Structural Rods & Panels',
    summary:
      'Six-sided vertical frame verified from the mechanical CAD assembly: 450.00 mm height × 250.00 mm X × 216.51 mm Y (mm, Z-up), with base, connector ring, upper rim, 18 Ø10 mm rods, and 12 panels (6.50 mm thick).',
    specs: [
      { label: 'Overall Height (Z)', value: '450.00 mm' },
      { label: 'Width Across Corners (X)', value: '250.00 mm' },
      { label: 'Width Across Flats (Y)', value: '216.51 mm' },
      { label: 'Panel Thickness', value: '6.50 mm' },
    ],
    details: [
      'Structural tiers: hexagonal base, mid connector ring, and upper rim with gearbox and hopper hooks.',
      'Corner rods: 6× lower rods A, 6× lower rods B, and 6× upper corner rods (Ø10.00 mm each).',
      'Materials (frame, rods, panels, bins) are not specified in the CAD model and remain unverified.',
    ],
  },
  enclave: {
    id: 'enclave',
    kicker: '04 · SENSING & ELECTRONICS · UNVERIFIED IN CAD',
    title: 'Electronics, Sensors & Actuators Not Included in CAD',
    summary:
      'The mechanical CAD assembly defines structural geometry only—no cameras, moisture sensors, inductive coils, wiring, controllers, or AI software are included.',
    specs: [
      { label: 'Sensors in CAD', value: 'None Included' },
      { label: 'Motor / Servo Specs', value: 'Unverified' },
      { label: 'Controller / Firmware', value: 'Not Included' },
      { label: 'Pinion Bore', value: 'Ø4.00 mm' },
    ],
    details: [
      'Only the mechanical pinion interface (Ø4.00 mm bore) and hopper/trapdoor linkage are present.',
      'Specific motor type, torque, servo model, sensor hardware, and classification software require separate documentation.',
      'Previous references to tri-modal sensors and five-stream AI sorting are conceptual and not modeled in CAD.',
    ],
  },
  attestation: {
    id: 'attestation',
    kicker: '06 · TOP-MOUNTED GEAR TRAIN & CAROUSEL',
    title: 'Top-Mounted Compound Gear Drive & Four-Bin Carousel',
    summary:
      'The verified mechanical assembly places the compound gear train at the top (Z = 373–412.5 mm), driving the Ø16 mm central shaft down to the Ø184 mm platform holding four 84° sector bins.',
    specs: [
      { label: 'Gearbox Location', value: 'Top (Z=373–412.5)' },
      { label: 'Sector Bin Count', value: '4 Bins (84° span)' },
      { label: 'Central Shaft Ø', value: '16.00 mm' },
      { label: 'Platform Ø', value: '184.00 mm' },
    ],
    details: [
      'Top gear train: Motor Pinion (Ø14 mm) → Compound Gear A (Ø20/29 mm) → Compound Gear B (Ø21/36.25 mm) → Upper Shaft Driven Flange (Ø39 mm).',
      'Four identical sector bins measure 53.91 × 104.38 × 255.00 mm — labelled Bin 1, Bin 2, Bin 3, and Bin 4 (waste categories to be confirmed).',
      'Exact gear tooth counts and reduction ratio are not specified in supplied CAD documentation.',
    ],
  },
  photonic: {
    id: 'photonic',
    kicker: '07 · HOPPER & TRAPDOOR MECHANISM',
    title: 'Upper Hopper, Hinged Trapdoor & Linkage',
    summary:
      'Verified intake sub-assembly consisting of the upper intake hopper, hinged trapdoor, tilted link bar (~29°), and 3 mm hinge pin (3.00 × 49.00 mm).',
    specs: [
      { label: 'Hopper Size', value: '143.6×70.5×126.5' },
      { label: 'Trapdoor Size', value: '82.5×50.4×22.2' },
      { label: 'Link Bar', value: '3×6×32.4 mm' },
      { label: 'Hinge Pin', value: 'Ø3.00 × 49.00 mm' },
    ],
    details: [
      'Upper intake hopper sits at Z = 315.50–442.00 mm above the hinged trapdoor at Z = 301.47–323.70 mm.',
      'The 3 mm hinge pin is aligned precisely along the trapdoor pivot axis at Y = −34.30, Z = 319.70 mm.',
      'Actuator hardware (e.g., servo model/mount) is not included in the CAD model.',
    ],
  },
  observability: {
    id: 'observability',
    kicker: '08 · VERIFICATION AUDIT · CONFIRMED VS. UNKNOWN',
    title: 'Mechanical Scope & Verification Boundaries',
    summary:
      'Separates confirmed 3D CAD geometry (23 unique components, 50 placed instances) from missing engineering data such as materials, bin categories, electronics, and tolerances.',
    specs: [
      { label: 'Unique Parts', value: '23 Components' },
      { label: 'Placed Instances', value: '50 Parts' },
      { label: 'Unidentified Part', value: 'Lower Pivot Pin' },
      { label: 'Preview Delta', value: '72 tris' },
    ],
    details: [
      '22 of 23 individual components match the complete assembly reference at 100.0% edge signature accuracy (Compound Gear B at 98.8%).',
      'The lower pivot pin sits beneath the circular platform center (Z = 6.15–24.50 mm); its exact mechanical function is marked unidentified.',
      'Complete assembly reference contains 28,032 triangles vs. 27,960 summed single instances (72 unexplained triangles).',
    ],
  },
};

export const INFO_SHEETS: Record<InfoSheetId, InfoSheetDetail> = {
  pricing: {
    id: 'pricing',
    kicker: '09 · VERIFIED CAD SPECIFICATIONS',
    title: 'Verified CAD Geometry vs. Missing Documentation',
    summary:
      'Engineering summary strictly grounded in the 23 verified mechanical components of Drawing WS-01A.',
    specs: [
      { label: 'Envelope (mm)', value: '250×216.51×450' },
      { label: 'Collection Bins', value: '4 (84° span)' },
      { label: 'Gear Train', value: 'Top-Mounted' },
      { label: 'Materials', value: 'Not Specified' },
    ],
    paragraphs: [
      'Confirmed from CAD geometry: Hexagonal envelope 250.00 × 216.51 × 450.00 mm (mm, Z-up), 4 sector bins (84° span, 255 mm tall), Ø184 mm platform, Ø16 mm central shaft stack, Ø10 mm corner rods, 6.50 mm panels, top-mounted compound gear train, hopper, trapdoor, link bar, 3 × 49 mm hinge pin, and lower pivot pin.',
      'Not present or unverified in the CAD model: Structural/panel/bin materials, motor and servo models, voltage/torque/RPM/power, sensors, AI camera/software, electronics, wiring, firmware, tolerances, bin capacity, and exact gear tooth counts. Bin 1–4 waste categories are to be confirmed.',
    ],
  },
  docs: {
    id: 'docs',
    kicker: '12 · PROJECT & CAD SUMMARY',
    title: 'Hexagonal Waste Separator CAD Summary (WS-01A)',
    summary:
      'Autowaste Solutions Inc. · Drawing WS-01A · October 2024 mechanical assembly baseline.',
    specs: [
      { label: 'Components', value: '23 Unique Parts' },
      { label: 'Units / Up Axis', value: 'mm / Z-up' },
      { label: 'Reference Tris', value: '28,032' },
      { label: 'Instances', value: '50 Placed' },
    ],
    paragraphs: [
      'Complete mechanical assembly containing 23 unique component geometries placed into 50 assembled instances, plus one combined reference model. Electronics schematics, manufacturing drawings, and bill of materials are not included.',
    ],
  },
  privacy: {
    id: 'privacy',
    kicker: '10 · VERIFICATION BOUNDARY',
    title: 'Confirmed Geometry vs. Open Engineering Items',
    summary:
      'Distinguishes geometry extracted directly from the CAD model from items requiring future confirmation.',
    specs: [
      { label: 'Verified', value: '3D Geometry' },
      { label: 'Open Items', value: 'Specs & Elec.' },
    ],
    paragraphs: [
      'Exact gear tooth counts, structural materials, motor/servo models, sensor chambers, and the lower pivot pin role remain open pending prototype documentation.',
    ],
  },
  terms: {
    id: 'terms',
    kicker: '11 · LIMITATIONS',
    title: 'Model & Documentation Limitations',
    summary:
      'Mechanical 3D preview only — no electronics, safety certifications, or load ratings implied.',
    specs: [
      { label: 'Electronics', value: 'Not Included' },
      { label: 'Certifications', value: 'None Claimed' },
    ],
    paragraphs: [
      'This interactive viewer displays verified mechanical geometry only. It does not simulate validated motor torque, structural loads, filtration/sorting accuracy, or electrical safety compliance.',
    ],
  },
  soc2: {
    id: 'soc2',
    kicker: '03 · MATERIALS STATUS',
    title: 'Materials Not Specified in CAD Model',
    summary:
      'The CAD model defines geometry only; surface finishes in the 3D viewer are visual distinctions, not verified material specifications.',
    specs: [
      { label: 'Frame Material', value: 'Unspecified' },
      { label: 'Panel Thickness', value: '6.50 mm' },
    ],
    paragraphs: [
      'Colors and translucency applied to panels, frame tiers, gears, and bins in the 3D viewer are strictly for visual readability during inspection.',
    ],
  },
  status: {
    id: 'status',
    kicker: '05 · FOUR SECTOR BINS',
    title: 'Four Identical Sector Bins (84° Span)',
    summary:
      'Confirmed count is 4 sector bins on the Ø184 mm circular platform, each spanning 84.00°.',
    specs: [
      { label: 'Bin Count', value: '4 Bins' },
      { label: 'Arc Span', value: '84.00° / Bin' },
    ],
    paragraphs: [
      'Generic labels: Bin 1 (0°), Bin 2 (90°), Bin 3 (180°), and Bin 4 (270°). Geometry is identical across all four sector bins; final waste categories are to be confirmed.',
    ],
  },
};
