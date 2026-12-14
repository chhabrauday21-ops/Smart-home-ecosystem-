import { useCallback, useEffect, useRef, useState } from 'react';
import { ProductMode } from '../context/ProductModeContext';
import {
  AirPurifierNavSectionId,
  NavSectionId,
  WasteSorterNavSectionId,
} from '../types/strata';

const WASTE_SORTER_SECTIONS: ReadonlyArray<WasteSorterNavSectionId> = [
  'hero',
  'engineering-design',
  'sensor-hub',
  'carousel-showcase',
  'operating-cycle',
  'specifications',
];

const AIR_PURIFIER_SECTIONS: ReadonlyArray<AirPurifierNavSectionId> = [
  'ap-overview',
  'ap-product-design',
  'ap-technology',
  'ap-working-process',
  'ap-specifications',
];

export function useActiveSection(
  productMode: ProductMode,
  initialWasteSection: WasteSorterNavSectionId = 'hero'
) {
  const [activeSection, setActiveSection] = useState<NavSectionId>(initialWasteSection);
  const [activeAirSection, setActiveAirSection] =
    useState<AirPurifierNavSectionId>('ap-overview');

  const wsRatiosRef = useRef<Map<WasteSorterNavSectionId, number>>(new Map());
  const apRatiosRef = useRef<Map<AirPurifierNavSectionId, number>>(new Map());

  const resolveFromViewport = useCallback((): WasteSorterNavSectionId => {
    let bestId: WasteSorterNavSectionId = 'hero';
    let bestRatio = -1;

    wsRatiosRef.current.forEach((ratio, id) => {
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestId = id;
      }
    });

    if (bestRatio > 0) {
      return bestId;
    }

    const viewportMid = window.innerHeight * 0.35;
    let closestId: WasteSorterNavSectionId = 'hero';
    let closestDistance = Infinity;
    for (const id of WASTE_SORTER_SECTIONS) {
      const el = document.querySelector(`main [data-product="waste-sorter"] #${id}`);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const center = rect.top + rect.height / 2;
      const dist = Math.abs(center - viewportMid);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestId = id;
      }
    }
    return closestId;
  }, []);

  const syncToVisibleSection = useCallback(() => {
    if (productMode === 'waste-sorter') {
      setActiveSection(resolveFromViewport());
    }
  }, [productMode, resolveFromViewport]);

  // Observe Waste Sorter sections only once the container is mounted AND visible (not hidden during transition)
  useEffect(() => {
    if (productMode !== 'waste-sorter') return;
    wsRatiosRef.current.clear();

    let observer: IntersectionObserver | null = null;
    let pollTimer: number | null = null;
    let attempts = 0;

    const attach = () => {
      const scope = document.querySelector<HTMLElement>('main [data-product="waste-sorter"]');
      if (!scope || scope.hasAttribute('hidden')) {
        if (attempts < 20) {
          attempts += 1;
          pollTimer = window.setTimeout(attach, 60);
        }
        return;
      }

      const elements = WASTE_SORTER_SECTIONS.map((id) =>
        scope.querySelector<HTMLElement>(`#${id}`)
      ).filter((el): el is HTMLElement => Boolean(el));
      if (elements.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const id = entry.target.id as WasteSorterNavSectionId;
            wsRatiosRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
          });

          let bestId: WasteSorterNavSectionId | null = null;
          let bestRatio = 0;
          wsRatiosRef.current.forEach((ratio, id) => {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          });

          if (bestId) {
            setActiveSection(bestId);
          }
        },
        { rootMargin: '-18% 0px -48% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75] }
      );

      elements.forEach((el) => observer?.observe(el));
    };

    attach();

    return () => {
      if (pollTimer !== null) window.clearTimeout(pollTimer);
      observer?.disconnect();
    };
  }, [productMode]);

  // Observe Air Purifier sections only once the container is mounted AND visible
  useEffect(() => {
    if (productMode !== 'air-purifier') {
      setActiveAirSection('ap-overview');
      return;
    }
    apRatiosRef.current.clear();

    let observer: IntersectionObserver | null = null;
    let pollTimer: number | null = null;
    let attempts = 0;

    const attach = () => {
      const scope = document.querySelector<HTMLElement>('main [data-product="air-purifier"]');
      if (!scope || scope.hasAttribute('hidden')) {
        if (attempts < 20) {
          attempts += 1;
          pollTimer = window.setTimeout(attach, 60);
        }
        return;
      }

      const elements = AIR_PURIFIER_SECTIONS.map((id) =>
        scope.querySelector<HTMLElement>(`#${id}`)
      ).filter((el): el is HTMLElement => Boolean(el));
      if (elements.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const id = entry.target.id as AirPurifierNavSectionId;
            apRatiosRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
          });

          let bestId: AirPurifierNavSectionId | null = null;
          let bestRatio = 0;
          apRatiosRef.current.forEach((ratio, id) => {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          });

          if (bestId) {
            setActiveAirSection(bestId);
          }
        },
        { rootMargin: '-18% 0px -48% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75] }
      );

      elements.forEach((el) => observer?.observe(el));
    };

    attach();

    return () => {
      if (pollTimer !== null) window.clearTimeout(pollTimer);
      observer?.disconnect();
    };
  }, [productMode]);

  return {
    activeSection,
    setActiveSection,
    activeAirSection,
    setActiveAirSection,
    syncToVisibleSection,
  };
}
