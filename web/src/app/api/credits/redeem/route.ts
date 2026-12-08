import { NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import { getWalletSummary, redeemCreditsForSku } from '@/lib/server/credits';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'credits-redeem', 10);
  if (blocked) return blocked;

  const user = await getSessionUser(req.cookies.get('daimon_session')?.value).catch(() => null);
  if (!user) {
    return Response.json({ ok: false, error: '請先登入帳號以使用靈犀積分兌換' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const sku = typeof body.sku === 'string' ? body.sku.trim() : '';
    const anonymousId = typeof body.anonymousId === 'string' ? body.anonymousId.trim() : '';

    const result = await redeemCreditsForSku({
      userId: user.id,
      anonymousId,
      sku,
    });

    if (!result.ok) {
      return Response.json(result, { status: 400 });
    }

    const wallet = await getWalletSummary(user.id);
    return Response.json({
      ok: true,
      sku,
      orderId: result.orderId,
      cost: result.cost,
      wallet,
    });
  } catch {
    return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }
}
