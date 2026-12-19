import {
  AirPurifierNavSectionId,
  NavItem,
  WasteSorterNavSectionId,
} from '../types/strata';

export type WasteSorterNavItem = NavItem<WasteSorterNavSectionId>;
export type AirPurifierNavItem = NavItem<AirPurifierNavSectionId>;

/**
 * Product-specific navigation for Waste Sorter (WS-01A).
 * Every destination maps strictly to an existing section inside [data-product="waste-sorter"].
 */
export const WASTE_SORTER_NAV_ITEMS: ReadonlyArray<WasteSorterNavItem> = [
  { id: 'hero', label: 'Overview', href: '#hero' },
  { id: 'engineering-design', label: 'Engineering', href: '#engineering-design' },
  { id: 'component-library', label: 'CAD Library', href: '#component-library' },
  { id: 'engineering-docs', label: 'Documentation', href: '#engineering-docs' },
  { id: 'operating-cycle', label: 'Process', href: '#operating-cycle' },
  { id: 'specifications', label: 'Specs', href: '#specifications' },
];

/** Backward-compatible export for any existing references. */
export const NAV_ITEMS = WASTE_SORTER_NAV_ITEMS;

/**
 * Product-specific navigation for Air Purifier (AeroSentinel blueprint).
 * Every destination maps strictly to an isolated section inside [data-product="air-purifier"].
 */
export const AIR_PURIFIER_NAV_ITEMS: ReadonlyArray<AirPurifierNavItem> = [
  { id: 'ap-overview', label: 'Overview', href: '#ap-overview' },
  { id: 'ap-architecture', label: 'Design & 3D', href: '#ap-architecture' },
  { id: 'ap-filtration', label: 'Filtration & Flow', href: '#ap-filtration' },
  { id: 'ap-electronics', label: 'Electronics', href: '#ap-electronics' },
  { id: 'ap-specifications', label: 'Specs', href: '#ap-specifications' },
];

const WASTE_SORTER_ID_SET = new Set<string>(WASTE_SORTER_NAV_ITEMS.map((item) => item.id));
const AIR_PURIFIER_ID_SET = new Set<string>(AIR_PURIFIER_NAV_ITEMS.map((item) => item.id));

export function isWasteSorterNavId(id: string): id is WasteSorterNavSectionId {
  return WASTE_SORTER_ID_SET.has(id);
}

export function isAirPurifierNavId(id: string): id is AirPurifierNavSectionId {
  return AIR_PURIFIER_ID_SET.has(id);
}

/**
 * Safely scroll to an element ONLY if it exists inside the specified product container.
 * Guarantees Waste Sorter links can never scroll to Air Purifier sections and vice versa.
 */
export function scrollToProductSection(
  productMode: 'waste-sorter' | 'air-purifier',
  sectionId: string,
  behavior: ScrollBehavior
): boolean {
  if (typeof document === 'undefined') return false;
  const scope = document.querySelector(`[data-product="${productMode}"] main, main [data-product="${productMode}"]`);
  const target = scope?.querySelector(`#${CSS.escape(sectionId)}`) ?? null;
  if (!target) return false;
  target.scrollIntoView({ behavior, block: 'start' });
  return true;
}
