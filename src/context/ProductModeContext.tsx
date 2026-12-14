import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import {
  applyProductTheme,
  isProductMode,
  persistProductMode,
  PRODUCT_MODE_STORAGE_KEY,
  PRODUCT_THEMES,
  ProductMode,
  ProductThemeDefinition,
  readStoredProductMode,
} from '../theme/productThemes';

export type { ProductMode };

interface ProductModeContextValue {
  productMode: ProductMode;
  theme: ProductThemeDefinition;
  setProductMode: (mode: ProductMode) => void;
  toggleProductMode: () => void;
}

const ProductModeContext = createContext<ProductModeContextValue | undefined>(undefined);

export const ProductModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [productMode, setProductModeState] = useState<ProductMode>(readStoredProductMode);

  useLayoutEffect(() => {
    applyProductTheme(productMode);
    persistProductMode(productMode);
  }, [productMode]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PRODUCT_MODE_STORAGE_KEY && isProductMode(event.newValue)) {
        setProductModeState(event.newValue);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setProductMode = useCallback((nextMode: ProductMode) => {
    setProductModeState((prev) => {
      if (prev === nextMode) return prev;
      return nextMode;
    });
  }, []);

  const toggleProductMode = useCallback(() => {
    setProductModeState((prev) =>
      prev === 'waste-sorter' ? 'air-purifier' : 'waste-sorter'
    );
  }, []);

  const value = useMemo<ProductModeContextValue>(
    () => ({
      productMode,
      theme: PRODUCT_THEMES[productMode],
      setProductMode,
      toggleProductMode,
    }),
    [productMode, setProductMode, toggleProductMode]
  );

  return (
    <ProductModeContext.Provider value={value}>
      {children}
    </ProductModeContext.Provider>
  );
};

export function useProductMode(): ProductModeContextValue {
  const ctx = useContext(ProductModeContext);
  if (!ctx) {
    throw new Error('useProductMode must be used inside ProductModeProvider.');
  }
  return ctx;
}
