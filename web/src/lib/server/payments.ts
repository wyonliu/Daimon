/**
 * Daimon Server Payments — StoreKit 2 / Stripe SKU Catalog, Promo Engine, Credit Offsets & Reconciliation
 */

import { getDaimonDatabase } from './database';
import { sha256Hex } from './auth';
import {
  computeMaxCreditOffset,
  getWalletSummary,
  recordOrderCreditIntent,
  settleOrderCreditsIfPaid,
} from './credits';

export interface SkuDef {
  sku: string;
  appleProductId: string;
  name: string;
  nameEn: string;
  amountCents: number;
  currency: 'usd' | 'hkd';
  kind: 'subscription-year' | 'subscription-month' | 'one-off';
  defaultDestination?: string;
}

export const SKU_CATALOG: Record<string, SkuDef> = {
  'sanctuary-month': {
    sku: 'sanctuary-month',
    appleProductId: 'quest.daimon.sub.sanctuary.monthly',
    name: 'Daimon 月度聖殿會員',
    nameEn: 'Daimon Sanctuary Monthly',
    amountCents: 799,
    currency: 'usd',
    kind: 'subscription-month',
    defaultDestination: '/reading',
  },
  'sanctuary-year': {
    sku: 'sanctuary-year',
    appleProductId: 'quest.daimon.sub.sanctuary.yearly',
    name: 'Daimon 年度聖殿年卡',
    nameEn: 'Daimon Sanctuary Annual',
    amountCents: 5999,
    currency: 'usd',
    kind: 'subscription-year',
    defaultDestination: '/reading',
  },
  'chat-pack': {
    sku: 'chat-pack',
    appleProductId: 'quest.daimon.unlock.chat.pack',
    name: '守護靈深度對話暢聊包（30輪 / +150✦）',
    nameEn: 'Daimon Deep Session Pack (30 Turns / +150 Credits)',
    amountCents: 499,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/reading',
  },
  'credits-300': {
    sku: 'credits-300',
    appleProductId: 'quest.daimon.credits.300',
    name: '300 ✦ 靈犀積分儲值包',
    nameEn: '300 Daimon Credits Pack',
    amountCents: 799,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/account',
  },
  'credits-800': {
    sku: 'credits-800',
    appleProductId: 'quest.daimon.credits.800',
    name: '800 ✦ 宗師靈犀積分金庫',
    nameEn: '800 Daimon Credits Vault Pack',
    amountCents: 1699,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/account',
  },
  'bond-deep': {
    sku: 'bond-deep',
    appleProductId: 'quest.daimon.unlock.bond.deep',
    name: '雙人合盤深度破局報告',
    nameEn: 'Dual Bond Deep Dossier',
    amountCents: 399,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/bond',
  },
  'relationship-crossroads': {
    sku: 'relationship-crossroads',
    appleProductId: 'quest.daimon.unlock.relationship.crossroads',
    name: '關係進退決斷專案',
    nameEn: 'Stay-or-Go Crossroads Dossier',
    amountCents: 499,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/decisions?tab=relationship',
  },
  'annual-pivot': {
    sku: 'annual-pivot',
    appleProductId: 'quest.daimon.unlock.annual.pivot',
    name: '流年大運關鍵轉折專刊',
    nameEn: 'Annual Turning-Point Dossier',
    amountCents: 599,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/reading',
  },
  'career-pivot': {
    sku: 'career-pivot',
    appleProductId: 'quest.daimon.unlock.career.pivot',
    name: 'Offer／跳槽／創業擇時專案',
    nameEn: 'Career & Venture Timing Dossier',
    amountCents: 699,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/decisions?tab=career',
  },
  'vow-atelier': {
    sku: 'vow-atelier',
    appleProductId: 'quest.daimon.unlock.vow.atelier',
    name: '心願聖殿多願並行與九十日破局曆',
    nameEn: 'Vow Sanctuary Multi-Vow & 90-Day Strike Pass',
    amountCents: 399,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/vows',
  },
  'naming-atelier': {
    sku: 'naming-atelier',
    appleProductId: 'quest.daimon.unlock.naming.atelier',
    name: '喜用神雙語賜名館全案',
    nameEn: 'Bilingual Naming Atelier',
    amountCents: 899,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/decisions?tab=naming',
  },
  'unlock-bond-synastry': {
    sku: 'unlock-bond-synastry',
    appleProductId: 'quest.daimon.unlock.bond.deep',
    name: '雙人合盤與大運同頻深解',
    nameEn: 'Dual-Chart Bond & Timing Deep Unlock',
    amountCents: 399,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/bond',
  },
  'unlock-turning-point': {
    sku: 'unlock-turning-point',
    appleProductId: 'quest.daimon.unlock.annual.pivot',
    name: '流年大運關鍵轉折點解碼',
    nameEn: 'Decade & Annual Turning-Point Decode',
    amountCents: 599,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/reading',
  },
  'unlock-decision-dossier': {
    sku: 'unlock-decision-dossier',
    appleProductId: 'quest.daimon.unlock.career.pivot',
    name: '現實重大抉擇專案報告',
    nameEn: 'High-Stakes Reality Decision Dossier',
    amountCents: 699,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/decisions?tab=career',
  },
  'unlock-bilingual-naming': {
    sku: 'unlock-bilingual-naming',
    appleProductId: 'quest.daimon.unlock.naming.atelier',
    name: '喜用神中英雙語賜名典藏案',
    nameEn: 'Favorable-Element Bilingual Naming Atelier',
    amountCents: 899,
    currency: 'usd',
    kind: 'one-off',
    defaultDestination: '/decisions?tab=naming',
  },
  'member-year': { sku: 'member-year', appleProductId: 'quest.daimon.legacy.year', name: '年度会员', nameEn: 'Annual Membership', amountCents: 4999, currency: 'usd', kind: 'subscription-year', defaultDestination: '/reading' },
  'member-month': { sku: 'member-month', appleProductId: 'quest.daimon.legacy.month', name: '月度会员', nameEn: 'Monthly Membership', amountCents: 899, currency: 'usd', kind: 'subscription-month', defaultDestination: '/reading' },
  'report-relationship': { sku: 'report-relationship', appleProductId: 'quest.daimon.unlock.bond', name: '关系深度报告', nameEn: 'Relationship Report', amountCents: 899, currency: 'usd', kind: 'one-off', defaultDestination: '/bond' },
  'report-annual': { sku: 'report-annual', appleProductId: 'quest.daimon.unlock.turningpoint', name: '年度深度报告', nameEn: 'Annual Report', amountCents: 1199, currency: 'usd', kind: 'one-off', defaultDestination: '/reading' },
  'naming': { sku: 'naming', appleProductId: 'quest.daimon.unlock.naming', name: '八字起名', nameEn: 'BaZi Naming', amountCents: 4999, currency: 'usd', kind: 'one-off', defaultDestination: '/naming' },
};

export const SKU_ALIASES: Record<string, string> = {
  trial: 'annual-pivot',
  pro: 'sanctuary-month',
  master: 'sanctuary-year',
  deep: 'career-pivot',
  chat: 'sanctuary-month',
  timing: 'career-pivot',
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

let cachedLaunchPromoId: string | null = null;

async function resolveOrProvisionStripePromoId(secret: string, rawCode?: string): Promise<string | null> {
  if (!rawCode) return null;
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) return null;
  if (code === 'DAIMON20' && cachedLaunchPromoId) return cachedLaunchPromoId;

  try {
    const lookup = await fetch(
      `https://api.stripe.com/v1/promotion_codes?code=${encodeURIComponent(code)}&active=true&limit=1`,
      { headers: { Authorization: `Bearer ${secret}` } },
    );
    if (lookup.ok) {
      const data = (await lookup.json()) as { data?: Array<{ id: string }> };
      const existingId = data.data?.[0]?.id || null;
      if (existingId) {
        if (code === 'DAIMON20') cachedLaunchPromoId = existingId;
        return existingId;
      }
    }
  } catch {
    // fall through to deterministic server discount
  }
  return null;
}

export interface CheckoutAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  ref?: string;
}

export async function createCheckoutSession(opts: {
  sku: string;
  userId?: string | null;
  userEmail?: string | null;
  anonymousId?: string;
  returnUrl?: string;
  locale?: string;
  promoCode?: string;
  useCreditsOffset?: boolean;
  attribution?: CheckoutAttribution;
}): Promise<
  | {
      checkoutUrl: string;
      orderId: string;
      promoApplied?: boolean;
      creditsOffsetUsed?: number;
      creditDiscountCents?: number;
      effectiveCents?: number;
    }
  | { error: string }
> {
  const def = resolveSku(opts.sku);
  if (!def) return { error: 'Unknown SKU' };

  const requestedReturn = sanitizeReturnUrl(opts.returnUrl || '/pricing');
  const postPurchaseReturn =
    requestedReturn === '/pricing' && def.defaultDestination
      ? def.defaultDestination
      : requestedReturn;

  const secret = process.env.STRIPE_SECRET_KEY || '';
  const db = getDaimonDatabase();
  if (!secret || !db) return { error: 'Payments not configured' };

  const base = (process.env.APP_BASE_URL || 'https://daimon.quest').replace(/\/$/, '');
  const orderId = crypto.randomUUID();
  const isSub = def.kind === 'subscription-month' || def.kind === 'subscription-year';
  const isZh = opts.locale === 'zh-TW';
  const safeAnon = (opts.anonymousId || '').slice(0, 64);

  const normalizedPromo = (opts.promoCode || '').trim().toUpperCase();
  const promoId = await resolveOrProvisionStripePromoId(secret, normalizedPromo);
  const serverDirectLaunchDiscount = !promoId && normalizedPromo === 'DAIMON20';
  const afterPromoCents = serverDirectLaunchDiscount
    ? Math.round(def.amountCents * 0.8)
    : def.amountCents;

  let creditsOffsetUsed = 0;
  let creditDiscountCents = 0;
  let effectiveCents = afterPromoCents;
  const isPureCreditPack = def.sku === 'credits-300' || def.sku === 'credits-800';

  if (opts.useCreditsOffset && opts.userId && !isSub && !isPureCreditPack && !promoId) {
    const wallet = await getWalletSummary(opts.userId).catch(() => null);
    if (wallet && wallet.balance > 0) {
      const offset = computeMaxCreditOffset(afterPromoCents, wallet.balance);
      if (offset.creditsUsed > 0) {
        creditsOffsetUsed = offset.creditsUsed;
        creditDiscountCents = offset.discountCents;
        effectiveCents = offset.finalCents;
      }
    }
  }

  const baseProductTitle = isZh ? `${def.name} · ${def.nameEn}` : def.nameEn;
  const tags: string[] = [];
  if (serverDirectLaunchDiscount) tags.push('DAIMON20 -20%');
  if (creditsOffsetUsed > 0) tags.push(`${creditsOffsetUsed}✦ -\$${(creditDiscountCents / 100).toFixed(2)}`.replace('\$', '$'));
  const productTitle = tags.length > 0 ? `${baseProductTitle} (${tags.join(' · ')})` : baseProductTitle;

  const params = new URLSearchParams({
    mode: isSub ? 'subscription' : 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': def.currency,
    'line_items[0][price_data][unit_amount]': String(effectiveCents),
    'line_items[0][price_data][product_data][name]': productTitle,
    success_url: `${base}/success?order=${orderId}&sku=${encodeURIComponent(def.sku)}&returnUrl=${encodeURIComponent(postPurchaseReturn)}`,
    cancel_url: `${base}${requestedReturn}`,
    'metadata[order_id]': orderId,
    'metadata[sku]': def.sku,
  });

  if (promoId) {
    params.set('discounts[0][promotion_code]', promoId);
    params.set('metadata[promo_code]', normalizedPromo.slice(0, 24));
  } else {
    params.set('allow_promotion_codes', 'true');
    if (serverDirectLaunchDiscount) {
      params.set('metadata[promo_code]', 'DAIMON20');
    }
  }

  if (creditsOffsetUsed > 0) {
    params.set('metadata[credits_offset]', String(creditsOffsetUsed));
  }
  if (safeAnon) params.set('metadata[anonymous_id]', safeAnon);
  if (opts.userEmail) params.set('customer_email', opts.userEmail);
  if (opts.attribution?.utmSource) params.set('metadata[utm_source]', opts.attribution.utmSource.slice(0, 48));
  if (opts.attribution?.utmMedium) params.set('metadata[utm_medium]', opts.attribution.utmMedium.slice(0, 48));
  if (opts.attribution?.utmCampaign) params.set('metadata[utm_campaign]', opts.attribution.utmCampaign.slice(0, 48));
  if (opts.attribution?.ref) params.set('metadata[ref]', opts.attribution.ref.slice(0, 48));

  if (isSub) {
    params.set('line_items[0][price_data][recurring][interval]', def.kind === 'subscription-year' ? 'year' : 'month');
    params.set('subscription_data[metadata][order_id]', orderId);
    params.set('subscription_data[metadata][sku]', def.sku);
    if (opts.userId) params.set('subscription_data[metadata][user_id]', opts.userId);
    if (opts.attribution?.utmSource) {
      params.set('subscription_data[metadata][utm_source]', opts.attribution.utmSource.slice(0, 48));
    }
  }
  if (opts.userId) params.set('metadata[user_id]', opts.userId);

  const resp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': orderId,
    },
    body: params.toString(),
  });
  if (!resp.ok) {
    console.error('Stripe checkout error:', resp.status, await resp.text());
    return { error: 'Checkout creation failed' };
  }
  const session = (await resp.json()) as { id: string; url: string };

  await db
    .prepare(
      `INSERT INTO orders (id, user_id, anonymous_id, sku, amount_cents, currency, status, stripe_session_id)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
    )
    .bind(orderId, opts.userId ?? null, safeAnon, def.sku, effectiveCents, def.currency, session.id)
    .run();

  await recordOrderCreditIntent({
    orderId,
    userId: opts.userId ?? null,
    creditsOffset: creditsOffsetUsed,
    discountCents: creditDiscountCents,
    sku: def.sku,
  }).catch(() => {});

  return {
    checkoutUrl: session.url,
    orderId,
    promoApplied: Boolean(promoId || serverDirectLaunchDiscount),
    creditsOffsetUsed,
    creditDiscountCents,
    effectiveCents,
  };
}

async function hmacSha256Hex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string,
  toleranceSeconds = 300,
): Promise<boolean> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (!secret || !signatureHeader) return false;
  const tokens = signatureHeader.split(',').map((s) => s.trim());
  let timestamp = '';
  const v1Candidates: string[] = [];
  for (const token of tokens) {
    const eqIdx = token.indexOf('=');
    if (eqIdx <= 0) continue;
    const k = token.slice(0, eqIdx);
    const v = token.slice(eqIdx + 1);
    if (k === 't') timestamp = v;
    else if (k === 'v1' && v) v1Candidates.push(v);
  }
  if (!timestamp || v1Candidates.length === 0) return false;
  const parsedTs = Number(timestamp);
  if (!Number.isFinite(parsedTs) || Math.abs(Date.now() / 1000 - parsedTs) > toleranceSeconds) return false;
  const expected = await hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
  return v1Candidates.some((candidate) => timingSafeEqualHex(expected, candidate));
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

  if (
    event.type === 'checkout.session.completed'
    || event.type === 'checkout.session.async_payment_succeeded'
  ) {
    const obj = event.data.object as {
      id?: string;
      payment_intent?: string;
      payment_status?: string;
      status?: string;
      metadata?: { order_id?: string; sku?: string; user_id?: string };
    };
    const orderId = obj.metadata?.order_id;
    if (!orderId) return { error: 'Missing order metadata' };
    if (event.type === 'checkout.session.completed' && obj.payment_status !== 'paid') {
      return { handled: 'ignored-unpaid-session' };
    }

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    await db
      .prepare(
        `UPDATE orders
           SET status = 'paid',
               paid_at = COALESCE(paid_at, ?),
               stripe_payment_intent = COALESCE(stripe_payment_intent, ?),
               user_id = COALESCE(user_id, ?)
         WHERE id = ? AND status IN ('pending', 'paid')`,
      )
      .bind(now, obj.payment_intent || null, obj.metadata?.user_id || null, orderId)
      .run();

    const order = await db
      .prepare(`SELECT id, user_id, sku FROM orders WHERE id = ? AND status = 'paid'`)
      .bind(orderId)
      .first<{ id: string; user_id: string | null; sku: string }>();

    if (order && order.user_id) {
      await db
        .prepare(`INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)`)
        .bind(order.user_id, order.sku, order.id)
        .run();
      await settleOrderCreditsIfPaid(order.id, order.user_id).catch(() => {});
    }
    return { handled: event.type };
  }

  if (event.type === 'customer.subscription.deleted') {
    const obj = event.data.object as { metadata?: { order_id?: string } };
    const orderId = obj.metadata?.order_id;
    if (!orderId) return { handled: 'ignored-sub-delete-without-order' };
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    await db
      .prepare(`UPDATE entitlements SET revoked_at = ? WHERE order_id = ? AND revoked_at IS NULL`)
      .bind(now, orderId)
      .run();
    return { handled: 'customer.subscription.deleted' };
  }

  if (event.type === 'charge.refunded') {
    const obj = event.data.object as { payment_intent?: string };
    if (!obj.payment_intent) return { handled: 'ignored-refund-without-pi' };
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const order = await db
      .prepare(
        `UPDATE orders SET status = 'refunded', refunded_at = ?
         WHERE stripe_payment_intent = ? AND status = 'paid'
         RETURNING id`,
      )
      .bind(now, obj.payment_intent)
      .first<{ id: string }>();
    if (order) {
      await db
        .prepare(`UPDATE entitlements SET revoked_at = ? WHERE order_id = ? AND revoked_at IS NULL`)
        .bind(now, order.id)
        .run();
    }
    return { handled: 'charge.refunded' };
  }

  return { handled: `ignored-${event.type}` };
}

export async function listEntitlements(userId: string): Promise<{ sku: string; orderId?: string; createdAt: string }[]> {
  const db = getDaimonDatabase();
  if (!db) return [];
  const rows = await db
    .prepare(
      `SELECT sku, order_id, created_at FROM entitlements WHERE user_id = ? AND revoked_at IS NULL ORDER BY created_at DESC`,
    )
    .bind(userId)
    .all<{ sku: string; order_id: string; created_at: string }>();
  return (rows.results ?? []).map((r) => ({ sku: r.sku, orderId: r.order_id, createdAt: r.created_at }));
}

export async function listActivePaidSkus(opts: {
  userId?: string | null;
  anonymousId?: string | null;
}): Promise<{ sku: string; orderId: string; createdAt: string }[]> {
  const db = getDaimonDatabase();
  if (!db) return [];

  const seenOrders = new Set<string>();
  const combined: { sku: string; orderId: string; createdAt: string }[] = [];

  if (opts.userId) {
    const ents = await listEntitlements(opts.userId);
    for (const e of ents) {
      const oid = e.orderId || `${opts.userId}:${e.sku}`;
      if (!seenOrders.has(oid)) {
        seenOrders.add(oid);
        combined.push({ sku: e.sku, orderId: oid, createdAt: e.createdAt });
      }
    }
  }

  const cleanAnon = typeof opts.anonymousId === 'string' ? opts.anonymousId.trim() : '';
  if (/^[A-Za-z0-9_-]{8,64}$/.test(cleanAnon)) {
    const anonRows = await db
      .prepare(
        `SELECT id, sku, COALESCE(paid_at, created_at) AS paid_ts
         FROM orders
         WHERE anonymous_id = ? AND status = 'paid'
         ORDER BY paid_at DESC LIMIT 25`,
      )
      .bind(cleanAnon)
      .all<{ id: string; sku: string; paid_ts: string }>();

    const nowMs = Date.now();
    for (const row of anonRows.results ?? []) {
      if (seenOrders.has(row.id)) continue;
      const def = SKU_CATALOG[row.sku];
      const paidMs = Date.parse(row.paid_ts.includes('T') ? row.paid_ts : `${row.paid_ts.replace(' ', 'T')}Z`);
      if (def?.kind === 'subscription-month' && Number.isFinite(paidMs) && nowMs - paidMs > 33 * 86_400_000) {
        continue;
      }
      if (def?.kind === 'subscription-year' && Number.isFinite(paidMs) && nowMs - paidMs > 367 * 86_400_000) {
        continue;
      }
      seenOrders.add(row.id);
      combined.push({ sku: row.sku, orderId: row.id, createdAt: row.paid_ts });
    }
  }

  return combined;
}

export async function requestFingerprint(parts: string[]): Promise<string> {
  return sha256Hex(parts.join('|'));
}
