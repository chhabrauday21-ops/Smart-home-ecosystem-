import { WasteSorterSubsystemId } from '../../config/stlModels';
import { StlCameraPreset } from './WasteSorterStlCanvas';

export interface TourStopDef {
  id: string;
  step: number;
  title: string;
  cameraPreset: StlCameraPreset;
  /** Specific STL part ID to highlight & optionally focus. */
  highlightPartId: string | null;
  /** Optional subsystem isolation or emphasis during this stop. */
  subsystemFocus?: WasteSorterSubsystemId | null;
  /** Optional explode level (0..1) to reveal internal geometry cleanly. */
  explodeAmount: number;
  /** Verified STL filenames & dimensions strictly from repository inspection. */
  verifiedLabel: string;
  verifiedDims: string;
  /** Apparent mechanical purpose clearly marked as interpretation vs verified fact. */
  apparentPurpose: string;
  interpretationNote: string;
}

export const WASTE_SORTER_TOUR_STOPS: readonly TourStopDef[] = [
  {
    id: 'enclosure',
    step: 1,
    title: 'Overall hexagonal enclosure',
    cameraPreset: 'iso',
    highlightPartId: null,
    subsystemFocus: null,
    explodeAmount: 0,
    verifiedLabel: 'Complete Hexagonal Assembly (24 STL files · 50 instances)',
    verifiedDims: '450.00 mm (Z height) × 250.00 mm (X) × 216.51 mm (Y)',
    apparentPurpose:
      'Encloses the sorting bay, rotating carousel, and upper intake/drive volume within a compact hexagonal footprint.',
    interpretationNote:
      'Interpretation: Hexagonal geometry appears intended to align six structural corner rods and panels around a circular Ø184 mm carousel. No wall-thickness or load-rating specs exist in the STL repo.',
  },
  {
    id: 'hopper',
    step: 2,
    title: 'Hopper and waste input',
    cameraPreset: 'front',
    highlightPartId: 'Hopper',
    subsystemFocus: null,
    explodeAmount: 0.12,
    verifiedLabel: 'Hopper.stl',
    verifiedDims: '143.58 × 70.54 × 126.50 mm (Z = 315.50–442.00 mm)',
    apparentPurpose:
      'Funnel-like upper chute positioned directly over the trapdoor opening to guide dropped items inward.',
    interpretationNote:
      'Interpretation: The recessed upper bay likely accommodates inspection hardware, though no camera, moisture probe, metal sensor, or mounting brackets are present in the STL files.',
  },
  {
    id: 'trapdoor',
    step: 3,
    title: 'Trapdoor mechanism',
    cameraPreset: 'right',
    highlightPartId: '_trapdoor',
    subsystemFocus: null,
    explodeAmount: 0.22,
    verifiedLabel: '_trapdoor.stl + hinge_pin 3mm.stl + link_bar.stl',
    verifiedDims: 'Trapdoor: 82.45 × 50.38 × 22.23 mm · Pin: 3.00 × 49.00 × 3.00 mm',
    apparentPurpose:
      'Hinged release flap beneath Hopper.stl paired with a tilted link bar (link_bar.stl) and 3 mm pivot pin.',
    interpretationNote:
      'Interpretation: Geometry strongly suggests servo-driven actuation via the clevis tab, but no servo model, horn, torque rating, or opening angle limit is confirmed in the repository.',
  },
  {
    id: 'frame_panels',
    step: 4,
    title: 'Structural frame and panels',
    cameraPreset: 'rear',
    highlightPartId: 'connector_ring',
    subsystemFocus: null,
    explodeAmount: 0.55,
    verifiedLabel: 'base.stl, connector_ring.stl, rim_with_gearbox_and_hopper_hooks.stl, 18 rods, 12 panels',
    verifiedDims: 'Rods: Ø10.00 mm (×18) · Panels: 6.50 mm thick (×12)',
    apparentPurpose:
      'Three hexagonal frame tiers tied together by corner rods and enclosed by removable/fixed side panels.',
    interpretationNote:
      'Interpretation: Three lower panels are named DOOR and three FIXED in filenames, suggesting bin-access doors, though panel material, hinges, latches, and screws are absent from the STL repo.',
  },
  {
    id: 'carousel',
    step: 5,
    title: 'Four-bin carousel',
    cameraPreset: 'left',
    highlightPartId: 'platform',
    subsystemFocus: 'carousel',
    explodeAmount: 0.28,
    verifiedLabel: 'platform.stl + bin_x4.stl (×4 identical instances)',
    verifiedDims: 'Platform: Ø184.00 × 24.60 mm · Bins: 53.91 × 104.38 × 255.00 mm (84° span)',
    apparentPurpose:
      'Circular lower platform supporting four equal 84°-span sector bins positioned around the vertical center axis.',
    interpretationNote:
      'Interpretation: Indexed rotation aligns one sector bin beneath the Hopper.stl drop slot at a time. Waste category labels and motor indexing speed are user-configured assumptions.',
  },
  {
    id: 'shaft',
    step: 6,
    title: 'Central rotating shaft',
    cameraPreset: 'front',
    highlightPartId: 'center_rod_2',
    subsystemFocus: 'shaft',
    explodeAmount: 0.18,
    verifiedLabel: 'center_rod_1.stl + center_rod_2.stl + center_rod_3_gear.stl',
    verifiedDims: 'Ø16.00 mm shaft stack · Upper driven gear flange Ø39.00 mm',
    apparentPurpose:
      'Three-part concentric vertical shaft linking the top gear train down to the circular carousel platform.',
    interpretationNote:
      'Interpretation: Multi-part split likely aids fabrication or printing height limits. Coupling pins, bearings, bushings, and shaft material are absent from the STL files.',
  },
  {
    id: 'gearbox',
    step: 7,
    title: 'Top-mounted compound gear train',
    cameraPreset: 'gearbox',
    highlightPartId: 'compound_gear_A',
    subsystemFocus: null,
    explodeAmount: 0.18,
    verifiedLabel: 'gear_tray.stl, motor_pinion.stl, compound_gear_A.stl, compound_gear_B.stl',
    verifiedDims: 'Pinion Ø14.00 mm (Ø4 bore) · Gear A Ø20/29 mm · Gear B Ø21/36.25 mm',
    apparentPurpose:
      'Multi-stage reduction gear train mounted on gear_tray.stl meshing into the Ø39 mm flange on center_rod_3_gear.stl.',
    interpretationNote:
      'Interpretation: Compound stages suggest speed reduction / torque amplification, but exact tooth counts, gear ratio, module, motor model, RPM, and torque are unverified.',
  },
  {
    id: 'individual_components',
    step: 8,
    title: 'Individual mechanical components',
    cameraPreset: 'iso',
    highlightPartId: 'pivot_pin',
    subsystemFocus: null,
    explodeAmount: 0.88,
    verifiedLabel: 'All 23 unique part STLs (including pivot_pin.stl)',
    verifiedDims: 'pivot_pin.stl: 18.00 × 15.59 × 18.35 mm (Z = 6.15–24.50 mm)',
    apparentPurpose:
      'Full exploded view exposes every individual original STL part along CAD axes without inventing hardware.',
    interpretationNote:
      'Unconfirmed: pivot_pin.stl sits beneath platform.stl center, but its exact functional role and mating bearing or retainer are unidentified in the repository.',
  },
  {
    id: 'complete_system',
    step: 9,
    title: 'Complete assembled system',
    cameraPreset: 'fit',
    highlightPartId: null,
    subsystemFocus: null,
    explodeAmount: 0,
    verifiedLabel: 'Assembled Hexagonal Waste Separator System',
    verifiedDims: '450.00 × 250.00 × 216.51 mm · 27,960 individual tris',
    apparentPurpose:
      'Returned to exact original CAD assembly coordinates, ready for interactive simulation, exploded inspection, or measurement.',
    interpretationNote:
      'Note: All mechanical motions, sorting sequences, and conceptual sensors in this viewer are software simulations only — no real hardware specs are fabricated.',
  },
] as const;
