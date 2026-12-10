/**
 * Daimon Sovereign Credits & Viral Referral Engine (靈犀積分 ✦)
 *
 * Edge-safe, zero-external-SaaS atomic credit wallet & double-entry ledger on Cloudflare D1.
 * - Welcome signup bonus: +30 ✦
 * - Daily check-in reward: +5 ✦ / UTC day
 * - Viral friend referral: +25 ✦ inviter & +25 ✦ invitee
 * - Deep Daimon chat turn (beyond 3 free/day): -5 ✦ / turn
 * - Direct 100% credit unlock for dossiers: 100 ✦ – 220 ✦
 * - Checkout cash offset: 50 ✦ = $1.00 (2 cents / credit, up to 50% of order, Stripe min $0.50)
 */

import { getDaimonDatabase } from './database';

export const WELCOME_CREDITS = 30;
export const DAILY_CHECKIN_CREDITS = 5;
export const REFERRAL_INVITER_CREDITS = 25;
export const REFERRAL_INVITEE_CREDITS = 25;
export const CHAT_TURN_CREDIT_COST = 5;
export const CENTS_PER_CREDIT = 2; // 50 ✦ = $1.00

export const SKU_CREDIT_REDEEM_COST: Record<string, number> = {
  'vow-atelier': 60,
  'bond-deep': 100,
  'relationship-crossroads': 120,
  'chat-pack': 150,
  'annual-pivot': 150,
  'career-pivot': 180,
  'naming-atelier': 220,
};

export const SKU_CREDIT_GRANT_ON_PURCHASE: Record<string, number> = {
  'chat-pack': 150,
  'credits-300': 300,
  'credits-800': 800,
  'sanctuary-month': 100,
  'sanctuary-year': 300,
};

export interface CreditLedgerEntry {
  id: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  note: string | null;
  createdAt: string;
}

export interface WalletSummary {
  balance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  referralCount: number;
  referralCode: string | null;
  checkedInToday: boolean;
  recentLedger: CreditLedgerEntry[];
}

function isoNow(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function todayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Pure deterministic calculator for Stripe checkout partial credit offset.
 * Caps offset at 50% of payable amount while keeping final Stripe charge >= 50 cents ($0.50).
 */
export function computeMaxCreditOffset(
  payableCents: number,
  walletBalance: number,
): { creditsUsed: number; discountCents: number; finalCents: number } {
  if (!Number.isFinite(payableCents) || payableCents <= 50 || !Number.isFinite(walletBalance) || walletBalance <= 0) {
    return { creditsUsed: 0, discountCents: 0, finalCents: Math.max(0, Math.round(payableCents)) };
  }
  const roundedPayable = Math.round(payableCents);
  const maxHalfDiscount = Math.floor(roundedPayable * 0.5);
  const maxAboveStripeFloor = Math.max(0, roundedPayable - 50);
  const maxAllowedDiscountCents = Math.min(maxHalfDiscount, maxAboveStripeFloor);
  const maxCreditsByCap = Math.floor(maxAllowedDiscountCents / CENTS_PER_CREDIT);
  const creditsUsed = Math.max(0, Math.min(Math.floor(walletBalance), maxCreditsByCap));
  const discountCents = creditsUsed * CENTS_PER_CREDIT;
  return {
    creditsUsed,
    discountCents,
    finalCents: roundedPayable - discountCents,
  };
}

/**
 * Idempotently credits (+) a user's wallet using a unique refId.
 */
export async function grantCreditsIdempotent(opts: {
  userId: string;
  amount: number;
  reason: string;
  refId: string;
  note?: string;
}): Promise<{ applied: boolean; balance: number }> {
  const db = getDaimonDatabase();
  if (!db || opts.amount <= 0) return { applied: false, balance: 0 };

  const now = isoNow();
  await db
    .prepare(
      `INSERT OR IGNORE INTO credit_wallets (user_id, balance, lifetime_earned, lifetime_spent, updated_at)
       VALUES (?, 0, 0, 0, ?)`,
    )
    .bind(opts.userId, now)
    .run();

  const existing = await db
    .prepare(`SELECT id FROM credit_ledger WHERE ref_id = ?`)
    .bind(opts.refId)
    .first<{ id: string }>();

  if (existing) {
    const w = await db
      .prepare(`SELECT balance FROM credit_wallets WHERE user_id = ?`)
      .bind(opts.userId)
      .first<{ balance: number }>();
    return { applied: false, balance: w?.balance ?? 0 };
  }

  await db
    .prepare(
      `UPDATE credit_wallets
         SET balance = balance + ?,
             lifetime_earned = lifetime_earned + ?,
             updated_at = ?
       WHERE user_id = ?`,
    )
    .bind(opts.amount, opts.amount, now, opts.userId)
    .run();

  const wallet = await db
    .prepare(`SELECT balance FROM credit_wallets WHERE user_id = ?`)
    .bind(opts.userId)
    .first<{ balance: number }>();
  const balanceAfter = wallet?.balance ?? opts.amount;

  await db
    .prepare(
      `INSERT OR IGNORE INTO credit_ledger (id, user_id, delta, balance_after, reason, ref_id, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      crypto.randomUUID(),
      opts.userId,
      opts.amount,
      balanceAfter,
      opts.reason,
      opts.refId,
      opts.note ?? null,
      now,
    )
    .run();

  return { applied: true, balance: balanceAfter };
}

/**
 * Atomically deducts (-) credits only if wallet has >= amount (and refId hasn't been processed yet).
 */
export async function deductCreditsAtomic(opts: {
  userId: string;
  amount: number;
  reason: string;
  refId: string;
  note?: string;
}): Promise<{ ok: boolean; balance: number; alreadyProcessed?: boolean }> {
  const db = getDaimonDatabase();
  if (!db || opts.amount <= 0) return { ok: false, balance: 0 };

  const existing = await db
    .prepare(`SELECT balance_after FROM credit_ledger WHERE ref_id = ?`)
    .bind(opts.refId)
    .first<{ balance_after: number }>();
  if (existing) {
    return { ok: true, balance: existing.balance_after, alreadyProcessed: true };
  }

  const now = isoNow();
  const upd = await db
    .prepare(
      `UPDATE credit_wallets
         SET balance = balance - ?,
             lifetime_spent = lifetime_spent + ?,
             updated_at = ?
       WHERE user_id = ? AND balance >= ?`,
    )
    .bind(opts.amount, opts.amount, now, opts.userId, opts.amount)
    .run();

  const changed = Number((upd as { meta?: { changes?: number } })?.meta?.changes ?? 0);
  const wallet = await db
    .prepare(`SELECT balance FROM credit_wallets WHERE user_id = ?`)
    .bind(opts.userId)
    .first<{ balance: number }>();
  const currentBalance = wallet?.balance ?? 0;

  if (changed === 0) {
    return { ok: false, balance: currentBalance };
  }

  await db
    .prepare(
      `INSERT INTO credit_ledger (id, user_id, delta, balance_after, reason, ref_id, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      crypto.randomUUID(),
      opts.userId,
      -opts.amount,
      currentBalance,
      opts.reason,
      opts.refId,
      opts.note ?? null,
      now,
    )
    .run();

  return { ok: true, balance: currentBalance };
}

/**
 * Initializes user wallet and grants the one-time +30 ✦ newcomer welcome bonus.
 */
export async function ensureWalletWithWelcomeBonus(userId: string): Promise<number> {
  const res = await grantCreditsIdempotent({
    userId,
    amount: WELCOME_CREDITS,
    reason: 'welcome_bonus',
    refId: `welcome:${userId}`,
    note: '新命主註冊迎新禮 · Welcome Gift (+30 ✦)',
  });
  return res.balance;
}

/**
 * Claims +5 ✦ daily ritual check-in reward (strictly once per UTC calendar day).
 */
export async function claimDailyCheckinCredits(
  userId: string,
  dateStr = todayUtcDate(),
): Promise<{ claimed: boolean; reward: number; balance: number }> {
  const db = getDaimonDatabase();
  if (!db) return { claimed: false, reward: 0, balance: 0 };

  await ensureWalletWithWelcomeBonus(userId);
  const res = await grantCreditsIdempotent({
    userId,
    amount: DAILY_CHECKIN_CREDITS,
    reason: 'daily_checkin',
    refId: `checkin:${userId}:${dateStr}`,
    note: `每日氣機簽到 (${dateStr})`,
  });

  if (res.applied) {
    await db
      .prepare(`UPDATE credit_wallets SET last_checkin_date = ? WHERE user_id = ?`)
      .bind(dateStr, userId)
      .run();
  }

  return {
    claimed: res.applied,
    reward: res.applied ? DAILY_CHECKIN_CREDITS : 0,
    balance: res.balance,
  };
}

/**
 * Dual-sided zero-cost viral referral reward: +25 ✦ to inviter & +25 ✦ to invitee.
 */
export async function applyReferralBonus(
  rawReferralCode: string | undefined | null,
  inviteeUserId: string,
): Promise<{ applied: boolean; inviterUserId?: string }> {
  const db = getDaimonDatabase();
  if (!db || !rawReferralCode) return { applied: false };
  const code = rawReferralCode.trim().toUpperCase();
  if (!/^DM[A-Z0-9]{5,10}$/.test(code)) return { applied: false };

  const inviter = await db
    .prepare(`SELECT user_id FROM user_credentials WHERE referral_code = ?`)
    .bind(code)
    .first<{ user_id: string }>();

  if (!inviter || inviter.user_id === inviteeUserId) {
    return { applied: false };
  }

  const inviteeRes = await grantCreditsIdempotent({
    userId: inviteeUserId,
    amount: REFERRAL_INVITEE_CREDITS,
    reason: 'referral_invitee',
    refId: `referral_invitee:${inviteeUserId}`,
    note: `好友邀請禮遇 (${code})`,
  });

  if (!inviteeRes.applied) {
    return { applied: false };
  }

  await grantCreditsIdempotent({
    userId: inviter.user_id,
    amount: REFERRAL_INVITER_CREDITS,
    reason: 'referral_inviter',
    refId: `referral_inviter:${inviteeUserId}`,
    note: '成功邀請新命主入駐 (+25 ✦)',
  });

  await db
    .prepare(`UPDATE credit_wallets SET referral_count = referral_count + 1 WHERE user_id = ?`)
    .bind(inviter.user_id)
    .run();

  await db
    .prepare(`UPDATE user_credentials SET referred_by_user_id = COALESCE(referred_by_user_id, ?) WHERE user_id = ?`)
    .bind(inviter.user_id, inviteeUserId)
    .run();

  return { applied: true, inviterUserId: inviter.user_id };
}

/**
 * Consumes 5 ✦ for a Turn 4+ deep Daimon conversation turn.
 */
export async function consumeCreditsForChatTurn(
  userId: string,
  turnId: string,
): Promise<{ allowed: boolean; balanceAfter: number }> {
  const res = await deductCreditsAtomic({
    userId,
    amount: CHAT_TURN_CREDIT_COST,
    reason: 'chat_turn',
    refId: `chat:${turnId}`,
    note: '守護靈深度追問 (-5 ✦)',
  });
  return { allowed: res.ok, balanceAfter: res.balance };
}

/**
 * Redeems 100% credits to unlock any paid dossier immediately without card payment.
 */
export async function redeemCreditsForSku(opts: {
  userId: string;
  anonymousId?: string;
  sku: string;
}): Promise<{ ok: true; orderId: string; balanceAfter: number; cost: number } | { ok: false; error: string; required?: number; balance?: number }> {
  const db = getDaimonDatabase();
  if (!db) return { ok: false, error: 'Database unavailable' };

  const cost = SKU_CREDIT_REDEEM_COST[opts.sku];
  if (!cost) return { ok: false, error: '此方案不支援純積分兌換' };

  // Prevent duplicate redemption for non-pack permanent dossiers
  if (opts.sku !== 'chat-pack') {
    const owned = await db
      .prepare(`SELECT id FROM entitlements WHERE user_id = ? AND sku = ? AND revoked_at IS NULL LIMIT 1`)
      .bind(opts.userId, opts.sku)
      .first<{ id: number }>();
    if (owned) {
      return { ok: false, error: '你已擁有此專卷權益，無需重複兌換' };
    }
  }

  const orderId = crypto.randomUUID();
  const refId = opts.sku === 'chat-pack' ? `redeem:${opts.userId}:${orderId}` : `redeem:${opts.userId}:${opts.sku}`;

  const deduct = await deductCreditsAtomic({
    userId: opts.userId,
    amount: cost,
    reason: 'redeem_sku',
    refId,
    note: `積分全額兌換專卷 (${opts.sku})`,
  });

  if (!deduct.ok) {
    return {
      ok: false,
      error: `靈犀積分不足（需 ${cost} ✦，當前 ${deduct.balance} ✦）`,
      required: cost,
      balance: deduct.balance,
    };
  }

  const now = isoNow();
  const safeAnon = (opts.anonymousId || '').slice(0, 64);

  await db
    .prepare(
      `INSERT INTO orders (id, user_id, anonymous_id, sku, amount_cents, currency, status, paid_at)
       VALUES (?, ?, ?, ?, 0, 'usd', 'paid', ?)`,
    )
    .bind(orderId, opts.userId, safeAnon, opts.sku, now)
    .run();

  await db
    .prepare(`INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)`)
    .bind(opts.userId, opts.sku, orderId)
    .run();

  return { ok: true, orderId, balanceAfter: deduct.balance, cost };
}

/**
 * Records pending credit offset & purchase grant intent when creating a Stripe Checkout session.
 */
export async function recordOrderCreditIntent(opts: {
  orderId: string;
  userId?: string | null;
  creditsOffset: number;
  discountCents: number;
  sku: string;
}): Promise<void> {
  const db = getDaimonDatabase();
  if (!db) return;
  const creditsGrant = SKU_CREDIT_GRANT_ON_PURCHASE[opts.sku] ?? 0;
  if (opts.creditsOffset <= 0 && creditsGrant <= 0) return;

  await db
    .prepare(
      `INSERT OR REPLACE INTO order_credit_intents (order_id, user_id, credits_offset, discount_cents, credits_grant)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(opts.orderId, opts.userId ?? null, opts.creditsOffset, opts.discountCents, creditsGrant)
    .run();
}

/**
 * Idempotently settles credit deductions (checkout offset) & credit top-up grants when an order is paid.
 */
export async function settleOrderCreditsIfPaid(
  orderId: string,
  fallbackUserId?: string | null,
): Promise<void> {
  const db = getDaimonDatabase();
  if (!db) return;

  const order = await db
    .prepare(`SELECT id, user_id, sku, status FROM orders WHERE id = ?`)
    .bind(orderId)
    .first<{ id: string; user_id: string | null; sku: string; status: string }>();
  if (!order || order.status !== 'paid') return;

  const targetUserId = order.user_id || fallbackUserId || null;
  if (!targetUserId) return;

  await ensureWalletWithWelcomeBonus(targetUserId);

  const intent = await db
    .prepare(
      `SELECT credits_offset, credits_grant, settled_at FROM order_credit_intents WHERE order_id = ?`,
    )
    .bind(orderId)
    .first<{ credits_offset: number; credits_grant: number; settled_at: string | null }>();

  const creditsOffset = intent?.credits_offset ?? 0;
  const creditsGrant = intent?.credits_grant ?? (SKU_CREDIT_GRANT_ON_PURCHASE[order.sku] ?? 0);

  if (creditsOffset > 0) {
    await deductCreditsAtomic({
      userId: targetUserId,
      amount: creditsOffset,
      reason: 'order_offset',
      refId: `order_offset:${orderId}`,
      note: `訂單結帳積分抵扣 (-${creditsOffset} ✦)`,
    });
  }

  if (creditsGrant > 0) {
    await grantCreditsIdempotent({
      userId: targetUserId,
      amount: creditsGrant,
      reason: 'order_topup',
      refId: `order_grant:${orderId}`,
      note: `購買方案獲贈靈犀積分 (+${creditsGrant} ✦ · ${order.sku})`,
    });
  }

  if (intent && !intent.settled_at) {
    await db
      .prepare(`UPDATE order_credit_intents SET settled_at = ?, user_id = COALESCE(user_id, ?) WHERE order_id = ?`)
      .bind(isoNow(), targetUserId, orderId)
      .run();
  }
}

/**
 * Full wallet summary + referral code + recent 20 ledger entries for /api/credits and /account UI.
 */
export async function getWalletSummary(userId: string): Promise<WalletSummary> {
  const db = getDaimonDatabase();
  if (!db) {
    return {
      balance: 0,
      lifetimeEarned: 0,
      lifetimeSpent: 0,
      referralCount: 0,
      referralCode: null,
      checkedInToday: false,
      recentLedger: [],
    };
  }

  await ensureWalletWithWelcomeBonus(userId);

  const wallet = await db
    .prepare(
      `SELECT balance, lifetime_earned, lifetime_spent, referral_count, last_checkin_date
       FROM credit_wallets WHERE user_id = ?`,
    )
    .bind(userId)
    .first<{
      balance: number;
      lifetime_earned: number;
      lifetime_spent: number;
      referral_count: number;
      last_checkin_date: string | null;
    }>();

  const cred = await db
    .prepare(`SELECT referral_code FROM user_credentials WHERE user_id = ?`)
    .bind(userId)
    .first<{ referral_code: string }>();

  const ledgerRows = await db
    .prepare(
      `SELECT id, delta, balance_after, reason, note, created_at
       FROM credit_ledger
       WHERE user_id = ?
       ORDER BY created_at DESC, rowid DESC
       LIMIT 20`,
    )
    .bind(userId)
    .all<{
      id: string;
      delta: number;
      balance_after: number;
      reason: string;
      note: string | null;
      created_at: string;
    }>();

  return {
    balance: wallet?.balance ?? 0,
    lifetimeEarned: wallet?.lifetime_earned ?? 0,
    lifetimeSpent: wallet?.lifetime_spent ?? 0,
    referralCount: wallet?.referral_count ?? 0,
    referralCode: cred?.referral_code ?? null,
    checkedInToday: wallet?.last_checkin_date === todayUtcDate(),
    recentLedger: (ledgerRows.results ?? []).map((r) => ({
      id: r.id,
      delta: r.delta,
      balanceAfter: r.balance_after,
      reason: r.reason,
      note: r.note,
      createdAt: r.created_at,
    })),
  };
}
