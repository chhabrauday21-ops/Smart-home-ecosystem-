import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Moon, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  AEROVEX_FAN_LEVELS,
  AEROVEX_OPERATING_MODES,
  AerovexOperatingModeId,
} from '../../data/airPurifierData';
import { usePrefersReducedMotion } from '../../utils/motion';

const MODE_ICON_MAP: Record<AerovexOperatingModeId, React.ReactNode> = {
  auto: <Sparkles size={14} strokeWidth={1.9} aria-hidden="true" />,
  sleep: <Moon size={14} strokeWidth={1.9} aria-hidden="true" />,
  manual: <SlidersHorizontal size={14} strokeWidth={1.9} aria-hidden="true" />,
};

interface AerovexControlPreviewProps {
  mode?: AerovexOperatingModeId;
  fanLevel?: 1 | 2 | 3;
  onSelectMode?: (mode: AerovexOperatingModeId) => void;
  onSelectFanLevel?: (level: 1 | 2 | 3) => void;
}

export const AerovexControlPreview: React.FC<AerovexControlPreviewProps> = ({
  mode: controlledMode,
  fanLevel: controlledFanLevel,
  onSelectMode,
  onSelectFanLevel,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [internalMode, setInternalMode] = useState<AerovexOperatingModeId>('auto');
  const [internalFanLevel, setInternalFanLevel] = useState<1 | 2 | 3>(2);

  const activeMode = controlledMode ?? internalMode;
  const fanLevel = controlledFanLevel ?? internalFanLevel;

  const selectedMode =
    AEROVEX_OPERATING_MODES.find((m) => m.id === activeMode) ??
    AEROVEX_OPERATING_MODES[0];

  const selectedFanMeta =
    AEROVEX_FAN_LEVELS.find((f) => f.level === fanLevel) ?? AEROVEX_FAN_LEVELS[1];

  const handleSelectMode = (modeId: AerovexOperatingModeId) => {
    if (onSelectMode) {
      onSelectMode(modeId);
    } else {
      setInternalMode(modeId);
      const next = AEROVEX_OPERATING_MODES.find((m) => m.id === modeId);
      if (next) {
        setInternalFanLevel(next.defaultFanLevel);
      }
    }
  };

  const handleSelectFan = (level: 1 | 2 | 3) => {
    if (onSelectFanLevel) {
      onSelectFanLevel(level);
    } else {
      setInternalMode('manual');
      setInternalFanLevel(level);
    }
  };

  const handleModeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = AEROVEX_OPERATING_MODES.findIndex((m) => m.id === activeMode);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = AEROVEX_OPERATING_MODES[(idx + 1) % AEROVEX_OPERATING_MODES.length];
      handleSelectMode(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev =
        AEROVEX_OPERATING_MODES[
          (idx - 1 + AEROVEX_OPERATING_MODES.length) % AEROVEX_OPERATING_MODES.length
        ];
      handleSelectMode(prev.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelectMode(AEROVEX_OPERATING_MODES[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelectMode(
        AEROVEX_OPERATING_MODES[AEROVEX_OPERATING_MODES.length - 1].id,
      );
    }
  };

  const handleFanKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(3, fanLevel + 1) as 1 | 2 | 3;
      handleSelectFan(next);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const prev = Math.max(1, fanLevel - 1) as 1 | 2 | 3;
      handleSelectFan(prev);
    }
  };

  return (
    <div className="air-panel air-panel-edge rounded-xl overflow-hidden flex flex-col justify-between h-full">
      <div
        aria-hidden="true"
        className="air-accent-rule absolute top-0 left-0 right-0 opacity-85"
      />

      <div className="px-unit-5 sm:px-unit-6 pt-unit-5 pb-unit-4 border-b border-[var(--ap-hairline)] flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <span className="font-mono text-[11px] air-gradient-accent block">
            ESP32 Outputs · Public OLED &amp; LED Bar
          </span>
          <h3 className="font-headline text-title-md text-primary-text">
            Dual-Fan PWM &amp; OLED Preview
          </h3>
        </div>
        <span className="font-mono text-[11px] text-secondary-text">
          Synced with 3D model
        </span>
      </div>

      <div className="p-unit-5 sm:p-unit-6 space-y-unit-5 flex-1 flex flex-col justify-between">
        <div className="rounded-lg border border-[var(--ap-hairline-strong)] bg-[#040810] p-unit-5 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.14),transparent_68%)]"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-[11px] text-secondary-text block">
                Public AQI Screen (Blueprint Ref: 32 - NORMAL)
              </span>
              <p className="font-headline text-headline-md text-[var(--ap-ice)] tracking-tight">
                {selectedMode.label}
              </p>
              <p className="font-mono text-[11px] text-[var(--ap-cyan)]">
                {selectedMode.fanBehavior} · {selectedFanMeta.pwmLabel}
              </p>
            </div>
            <div className="text-right space-y-1 shrink-0">
              <span className="font-mono text-[11px] text-secondary-text block">
                Fan 1 &amp; Fan 2
              </span>
              <p className="font-headline text-headline-md text-primary-text tabular-nums">
                {fanLevel}
                <span className="text-secondary-text text-title-md font-normal">
                  {' '}
                  / 3
                </span>
              </p>
            </div>
          </div>

          <div
            className="relative mt-unit-5 grid grid-cols-3 gap-2"
            aria-hidden="true"
          >
            {AEROVEX_FAN_LEVELS.map(({ level }) => {
              const isLit = level <= fanLevel;
              return (
                <div
                  key={level}
                  className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden"
                >
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: isLit ? 1 : 0,
                      scaleX: isLit ? 1 : 0.25,
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="h-full w-full origin-left bg-gradient-to-r from-[var(--ap-electric)] to-[var(--ap-cyan)] shadow-[0_0_10px_rgba(34,211,238,0.55)]"
                  />
                </div>
              );
            })}
          </div>

          <p className="relative mt-unit-4 font-body text-body-md text-secondary-text leading-relaxed">
            {selectedMode.summary}
          </p>
        </div>

        {/* Controls */}
        <div className="space-y-unit-4">
          <div className="space-y-2">
            <span
              id="ap-mode-group-label"
              className="font-mono text-[11px] text-secondary-text block"
            >
              Conceptual ESP32 PWM Profile
            </span>
            <div
              role="radiogroup"
              aria-labelledby="ap-mode-group-label"
              onKeyDown={handleModeKeyDown}
              className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#050911] border border-[var(--ap-hairline)]"
            >
              {AEROVEX_OPERATING_MODES.map((m) => {
                const isSelected = m.id === activeMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelectMode(m.id)}
                    className={`relative min-h-[40px] rounded-md px-2.5 flex items-center justify-center gap-1.5 font-headline text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      isSelected
                        ? 'text-white'
                        : 'text-secondary-text hover:text-[var(--ap-ice)]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="ap-control-mode-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-0 rounded-md bg-[var(--ap-electric)]/22 border border-[var(--ap-cyan)]/55 shadow-[0_0_16px_-4px_rgba(47,142,255,0.6)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative flex items-center gap-1.5">
                      {MODE_ICON_MAP[m.id]}
                      <span>{m.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <span
              id="ap-fan-group-label"
              className="font-mono text-[11px] text-secondary-text block"
            >
              Simulated Dual-Fan PWM Step
            </span>
            <div
              role="radiogroup"
              aria-labelledby="ap-fan-group-label"
              onKeyDown={handleFanKeyDown}
              className="grid grid-cols-3 gap-1.5"
            >
              {AEROVEX_FAN_LEVELS.map(({ level, label }) => {
                const isSelected = fanLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelectFan(level)}
                    className={`min-h-[40px] rounded-md border px-2 font-mono text-[12px] tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ap-cyan)]/70 ${
                      isSelected
                        ? 'border-[var(--ap-cyan)]/60 bg-[var(--ap-electric)]/15 text-[var(--ap-ice)]'
                        : 'border-[var(--ap-hairline)] bg-[#050911] text-secondary-text hover:text-[var(--ap-ice)] hover:border-[var(--ap-hairline-strong)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="font-mono text-[11px] text-secondary-text">
            Conceptual UI simulation · Specific firmware thresholds &amp; fan curves omitted in blueprint
          </p>
        </div>
      </div>
    </div>
  );
};
