/**
 * Daimon Server Auth — 邮箱魔法链接登录（无密码）
 *
 * 安全口径（与邀请令牌同标准）：
 * - 令牌/会话均为 256 位随机，库中只存 SHA-256 雜湊，明文只出现在邮件和 Cookie 里。
 * - 魔法链接 15 分钟过期、一次性使用；会话 30 天、HttpOnly + SameSite=Lax + Secure。
 * - 邮件发送走 Resend 兼容 HTTP API（env: EMAIL_API_KEY / EMAIL_FROM / APP_BASE_URL）；
 *   未配置时返回 sent:false，路由层按"开发模式"处理，绝不伪造登录态。
 */

import { getDaimonDatabase } from './database';

const TOKEN_TTL_MINUTES = 15;
const SESSION_TTL_DAYS = 30;

// ==================== Crypto helpers (edge-safe) ====================

export function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

function isoAfter(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString().replace('T', ' ').slice(0, 19);
}

function isoNow(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

// ==================== Email ====================

async function sendMagicLinkEmail(email: string, link: string): Promise<boolean> {
  const apiKey = process.env.EMAIL_API_KEY || '';
  const from = process.env.EMAIL_FROM || '';
  if (!apiKey || !from) return false;
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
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

// ==================== Core flows ====================

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;

/** 申请魔法链接。返回是否已发出（未配置邮件服务时 false）。 */
export async function requestMagicLink(email: string, anonymousId?: string): Promise<{ sent: boolean }> {
  const db = getDaimonDatabase();
  if (!db || !isValidEmail(email)) return { sent: false };
  const token = generateToken();
  const hash = await sha256Hex(token);
  await db.prepare(
    'INSERT INTO auth_tokens (token_hash, email, expires_at) VALUES (?, ?, ?)'
  ).bind(hash, email.toLowerCase(), isoAfter(TOKEN_TTL_MINUTES)).run();

  const base = (process.env.APP_BASE_URL || 'https://daimon.quest').replace(/\/$/, '');
  const anonQuery = anonymousId && /^[A-Za-z0-9_-]{8,64}$/.test(anonymousId) ? `&anon=${encodeURIComponent(anonymousId)}` : '';
  const link = `${base}/api/auth/verify?token=${token}${anonQuery}`;
  const sent = await sendMagicLinkEmail(email.toLowerCase(), link);
  return { sent };
}

export interface SessionUser {
  id: string;
  email: string;
  locale: string;
}

/** 校验魔法链接 → 建用户（如不存在）→ 建会话。返回会话明文 token（仅此一次）。 */
export async function verifyMagicLink(token: string): Promise<{ sessionToken: string; user: SessionUser } | null> {
  const db = getDaimonDatabase();
  if (!db || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
  const hash = await sha256Hex(token);
  const row = await db.prepare(
    `SELECT email, expires_at, used_at FROM auth_tokens WHERE token_hash = ?`
  ).bind(hash).first<{ email: string; expires_at: string; used_at: string | null }>();
  if (!row || row.used_at) return null;
  if (row.expires_at < isoNow()) return null;

  await db.prepare('UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?').bind(isoNow(), hash).run();

  const email = row.email;
  let user = await db.prepare('SELECT id, email, locale FROM users WHERE email = ?')
    .bind(email).first<SessionUser>();
  if (!user) {
    const id = crypto.randomUUID();
    await db.prepare('INSERT INTO users (id, email) VALUES (?, ?)').bind(id, email).run();
    user = { id, email, locale: 'zh-TW' };
  }

  const sessionToken = generateToken();
  const sessionHash = await sha256Hex(sessionToken);
  await db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(sessionHash, user.id, isoAfter(SESSION_TTL_DAYS * 24 * 60)).run();
  return { sessionToken, user };
}

/** 会话查询（middleware / route 通用）。 */
export async function getSessionUser(sessionToken: string | undefined | null): Promise<SessionUser | null> {
  const db = getDaimonDatabase();
  if (!db || !sessionToken || !/^[a-f0-9]{64}$/.test(sessionToken)) return null;
  const hash = await sha256Hex(sessionToken);
  const row = await db.prepare(
    `SELECT s.user_id AS id, u.email AS email, u.locale AS locale, s.expires_at AS expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  ).bind(hash).first<{ id: string; email: string; locale: string; expires_at: string }>();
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
