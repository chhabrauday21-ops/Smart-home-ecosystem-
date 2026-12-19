import React, { useId } from 'react';
import { ProductMode } from '../../context/ProductModeContext';

interface BrandMarkProps {
  size?: 'sm' | 'md';
  productMode?: ProductMode;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  productMode = 'waste-sorter',
}) => {
  const uid = useId();
  const apGradientId = `${uid}-ap-ring`;
  const boxSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';
  const isAir = productMode === 'air-purifier';

  return (
    <span className="inline-flex items-center gap-unit-3">
      <span
        className={`${boxSize} rounded-xs bg-elevated-surface border border-white/[0.14] flex items-center justify-center transition-all duration-200 ease-state-change group-hover:border-primary/55 group-hover:shadow-[0_0_12px_rgba(var(--accent-rgb),0.26)]`}
      >
        {isAir ? (
          <svg
            viewBox="0 0 24 24"
            className={`${iconSize} transition-transform duration-state-change ease-state-change group-hover:scale-110`}
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={apGradientId} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="var(--ap-electric-bright)" />
                <stop offset="100%" stopColor="var(--ap-cyan)" />
              </linearGradient>
            </defs>
            <circle
              cx="12"
              cy="12"
              r="8.6"
              stroke={`url(#${apGradientId})`}
              strokeWidth="1.65"
            />
            <circle
              cx="12"
              cy="12"
              r="4.8"
              stroke="var(--ap-ice)"
              strokeOpacity="0.65"
              strokeWidth="1.15"
              strokeDasharray="3.2 2.2"
            />
            <circle cx="12" cy="12" r="1.75" fill="var(--ap-cyan)" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className={`${iconSize} transition-transform duration-state-change ease-state-change group-hover:scale-110`}
            fill="none"
            aria-hidden="true"
          >
            <polygon
              points="12,2.5 20.2,7.25 20.2,16.75 12,21.5 3.8,16.75 3.8,7.25"
              stroke="var(--color-primary)"
              strokeWidth="1.75"
            />
            <path
              d="M12 6.8L16.4 9.35V14.65L12 17.2L7.6 14.65V9.35L12 6.8Z"
              stroke="#8B93A0"
              strokeWidth="1.35"
            />
            <circle cx="12" cy="12" r="2" fill="var(--color-primary)" />
          </svg>
        )}
      </span>
      <span className="flex flex-col leading-none gap-[2px]">
        <span
          className={`font-headline font-semibold tracking-tight text-primary-text whitespace-nowrap transition-colors duration-state-change group-hover:text-white ${
            size === 'sm' ? 'text-[14px]' : 'text-[15px]'
          }`}
        >
          NEXA HOME
        </span>
        <span
          className={`font-mono tracking-[0.04em] text-secondary-text whitespace-nowrap ${
            size === 'sm' ? 'text-[8.5px]' : 'text-[9.5px]'
          }`}
        >
          powered by <span className="text-primary font-medium">NEXA ai</span>
        </span>
      </span>
    </span>
  );
};
