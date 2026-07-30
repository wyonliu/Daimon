import { NextRequest } from 'next/server';

const WINDOW_MS = 60_000;
const MAX_BODY_BYTES = 64 * 1024;

type RateEntry = { count: number; resetAt: number };

const globalRateState = globalThis as typeof globalThis & {
  __daimonRateLimits?: Map<string, RateEntry>;
};

function jsonError(status: number, error: string, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });
}

export function guardAiRequest(
  req: NextRequest,
  apiKey: string,
  scope: string,
  limit = 10,
): Response | null {
  if (!apiKey) return jsonError(503, 'AI service is not configured');

  return guardRequest(req, scope, limit);
}

export function guardRequest(
  req: NextRequest,
  scope: string,
  limit = 30,
): Response | null {

  const contentLength = Number(req.headers.get('content-length') || '0');
  if (contentLength > MAX_BODY_BYTES) return jsonError(413, 'Request body is too large');

  const ip = req.headers.get('cf-connecting-ip')
    || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'anonymous';
  const now = Date.now();
  const key = `${scope}:${ip}`;
  const store = globalRateState.__daimonRateLimits ??= new Map<string, RateEntry>();
  const previous = store.get(key);
  const entry = !previous || previous.resetAt <= now
    ? { count: 0, resetAt: now + WINDOW_MS }
    : previous;

  entry.count += 1;
  store.set(key, entry);
  if (entry.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return jsonError(429, 'Too many requests', { 'Retry-After': String(retryAfter) });
  }

  return null;
}

export function isPlainText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

export function isAnonymousId(value: unknown): value is string {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function isValidBirthDate(year: number, month: number, day: number, hour = 12): boolean {
  if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear()) return false;
  if (!Number.isInteger(month) || month < 1 || month > 12) return false;
  if (!Number.isInteger(day) || day < 1 || day > 31) return false;
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

export function isValidDateWindow(startDate: unknown, endDate: unknown, maxDays: number): boolean {
  if (typeof startDate !== 'string' || typeof endDate !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return false;
  const parseStrict = (value: string): number | null => {
    const [year, month, day] = value.split('-').map(Number);
    const time = Date.UTC(year, month - 1, day);
    const parsed = new Date(time);
    if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return null;
    return time;
  };
  const start = parseStrict(startDate);
  const end = parseStrict(endDate);
  if (start === null || end === null) return false;
  const days = (end - start) / 86_400_000;
  return days >= 0 && days <= maxDays;
}
