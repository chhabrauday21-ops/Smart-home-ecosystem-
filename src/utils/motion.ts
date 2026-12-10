import { useSyncExternalStore } from 'react';
import type { Transition } from 'motion/react';

/**
 * Calibrated Strata cubic-bezier curves matching CSS tokens in src/styles/tokens.css
 */
export const STRATA_EASE_ENTER: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const STRATA_EASE_STATE: [number, number, number, number] = [0.2, 0, 0, 1];
export const STRATA_EASE_EXIT: [number, number, number, number] = [0.3, 0, 1, 1];

export const STRATA_TRANSITION_ENTER: Transition = {
  duration: 0.42,
  ease: STRATA_EASE_ENTER,
};

export const STRATA_TRANSITION_STATE: Transition = {
  duration: 0.16,
  ease: STRATA_EASE_STATE,
};

export const STRATA_TRANSITION_LAYOUT: Transition = {
  duration: 0.24,
  ease: STRATA_EASE_ENTER,
};

export const STRATA_VIEWPORT = {
  once: true,
  amount: 0.14 as const,
};

function createMediaQueryStore(query: string) {
  let mq: MediaQueryList | null = null;
  const listeners = new Set<() => void>();

  const ensureMq = () => {
    if (typeof window === 'undefined') return null;
    if (!mq) {
      mq = window.matchMedia(query);
    }
    return mq;
  };

  const handleChange = () => {
    listeners.forEach((cb) => cb());
  };

  return {
    subscribe: (listener: () => void) => {
      const list = ensureMq();
      if (!list) return () => {};
      if (listeners.size === 0) {
        list.addEventListener('change', handleChange);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          list.removeEventListener('change', handleChange);
        }
      };
    },
    getSnapshot: () => ensureMq()?.matches ?? false,
    getServerSnapshot: () => false,
  };
}

const mobileViewportStore = createMediaQueryStore('(max-width: 767px)');
const reducedMotionStore = createMediaQueryStore('(prefers-reduced-motion: reduce)');

/**
 * Shared subscription detecting whether the viewport is mobile (< 768px)
 * so all motion primitives share a single MediaQueryList listener.
 */
export function useIsMobileViewport(): boolean {
  return useSyncExternalStore(
    mobileViewportStore.subscribe,
    mobileViewportStore.getSnapshot,
    mobileViewportStore.getServerSnapshot,
  );
}

/**
 * Shared subscription detecting prefers-reduced-motion across components.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    reducedMotionStore.subscribe,
    reducedMotionStore.getSnapshot,
    reducedMotionStore.getServerSnapshot,
  );
}

/**
 * Returns 'auto' when the user prefers reduced motion, otherwise 'smooth'.
 */
export function getScrollBehavior(): ScrollBehavior {
  if (typeof window === 'undefined') return 'auto';
  return reducedMotionStore.getSnapshot() ? 'auto' : 'smooth';
}
