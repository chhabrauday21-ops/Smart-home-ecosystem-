import React, { useRef, useState } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'icon' | 'destructive';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

interface RippleWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'px-unit-4 py-2.5 rounded-sm bg-primary text-on-primary font-body font-medium hover:-translate-y-[1px] hover:scale-[1.015] hover:brightness-110 hover:shadow-[0_6px_24px_-4px_rgba(var(--accent-rgb),0.42)] focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-background active:translate-y-0 active:scale-[0.965] active:brightness-95',
  secondary:
    'px-unit-4 py-2.5 rounded-sm bg-elevated-surface text-primary-text border border-white/[0.12] font-body font-medium hover:-translate-y-[1px] hover:scale-[1.015] hover:bg-surface-container-high hover:border-primary/45 hover:shadow-[0_6px_20px_-6px_rgba(var(--accent-rgb),0.24)] focus-visible:ring-2 focus-visible:ring-primary/50 active:translate-y-0 active:scale-[0.965]',
  tertiary:
    'px-unit-4 py-2.5 rounded-sm bg-transparent text-secondary-text font-body font-medium hover:-translate-y-[1px] hover:text-primary-text hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-primary/50 active:translate-y-0 active:scale-[0.97]',
  icon: 'w-10 h-10 rounded-sm bg-elevated-surface text-secondary-text border border-white/[0.08] hover:-translate-y-[1px] hover:scale-[1.04] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high hover:shadow-[0_6px_18px_-6px_rgba(var(--accent-rgb),0.26)] focus-visible:ring-2 focus-visible:ring-primary/50 active:translate-y-0 active:scale-[0.94]',
  destructive:
    'px-unit-4 py-2.5 rounded-sm bg-error/15 text-error border border-error/30 font-body font-medium hover:-translate-y-[1px] hover:scale-[1.015] hover:bg-error/25 hover:border-error/50 focus-visible:ring-2 focus-visible:ring-error/50 active:translate-y-0 active:scale-[0.965]',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  isLoading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  onPointerDown,
  ...rest
}) => {
  const isDisabled = Boolean(disabled || isLoading);
  const [ripple, setRipple] = useState<RippleWave | null>(null);
  const rippleCounterRef = useRef(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(e);
    if (isDisabled) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height, 44);
    const hasClientCoords = e.clientX !== 0 || e.clientY !== 0;
    const x = hasClientCoords ? e.clientX - rect.left : rect.width / 2;
    const y = hasClientCoords ? e.clientY - rect.top : rect.height / 2;

    rippleCounterRef.current += 1;
    setRipple({ id: rippleCounterRef.current, x, y, size });
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      onPointerDown={handlePointerDown}
      className={`group/btn relative overflow-hidden inline-flex items-center justify-center gap-unit-2 transition-[transform,background-color,border-color,color,box-shadow,filter] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none whitespace-nowrap shrink-0 ${
        isDisabled
          ? 'bg-elevated-surface text-secondary-text border border-white/[0.04] cursor-not-allowed opacity-70 px-unit-4 py-2.5 rounded-sm font-body font-medium'
          : VARIANT_CLASSES[variant]
      } ${className}`}
      {...rest}
    >
      {ripple && (
        <span
          key={ripple.id}
          aria-hidden="true"
          onAnimationEnd={() => setRipple(null)}
          style={{
            left: `${ripple.x}px`,
            top: `${ripple.y}px`,
            width: `${ripple.size}px`,
            height: `${ripple.size}px`,
          }}
          className="strata-btn-ripple"
        />
      )}
      {isLoading && (
        <span
          aria-hidden="true"
          className="relative z-10 w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-unit-2">
        {children}
      </span>
    </button>
  );
};
