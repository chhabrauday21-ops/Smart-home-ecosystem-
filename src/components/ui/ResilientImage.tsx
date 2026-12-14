import React, { useEffect, useRef, useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  draggable?: boolean;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  draggable = true,
  fallbackLabel = 'AUTOWASTE // WS-01A',
  loading = 'eager',
  fetchPriority = 'auto',
}) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) {
      setStatus('loading');
      return;
    }
    if (img.complete) {
      setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setStatus('loading');
    }
  }, [src]);

  if (status === 'error') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-secondary-background via-primary-background to-elevated-surface ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 65% 45%, rgba(var(--accent-rgb), 0.22), transparent 55%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 32px 32px, 32px 32px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-unit-3 px-unit-6 text-center">
          <div className="w-16 h-16 rounded-md bg-elevated-surface border border-white/[0.12] flex items-center justify-center shadow-[0_12px_32px_-8px_rgba(0,0,0,0.8)]">
            <div className="w-6 h-6 rounded-xs bg-primary/25 border border-primary/60 flex items-center justify-center">
              <div className="w-2 h-2 rounded-xs bg-primary" />
            </div>
          </div>
          <span className="font-mono text-label-sm uppercase text-secondary-text">
            {fallbackLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-secondary-background animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        draggable={draggable}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`${className} transition-opacity duration-surface-enter ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
};
