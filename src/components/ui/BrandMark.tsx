import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md' }) => {
  const boxSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';

  return (
    <span className="inline-flex items-center gap-unit-3">
      <span
        className={`${boxSize} rounded-xs bg-elevated-surface border border-white/[0.14] flex items-center justify-center transition-all duration-state-change ease-state-change group-hover:border-primary/55 group-hover:shadow-[0_0_12px_rgba(70,185,128,0.22)]`}
      >
        <svg
          viewBox="0 0 24 24"
          className={`${iconSize} transition-transform duration-state-change ease-state-change group-hover:scale-110`}
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="12,2.5 20.2,7.25 20.2,16.75 12,21.5 3.8,16.75 3.8,7.25"
            stroke="#46B980"
            strokeWidth="1.75"
          />
          <path
            d="M12 6.8L16.4 9.35V14.65L12 17.2L7.6 14.65V9.35L12 6.8Z"
            stroke="#8B93A0"
            strokeWidth="1.35"
          />
          <circle cx="12" cy="12" r="2" fill="#46B980" />
        </svg>
      </span>
      <span className="font-headline text-title-md text-primary-text tracking-tight whitespace-nowrap transition-colors duration-state-change group-hover:text-white">
        AUTOWASTE
      </span>
    </span>
  );
};
