/**
 * Daimon Server Payments — Dual-Funnel StoreKit 2 / Stripe SKU Catalog
 *
 * 1. Impulse Micro-Unlocks (Co-Star benchmark: $3.99–$8.99):
 *    - `unlock-bond-synastry` ($3.99)
 *    - `unlock-turning-point` ($4.99)
 *    - `unlock-decision-dossier` ($6.99)
 *    - `unlock-bilingual-naming` ($8.99)
 * 2. Core Sanctuary Subscriptions (CHANI benchmark: $7.99/mo · $59.99/yr):
 *    - `sanctuary-month` ($7.99/mo)
 *    - `sanctuary-year` ($59.99/yr)
 * (Legacy SKU keys `member-year`, `member-month`, `naming`, etc. preserved for backward compatibility)
 */

import { getDaimonDatabase } from './database';
import { sha256Hex } from './auth';

export interface SkuDef {
  sku: string;
  appleProductId: string;
  name: string;
  nameEn: string;
  amountCents: number;
  currency: 'usd' | 'hkd';
  kind: 'subscription-year' | 'subscription-month' | 'one-off';
}

export const SKU_CATALOG: Record<string, SkuDef> = {
  // Flagship 0.9.0 -> 1.0.0 Global Dual Funnel (USD)
  'sanctuary-month': {
    sku: 'sanctuary-month',
    appleProductId: 'quest.daimon.sub.monthly',
    name: 'Daimon 月度聖殿會員',
    nameEn: 'Daimon Sanctuary Monthly',
    amountCents: 799,
    currency: 'usd',
    kind: 'subscription-month',
  },
  'sanctuary-year': {
    sku: 'sanctuary-year',
    appleProductId: 'quest.daimon.sub.yearly',
    name: 'Daimon 年度聖殿年卡',
    nameEn: 'Daimon Sanctuary Annual',
    amountCents: 5999,
    currency: 'usd',
    kind: 'subscription-year',
  },
  'chat-pack': {
    sku: 'chat-pack',
    appleProductId: 'quest.daimon.unlock.chat.pack',
    name: '守護靈深度對話暢聊包',
    nameEn: 'Daimon Deep Session Pack',
    amountCents: 499,
    currency: 'usd',
    kind: 'one-off',
  },
  'bond-deep': {
    sku: 'bond-deep',
    appleProductId: 'quest.daimon.unlock.bond.deep',
    name: '雙人合盤深度破局報告',
    nameEn: 'Dual Bond Deep Dossier',
    amountCents: 399,
    currency: 'usd',
    kind: 'one-off',
  },
  'relationship-crossroads': {
    sku: 'relationship-crossroads',
    appleProductId: 'quest.daimon.unlock.relationship.crossroads',
    name: '關係進退決斷專案',
    nameEn: 'Stay-or-Go Crossroads Dossier',
    amountCents: 499,
    currency: 'usd',
    kind: 'one-off',
  },
  'annual-pivot': {
    sku: 'annual-pivot',
    appleProductId: 'quest.daimon.unlock.annual.pivot',
    name: '流年大運關鍵轉折專刊',
    nameEn: 'Annual Turning-Point Dossier',
    amountCents: 599,
    currency: 'usd',
    kind: 'one-off',
  },
  'career-pivot': {
    sku: 'career-pivot',
    appleProductId: 'quest.daimon.unlock.career.pivot',
    name: 'Offer／跳槽／創業擇時專案',
    nameEn: 'Career & Venture Timing Dossier',
    amountCents: 699,
    currency: 'usd',
    kind: 'one-off',
  },
  'naming-atelier': {
    sku: 'naming-atelier',
    appleProductId: 'quest.daimon.unlock.naming.atelier',
    name: '喜用神雙語賜名館全案',
    nameEn: 'Bilingual Naming Atelier',
    amountCents: 899,
    currency: 'usd',
    kind: 'one-off',
  },
  'unlock-bond-synastry': {
    sku: 'unlock-bond-synastry',
    appleProductId: 'quest.daimon.unlock.bond.deep',
    name: '雙人合盤與大運同頻深解',
    nameEn: 'Dual-Chart Bond & Timing Deep Unlock',
    amountCents: 399,
    currency: 'usd',
    kind: 'one-off',
  },
  'unlock-turning-point': {
    sku: 'unlock-turning-point',
    appleProductId: 'quest.daimon.unlock.annual.pivot',
    name: '流年大運關鍵轉折點解碼',
    nameEn: 'Decade & Annual Turning-Point Decode',
    amountCents: 599,
    currency: 'usd',
    kind: 'one-off',
  },
  'unlock-decision-dossier': {
    sku: 'unlock-decision-dossier',
    appleProductId: 'quest.daimon.unlock.career.pivot',
    name: '現實重大抉擇專案報告',
    nameEn: 'High-Stakes Reality Decision Dossier',
    amountCents: 699,
    currency: 'usd',
    kind: 'one-off',
  },
  'unlock-bilingual-naming': {
    sku: 'unlock-bilingual-naming',
    appleProductId: 'quest.daimon.unlock.naming.atelier',
    name: '喜用神中英雙語賜名典藏案',
    nameEn: 'Favorable-Element Bilingual Naming Atelier',
    amountCents: 899,
    currency: 'usd',
    kind: 'one-off',
  },

  // Backward-compatible legacy catalog entries (used by existing integration tests)
  'member-year': { sku: 'member-year', appleProductId: 'quest.daimon.legacy.year', name: '年度会员', nameEn: 'Annual Membership', amountCents: 4999, currency: 'usd', kind: 'subscription-year' },
  'member-month': { sku: 'member-month', appleProductId: 'quest.daimon.legacy.month', name: '月度会员', nameEn: 'Monthly Membership', amountCents: 899, currency: 'usd', kind: 'subscription-month' },
  'report-relationship': { sku: 'report-relationship', appleProductId: 'quest.daimon.unlock.bond', name: '关系深度报告', nameEn: 'Relationship Report', amountCents: 899, currency: 'usd', kind: 'one-off' },
  'report-annual': { sku: 'report-annual', appleProductId: 'quest.daimon.unlock.turningpoint', name: '年度深度报告', nameEn: 'Annual Report', amountCents: 1199, currency: 'usd', kind: 'one-off' },
  'naming': { sku: 'naming', appleProductId: 'quest.daimon.unlock.naming', name: '八字起名', nameEn: 'BaZi Naming', amountCents: 4999, currency: 'usd', kind: 'one-off' },
};

export const SKU_ALIASES: Record<string, string> = {
  trial: 'annual-pivot', pro: 'sanctuary-month', master: 'sanctuary-year',
  deep: 'career-pivot', chat: 'sanctuary-month', timing: 'career-pivot',
};
export function resolveSku(rawSku: string): SkuDef | null {
  return SKU_CATALOG[rawSku] ?? (SKU_ALIASES[rawSku] ? SKU_CATALOG[SKU_ALIASES[rawSku]] ?? null : null);
}
export function sanitizeReturnUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '/';
  const s = raw.trim();
  return s.startsWith('/') && !s.startsWith('//') ? s.slice(0, 180) : '/';
}

export function paymentsConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

export async function createCheckoutSession(opts: {
  sku: string;
  userId?: string | null;
  anonymousId?: string;
  returnUrl?: string;
}): Promise<{ checkoutUrl: string; orderId: string } | { error: string }> {
  const def = resolveSku(opts.sku);
  const safeReturn = sanitizeReturnUrl(opts.returnUrl || '/pricing');
  if (!def) return { error: 'Unknown SKU' };
  const secret = process.env.STRIPE_SECRET_KEY || '';
  const db = getDaimonDatabase();
  if (!secret || !db) return { error: 'Payments not configured' };

  const base = (process.env.APP_BASE_URL || 'https://daimon.quest').replace(/\/$/, '');
  const orderId = crypto.randomUUID();
  const isSub = def.kind === 'subscription-month' || def.kind === 'subscription-year';

  const params = new URLSearchParams({
    mode: isSub ? 'subscription' : 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': def.currency,
    'line_items[0][price_data][unit_amount]': String(def.amountCents),
    'line_items[0][price_data][product_data][name]': def.nameEn,
    success_url: `${base}/success?order=${orderId}&sku=${encodeURIComponent(def.sku)}&returnUrl=${encodeURIComponent(safeReturn)}`,
    cancel_url: `${base}${safeReturn}`,
    'metadata[order_id]': orderId,
    'metadata[sku]': def.sku,
  });
  if (isSub) {
    params.set('line_items[0][price_data][recurring][interval]', def.kind === 'subscription-year' ? 'year' : 'month');
  }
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
     VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
  ).bind(orderId, opts.userId ?? null, (opts.anonymousId || '').slice(0, 64), def.sku, def.amountCents, def.currency, session.id).run();

  return { checkoutUrl: session.url, orderId };
}

async function hmacSha256Hex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string,
  toleranceSeconds = 300,
): Promise<boolean> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (!secret || !signatureHeader) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((kv) => kv.split('=') as [string, string]),
  );
  const t = parts['t'];
  const v1 = parts['v1'];
  if (!t || !v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSeconds) return false;
  const expected = await hmacSha256Hex(secret, `${t}.${rawBody}`);
  return expected === v1;
}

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
    const order = await db.prepare(
      `UPDATE orders SET status = 'paid', paid_at = ?, stripe_payment_intent = ?
       WHERE id = ? AND status = 'pending'
       RETURNING id, user_id, sku`,
    ).bind(now, obj.payment_intent || null, orderId).first<{ id: string; user_id: string | null; sku: string }>();

    if (order && order.user_id) {
      await db.prepare(
        `INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)`,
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
       RETURNING id`,
    ).bind(now, obj.payment_intent).first<{ id: string }>();
    if (order) {
      await db.prepare(
        `UPDATE entitlements SET revoked_at = ? WHERE order_id = ? AND revoked_at IS NULL`,
      ).bind(now, order.id).run();
    }
    return { handled: 'charge.refunded' };
  }

  return { handled: `ignored-${event.type}` };
}

export async function listEntitlements(userId: string): Promise<{ sku: string; createdAt: string }[]> {
  const db = getDaimonDatabase();
  if (!db) return [];
  const rows = await db.prepare(
    `SELECT sku, created_at FROM entitlements WHERE user_id = ? AND revoked_at IS NULL ORDER BY created_at DESC`,
  ).bind(userId).all<{ sku: string; created_at: string }>();
  return (rows.results ?? []).map((r) => ({ sku: r.sku, createdAt: r.created_at }));
}

export async function requestFingerprint(parts: string[]): Promise<string> {
  return sha256Hex(parts.join('|'));
}
