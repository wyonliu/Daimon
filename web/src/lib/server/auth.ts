/**
 * Daimon Server Auth — Zero-Cost Sovereign Account Engine (Edge WebCrypto PBKDF2-SHA256 + Recovery Key + Optional Magic Link)
 */

import { getDaimonDatabase } from './database';
import {
  applyReferralBonus,
  ensureWalletWithWelcomeBonus,
  settleOrderCreditsIfPaid,
} from './credits';

const TOKEN_TTL_MINUTES = 15;
const SESSION_TTL_DAYS = 30;
const PBKDF2_ITERATIONS = 100_000;
const SAFE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function randomSafeChars(len: number): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => SAFE_ALPHABET[b % SAFE_ALPHABET.length]).join('');
}

export function generateReferralCode(): string {
  return `DM${randomSafeChars(6)}`;
}

export function generateRecoveryKey(): string {
  return `DM-${randomSafeChars(4)}-${randomSafeChars(4)}-${randomSafeChars(4)}`;
}

export function normalizeRecoveryKey(raw: string): string {
  const stripped = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (stripped.startsWith('DM') && stripped.length === 14) {
    return `DM-${stripped.slice(2, 6)}-${stripped.slice(6, 10)}-${stripped.slice(10, 14)}`;
  }
  return raw.trim().toUpperCase();
}

export async function hashPassword(password: string, explicitSaltHex?: string): Promise<string> {
  const saltBytes = new Uint8Array(16);
  if (explicitSaltHex && /^[0-9a-f]{32}$/i.test(explicitSaltHex)) {
    for (let i = 0; i < 16; i++) {
      saltBytes[i] = parseInt(explicitSaltHex.slice(i * 2, i * 2 + 2), 16);
    }
  } else {
    crypto.getRandomValues(saltBytes);
  }
  const saltHex = Array.from(saltBytes, (b) => b.toString(16).padStart(2, '0')).join('');

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  const hashHex = Array.from(new Uint8Array(derivedBits), (b) => b.toString(16).padStart(2, '0')).join('');
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${saltHex}$${hashHex}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const [, iterStr, saltHex, expectedHex] = parts;
  if (Number(iterStr) !== PBKDF2_ITERATIONS || !/^[0-9a-f]{32}$/i.test(saltHex)) return false;
  const computed = await hashPassword(password, saltHex);
  const computedHex = computed.split('$')[3] || '';
  return timingSafeEqualStr(computedHex, expectedHex);
}

function isoAfter(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString().replace('T', ' ').slice(0, 19);
}

function isoNow(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

export function emailServiceConfigured(): boolean {
  return Boolean(process.env.EMAIL_API_KEY && process.env.EMAIL_FROM);
}

async function sendMagicLinkEmail(email: string, link: string): Promise<boolean> {
  const apiKey = process.env.EMAIL_API_KEY || '';
  const from = process.env.EMAIL_FROM || '';
  if (!apiKey || !from) return false;
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from,
        to: email,
        subject: 'Daimon 登入連結 / Your Daimon sign-in link',
        text: `點擊此連結登入 Daimon（15 分鐘內有效，僅可使用一次）：\n${link}\n\nIf you did not request this, ignore this email.`,
      }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;

export const isValidPassword = (password: string): boolean =>
  typeof password === 'string' && password.length >= 6 && password.length <= 128;

export interface SessionUser {
  id: string;
  email: string;
  locale: string;
}

async function issueUserSession(userId: string): Promise<string> {
  const db = getDaimonDatabase();
  const sessionToken = generateToken();
  if (!db) return sessionToken;
  const sessionHash = await sha256Hex(sessionToken);
  await db
    .prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(sessionHash, userId, isoAfter(SESSION_TTL_DAYS * 24 * 60))
    .run();
  return sessionToken;
}

export async function mergeAnonymousAssetsToUser(
  userId: string,
  anonymousId?: string | null,
): Promise<number> {
  const db = getDaimonDatabase();
  const cleanAnon = typeof anonymousId === 'string' ? anonymousId.trim() : '';
  if (!db || !/^[A-Za-z0-9_-]{8,64}$/.test(cleanAnon)) return 0;

  const anonOrders = await db
    .prepare(
      `SELECT id, sku, status FROM orders WHERE anonymous_id = ? AND (user_id IS NULL OR user_id = '')`,
    )
    .bind(cleanAnon)
    .all<{ id: string; sku: string; status: string }>();

  const rows = anonOrders.results ?? [];
  for (const row of rows) {
    await db
      .prepare(`UPDATE orders SET user_id = ? WHERE id = ? AND (user_id IS NULL OR user_id = '')`)
      .bind(userId, row.id)
      .run();
    if (row.status === 'paid') {
      await db
        .prepare(`INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)`)
        .bind(userId, row.sku, row.id)
        .run();
      await settleOrderCreditsIfPaid(row.id, userId);
    }
  }
  return rows.length;
}

async function allocateUniqueReferralCode(): Promise<string> {
  const db = getDaimonDatabase();
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = generateReferralCode();
    if (!db) return candidate;
    const collision = await db
      .prepare(`SELECT user_id FROM user_credentials WHERE referral_code = ?`)
      .bind(candidate)
      .first<{ user_id: string }>();
    if (!collision) return candidate;
  }
  return `DM${randomSafeChars(8)}`;
}

export async function authenticateOrRegisterWithPassword(opts: {
  mode?: 'auto' | 'login' | 'register';
  email: string;
  password: string;
  anonymousId?: string;
  referralCode?: string;
  locale?: string;
}): Promise<
  | {
      ok: true;
      action: 'registered' | 'signed_in';
      sessionToken: string;
      user: SessionUser;
      recoveryKey?: string;
      referralBonusApplied?: boolean;
    }
  | { ok: false; error: string; code: string }
> {
  const db = getDaimonDatabase();
  if (!db) return { ok: false, error: 'Database unavailable', code: 'DB_UNAVAILABLE' };

  const email = opts.email.trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { ok: false, error: '請輸入有效電子郵箱 / Invalid email address', code: 'INVALID_EMAIL' };
  }
  if (!isValidPassword(opts.password)) {
    return { ok: false, error: '密碼需至少 6 位字符 / Password must be at least 6 characters', code: 'WEAK_PASSWORD' };
  }

  const mode = opts.mode || 'auto';
  const existingUser = await db
    .prepare('SELECT id, email, locale FROM users WHERE email = ?')
    .bind(email)
    .first<SessionUser>();

  if (!existingUser) {
    if (mode === 'login') {
      return {
        ok: false,
        error: '此郵箱尚未註冊，請切換至「一鍵註冊領 +30 ✦」 / Account not found, tap Create Account',
        code: 'USER_NOT_FOUND',
      };
    }

    const userId = crypto.randomUUID();
    const userLocale = opts.locale === 'en' ? 'en' : 'zh-TW';
    const pwHash = await hashPassword(opts.password);
    const recoveryKey = generateRecoveryKey();
    const recHash = await sha256Hex(normalizeRecoveryKey(recoveryKey));
    const refCode = await allocateUniqueReferralCode();

    await db
      .prepare('INSERT INTO users (id, email, locale) VALUES (?, ?, ?)')
      .bind(userId, email, userLocale)
      .run();

    await db
      .prepare(
        `INSERT INTO user_credentials (user_id, password_hash, recovery_hash, referral_code, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .bind(userId, pwHash, recHash, refCode, isoNow())
      .run();

    await ensureWalletWithWelcomeBonus(userId);
    const refRes = await applyReferralBonus(opts.referralCode, userId);
    await mergeAnonymousAssetsToUser(userId, opts.anonymousId);
    const sessionToken = await issueUserSession(userId);

    return {
      ok: true,
      action: 'registered',
      sessionToken,
      user: { id: userId, email, locale: userLocale },
      recoveryKey,
      referralBonusApplied: refRes.applied,
    };
  }

  const cred = await db
    .prepare(`SELECT password_hash FROM user_credentials WHERE user_id = ?`)
    .bind(existingUser.id)
    .first<{ password_hash: string }>();

  if (!cred) {
    const pwHash = await hashPassword(opts.password);
    const recoveryKey = generateRecoveryKey();
    const recHash = await sha256Hex(normalizeRecoveryKey(recoveryKey));
    const refCode = await allocateUniqueReferralCode();

    await db
      .prepare(
        `INSERT INTO user_credentials (user_id, password_hash, recovery_hash, referral_code, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .bind(existingUser.id, pwHash, recHash, refCode, isoNow())
      .run();

    await ensureWalletWithWelcomeBonus(existingUser.id);
    await mergeAnonymousAssetsToUser(existingUser.id, opts.anonymousId);
    const sessionToken = await issueUserSession(existingUser.id);

    return {
      ok: true,
      action: 'registered',
      sessionToken,
      user: existingUser,
      recoveryKey,
    };
  }

  if (mode === 'register') {
    const matchesExisting = await verifyPassword(opts.password, cred.password_hash);
    if (!matchesExisting) {
      return {
        ok: false,
        error: '此郵箱已註冊，請直接輸入正確密碼登入（或用主權金鑰重設）',
        code: 'EMAIL_ALREADY_REGISTERED',
      };
    }
  } else {
    const valid = await verifyPassword(opts.password, cred.password_hash);
    if (!valid) {
      return {
        ok: false,
        error: '密碼不正確，請重試或使用主權救援金鑰重設 / Incorrect password',
        code: 'INVALID_PASSWORD',
      };
    }
  }

  await ensureWalletWithWelcomeBonus(existingUser.id);
  await mergeAnonymousAssetsToUser(existingUser.id, opts.anonymousId);
  const sessionToken = await issueUserSession(existingUser.id);

  return {
    ok: true,
    action: 'signed_in',
    sessionToken,
    user: existingUser,
  };
}

export async function recoverAccountWithKey(opts: {
  email: string;
  recoveryKey: string;
  newPassword: string;
  anonymousId?: string;
}): Promise<
  | { ok: true; sessionToken: string; user: SessionUser; newRecoveryKey: string }
  | { ok: false; error: string }
> {
  const db = getDaimonDatabase();
  if (!db) return { ok: false, error: 'Database unavailable' };

  const email = opts.email.trim().toLowerCase();
  if (!isValidEmail(email)) return { ok: false, error: '請輸入有效郵箱' };
  if (!isValidPassword(opts.newPassword)) return { ok: false, error: '新密碼需至少 6 位字符' };

  const user = await db
    .prepare('SELECT id, email, locale FROM users WHERE email = ?')
    .bind(email)
    .first<SessionUser>();
  if (!user) return { ok: false, error: '郵箱或主權救援金鑰不正確' };

  const cred = await db
    .prepare('SELECT recovery_hash FROM user_credentials WHERE user_id = ?')
    .bind(user.id)
    .first<{ recovery_hash: string }>();
  if (!cred) return { ok: false, error: '郵箱或主權救援金鑰不正確' };

  const candidateHash = await sha256Hex(normalizeRecoveryKey(opts.recoveryKey));
  if (!timingSafeEqualStr(candidateHash, cred.recovery_hash)) {
    return { ok: false, error: '主權救援金鑰不正確，請核對 DM-XXXX-XXXX-XXXX 格式' };
  }

  const nextPasswordHash = await hashPassword(opts.newPassword);
  const newRecoveryKey = generateRecoveryKey();
  const nextRecoveryHash = await sha256Hex(normalizeRecoveryKey(newRecoveryKey));

  await db
    .prepare(
      `UPDATE user_credentials
         SET password_hash = ?, recovery_hash = ?, updated_at = ?
       WHERE user_id = ?`,
    )
    .bind(nextPasswordHash, nextRecoveryHash, isoNow(), user.id)
    .run();

  await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id).run();

  await ensureWalletWithWelcomeBonus(user.id);
  await mergeAnonymousAssetsToUser(user.id, opts.anonymousId);
  const sessionToken = await issueUserSession(user.id);

  return { ok: true, sessionToken, user, newRecoveryKey };
}

export async function requestMagicLink(email: string, anonymousId?: string): Promise<{ sent: boolean }> {
  const db = getDaimonDatabase();
  if (!db || !isValidEmail(email) || !emailServiceConfigured()) return { sent: false };
  const token = generateToken();
  const hash = await sha256Hex(token);
  await db
    .prepare('INSERT INTO auth_tokens (token_hash, email, expires_at) VALUES (?, ?, ?)')
    .bind(hash, email.toLowerCase(), isoAfter(TOKEN_TTL_MINUTES))
    .run();

  const base = (process.env.APP_BASE_URL || 'https://daimon.quest').replace(/\/$/, '');
  const anonQuery =
    anonymousId && /^[A-Za-z0-9_-]{8,64}$/.test(anonymousId)
      ? `&anon=${encodeURIComponent(anonymousId)}`
      : '';
  const link = `${base}/api/auth/verify?token=${token}${anonQuery}`;
  const sent = await sendMagicLinkEmail(email.toLowerCase(), link);
  return { sent };
}

export async function verifyMagicLink(
  token: string,
  anonymousId?: string,
): Promise<{ sessionToken: string; user: SessionUser } | null> {
  const db = getDaimonDatabase();
  if (!db || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
  const hash = await sha256Hex(token);
  const row = await db
    .prepare(`SELECT email, expires_at, used_at FROM auth_tokens WHERE token_hash = ?`)
    .bind(hash)
    .first<{ email: string; expires_at: string; used_at: string | null }>();
  if (!row || row.used_at) return null;
  if (row.expires_at < isoNow()) return null;

  await db.prepare('UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?').bind(isoNow(), hash).run();

  const email = row.email;
  let user = await db
    .prepare('SELECT id, email, locale FROM users WHERE email = ?')
    .bind(email)
    .first<SessionUser>();
  if (!user) {
    const id = crypto.randomUUID();
    await db.prepare('INSERT INTO users (id, email) VALUES (?, ?)').bind(id, email).run();
    user = { id, email, locale: 'zh-TW' };
  }

  await ensureWalletWithWelcomeBonus(user.id);
  await mergeAnonymousAssetsToUser(user.id, anonymousId);
  const sessionToken = await issueUserSession(user.id);
  return { sessionToken, user };
}

export async function getSessionUser(sessionToken: string | undefined | null): Promise<SessionUser | null> {
  const db = getDaimonDatabase();
  if (!db || !sessionToken || !/^[a-f0-9]{64}$/.test(sessionToken)) return null;
  const hash = await sha256Hex(sessionToken);
  const row = await db
    .prepare(
      `SELECT s.user_id AS id, u.email AS email, u.locale AS locale, s.expires_at AS expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .bind(hash)
    .first<{ id: string; email: string; locale: string; expires_at: string }>();
  if (!row || row.expires_at < isoNow()) return null;
  return { id: row.id, email: row.email, locale: row.locale };
}

export async function destroySession(sessionToken: string): Promise<void> {
  const db = getDaimonDatabase();
  if (!db) return;
  const hash = await sha256Hex(sessionToken);
  await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run();
}

export function sessionCookie(token: string, maxAgeDays = SESSION_TTL_DAYS): string {
  return `daimon_session=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${maxAgeDays * 86_400}`;
}

export function clearSessionCookie(): string {
  return 'daimon_session=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0';
}
