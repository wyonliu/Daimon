/**
 * Daimon Server Payments — Stripe 服务端订单（Webhook 驱动权益）
 *
 * 口径（基线 §五）：
 * - 价格只认服务端 SKU 目录，客户端传价无效。
 * - 订单由 POST /api/checkout 创建（pending），只有 Stripe Webhook 的
 *   checkout.session.completed 才能置 paid 并发放权益；charge.refunded 撤销。
 * - Webhook 签名校验手工实现（HMAC-SHA256 + 时间容差），不引入 stripe SDK，
 *   保持 edge 包体最小。
 * - 未配置 STRIPE_SECRET_KEY 时所有入口安全拒绝，绝不伪造支付态。
 */

import { getDaimonDatabase } from './database';
import { sha256Hex } from './auth';

// ==================== SKU 目录（服务端唯一定价） ====================

export interface SkuDef {
  sku: string;
  name: string;
  nameEn: string;
  amountCents: number;
  currency: 'usd' | 'hkd';
  kind: 'subscription-year' | 'subscription-month' | 'one-off';
}

export const SKU_CATALOG: Record<string, SkuDef> = {
  'member-year': { sku: 'member-year', name: '年度会员', nameEn: 'Annual Membership', amountCents: 4999, currency: 'usd', kind: 'subscription-year' },
  'member-month': { sku: 'member-month', name: '月度会员', nameEn: 'Monthly Membership', amountCents: 899, currency: 'usd', kind: 'subscription-month' },
  'report-relationship': { sku: 'report-relationship', name: '关系深度报告', nameEn: 'Relationship Report', amountCents: 899, currency: 'usd', kind: 'one-off' },
  'report-annual': { sku: 'report-annual', name: '年度深度报告', nameEn: 'Annual Report', amountCents: 1199, currency: 'usd', kind: 'one-off' },
  'naming': { sku: 'naming', name: '八字起名', nameEn: 'BaZi Naming', amountCents: 4999, currency: 'usd', kind: 'one-off' },
};

export function paymentsConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

// ==================== Checkout ====================

export async function createCheckoutSession(opts: {
  sku: string;
  userId?: string | null;
  anonymousId?: string;
}): Promise<{ checkoutUrl: string; orderId: string } | { error: string }> {
  const def = SKU_CATALOG[opts.sku];
  if (!def) return { error: 'Unknown SKU' };
  const secret = process.env.STRIPE_SECRET_KEY || '';
  const db = getDaimonDatabase();
  if (!secret || !db) return { error: 'Payments not configured' };

  const base = (process.env.APP_BASE_URL || 'https://daimon-aqa.pages.dev').replace(/\/$/, '');
  const orderId = crypto.randomUUID();

  const params = new URLSearchParams({
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': def.currency,
    'line_items[0][price_data][unit_amount]': String(def.amountCents),
    'line_items[0][price_data][product_data][name]': def.nameEn,
    success_url: `${base}/success?order=${orderId}`,
    cancel_url: `${base}/pricing`,
    'metadata[order_id]': orderId,
    'metadata[sku]': def.sku,
  });
  if (opts.userId) params.set('metadata[user_id]', opts.userId);

  const resp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': orderId,
    },
    body: params.toString(),
  });
  if (!resp.ok) {
    console.error('Stripe checkout error:', resp.status, await resp.text());
    return { error: 'Checkout creation failed' };
  }
  const session = await resp.json() as { id: string; url: string };

  await db.prepare(
    `INSERT INTO orders (id, user_id, anonymous_id, sku, amount_cents, currency, status, stripe_session_id)
     VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`
  ).bind(orderId, opts.userId ?? null, (opts.anonymousId || '').slice(0, 64), def.sku, def.amountCents, def.currency, session.id).run();

  return { checkoutUrl: session.url, orderId };
}

// ==================== Webhook 签名校验 ====================

async function hmacSha256Hex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string,
  toleranceSeconds = 300,
): Promise<boolean> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (!secret || !signatureHeader) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map(kv => kv.split('=') as [string, string])
  );
  const t = parts['t'];
  const v1 = parts['v1'];
  if (!t || !v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSeconds) return false;
  const expected = await hmacSha256Hex(secret, `${t}.${rawBody}`);
  return expected === v1;
}

// ==================== Webhook 事件处理 ====================

interface StripeEvent {
  type: string;
  data: { object: Record<string, unknown> };
}

export async function handleStripeEvent(rawBody: string): Promise<{ handled: string } | { error: string }> {
  const db = getDaimonDatabase();
  if (!db) return { error: 'Database unavailable' };
  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return { error: 'Invalid JSON' };
  }

  if (event.type === 'checkout.session.completed') {
    const obj = event.data.object as {
      id?: string;
      payment_intent?: string;
      payment_status?: string;
      metadata?: { order_id?: string; sku?: string; user_id?: string };
    };
    const orderId = obj.metadata?.order_id;
    if (!orderId) return { error: 'Missing order metadata' };
    if (obj.payment_status !== 'paid') return { handled: 'ignored-unpaid-session' };

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    // 幂等：仅 pending → paid 转移才发权益
    const order = await db.prepare(
      `UPDATE orders SET status = 'paid', paid_at = ?, stripe_payment_intent = ?
       WHERE id = ? AND status = 'pending'
       RETURNING id, user_id, sku`
    ).bind(now, obj.payment_intent || null, orderId).first<{ id: string; user_id: string | null; sku: string }>();

    if (order && order.user_id) {
      await db.prepare(
        `INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)`
      ).bind(order.user_id, order.sku, order.id).run();
    }
    return { handled: 'checkout.session.completed' };
  }

  if (event.type === 'charge.refunded') {
    const obj = event.data.object as { payment_intent?: string };
    if (!obj.payment_intent) return { handled: 'ignored-refund-without-pi' };
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const order = await db.prepare(
      `UPDATE orders SET status = 'refunded', refunded_at = ?
       WHERE stripe_payment_intent = ? AND status = 'paid'
       RETURNING id`
    ).bind(now, obj.payment_intent).first<{ id: string }>();
    if (order) {
      await db.prepare(
        `UPDATE entitlements SET revoked_at = ? WHERE order_id = ? AND revoked_at IS NULL`
      ).bind(now, order.id).run();
    }
    return { handled: 'charge.refunded' };
  }

  return { handled: `ignored-${event.type}` };
}

// ==================== 权益查询 ====================

export async function listEntitlements(userId: string): Promise<{ sku: string; createdAt: string }[]> {
  const db = getDaimonDatabase();
  if (!db) return [];
  const rows = await db.prepare(
    `SELECT sku, created_at FROM entitlements WHERE user_id = ? AND revoked_at IS NULL ORDER BY created_at DESC`
  ).bind(userId).all<{ sku: string; created_at: string }>();
  return (rows.results ?? []).map(r => ({ sku: r.sku, createdAt: r.created_at }));
}

/** 供排查用的请求指纹（不存支付细节，只存雜湊） */
export async function requestFingerprint(parts: string[]): Promise<string> {
  return sha256Hex(parts.join('|'));
}
