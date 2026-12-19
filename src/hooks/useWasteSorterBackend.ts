import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackendCommandRequest,
  BackendCommandResult,
  BackendConfigInfo,
  fetchWasteSorterBackendConfig,
  fetchWasteSorterStatus,
  NormalizedMachineStatus,
  sendWasteSorterCommand,
  WasteSorterCommandStatus,
  WasteSorterConnectionState,
} from '../services/wasteSorterBackend';

export interface WasteSorterBackendState {
  connectionState: WasteSorterConnectionState;
  config: BackendConfigInfo | null;
  status: NormalizedMachineStatus | null;
  lastError: string | null;
  commandStatus: WasteSorterCommandStatus;
  lastCommandMessage: string | null;
  pollingEnabled: boolean;
  refreshNow: () => Promise<void>;
  disconnect: () => void;
  reconnect: () => void;
  dispatchCommand: (request: BackendCommandRequest) => Promise<BackendCommandResult>;
}

export function useWasteSorterBackend(): WasteSorterBackendState {
  const [connectionState, setConnectionState] = useState<WasteSorterConnectionState>('checking');
  const [config, setConfig] = useState<BackendConfigInfo | null>(null);
  const [status, setStatus] = useState<NormalizedMachineStatus | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [commandStatus, setCommandStatus] = useState<WasteSorterCommandStatus>('idle');
  const [lastCommandMessage, setLastCommandMessage] = useState<string | null>(null);
  const [pollingEnabled, setPollingEnabled] = useState(true);

  const commandInFlightRef = useRef(false);
  const pollTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const clearPollTimer = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const refreshNow = useCallback(async () => {
    try {
      const cfg = await fetchWasteSorterBackendConfig();
      if (!mountedRef.current) return;
      setConfig(cfg);

      if (!cfg.configured) {
        setConnectionState('unconfigured');
        setStatus(null);
        setLastError(cfg.configError ?? null);
        return;
      }

      const result = await fetchWasteSorterStatus(Math.max(cfg.timeoutMs + 1000, 3000));
      if (!mountedRef.current) return;
      setStatus(result.status);
      if (result.online) {
        setConnectionState('online');
        setLastError(null);
      } else {
        setConnectionState(result.code === 'UPSTREAM_UNREACHABLE' || result.code === 'UPSTREAM_TIMEOUT' ? 'offline' : 'error');
        setLastError(result.message ?? 'Backend did not report online status.');
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setConnectionState('offline');
      setStatus(null);
      setLastError(err instanceof Error ? err.message : 'Unable to reach server API.');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refreshNow();
    return () => {
      mountedRef.current = false;
      clearPollTimer();
    };
  }, [refreshNow]);

  useEffect(() => {
    clearPollTimer();
    if (!pollingEnabled || !config?.configured) return;

    const schedule = () => {
      clearPollTimer();
      pollTimerRef.current = window.setTimeout(async () => {
        if (document.visibilityState === 'visible') {
          await refreshNow();
        }
        if (mountedRef.current && pollingEnabled) {
          schedule();
        }
      }, config.pollIntervalMs || 3000);
    };

    schedule();
    return clearPollTimer;
  }, [config, pollingEnabled, refreshNow]);

  const disconnect = useCallback(() => {
    clearPollTimer();
    setPollingEnabled(false);
    setConnectionState('disconnected');
  }, []);

  const reconnect = useCallback(() => {
    setPollingEnabled(true);
    setConnectionState('checking');
    void refreshNow();
  }, [refreshNow]);

  const dispatchCommand = useCallback(
    async (request: BackendCommandRequest): Promise<BackendCommandResult> => {
      if (commandInFlightRef.current) {
        const busyResult: BackendCommandResult = {
          ok: false,
          configured: Boolean(config?.configured),
          acknowledged: false,
          code: 'DUPLICATE_CLIENT_COMMAND',
          message: 'Another command is still awaiting acknowledgement.',
        };
        setLastCommandMessage(busyResult.message);
        return busyResult;
      }

      commandInFlightRef.current = true;
      setCommandStatus('pending');
      setLastCommandMessage(`Sending "${request.action}" to backend…`);

      try {
        const result = await sendWasteSorterCommand(
          request,
          Math.max((config?.timeoutMs ?? 5000) + 1500, 4000),
        );
        if (!mountedRef.current) return result;

        setCommandStatus(result.acknowledged ? 'acknowledged' : 'failed');
        setLastCommandMessage(result.message);
        if (result.acknowledged) {
          void refreshNow();
        }
        return result;
      } finally {
        commandInFlightRef.current = false;
      }
    },
    [config, refreshNow],
  );

  return {
    connectionState,
    config,
    status,
    lastError,
    commandStatus,
    lastCommandMessage,
    pollingEnabled,
    refreshNow,
    disconnect,
    reconnect,
    dispatchCommand,
  };
}
