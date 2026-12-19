export type WasteSorterBackendMode = 'proxy' | 'unconfigured';

export type WasteSorterConnectionState =
  | 'checking'
  | 'unconfigured'
  | 'online'
  | 'offline'
  | 'error'
  | 'disconnected';

export type WasteSorterCommandAction =
  | 'start'
  | 'stop'
  | 'pause'
  | 'resume'
  | 'select_bin'
  | 'set_carousel_angle'
  | 'set_mode'
  | 'trigger_cycle'
  | 'reset'
  | 'emergency_stop';

export type WasteSorterCommandStatus = 'idle' | 'pending' | 'acknowledged' | 'failed';

export interface BackendConfigInfo {
  ok: boolean;
  configured: boolean;
  mode: WasteSorterBackendMode;
  configError: string | null;
  statusPath: string;
  commandsPath: string;
  timeoutMs: number;
  pollIntervalMs: number;
  authConfigured: boolean;
}

export interface NormalizedMachineStatus {
  online: boolean;
  machineState: string;
  stage: string;
  selectedBin: string;
  carouselAngle: string;
  trapdoorState: string;
  fault: string;
  progress: string;
  receivedAt: string | null;
  rawData: Record<string, unknown> | null;
}

export interface BackendStatusResult {
  ok: boolean;
  configured: boolean;
  online: boolean;
  code?: string;
  message?: string;
  upstreamStatus?: number;
  receivedAt?: string;
  status: NormalizedMachineStatus;
}

export interface BackendCommandRequest {
  action: WasteSorterCommandAction;
  targetBinIndex?: number;
  angleDeg?: number;
  mode?: string;
  shape?: 'cube' | 'cylinder' | 'packet' | 'sphere';
  idempotencyKey?: string;
}

export interface BackendCommandResult {
  ok: boolean;
  configured: boolean;
  acknowledged: boolean;
  code?: string;
  message: string;
  upstreamStatus?: number;
  receivedAt?: string;
  data?: unknown;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readStringField(obj: Record<string, unknown> | null, keys: string[]): string {
  if (!obj) return 'Unavailable';
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'number' && Number.isFinite(val)) return String(val);
    if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  }
  return 'Unavailable';
}

export function normalizeMachineStatus(
  rawPayload: unknown,
  online: boolean,
  receivedAt: string | null,
): NormalizedMachineStatus {
  const obj = asRecord(rawPayload);
  const nestedState = asRecord(obj?.state);
  const src = nestedState ?? obj;

  const angleRaw = readStringField(src, ['carouselAngleDeg', 'carouselAngle', 'angleDeg', 'angle']);
  const progressRaw = readStringField(src, ['progressPct', 'progress', 'completion']);
  const selectedBinRaw = readStringField(src, ['selectedBin', 'targetBin', 'targetBinIndex', 'bin']);

  return {
    online,
    machineState: readStringField(src, ['machineState', 'operatingState', 'status', 'state']),
    stage: readStringField(src, ['stage', 'currentStage', 'cycleStage', 'phase']),
    selectedBin: selectedBinRaw,
    carouselAngle: angleRaw === 'Unavailable' ? 'Unavailable' : `${angleRaw.replace(/°$/, '')}°`,
    trapdoorState: readStringField(src, ['trapdoorState', 'trapdoor', 'doorState']),
    fault: readStringField(src, ['fault', 'error', 'alarm', 'lastError']),
    progress: progressRaw === 'Unavailable' ? 'Unavailable' : progressRaw,
    receivedAt,
    rawData: obj,
  };
}

export function makeIdempotencyKey(action: WasteSorterCommandAction): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `ws-${action}-${Date.now()}-${rand}`;
}

export async function fetchWasteSorterBackendConfig(
  signal?: AbortSignal,
): Promise<BackendConfigInfo> {
  const res = await fetch('/api/waste-sorter/config', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!res.ok) {
    throw new Error(`Config request failed (HTTP ${res.status}).`);
  }
  return (await res.json()) as BackendConfigInfo;
}

export async function fetchWasteSorterStatus(
  timeoutMs = 6000,
  externalSignal?: AbortSignal,
): Promise<BackendStatusResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch('/api/waste-sorter/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const configured = Boolean(json.configured);
    const online = Boolean(json.online) && res.ok;
    const receivedAt = typeof json.receivedAt === 'string' ? json.receivedAt : null;

    return {
      ok: res.ok && Boolean(json.ok),
      configured,
      online,
      code: typeof json.code === 'string' ? json.code : undefined,
      message: typeof json.message === 'string' ? json.message : undefined,
      upstreamStatus: typeof json.upstreamStatus === 'number' ? json.upstreamStatus : res.status,
      receivedAt: receivedAt ?? undefined,
      status: normalizeMachineStatus(json.data, online, receivedAt),
    };
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function sendWasteSorterCommand(
  request: BackendCommandRequest,
  timeoutMs = 7000,
): Promise<BackendCommandResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('/api/waste-sorter/commands', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...request,
        idempotencyKey: request.idempotencyKey ?? makeIdempotencyKey(request.action),
      }),
      signal: controller.signal,
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;

    return {
      ok: res.ok && Boolean(json.ok),
      configured: Boolean(json.configured),
      acknowledged: Boolean(json.acknowledged) && res.ok,
      code: typeof json.code === 'string' ? json.code : undefined,
      message:
        typeof json.message === 'string'
          ? json.message
          : res.ok
            ? `Command "${request.action}" acknowledged.`
            : `Command "${request.action}" failed (HTTP ${res.status}).`,
      upstreamStatus: typeof json.upstreamStatus === 'number' ? json.upstreamStatus : res.status,
      receivedAt: typeof json.receivedAt === 'string' ? json.receivedAt : undefined,
      data: json.data,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      configured: true,
      acknowledged: false,
      code: isAbort ? 'CLIENT_TIMEOUT' : 'NETWORK_ERROR',
      message: isAbort
        ? `Command "${request.action}" timed out waiting for server acknowledgement.`
        : `Network error delivering command "${request.action}".`,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
