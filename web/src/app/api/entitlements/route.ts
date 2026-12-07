import { NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import { listActivePaidSkus } from '@/lib/server/payments';

/** 我的權益（登入帳戶 + 匿名本機已付費訂單雙軌恢復） */
export async function GET(req: NextRequest) {
  const user = await getSessionUser(req.cookies.get('daimon_session')?.value).catch(() => null);
  const anonymousId = req.nextUrl.searchParams.get('anonymousId')?.trim() || '';
  const validAnon = /^[A-Za-z0-9_-]{8,64}$/.test(anonymousId) ? anonymousId : '';

  if (!user && !validAnon) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const entitlements = await listActivePaidSkus({
    userId: user?.id ?? null,
    anonymousId: validAnon || null,
  });

  return Response.json(
    { entitlements },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
