import { NextRequest, NextResponse } from 'next/server';
import { getDaimonDatabase } from '@/lib/server/database';
import { paymentsConfigured, SKU_CATALOG } from '@/lib/server/payments';
import { guardRequest } from '@/lib/api-guard';

export async function GET(req: NextRequest) {
  const blocked = guardRequest(req, 'ops-pulse-read', 12);
  if (blocked) return blocked;

  const db = getDaimonDatabase();
  let funnel: Record<string, unknown> = { dbAvailable: Boolean(db) };

  if (db) {
    try {
      const [
        ordersRes,
        revenueRes,
        creditRedeemRes,
        usersRes,
        creditsStatsRes,
        eventsRes,
        channelsRes,
        active24hRes,
        feedbackRes,
        invitesRes,
      ] = await Promise.all([
        db
          .prepare('SELECT status, sku, COUNT(*) AS cnt FROM orders GROUP BY status, sku')
          .bind()
          .all<{ status: string; sku: string; cnt: number }>()
          .catch(() => ({ results: [] })),
        db
          .prepare(
            "SELECT COUNT(*) AS paid_cnt, COALESCE(SUM(amount_cents), 0) AS paid_cents FROM orders WHERE status = 'paid' AND amount_cents > 0",
          )
          .bind()
          .first<{ paid_cnt: number; paid_cents: number }>()
          .catch(() => null),
        db
          .prepare(
            "SELECT COUNT(*) AS redeemed_cnt FROM orders WHERE status = 'paid' AND amount_cents = 0",
          )
          .bind()
          .first<{ redeemed_cnt: number }>()
          .catch(() => null),
        db
          .prepare('SELECT COUNT(*) AS total_users FROM users')
          .bind()
          .first<{ total_users: number }>()
          .catch(() => null),
        db
          .prepare(
            'SELECT COALESCE(SUM(lifetime_earned), 0) AS earned, COALESCE(SUM(lifetime_spent), 0) AS spent, COALESCE(SUM(referral_count), 0) AS referrals FROM credit_wallets',
          )
          .bind()
          .first<{ earned: number; spent: number; referrals: number }>()
          .catch(() => null),
        db
          .prepare(
            "SELECT event, COUNT(*) AS cnt, COUNT(DISTINCT anonymous_id) AS unique_users FROM product_events WHERE created_at >= datetime('now', '-7 days') GROUP BY event ORDER BY cnt DESC LIMIT 25",
          )
          .bind()
          .all<{ event: string; cnt: number; unique_users: number }>()
          .catch(() => ({ results: [] })),
        db
          .prepare(
            "SELECT COALESCE(json_extract(properties, '$.utm_source'), 'direct') AS channel, COUNT(*) AS events, COUNT(DISTINCT anonymous_id) AS visitors FROM product_events WHERE created_at >= datetime('now', '-7 days') GROUP BY channel ORDER BY visitors DESC LIMIT 15",
          )
          .bind()
          .all<{ channel: string; events: number; visitors: number }>()
          .catch(() => ({ results: [] })),
        db
          .prepare(
            "SELECT COUNT(DISTINCT anonymous_id) AS dau_24h, COUNT(*) AS events_24h FROM product_events WHERE created_at >= datetime('now', '-1 day')",
          )
          .bind()
          .first<{ dau_24h: number; events_24h: number }>()
          .catch(() => null),
        db
          .prepare(
            'SELECT COUNT(*) AS total, ROUND(AVG(rating), 2) AS avg_rating FROM product_feedback',
          )
          .bind()
          .first<{ total: number; avg_rating: number | null }>()
          .catch(() => null),
        db
          .prepare('SELECT COUNT(*) AS active_invites FROM match_invites WHERE expires_at > ?')
          .bind(new Date().toISOString())
          .first<{ active_invites: number }>()
          .catch(() => null),
      ]);

      const paidCents = revenueRes?.paid_cents ?? 0;

      funnel = {
        dbAvailable: true,
        dau24h: active24hRes?.dau_24h ?? 0,
        events24h: active24hRes?.events_24h ?? 0,
        registeredUsers: usersRes?.total_users ?? 0,
        creditsEarnedTotal: creditsStatsRes?.earned ?? 0,
        creditsSpentTotal: creditsStatsRes?.spent ?? 0,
        referralsCompletedTotal: creditsStatsRes?.referrals ?? 0,
        paidOrdersTotal: revenueRes?.paid_cnt ?? 0,
        paidRevenueUsd: Number((paidCents / 100).toFixed(2)),
        creditRedeemedOrdersTotal: creditRedeemRes?.redeemed_cnt ?? 0,
        channels7d: channelsRes.results ?? [],
        ordersByStatusAndSku: ordersRes.results ?? [],
        events7d: eventsRes.results ?? [],
        feedback: feedbackRes || { total: 0, avg_rating: null },
        activeBondInvites: invitesRes?.active_invites ?? 0,
      };
    } catch {
      funnel = { dbAvailable: true, queryError: true };
    }
  }

  return NextResponse.json(
    {
      ok: true,
      timestamp: new Date().toISOString(),
      version: '0.9.8-sovereign',
      payments: {
        configured: paymentsConfigured(),
        launchPromoCode: 'DAIMON20',
        activeSkus: Object.keys(SKU_CATALOG).length,
      },
      funnel,
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
