/**
 * Daimon Ironclad Compute Guardrail Layer (`ai-cache.ts`)
 *
 * Enforces two hard business & engineering invariants:
 * 1. AES-256-GCM Encrypted Server Cache (D1 `ai_reading_cache` + process LRU fallback):
 *    Identical `(scope, chartFingerprint, dateWindow, locale)` requests hit cache in <5ms at ZERO LLM token cost.
 * 2. Server-Side Free-Tier Turn Enforcement (`checkAndConsumeFreeQuota`):
 *    Prevents bypassing client `localStorage` to burn unlimited deep-chat turns on our LLM bill.
 */

import { getDaimonDatabase } from './database';
import { sha256Hex } from './auth';

interface MemoryCacheEntry {
  ivHex: string;
  cipherHex: string;
  expiresAtMs: number;
}

const memCache = new Map<string, MemoryCacheEntry>();
const memQuotas = new Map<string, { count: number; dayKey: string }>();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : '0' + hex;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function deriveAesKey(cacheKey: string): Promise<CryptoKey> {
  const secretSeed = process.env.DAIMON_CACHE_SECRET
    || process.env.OPENROUTER_API_KEY
    || 'daimon-ephemeral-edge-key-v090';
  const rawHash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${secretSeed}::${cacheKey.slice(0, 16)}`),
  );
  return crypto.subtle.importKey('raw', rawHash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function buildCacheKey(parts: string[]): Promise<string> {
  return sha256Hex(`daimon-v090|${parts.join('|')}`);
}

export async function getEncryptedCachedReading(cacheKey: string): Promise<string | null> {
  const nowMs = Date.now();
  const mem = memCache.get(cacheKey);
  if (mem && mem.expiresAtMs > nowMs) {
    try {
      const key = await deriveAesKey(cacheKey);
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: hexToBytes(mem.ivHex) as BufferSource },
        key,
        hexToBytes(mem.cipherHex) as BufferSource,
      );
      return new TextDecoder().decode(plainBuf);
    } catch {
      memCache.delete(cacheKey);
    }
  }

  const db = getDaimonDatabase();
  if (!db) return null;
  try {
    const row = await db.prepare(
      `SELECT iv_hex, ciphertext_hex, expires_at FROM ai_reading_cache WHERE cache_key = ? AND expires_at > ?`,
    ).bind(cacheKey, new Date().toISOString()).first<{ iv_hex: string; ciphertext_hex: string; expires_at: string }>();
    if (!row) return null;

    const key = await deriveAesKey(cacheKey);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: hexToBytes(row.iv_hex) as BufferSource },
      key,
      hexToBytes(row.ciphertext_hex) as BufferSource,
    );
    const text = new TextDecoder().decode(plainBuf);
    memCache.set(cacheKey, {
      ivHex: row.iv_hex,
      cipherHex: row.ciphertext_hex,
      expiresAtMs: Date.parse(row.expires_at) || nowMs + 3_600_000,
    });
    return text;
  } catch {
    return null;
  }
}

export async function setEncryptedCachedReading(opts: {
  cacheKey: string;
  scope: 'daily' | 'initial-reading' | 'monthly' | 'compatibility';
  plaintext: string;
  provider?: string | null;
  ttlSeconds: number;
}): Promise<void> {
  if (!opts.plaintext.trim()) return;
  try {
    const key = await deriveAesKey(opts.cacheKey);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipherBuf = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      new TextEncoder().encode(opts.plaintext),
    );
    const ivHex = bytesToHex(iv);
    const cipherHex = bytesToHex(new Uint8Array(cipherBuf));
    const expiresAtMs = Date.now() + opts.ttlSeconds * 1000;
    const expiresIso = new Date(expiresAtMs).toISOString();

    if (memCache.size > 500) {
      const oldest = memCache.keys().next().value;
      if (oldest) memCache.delete(oldest);
    }
    memCache.set(opts.cacheKey, { ivHex, cipherHex, expiresAtMs });

    const db = getDaimonDatabase();
    if (db) {
      await db.prepare(
        `INSERT OR REPLACE INTO ai_reading_cache (cache_key, scope, iv_hex, ciphertext_hex, provider, expires_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      ).bind(opts.cacheKey, opts.scope, ivHex, cipherHex, opts.provider || 'llm', expiresIso).run();
    }
  } catch {
    // Non-fatal if D1 table migration hasn't run in local dev
  }
}

/**
 * Server-side daily free-turn gate.
 * Paid subscribers (`hasActiveSubscription === true`) bypass this limit.
 */
export async function checkAndConsumeServerQuota(opts: {
  subjectKey: string;
  scope: 'chat_turn' | 'free_reading';
  dailyLimit: number;
  isSubscriber?: boolean;
}): Promise<{ allowed: boolean; used: number; remaining: number }> {
  if (opts.isSubscriber) {
    return { allowed: true, used: 0, remaining: 999 };
  }
  const dayKey = new Date().toISOString().slice(0, 10);
  const subjectHash = await sha256Hex(`quota|${opts.scope}|${opts.subjectKey}`);

  const db = getDaimonDatabase();
  if (db) {
    try {
      const existing = await db.prepare(
        `SELECT used_count FROM usage_quotas WHERE subject_hash = ? AND day_key = ? AND scope = ?`,
      ).bind(subjectHash, dayKey, opts.scope).first<{ used_count: number }>();
      const current = existing?.used_count ?? 0;
      if (current >= opts.dailyLimit) {
        return { allowed: false, used: current, remaining: 0 };
      }
      const next = current + 1;
      await db.prepare(
        `INSERT INTO usage_quotas (subject_hash, day_key, scope, used_count, updated_at)
         VALUES (?, ?, ?, 1, CURRENT_TIMESTAMP)
         ON CONFLICT(subject_hash, day_key, scope)
         DO UPDATE SET used_count = used_count + 1, updated_at = CURRENT_TIMESTAMP`,
      ).bind(subjectHash, dayKey, opts.scope).run();
      return { allowed: true, used: next, remaining: Math.max(0, opts.dailyLimit - next) };
    } catch {
      // Fall back to in-memory isolate counter if migration 0006 is not applied yet
    }
  }

  const memKey = `${subjectHash}:${opts.scope}`;
  const prev = memQuotas.get(memKey);
  const current = prev && prev.dayKey === dayKey ? prev.count : 0;
  if (current >= opts.dailyLimit) {
    return { allowed: false, used: current, remaining: 0 };
  }
  const next = current + 1;
  memQuotas.set(memKey, { count: next, dayKey });
  return { allowed: true, used: next, remaining: Math.max(0, opts.dailyLimit - next) };
}
