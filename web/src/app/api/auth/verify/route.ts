import { NextRequest } from 'next/server';
import { verifyMagicLink, sessionCookie } from '@/lib/server/auth';
import { getDaimonDatabase } from '@/lib/server/database';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || '';
  const anon = req.nextUrl.searchParams.get('anon') || '';
  const result = await verifyMagicLink(token);
  const base = (process.env.APP_BASE_URL || 'https://daimon.quest').replace(/\/$/, '');
  if (!result) {
    return Response.redirect(`${base}/settings?auth=failed`, 302);
  }

  if (anon && /^[A-Za-z0-9_-]{8,64}$/.test(anon)) {
    try {
      const db = getDaimonDatabase();
      if (db) {
        await db.prepare('UPDATE orders SET user_id = ? WHERE anonymous_id = ? AND user_id IS NULL')
          .bind(result.user.id, anon).run();
        const paid = await db.prepare("SELECT id, sku FROM orders WHERE user_id = ? AND status = 'paid'")
          .bind(result.user.id).all<{ id: string; sku: string }>();
        for (const row of paid.results || []) {
          await db.prepare('INSERT OR IGNORE INTO entitlements (user_id, sku, order_id) VALUES (?, ?, ?)')
            .bind(result.user.id, row.sku, row.id).run();
        }
      }
    } catch {
      // non-blocking
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: `${base}/settings?auth=ok`,
      'Set-Cookie': sessionCookie(result.sessionToken),
    },
  });
}
