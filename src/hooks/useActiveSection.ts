import { useCallback, useEffect, useRef, useState } from 'react';
import { NavSectionId, ScrollSectionId } from '../types/strata';

const SCROLL_SECTIONS: ScrollSectionId[] = ['architecture', 'platform', 'telemetry'];

export function useActiveSection(initialSection: NavSectionId = 'architecture') {
  const [activeSection, setActiveSection] = useState<NavSectionId>(initialSection);
  const ratiosRef = useRef<Map<ScrollSectionId, number>>(new Map());

  const resolveFromViewport = useCallback((): ScrollSectionId => {
    let bestId: ScrollSectionId = 'architecture';
    let bestRatio = -1;

    ratiosRef.current.forEach((ratio, id) => {
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestId = id;
      }
    });

    if (bestRatio > 0) {
      return bestId;
    }

    const viewportMid = window.innerHeight * 0.4;
    let closestId: ScrollSectionId = 'architecture';
    let closestDistance = Infinity;
    for (const id of SCROLL_SECTIONS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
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
    setActiveSection(resolveFromViewport());
  }, [resolveFromViewport]);

  useEffect(() => {
    const elements = SCROLL_SECTIONS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id as ScrollSectionId;
          ratiosRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId: ScrollSectionId | null = null;
        let bestRatio = 0;
        ratiosRef.current.forEach((ratio, id) => {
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

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return { activeSection, setActiveSection, syncToVisibleSection };
}
