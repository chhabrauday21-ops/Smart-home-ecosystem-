export type ProductMode = 'waste-sorter' | 'air-purifier';

export interface ProductThemeDefinition {
  id: ProductMode;
  label: string;
  accentHex: string;
  secondaryHex: string;
  themeColor: string;
  documentTitle: string;
}

export const DEFAULT_PRODUCT_MODE: ProductMode = 'waste-sorter';
export const PRODUCT_MODE_STORAGE_KEY = 'autowaste-product-mode';
export const PRODUCT_THEME_ATTRIBUTE = 'data-product';

export const PRODUCT_THEMES: Readonly<Record<ProductMode, ProductThemeDefinition>> = {
  'waste-sorter': {
    id: 'waste-sorter',
    label: 'Waste Sorter',
    accentHex: '#46B980',
    secondaryHex: '#8B93A0',
    themeColor: '#08090D',
    documentTitle: 'Hexagonal Waste Separator System (WS-01A) — Autowaste Solutions Inc.',
  },
  'air-purifier': {
    id: 'air-purifier',
    label: 'Air Purifier',
    accentHex: '#389BFF',
    secondaryHex: '#22D3EE',
    themeColor: '#04070D',
    documentTitle: 'AEROVEX AP-01 — Smart Air Purifier Concept | Autowaste Solutions Inc.',
  },
};

export function isProductMode(value: unknown): value is ProductMode {
  return value === 'waste-sorter' || value === 'air-purifier';
}

export function readStoredProductMode(): ProductMode {
  if (typeof window === 'undefined') return DEFAULT_PRODUCT_MODE;
  try {
    const raw = window.localStorage.getItem(PRODUCT_MODE_STORAGE_KEY);
    if (isProductMode(raw)) {
      return raw;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return DEFAULT_PRODUCT_MODE;
}

export function persistProductMode(mode: ProductMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRODUCT_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function applyProductTheme(mode: ProductMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root.getAttribute(PRODUCT_THEME_ATTRIBUTE) !== mode) {
    root.setAttribute(PRODUCT_THEME_ATTRIBUTE, mode);
  }

  const theme = PRODUCT_THEMES[mode];
  document.title = theme.documentTitle;

  let metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (!metaThemeColor) {
    metaThemeColor = document.createElement('meta');
    metaThemeColor.setAttribute('name', 'theme-color');
    document.head.appendChild(metaThemeColor);
  }
  metaThemeColor.setAttribute('content', theme.themeColor);
}
