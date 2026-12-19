import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Baseline security headers (omitting X-Frame-Options to remain compatible with preview iframes)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use('/api', express.json({ limit: '16kb' }));

// --- Configurable Waste Sorter Backend Proxy (server-side only; zero secrets sent to browser) ---
const ALLOWED_COMMANDS = new Set([
  'start',
  'stop',
  'pause',
  'resume',
  'select_bin',
  'set_carousel_angle',
  'set_mode',
  'trigger_cycle',
  'reset',
  'emergency_stop',
]);

const ALLOWED_SAMPLE_SHAPES = new Set(['cube', 'cylinder', 'packet', 'sphere']);

function getSafeRelativePath(raw: string | undefined, fallback: string): string {
  const candidate = (raw ?? fallback).trim() || fallback;
  if (
    !candidate.startsWith('/') ||
    candidate.startsWith('//') ||
    candidate.includes('..') ||
    candidate.includes('://') ||
    /\s/.test(candidate)
  ) {
    return fallback;
  }
  return candidate;
}

function getBackendConfig() {
  const rawBaseUrl = (process.env.WASTE_SORTER_BACKEND_URL ?? '').trim().replace(/\/+$/, '');
  const timeoutRaw = Number(process.env.WASTE_SORTER_TIMEOUT_MS);
  const pollRaw = Number(process.env.WASTE_SORTER_POLL_INTERVAL_MS);
  const timeoutMs = Number.isFinite(timeoutRaw) ? Math.min(Math.max(timeoutRaw, 1000), 15000) : 5000;
  const pollIntervalMs = Number.isFinite(pollRaw) ? Math.min(Math.max(pollRaw, 1000), 30000) : 3000;
  const statusPath = getSafeRelativePath(process.env.WASTE_SORTER_STATUS_PATH, '/status');
  const commandsPath = getSafeRelativePath(process.env.WASTE_SORTER_COMMANDS_PATH, '/commands');

  let baseUrl: URL | null = null;
  let configError: string | null = null;

  if (rawBaseUrl) {
    try {
      const parsed = new URL(rawBaseUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        configError = 'WASTE_SORTER_BACKEND_URL must use http:// or https://.';
      } else {
        baseUrl = parsed;
      }
    } catch {
      configError = 'WASTE_SORTER_BACKEND_URL is not a valid URL.';
    }
  }

  return {
    configured: Boolean(baseUrl),
    baseUrl,
    configError,
    statusPath,
    commandsPath,
    timeoutMs,
    pollIntervalMs,
    hasAuthToken: Boolean((process.env.WASTE_SORTER_API_KEY ?? '').trim()),
  };
}

function buildUpstreamHeaders(includeJsonContentType: boolean): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const apiKey = (process.env.WASTE_SORTER_API_KEY ?? '').trim();
  if (apiKey) {
    const customHeader = (process.env.WASTE_SORTER_AUTH_HEADER ?? '').trim();
    if (customHeader && /^[a-zA-Z0-9-]+$/.test(customHeader)) {
      headers[customHeader] = apiKey;
    } else {
      headers.Authorization = `Bearer ${apiKey}`;
    }
  }
  return headers;
}

const inflightCommandKeys = new Map<string, number>();

app.get('/api/health', (_req: Request, res: Response) => {
  const cfg = getBackendConfig();
  res.json({
    ok: true,
    service: 'nexa-home-waste-sorter-web',
    timestamp: new Date().toISOString(),
    wasteSorterBackend: {
      configured: cfg.configured,
      mode: cfg.configured ? 'proxy' : 'unconfigured',
      configError: cfg.configError,
    },
  });
});

app.get('/api/waste-sorter/config', (_req: Request, res: Response) => {
  const cfg = getBackendConfig();
  res.json({
    ok: true,
    configured: cfg.configured,
    mode: cfg.configured ? 'proxy' : 'unconfigured',
    configError: cfg.configError,
    statusPath: cfg.statusPath,
    commandsPath: cfg.commandsPath,
    timeoutMs: cfg.timeoutMs,
    pollIntervalMs: cfg.pollIntervalMs,
    authConfigured: cfg.hasAuthToken,
  });
});

app.get('/api/waste-sorter/status', async (_req: Request, res: Response) => {
  const cfg = getBackendConfig();
  if (!cfg.baseUrl) {
    res.status(503).json({
      ok: false,
      configured: false,
      online: false,
      code: cfg.configError ? 'INVALID_BACKEND_CONFIG' : 'BACKEND_NOT_CONFIGURED',
      message:
        cfg.configError ??
        'No WASTE_SORTER_BACKEND_URL is configured on the server. Running in local presentation & preview mode only.',
    });
    return;
  }

  const targetUrl = new URL(`${cfg.baseUrl.pathname.replace(/\/+$/, '')}${cfg.statusPath}`, cfg.baseUrl.origin);
  try {
    const upstream = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: buildUpstreamHeaders(false),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });

    const rawText = await upstream.text();
    let parsed: unknown = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { rawText: rawText.slice(0, 1000) };
      }
    }

    if (!upstream.ok) {
      res.status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502).json({
        ok: false,
        configured: true,
        online: false,
        code: 'UPSTREAM_HTTP_ERROR',
        upstreamStatus: upstream.status,
        message: `Backend responded with HTTP ${upstream.status}.`,
        data: parsed,
        receivedAt: new Date().toISOString(),
      });
      return;
    }

    res.json({
      ok: true,
      configured: true,
      online: true,
      upstreamStatus: upstream.status,
      data: parsed,
      receivedAt: new Date().toISOString(),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    res.status(isTimeout ? 504 : 502).json({
      ok: false,
      configured: true,
      online: false,
      code: isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_UNREACHABLE',
      message: isTimeout
        ? `Backend status request timed out after ${cfg.timeoutMs} ms.`
        : 'Unable to reach the configured Waste Sorter backend server.',
      receivedAt: new Date().toISOString(),
    });
  }
});

app.post('/api/waste-sorter/commands', async (req: Request, res: Response) => {
  const cfg = getBackendConfig();
  if (!cfg.baseUrl) {
    res.status(503).json({
      ok: false,
      configured: false,
      acknowledged: false,
      code: cfg.configError ? 'INVALID_BACKEND_CONFIG' : 'BACKEND_NOT_CONFIGURED',
      message:
        cfg.configError ??
        'Command blocked: no WASTE_SORTER_BACKEND_URL is configured on the server. Local simulation controls do not affect physical hardware.',
    });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const action = typeof body?.action === 'string' ? body.action.trim() : '';
  if (!ALLOWED_COMMANDS.has(action)) {
    res.status(400).json({
      ok: false,
      configured: true,
      acknowledged: false,
      code: 'INVALID_COMMAND',
      message: 'Unsupported or missing command action.',
    });
    return;
  }

  const payload: Record<string, unknown> = { action };
  if (typeof body?.targetBinIndex === 'number' && Number.isInteger(body.targetBinIndex)) {
    if (body.targetBinIndex < 0 || body.targetBinIndex > 3) {
      res.status(400).json({
        ok: false,
        configured: true,
        acknowledged: false,
        code: 'INVALID_BIN_INDEX',
        message: 'targetBinIndex must be an integer between 0 and 3.',
      });
      return;
    }
    payload.targetBinIndex = body.targetBinIndex;
  }
  if (typeof body?.angleDeg === 'number' && Number.isFinite(body.angleDeg)) {
    if (body.angleDeg < 0 || body.angleDeg > 360) {
      res.status(400).json({
        ok: false,
        configured: true,
        acknowledged: false,
        code: 'INVALID_ANGLE',
        message: 'angleDeg must be between 0 and 360.',
      });
      return;
    }
    payload.angleDeg = body.angleDeg;
  }
  if (typeof body?.mode === 'string' && body.mode.trim()) {
    payload.mode = body.mode.trim().slice(0, 48);
  }
  if (typeof body?.shape === 'string' && ALLOWED_SAMPLE_SHAPES.has(body.shape)) {
    payload.shape = body.shape;
  }

  const idempotencyKey =
    typeof body?.idempotencyKey === 'string' && /^[a-zA-Z0-9._:-]{6,80}$/.test(body.idempotencyKey)
      ? body.idempotencyKey
      : '';
  const lockKey = idempotencyKey || `action:${action}`;
  const now = Date.now();
  const activeSince = inflightCommandKeys.get(lockKey);
  if (activeSince && now - activeSince < cfg.timeoutMs + 2000) {
    res.status(409).json({
      ok: false,
      configured: true,
      acknowledged: false,
      code: 'DUPLICATE_COMMAND_IN_FLIGHT',
      message: 'A matching command is already awaiting acknowledgement from the backend.',
    });
    return;
  }

  inflightCommandKeys.set(lockKey, now);
  const targetUrl = new URL(`${cfg.baseUrl.pathname.replace(/\/+$/, '')}${cfg.commandsPath}`, cfg.baseUrl.origin);

  try {
    const headers = buildUpstreamHeaders(true);
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }
    const upstream = await fetch(targetUrl.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });

    const rawText = await upstream.text();
    let parsed: unknown = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { rawText: rawText.slice(0, 1000) };
      }
    }

    if (!upstream.ok) {
      res.status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502).json({
        ok: false,
        configured: true,
        acknowledged: false,
        code: 'COMMAND_REJECTED',
        upstreamStatus: upstream.status,
        message: `Backend rejected command "${action}" with HTTP ${upstream.status}.`,
        data: parsed,
        receivedAt: new Date().toISOString(),
      });
      return;
    }

    res.json({
      ok: true,
      configured: true,
      acknowledged: true,
      upstreamStatus: upstream.status,
      action,
      data: parsed,
      receivedAt: new Date().toISOString(),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    res.status(isTimeout ? 504 : 502).json({
      ok: false,
      configured: true,
      acknowledged: false,
      code: isTimeout ? 'COMMAND_TIMEOUT' : 'BACKEND_UNREACHABLE',
      message: isTimeout
        ? `Command "${action}" timed out after ${cfg.timeoutMs} ms without acknowledgement.`
        : `Failed to deliver command "${action}" to the Waste Sorter backend.`,
      receivedAt: new Date().toISOString(),
    });
  } finally {
    inflightCommandKeys.delete(lockKey);
  }
});

app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ ok: false, code: 'NOT_FOUND', message: 'API route not found.' });
});

// Serve original CAD STL files (including URL-encoded spaces like hinge_pin%203mm.stl)
// with proper MIME headers and a hard 404 instead of SPA index.html fallback.
const modelsDir = IS_PRODUCTION
  ? path.resolve(__dirname, 'dist', 'models')
  : path.resolve(__dirname, 'public', 'models');
app.use(
  '/models',
  express.static(modelsDir, {
    fallthrough: true,
    setHeaders: (res, filePath) => {
      if (filePath.toLowerCase().endsWith('.stl')) {
        res.setHeader('Content-Type', 'model/stl');
      }
    },
  }),
);
app.use('/models', (_req: Request, res: Response) => {
  res.status(404).json({ ok: false, code: 'MODEL_NOT_FOUND', message: 'STL model file not found.' });
});

async function startServer(): Promise<void> {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(
      `[server] listening on http://0.0.0.0:${PORT} (${IS_PRODUCTION ? 'production' : 'development'})`
    );
  });
}

startServer().catch((err) => {
  console.error('[server] startup_failed', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
