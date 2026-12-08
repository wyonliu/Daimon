import { NextRequest, NextResponse } from 'next/server';
import { getDaimonDatabase } from '@/lib/server/database';
import { SKU_CATALOG } from '@/lib/server/payments';
import { getSessionUser } from '@/lib/server/auth';
import { settleOrderCreditsIfPaid } from '@/lib/server/credits';
import { guardRequest } from '@/lib/api-guard';

interface OrderRow {
  id: string;
  user_id: string | null;
  anonymous_id: string | null;
  sku: string;
  status: string;
  stripe_session_id: string | null;
}

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'order-verify', 15);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
    if (!/^[0-9a-f-]{20,48}$/i.test(orderId)) {
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    const db = getDaimonDatabase();
    if (!db) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    const order = await db
      .prepare(
        'SELECT id, user_id, anonymous_id, sku, status, stripe_session_id FROM orders WHERE id = ?',
      )
      .bind(orderId)
      .first<OrderRow>();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const user = await getSessionUser(req.cookies.get('daimon_session')?.value).catch(() => null);
    let isPaid = order.status === 'paid';
    const ownerId = order.user_id || user?.id || null;

    if (!isPaid && order.stripe_session_id && process.env.STRIPE_SECRET_KEY) {
      const resp = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(order.stripe_session_id)}`,
        {
          headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
        },
      );
      if (resp.ok) {
        const session = (await resp.json()) as {
          payment_status?: string;
          status?: string;
          payment_intent?: string;
        };
        if (session.payment_status === 'paid' || session.status === 'complete') {
          isPaid = true;
          const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
          await db
            .prepare(
              `UPDATE orders SET status = 'paid', paid_at = COALESCE(paid_at, ?), user_id = COALESCE(user_id, ?), stripe_payment_intent = COALESCE(stripe_payment_intent, ?) WHERE id = ?`,
            )
            .bind(now, ownerId, session.payment_intent || null, order.id)
            .run();

          if (ownerId) {
            await db
              .prepare(
                `INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)`,
              )
              .bind(ownerId, order.sku, order.id)
              .run();
          }
        }
      }
    } else if (isPaid && user?.id && !order.user_id) {
      await db.prepare('UPDATE orders SET user_id = ? WHERE id = ?').bind(user.id, order.id).run();
      await db
        .prepare('INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)')
        .bind(user.id, order.sku, order.id)
        .run();
    }

    if (isPaid && ownerId) {
      await settleOrderCreditsIfPaid(order.id, ownerId).catch(() => {});
    }

    const def = SKU_CATALOG[order.sku];
    return NextResponse.json({
      ok: true,
      paid: isPaid,
      orderId: order.id,
      sku: order.sku,
      kind: def?.kind || 'one-off',
    });
  } catch {
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
