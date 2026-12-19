import React from 'react';
import type { WasteSorterBackendState } from '../../hooks/useWasteSorterBackend';

export interface WasteSorterBackendStripProps {
  backend: WasteSorterBackendState;
}

const STATE_META = {
  checking: {
    label: 'Checking Server…',
    dot: 'bg-[#e8cf9b] animate-pulse',
    tone: 'border-white/[0.12] bg-elevated-surface/60 text-secondary-text',
  },
  unconfigured: {
    label: 'Preview Mode · No Hardware Backend',
    dot: 'bg-[#c9a35b]',
    tone: 'border-[#c9a35b]/35 bg-[#221d14] text-[#e8cf9b]',
  },
  online: {
    label: 'Backend Online (Proxy)',
    dot: 'bg-[#46b980]',
    tone: 'border-primary/45 bg-primary/10 text-primary',
  },
  offline: {
    label: 'Backend Offline',
    dot: 'bg-[#d66666]',
    tone: 'border-[#d66666]/50 bg-[#2a1515] text-[#f3b1b1]',
  },
  error: {
    label: 'Backend Error',
    dot: 'bg-[#d66666]',
    tone: 'border-[#d66666]/50 bg-[#2a1515] text-[#f3b1b1]',
  },
  disconnected: {
    label: 'Disconnected',
    dot: 'bg-secondary-text',
    tone: 'border-white/[0.12] bg-elevated-surface/50 text-secondary-text',
  },
} as const;

export const WasteSorterBackendStrip: React.FC<WasteSorterBackendStripProps> = ({ backend }) => {
  const meta = STATE_META[backend.connectionState];
  const isOnline = backend.connectionState === 'online';
  const isConfigured = Boolean(backend.config?.configured);

  return (
    <div className="rounded border border-white/[0.08] bg-elevated-surface/45 p-2.5 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-[10px] ${meta.tone}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dot}`} aria-hidden="true" />
            <span className="truncate">{meta.label}</span>
          </span>
          <span className="font-mono text-[10px] text-secondary-text leading-snug">
            {isOnline
              ? 'Live status polled via server-side /api/waste-sorter/status proxy.'
              : isConfigured
                ? backend.lastError ?? 'Configured backend is not responding. Do not treat preview actions as physical commands.'
                : 'Set WASTE_SORTER_BACKEND_URL on the server to connect physical hardware. Simulation controls remain local preview only.'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void backend.refreshNow()}
            className="h-7 px-2.5 rounded border border-white/[0.12] bg-primary-background text-primary-text hover:border-primary/45 font-mono text-[10px] whitespace-nowrap"
          >
            Check Server
          </button>
          {isConfigured ? (
            backend.pollingEnabled ? (
              <button
                type="button"
                onClick={backend.disconnect}
                className="h-7 px-2.5 rounded border border-white/[0.12] bg-primary-background text-secondary-text hover:text-primary-text font-mono text-[10px] whitespace-nowrap"
              >
                Pause Poll
              </button>
            ) : (
              <button
                type="button"
                onClick={backend.reconnect}
                className="h-7 px-2.5 rounded border border-primary/45 bg-primary/10 text-primary font-mono text-[10px] whitespace-nowrap"
              >
                Reconnect
              </button>
            )
          ) : null}
        </div>
      </div>

      {isOnline && backend.status ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pt-1.5 border-t border-white/[0.06] font-mono text-[10px]">
          <div className="rounded bg-primary-background/70 border border-white/[0.06] px-2 py-1 min-w-0">
            <span className="text-[9px] uppercase text-secondary-text block">Machine</span>
            <span className="text-primary-text truncate block">{backend.status.machineState}</span>
          </div>
          <div className="rounded bg-primary-background/70 border border-white/[0.06] px-2 py-1 min-w-0">
            <span className="text-[9px] uppercase text-secondary-text block">Stage</span>
            <span className="text-primary-text truncate block">{backend.status.stage}</span>
          </div>
          <div className="rounded bg-primary-background/70 border border-white/[0.06] px-2 py-1 min-w-0">
            <span className="text-[9px] uppercase text-secondary-text block">Selected Bin</span>
            <span className="text-primary truncate block">{backend.status.selectedBin}</span>
          </div>
          <div className="rounded bg-primary-background/70 border border-white/[0.06] px-2 py-1 min-w-0">
            <span className="text-[9px] uppercase text-secondary-text block">Carousel</span>
            <span className="text-primary-text tabular-nums truncate block">{backend.status.carouselAngle}</span>
          </div>
          <div className="rounded bg-primary-background/70 border border-white/[0.06] px-2 py-1 min-w-0">
            <span className="text-[9px] uppercase text-secondary-text block">Trapdoor</span>
            <span className="text-primary-text truncate block">{backend.status.trapdoorState}</span>
          </div>
          <div className="rounded bg-primary-background/70 border border-white/[0.06] px-2 py-1 min-w-0">
            <span className="text-[9px] uppercase text-secondary-text block">Fault</span>
            <span className="text-primary-text truncate block">{backend.status.fault}</span>
          </div>
        </div>
      ) : null}

      {backend.lastCommandMessage ? (
        <p
          className={`font-mono text-[10px] ${
            backend.commandStatus === 'failed'
              ? 'text-[#f3b1b1]'
              : backend.commandStatus === 'acknowledged'
                ? 'text-primary'
                : 'text-secondary-text'
          }`}
        >
          {backend.lastCommandMessage}
        </p>
      ) : null}
    </div>
  );
};
