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
  { id: 'sensor-hub', label: 'Detection System', href: '#sensor-hub' },
  { id: 'carousel-showcase', label: 'Sorting Mechanism', href: '#carousel-showcase' },
  { id: 'operating-cycle', label: 'Working Process', href: '#operating-cycle' },
  { id: 'specifications', label: 'Specifications', href: '#specifications' },
];

/** Backward-compatible export for any existing references. */
export const NAV_ITEMS = WASTE_SORTER_NAV_ITEMS;

/**
 * Product-specific navigation for Air Purifier.
 * Every destination maps strictly to an isolated placeholder section inside [data-product="air-purifier"].
 */
export const AIR_PURIFIER_NAV_ITEMS: ReadonlyArray<AirPurifierNavItem> = [
  { id: 'ap-overview', label: 'Overview', href: '#ap-overview' },
  { id: 'ap-product-design', label: 'Product Design', href: '#ap-product-design' },
  { id: 'ap-technology', label: 'Technology', href: '#ap-technology' },
  { id: 'ap-working-process', label: 'Working Process', href: '#ap-working-process' },
  { id: 'ap-specifications', label: 'Specifications', href: '#ap-specifications' },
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
