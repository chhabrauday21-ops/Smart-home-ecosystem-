import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Hexagon, Wind } from 'lucide-react';
import { ProductMode } from '../../context/ProductModeContext';

interface ProductModeSwitcherProps {
  mode: ProductMode;
  onChange: (mode: ProductMode) => void;
  layoutIdPrefix: string;
  compact?: boolean;
  className?: string;
}

const OPTIONS: ReadonlyArray<{
  id: ProductMode;
  label: string;
  Icon: typeof Hexagon;
}> = [
  { id: 'waste-sorter', label: 'Waste Sorter', Icon: Hexagon },
  { id: 'air-purifier', label: 'Air Purifier', Icon: Wind },
];

export const ProductModeSwitcher: React.FC<ProductModeSwitcherProps> = ({
  mode,
  onChange,
  layoutIdPrefix,
  compact = false,
  className = '',
}) => {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIdx = OPTIONS.findIndex((opt) => opt.id === mode);
    let nextIdx = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (currentIdx + 1) % OPTIONS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (currentIdx - 1 + OPTIONS.length) % OPTIONS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = OPTIONS.length - 1;
    }
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = OPTIONS[nextIdx];
      onChange(target.id);
      btnRefs.current[nextIdx]?.focus();
    }
  };

  const indicatorGlow =
    mode === 'air-purifier'
      ? 'shadow-[0_0_16px_-2px_rgba(var(--ap-accent-rgb),0.5),inset_0_1px_0_rgba(255,255,255,0.16)] border-[var(--ap-hairline-strong)] bg-[rgba(var(--ap-accent-rgb),0.16)]'
      : 'shadow-[0_0_16px_-2px_rgba(var(--ws-accent-rgb),0.46),inset_0_1px_0_rgba(255,255,255,0.14)] border-[var(--ws-border-accent)] bg-[rgba(var(--ws-accent-rgb),0.15)]';

  return (
    <div
      role="radiogroup"
      aria-label="NEXA HOME ecosystem product switcher"
      onKeyDown={handleKeyDown}
      className={`relative inline-flex items-center p-1 rounded-full bg-primary-background/90 border border-white/[0.1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors duration-300 ${
        compact ? 'w-full' : ''
      } ${className}`}
    >
      {OPTIONS.map((opt, idx) => {
        const isActive = mode === opt.id;
        const Icon = opt.Icon;
        const activeIconColor =
          opt.id === 'air-purifier' ? 'text-[var(--ap-cyan)]' : 'text-[var(--ws-accent)]';

        return (
          <button
            key={opt.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full font-body font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
              compact
                ? 'flex-1 min-w-0 min-h-[40px] h-10 px-2 sm:px-3 text-[12px]'
                : 'min-h-[36px] h-9 px-3 lg:px-3.5 text-[12px]'
            } ${
              isActive
                ? 'text-primary-text'
                : 'text-secondary-text hover:text-primary-text'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`${layoutIdPrefix}-product-pill`}
                transition={{
                  type: 'spring',
                  stiffness: 430,
                  damping: 34,
                  mass: 0.78,
                }}
                aria-hidden="true"
                className={`absolute inset-0 -z-10 rounded-full border transition-[background-color,border-color,box-shadow] duration-300 ${indicatorGlow}`}
              />
            )}
            <Icon
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className={`shrink-0 transition-colors duration-200 ${
                isActive ? activeIconColor : 'text-secondary-text'
              }`}
            />
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
