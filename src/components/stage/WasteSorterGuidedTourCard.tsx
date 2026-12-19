import React from 'react';
import { WASTE_SORTER_TOUR_STOPS } from './wasteSorterTourData';

export interface WasteSorterGuidedTourCardProps {
  tourIndex: number;
  tourPaused: boolean;
  onPrev: () => void;
  onNext: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onExit: () => void;
}

export const WasteSorterGuidedTourCard: React.FC<WasteSorterGuidedTourCardProps> = ({
  tourIndex,
  tourPaused,
  onPrev,
  onNext,
  onPause,
  onResume,
  onSkip,
  onExit,
}) => {
  const stop = WASTE_SORTER_TOUR_STOPS[tourIndex];
  if (!stop) return null;
  const total = WASTE_SORTER_TOUR_STOPS.length;
  const isFirst = tourIndex <= 0;
  const isLast = tourIndex >= total - 1;

  return (
    <div
      role="region"
      aria-label={`Guided engineering tour step ${stop.step} of ${total}: ${stop.title}`}
      className="rounded-md bg-elevated-surface border border-primary/50 p-3 space-y-2.5 shadow-lg"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-primary/15 border border-primary/50 text-primary">
              Tour Stop {stop.step} / {total}
            </span>
            {tourPaused ? (
              <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-[#2a2417] border border-[#c9a35b]/60 text-[#f0d9a4]">
                Paused
              </span>
            ) : null}
          </div>
          <h3 className="font-headline text-[16px] text-primary-text leading-snug">
            {stop.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onExit}
          title="Exit Guided Tour (Esc)"
          className="h-7 px-2 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] shrink-0"
        >
          Exit Tour
        </button>
      </div>

      {/* Verified STL Data */}
      <div className="rounded bg-primary-background/80 border border-primary/20 px-2.5 py-2 space-y-1 font-mono text-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="text-primary uppercase text-[9px]">Verified STL Data</span>
          <span className="text-primary-text tabular-nums">{stop.verifiedDims}</span>
        </div>
        <span className="text-secondary-text block break-words">{stop.verifiedLabel}</span>
      </div>

      {/* Apparent Purpose + Explicit Interpretation Note */}
      <div className="space-y-1">
        <p className="font-body text-[12px] text-primary-text leading-relaxed">
          {stop.apparentPurpose}
        </p>
        <p className="font-mono text-[10px] text-[#e8cf9b] bg-[#221d14] border border-[#c9a35b]/35 rounded px-2 py-1.5 leading-snug">
          {stop.interpretationNote}
        </p>
      </div>

      {/* Navigation Progress Dots */}
      <div className="flex items-center gap-1" aria-hidden="true">
        {WASTE_SORTER_TOUR_STOPS.map((s, idx) => (
          <div
            key={s.id}
            className={`h-1 flex-1 rounded-xs transition-colors ${
              idx === tourIndex
                ? 'bg-primary'
                : idx < tourIndex
                  ? 'bg-primary/45'
                  : 'bg-white/[0.12]'
            }`}
          />
        ))}
      </div>

      {/* Tour Controls */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={isFirst}
            onClick={onPrev}
            title="Go to previous tour stop"
            className="h-8 px-2.5 rounded border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/45 font-mono text-[10px] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={tourPaused ? onResume : onPause}
            title={tourPaused ? 'Resume guided tour' : 'Pause guided tour'}
            className="h-8 px-2.5 rounded border border-primary/45 bg-primary/10 text-primary hover:bg-primary/20 font-mono text-[10px]"
          >
            {tourPaused ? 'Resume Tour' : 'Pause Tour'}
          </button>
          <button
            type="button"
            onClick={isLast ? onExit : onNext}
            title={isLast ? 'Finish tour' : 'Go to next tour stop'}
            className="h-8 px-3 rounded border border-primary bg-primary text-primary-background font-mono text-[10px] font-medium hover:opacity-90"
          >
            {isLast ? 'Finish' : 'Next'}
          </button>
        </div>

        <button
          type="button"
          onClick={onSkip}
          title="Skip remaining tour stops"
          className="h-8 px-2 rounded border border-white/[0.1] text-secondary-text hover:text-primary-text font-mono text-[10px]"
        >
          Skip Tour
        </button>
      </div>
    </div>
  );
};
