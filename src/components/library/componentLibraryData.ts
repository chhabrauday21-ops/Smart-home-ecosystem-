import {
  STL_MODEL_MANIFEST,
  StlPartConfig,
  WasteSorterSubsystemId,
} from '../../config/stlModels';

export type ComponentLibraryCategoryId =
  | 'structural-frame'
  | 'enclosure-panels'
  | 'carousel-assembly'
  | 'central-shaft'
  | 'gear-transmission'
  | 'hopper-trapdoor'
  | 'linkage-pivot';

export interface ComponentLibraryCategoryDef {
  id: ComponentLibraryCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const COMPONENT_LIBRARY_CATEGORIES: readonly ComponentLibraryCategoryDef[] = [
  {
    id: 'structural-frame',
    label: 'Structural Frame',
    shortLabel: 'Frame',
    description: 'Hexagonal base, connector ring, upper rim, and 18 × Ø10 mm corner structural rods.',
  },
  {
    id: 'enclosure-panels',
    label: 'Enclosure Panels',
    shortLabel: 'Panels',
    description: '12 hexagonal enclosure panels (3 fixed lower, 3 lower doors, 6 upper; 6.50 mm thick).',
  },
  {
    id: 'carousel-assembly',
    label: 'Carousel Assembly',
    shortLabel: 'Carousel',
    description: 'Circular Ø184.00 mm rotating platform and four identical 84° sector bins (bin_x4.stl).',
  },
  {
    id: 'central-shaft',
    label: 'Central Shaft',
    shortLabel: 'Shaft',
    description: 'Three-piece Ø16.00 mm vertical central shaft stack including the Ø39.00 mm driven gear flange.',
  },
  {
    id: 'gear-transmission',
    label: 'Gear Transmission',
    shortLabel: 'Gears',
    description: 'Top-mounted gear tray, motor pinion, and dual-stage compound gears A & B.',
  },
  {
    id: 'hopper-trapdoor',
    label: 'Hopper and Trapdoor',
    shortLabel: 'Hopper',
    description: 'Upper waste intake chute (Hopper.stl) and bottom hinged trapdoor (_trapdoor.stl).',
  },
  {
    id: 'linkage-pivot',
    label: 'Linkage and Pivot Components',
    shortLabel: 'Linkage & Pivot',
    description: 'Trapdoor link bar, 3 mm hinge pin, and unidentified center pivot pin.',
  },
] as const;

export interface CadLibraryEntry {
  /** Exact unique STL filename inside public/models/. */
  file: string;
  /** Primary instance ID inside the live 3D viewer for highlighting/isolation. */
  primaryPartId: string;
  /** Clean component name derived strictly from verified STL manifest. */
  name: string;
  /** Requested 7-category grouping. */
  category: ComponentLibraryCategoryId;
  /** Underlying subsystem key in stlModels.ts. */
  subsystem: WasteSorterSubsystemId;
  /** Human-readable mechanical subsystem label. */
  subsystemLabel: string;
  /** Exact instance count in the 50-instance assembled model. */
  instanceCount: number;
  /** Verified bounding-box text from repository CAD analysis. */
  verifiedDims: string;
  /** Parsed numeric max dimension fallback (mm) for sorting before STL loads. */
  fallbackMaxDimMm: number;
  /** Verification status strictly reflecting CAD evidence. */
  status: 'VERIFIED CAD' | 'UNIDENTIFIED ROLE';
  /** Verified geometric note (no invented specs). */
  notes: string;
  /** Missing/unverified engineering details explicitly flagged. */
  unknownNotes: string;
  /** Representative STL part config for offscreen 3D thumbnail rendering. */
  partConfig: StlPartConfig;
}

const FILE_CATEGORY_MAP: Record<string, ComponentLibraryCategoryId> = {
  'base.stl': 'structural-frame',
  'connector_ring.stl': 'structural-frame',
  'rim_with_gearbox_and_hopper_hooks.stl': 'structural-frame',
  'rod_bottom_A_x6.stl': 'structural-frame',
  'rod_bottom_B_x6.stl': 'structural-frame',
  'rod_top_x6.stl': 'structural-frame',
  'panel_bottom_FIXED_x3.stl': 'enclosure-panels',
  'panel_bottom_DOOR_x3.stl': 'enclosure-panels',
  'panel_top_x6.stl': 'enclosure-panels',
  'platform.stl': 'carousel-assembly',
  'bin_x4.stl': 'carousel-assembly',
  'center_rod_1.stl': 'central-shaft',
  'center_rod_2.stl': 'central-shaft',
  'center_rod_3_gear.stl': 'central-shaft',
  'gear_tray.stl': 'gear-transmission',
  'motor_pinion.stl': 'gear-transmission',
  'compound_gear_A.stl': 'gear-transmission',
  'compound_gear_B.stl': 'gear-transmission',
  'Hopper.stl': 'hopper-trapdoor',
  '_trapdoor.stl': 'hopper-trapdoor',
  'link_bar.stl': 'linkage-pivot',
  'hinge_pin 3mm.stl': 'linkage-pivot',
  'pivot_pin.stl': 'linkage-pivot',
};

const FILE_CLEAN_NAME_MAP: Record<string, string> = {
  'base.stl': 'Hexagonal Base',
  'connector_ring.stl': 'Connector Ring',
  'rim_with_gearbox_and_hopper_hooks.stl': 'Upper Rim (Gearbox & Hopper Hooks)',
  'rod_bottom_A_x6.stl': 'Lower Corner Rod A',
  'rod_bottom_B_x6.stl': 'Lower Corner Rod B',
  'rod_top_x6.stl': 'Upper Corner Rod',
  'panel_bottom_FIXED_x3.stl': 'Lower Fixed Enclosure Panel',
  'panel_bottom_DOOR_x3.stl': 'Lower Door Enclosure Panel',
  'panel_top_x6.stl': 'Upper Enclosure Panel',
  'platform.stl': 'Circular Rotating Platform',
  'bin_x4.stl': 'Sector Collection Bin (Bin 1–Bin 4)',
  'center_rod_1.stl': 'Central Shaft Segment 1 (Lower)',
  'center_rod_2.stl': 'Central Shaft Segment 2 (Middle)',
  'center_rod_3_gear.stl': 'Central Shaft Segment 3 + Driven Gear',
  'gear_tray.stl': 'Top Gearbox Tray',
  'motor_pinion.stl': 'Motor Pinion Gear',
  'compound_gear_A.stl': 'Compound Gear A',
  'compound_gear_B.stl': 'Compound Gear B',
  'Hopper.stl': 'Upper Input Hopper',
  '_trapdoor.stl': 'Hinged Trapdoor',
  'link_bar.stl': 'Trapdoor Link Bar',
  'hinge_pin 3mm.stl': 'Hinge Pin (3 mm)',
  'pivot_pin.stl': 'Pivot Pin (Unidentified Role)',
};

const SUBSYSTEM_LABEL_MAP: Record<WasteSorterSubsystemId, string> = {
  frame: 'Hexagonal Frame & Enclosure',
  rods_panels: 'Structural Rods & Panels',
  hopper: 'Hopper & Trapdoor',
  carousel: 'Carousel Platform & Four Bins',
  shaft: 'Central Shaft Assembly',
  gearbox: 'Top-Mounted Gear Train',
  linkage: 'Linkage & Hinge Components',
  unidentified: 'Unidentified Role',
};

function parseMaxDimFallback(dimsText: string): number {
  const matches = dimsText.match(/\d+(\.\d+)?/g);
  if (!matches) return 0;
  let max = 0;
  for (const token of matches) {
    const val = Number(token);
    if (Number.isFinite(val) && val > max) max = val;
  }
  return max;
}

/**
 * Exactly the 23 unique individual STL part files from the original repository,
 * preserving verified dimensions, instance counts, and honest unverified notes.
 */
export const CAD_COMPONENT_LIBRARY: readonly CadLibraryEntry[] = (() => {
  const parts = STL_MODEL_MANIFEST['waste-sorter'].parts;
  const counts = new Map<string, number>();
  const firstPartByFile = new Map<string, StlPartConfig>();

  for (const p of parts) {
    counts.set(p.file, (counts.get(p.file) ?? 0) + 1);
    if (!firstPartByFile.has(p.file)) {
      firstPartByFile.set(p.file, p);
    }
  }

  const entries: CadLibraryEntry[] = [];
  for (const [file, partConfig] of firstPartByFile.entries()) {
    const category = FILE_CATEGORY_MAP[file] ?? 'structural-frame';
    const subsystem = partConfig.subsystem ?? 'frame';
    entries.push({
      file,
      primaryPartId: partConfig.id,
      name: FILE_CLEAN_NAME_MAP[file] ?? partConfig.label,
      category,
      subsystem,
      subsystemLabel: SUBSYSTEM_LABEL_MAP[subsystem],
      instanceCount: counts.get(file) ?? 1,
      verifiedDims: partConfig.verifiedDims ?? 'Measured from STL mesh',
      fallbackMaxDimMm: parseMaxDimFallback(partConfig.verifiedDims ?? ''),
      status: partConfig.status === 'UNIDENTIFIED ROLE' ? 'UNIDENTIFIED ROLE' : 'VERIFIED CAD',
      notes: partConfig.notes ?? 'Verified geometry from original repository STL.',
      unknownNotes:
        partConfig.unknownNotes ?? 'Material, tolerances, and hardware details not specified in supplied CAD files.',
      partConfig,
    });
  }

  return entries;
})();
