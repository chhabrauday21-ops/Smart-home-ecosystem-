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
    kicker: '03 · VERIFIED CAD ENCLOSURE · BINARY STL',
    title: 'Hexagonal Frame, Structural Rods & Panels',
    summary:
      'Six-sided vertical frame verified from the original STL repository: 450.00 mm height × 250.00 mm X × 216.51 mm Y (mm, Z-up), with base, connector ring, upper rim, 18 Ø10 mm rods, and 12 panels (6.50 mm thick).',
    specs: [
      { label: 'Overall Height (Z)', value: '450.00 mm' },
      { label: 'Width Across Corners (X)', value: '250.00 mm' },
      { label: 'Width Across Flats (Y)', value: '216.51 mm' },
      { label: 'Panel Thickness', value: '6.50 mm' },
    ],
    details: [
      'Structural tiers: base.stl, connector_ring.stl, and rim_with_gearbox_and_hopper_hooks.stl.',
      'Corner rods: 6× rod_bottom_A_x6, 6× rod_bottom_B_x6, 6× rod_top_x6 (Ø10.00 mm each).',
      'Materials (frame, rods, panels, bins) are not specified in the STL repository and remain unverified.',
    ],
  },
  enclave: {
    id: 'enclave',
    kicker: '04 · SENSING & ELECTRONICS · UNVERIFIED IN CAD',
    title: 'Electronics, Sensors & Actuators Not Present in STL Repo',
    summary:
      'The original CAD repository contains mechanical STL meshes only—no cameras, moisture sensors, inductive coils, wiring, controllers, or AI software files are included.',
    specs: [
      { label: 'Sensors in STL Repo', value: 'None Included' },
      { label: 'Motor / Servo Specs', value: 'Unverified' },
      { label: 'Controller / Firmware', value: 'Not Included' },
      { label: 'Pinion Bore', value: 'Ø4.00 mm' },
    ],
    details: [
      'Only the mechanical pinion interface (motor_pinion.stl Ø4.00 mm bore) and hopper/trapdoor linkage are present.',
      'Specific motor type, torque, servo model, sensor hardware, and classification software require separate documentation.',
      'Previous references to tri-modal sensors and five-stream AI sorting have been flagged as unsupported by the STL files.',
    ],
  },
  attestation: {
    id: 'attestation',
    kicker: '06 · TOP-MOUNTED GEAR TRAIN & CAROUSEL',
    title: 'Top-Mounted Compound Gear Drive & Four-Bin Carousel',
    summary:
      'The verified STL assembly places the compound gear train at the top (Z = 373–412.5 mm), driving the Ø16 mm central shaft down to the Ø184 mm platform holding four 84° sector bins.',
    specs: [
      { label: 'Gearbox Location', value: 'Top (Z=373–412.5)' },
      { label: 'Sector Bin Count', value: '4 Bins (84° span)' },
      { label: 'Central Shaft Ø', value: '16.00 mm' },
      { label: 'Platform Ø', value: '184.00 mm' },
    ],
    details: [
      'Top gear train: motor_pinion.stl (Ø14 mm) → compound_gear_A.stl (Ø20/29 mm) → compound_gear_B.stl (Ø21/36.25 mm) → center_rod_3_gear.stl (Ø39 mm flange).',
      'Four identical bins (bin_x4.stl) measure 53.91 × 104.38 × 255.00 mm — labelled Bin 1, Bin 2, Bin 3, and Bin 4 (waste categories to be confirmed).',
      'Exact gear tooth counts and reduction ratio are not specified in supplied CAD files.',
    ],
  },
  photonic: {
    id: 'photonic',
    kicker: '07 · HOPPER & TRAPDOOR MECHANISM · STL',
    title: 'Upper Hopper, Hinged Trapdoor & Linkage',
    summary:
      'Verified intake sub-assembly consisting of Hopper.stl, _trapdoor.stl, tilted link_bar.stl (~29°), and hinge_pin 3mm.stl (3.00 × 49.00 mm).',
    specs: [
      { label: 'Hopper Size', value: '143.6×70.5×126.5' },
      { label: 'Trapdoor Size', value: '82.5×50.4×22.2' },
      { label: 'Link Bar', value: '3×6×32.4 mm' },
      { label: 'Hinge Pin', value: 'Ø3.00 × 49.00 mm' },
    ],
    details: [
      'Hopper.stl sits at Z = 315.50–442.00 mm above _trapdoor.stl at Z = 301.47–323.70 mm.',
      'hinge_pin 3mm.stl was exported far off-origin in the source repo and is precisely aligned to assembly_preview.stl in this viewer.',
      'Actuator hardware (e.g., servo model/mount) is not included in the repository.',
    ],
  },
  observability: {
    id: 'observability',
    kicker: '08 · REPOSITORY AUDIT · CONFIRMED VS. UNKNOWN',
    title: 'Mechanical STL Scope & Verification Boundaries',
    summary:
      'Separates confirmed binary STL geometry (24 files, commit 9e82d56) from missing engineering data such as materials, bin categories, electronics, and tolerances.',
    specs: [
      { label: 'STL Files', value: '24 Binary STLs' },
      { label: 'Placed Instances', value: '50 Parts' },
      { label: 'Unidentified Part', value: 'pivot_pin.stl' },
      { label: 'Preview Delta', value: '72 tris' },
    ],
    details: [
      '22 of 23 individual STL parts match assembly_preview.stl triangle edge signatures at 100.0% (compound_gear_B.stl at 98.8%).',
      'pivot_pin.stl sits beneath platform.stl center (Z = 6.15–24.50 mm); its exact mechanical function is marked unidentified.',
      'assembly_preview.stl contains 28,032 triangles vs. 27,960 summed single instances (72 unexplained triangles).',
    ],
  },
};

export const INFO_SHEETS: Record<InfoSheetId, InfoSheetDetail> = {
  pricing: {
    id: 'pricing',
    kicker: '09 · VERIFIED CAD SPECIFICATIONS',
    title: 'Verified STL Geometry vs. Missing Documentation',
    summary:
      'Engineering summary strictly grounded in the 24 binary STL files from chhabrauday21-ops/waste-bin-3d-model-files.',
    specs: [
      { label: 'Envelope (mm)', value: '250×216.51×450' },
      { label: 'Collection Bins', value: '4 (bin_x4.stl)' },
      { label: 'Gear Train', value: 'Top-Mounted' },
      { label: 'Materials', value: 'Not Specified' },
    ],
    paragraphs: [
      'Confirmed from STL files: Hexagonal envelope 250.00 × 216.51 × 450.00 mm (mm, Z-up), 4 sector bins (84° span, 255 mm tall), Ø184 mm platform, Ø16 mm central shaft stack, Ø10 mm corner rods, 6.50 mm panels, top-mounted compound gear train, hopper, trapdoor, link bar, 3 × 49 mm hinge pin, and pivot_pin.stl.',
      'Not present or unverified in the CAD files: Structural/panel/bin materials, motor and servo models, voltage/torque/RPM/power, sensors, AI camera/software, electronics, wiring, firmware, tolerances, bin capacity, and exact gear tooth counts. Bin 1–4 waste categories are to be confirmed.',
    ],
  },
  docs: {
    id: 'docs',
    kicker: '12 · CAD REPOSITORY METADATA',
    title: 'Original Waste Separator STL Repository Summary',
    summary:
      'Source repository: github.com/chhabrauday21-ops/waste-bin-3d-model-files (commit 9e82d56).',
    specs: [
      { label: 'Files', value: '24 Binary STLs' },
      { label: 'Units / Up Axis', value: 'mm / Z-up' },
      { label: 'Preview Tris', value: '28,032' },
      { label: 'README / BOM', value: 'None in Repo' },
    ],
    paragraphs: [
      'Flat root repository containing assembly_preview.stl (1.40 MB) plus 23 individual component STL files (~1.01 MB total). No native CAD sources, drawings, PDFs, or electronics files are included.',
    ],
  },
  privacy: {
    id: 'privacy',
    kicker: '10 · VERIFICATION BOUNDARY',
    title: 'Confirmed Geometry vs. Open Engineering Items',
    summary:
      'Distinguishes geometry extracted directly from STL files from items requiring future confirmation.',
    specs: [
      { label: 'Verified', value: 'STL Geometry' },
      { label: 'Open Items', value: 'Specs & Elec.' },
    ],
    paragraphs: [
      'Exact gear tooth counts, structural materials, motor/servo models, sensor chambers, and pivot_pin.stl role remain open pending prototype documentation.',
    ],
  },
  terms: {
    id: 'terms',
    kicker: '11 · LIMITATIONS',
    title: 'Model & Documentation Limitations',
    summary:
      'Mechanical STL preview only — no electronics, safety certifications, or load ratings implied.',
    specs: [
      { label: 'Electronics', value: 'Not in STL' },
      { label: 'Certifications', value: 'None Claimed' },
    ],
    paragraphs: [
      'This interactive viewer displays unmodified binary STL geometry only. It does not simulate validated motor torque, structural loads, filtration/sorting accuracy, or electrical safety compliance.',
    ],
  },
  soc2: {
    id: 'soc2',
    kicker: '03 · MATERIALS STATUS',
    title: 'Materials Not Specified in Repository',
    summary:
      'The STL files define geometry only; surface finishes in the 3D viewer are visual distinctions, not verified material specifications.',
    specs: [
      { label: 'Frame Material', value: 'Unspecified' },
      { label: 'Panel Thickness', value: '6.50 mm' },
    ],
    paragraphs: [
      'Colors and translucency applied to panels, frame tiers, gears, and bins in Three.js are strictly for visual readability during CAD inspection.',
    ],
  },
  status: {
    id: 'status',
    kicker: '05 · FOUR SECTOR BINS',
    title: 'Four Identical Sector Bins (bin_x4.stl)',
    summary:
      'Confirmed count is 4 sector bins on the Ø184 mm circular platform, each spanning 84.00°.',
    specs: [
      { label: 'Bin Count', value: '4 Bins' },
      { label: 'Arc Span', value: '84.00° / Bin' },
    ],
    paragraphs: [
      'Generic labels: Bin 1 (0°), Bin 2 (90°), Bin 3 (180°), and Bin 4 (270°). Geometry is identical across all four bin_x4.stl instances; final waste categories are to be confirmed.',
    ],
  },
};
