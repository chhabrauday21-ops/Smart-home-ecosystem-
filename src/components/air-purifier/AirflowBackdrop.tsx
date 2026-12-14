import React from 'react';

interface AirflowBackdropProps {
  className?: string;
}

/**
 * Abstract laminar-flow streamline background for Air Purifier mode.
 * Pure atmospheric vector curves — does not represent any product hardware geometry.
 */
export const AirflowBackdrop: React.FC<AirflowBackdropProps> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full ap-anim-stream"
        fill="none"
      >
        <defs>
          <linearGradient id="ap-flow-blue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2F8EFF" stopOpacity="0" />
            <stop offset="28%" stopColor="#2F8EFF" stopOpacity="0.26" />
            <stop offset="56%" stopColor="#22D3EE" stopOpacity="0.34" />
            <stop offset="84%" stopColor="#5BA8FF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#2F8EFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ap-flow-ice" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DCEBFF" stopOpacity="0" />
            <stop offset="40%" stopColor="#DCEBFF" stopOpacity="0.14" />
            <stop offset="70%" stopColor="#22D3EE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2F8EFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ap-flow-soft" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="46%" stopColor="#2F8EFF" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#2F8EFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M -60 156 C 240 120, 480 230, 780 182 C 1060 138, 1240 112, 1500 138"
          stroke="url(#ap-flow-blue)"
          strokeWidth="1.25"
        />
        <path
          d="M -60 198 C 220 162, 500 264, 800 214 C 1080 168, 1260 144, 1500 170"
          stroke="url(#ap-flow-ice)"
          strokeWidth="1"
        />
        <path
          d="M -40 242 C 260 206, 520 302, 820 250 C 1090 202, 1270 188, 1500 208"
          stroke="url(#ap-flow-blue)"
          strokeWidth="1.1"
        />
        <path
          d="M -60 288 C 280 258, 540 342, 840 292 C 1100 248, 1280 236, 1500 256"
          stroke="url(#ap-flow-soft)"
          strokeWidth="0.9"
        />
        <path
          d="M -60 338 C 250 318, 560 392, 860 342 C 1120 298, 1300 292, 1500 310"
          stroke="url(#ap-flow-soft)"
          strokeWidth="0.8"
        />
      </svg>
    </div>
  );
};
