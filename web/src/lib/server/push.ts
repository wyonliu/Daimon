/**
 * Daimon Server Push — Web Push（VAPID）今日指引推送
 *
 * env:
 * - VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY（npx web-push generate-vapid-keys 生成）
 * - VAPID_SUBJECT（mailto: 或 https: 联系地址）
 * - CRON_SECRET（/api/cron/daily-push 的触发密钥）
 *
 * 发送内容只含一句话主题，不含完整出生资料；用户在系统层可随时关闭。
 */

import webpush from 'web-push';
import { getDaimonDatabase } from './database';

export interface PushSubscriptionRecord {
  id: number;
  user_id: string | null;
  anonymous_id: string;
  endpoint: string;
  keys: string; // JSON {"p256dh","auth"}
  locale: string;
}

export function pushConfigured(): boolean {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

function configureVapid(): void {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:support@daimon.app',
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
}

export async function saveSubscription(opts: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userId?: string | null;
  anonymousId?: string;
  locale?: string;
}): Promise<{ ok: boolean }> {
  const db = getDaimonDatabase();
  if (!db || !opts.endpoint.startsWith('https://') || opts.endpoint.length > 2048) return { ok: false };
  if (!opts.keys?.p256dh || !opts.keys?.auth) return { ok: false };
  await db.prepare(
    `INSERT INTO push_subscriptions (user_id, anonymous_id, endpoint, keys, locale)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, keys = excluded.keys, locale = excluded.locale`
  ).bind(
    opts.userId ?? null,
    (opts.anonymousId || '').slice(0, 64),
    opts.endpoint,
    JSON.stringify({ p256dh: opts.keys.p256dh, auth: opts.keys.auth }),
    opts.locale === 'en' ? 'en' : 'zh-TW',
  ).run();
  return { ok: true };
}

export async function removeSubscription(endpoint: string): Promise<void> {
  const db = getDaimonDatabase();
  if (!db) return;
  await db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').bind(endpoint).run();
}

/** 给单个订阅发送通知；过期订阅（404/410）自动清理。 */
export async function sendPush(
  sub: PushSubscriptionRecord,
  payload: { title: string; body: string; url?: string },
): Promise<'sent' | 'expired' | 'failed'> {
  if (!pushConfigured()) return 'failed';
  configureVapid();
  try {
    const keys = JSON.parse(sub.keys) as { p256dh: string; auth: string };
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys },
      JSON.stringify(payload),
      { TTL: 60 * 60 * 12 }, // 今日指引当日有效
    );
    const db = getDaimonDatabase();
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    await db?.prepare('UPDATE push_subscriptions SET last_sent_at = ? WHERE id = ?').bind(now, sub.id).run();
    return 'sent';
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) {
      await removeSubscription(sub.endpoint);
      return 'expired';
    }
    console.error('Push send failed:', status, err);
    return 'failed';
  }
}

/** 批量发送（cron 用）。payloadFactory 可按订阅 locale 定制文案。 */
export async function broadcastPush(
  payloadFactory: (sub: PushSubscriptionRecord) => { title: string; body: string; url?: string },
  limit = 500,
): Promise<{ sent: number; expired: number; failed: number }> {
  const db = getDaimonDatabase();
  if (!db) return { sent: 0, expired: 0, failed: 0 };
  const rows = await db.prepare(
    `SELECT id, user_id, anonymous_id, endpoint, keys, locale FROM push_subscriptions LIMIT ?`
  ).bind(limit).all<PushSubscriptionRecord>();
  const stats = { sent: 0, expired: 0, failed: 0 };
  for (const sub of rows.results ?? []) {
    const result = await sendPush(sub, payloadFactory(sub));
    stats[result === 'sent' ? 'sent' : result === 'expired' ? 'expired' : 'failed']++;
  }
  return stats;
}
