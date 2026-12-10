import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  STRATA_EASE_ENTER,
  STRATA_VIEWPORT,
  useIsMobileViewport,
  usePrefersReducedMotion,
} from '../../utils/motion';

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  scaleFrom?: number;
  immediate?: boolean;
}

/**
 * Subtle, compositor-only scroll-triggered reveal wrapper.
 * On mobile viewports (<768px), suppresses vertical travel and scale to keep scrolling crisp.
 */
export const RevealBlock: React.FC<RevealBlockProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 14,
  scaleFrom,
  immediate = false,
}) => {
  const isMobile = useIsMobileViewport();
  const offset = isMobile ? 0 : yOffset;
  const initialScale = isMobile ? undefined : scaleFrom;
  const duration = isMobile ? 0.24 : 0.46;
  const effectiveDelay = isMobile ? Math.min(delay * 0.6, 0.1) : delay;

  const initialState = {
    opacity: 0,
    y: offset,
    ...(initialScale !== undefined ? { scale: initialScale } : {}),
  };

  const targetState = {
    opacity: 1,
    y: 0,
    ...(initialScale !== undefined ? { scale: 1 } : {}),
  };

  if (immediate) {
    return (
      <motion.div
        initial={initialState}
        animate={targetState}
        transition={{ duration, delay: effectiveDelay, ease: STRATA_EASE_ENTER }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initialState}
      whileInView={targetState}
      viewport={STRATA_VIEWPORT}
      transition={{ duration, delay: effectiveDelay, ease: STRATA_EASE_ENTER }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface HeadingRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Animates section and card headings smoothly into position once when entering the viewport.
 */
export const HeadingReveal: React.FC<HeadingRevealProps> = ({
  children,
  className = '',
  delay = 0.05,
  yOffset = 10,
}) => {
  const isMobile = useIsMobileViewport();
  const offset = isMobile ? 4 : yOffset;
  const duration = isMobile ? 0.24 : 0.42;
  const effectiveDelay = isMobile ? Math.min(delay, 0.04) : delay;

  return (
    <motion.div
      initial={{ opacity: 0, y: offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={STRATA_VIEWPORT}
      transition={{ duration, delay: effectiveDelay, ease: STRATA_EASE_ENTER }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ImageRevealFrameProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Controlled scale + opacity reveal wrapper for feature and stage imagery.
 */
export const ImageRevealFrame: React.FC<ImageRevealFrameProps> = ({
  children,
  className = '',
  delay = 0.08,
}) => {
  const isMobile = useIsMobileViewport();

  return (
    <motion.div
      initial={{ opacity: 0, scale: isMobile ? 1 : 1.05 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={STRATA_VIEWPORT}
      transition={{
        duration: isMobile ? 0.28 : 0.62,
        delay: isMobile ? 0.03 : delay,
        ease: STRATA_EASE_ENTER,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedStatValueProps {
  value: string;
  className?: string;
  durationMs?: number;
  delayMs?: number;
  skipAnimation?: boolean;
  onFirstReveal?: () => void;
}

function parseNumericToken(raw: string): {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
} | null {
  const match = raw.match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const target = Number.parseFloat(match[2]);
  if (!Number.isFinite(target)) return null;
  const dotIdx = match[2].indexOf('.');
  const decimals = dotIdx >= 0 ? match[2].length - dotIdx - 1 : 0;
  return {
    prefix: match[1],
    target,
    decimals,
    suffix: match[3],
  };
}

/**
 * Animates statistical readouts cleanly from 0 on first IntersectionObserver entry.
 * Disconnected immediately after triggering once; skips animation under reduced motion.
 */
export const AnimatedStatValue: React.FC<AnimatedStatValueProps> = ({
  value,
  className = '',
  durationMs = 740,
  delayMs = 0,
  skipAnimation = false,
  onFirstReveal,
}) => {
  const isMobile = useIsMobileViewport();
  const prefersReducedMotion = usePrefersReducedMotion();
  const parsed = parseNumericToken(value);

  const shouldBypass = skipAnimation || prefersReducedMotion || !parsed;
  const [displayText, setDisplayText] = useState<string>(() => {
    if (shouldBypass || !parsed) return value;
    return `${parsed.prefix}${(0).toFixed(parsed.decimals)}${parsed.suffix}`;
  });

  const hostRef = useRef<HTMLSpanElement | null>(null);
  const triggeredRef = useRef(false);
  const onFirstRevealRef = useRef(onFirstReveal);
  onFirstRevealRef.current = onFirstReveal;

  useEffect(() => {
    if (shouldBypass || !parsed) {
      setDisplayText(value);
      return;
    }

    if (triggeredRef.current) {
      setDisplayText(value);
      return;
    }

    const el = hostRef.current;
    if (!el) return;

    let rafId = 0;
    let delayTimer = 0;
    let cancelled = false;

    const startCount = () => {
      if (triggeredRef.current || cancelled) return;
      triggeredRef.current = true;
      onFirstRevealRef.current?.();

      const totalDuration = isMobile ? Math.min(durationMs, 380) : durationMs;
      const startRun = () => {
        const startTime = performance.now();
        const tick = (now: number) => {
          if (cancelled) return;
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / totalDuration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = parsed.target * eased;
          setDisplayText(`${parsed.prefix}${current.toFixed(parsed.decimals)}${parsed.suffix}`);
          if (t < 1) {
            rafId = requestAnimationFrame(tick);
          } else {
            setDisplayText(value);
          }
        };
        rafId = requestAnimationFrame(tick);
      };

      const effectiveDelay = isMobile ? Math.min(delayMs, 60) : delayMs;
      if (effectiveDelay > 0) {
        delayTimer = window.setTimeout(startRun, effectiveDelay);
      } else {
        startRun();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          observer.disconnect();
          startCount();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (delayTimer) window.clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, shouldBypass, isMobile, durationMs, delayMs]);

  return (
    <span ref={hostRef} className={className} aria-label={value}>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
};
