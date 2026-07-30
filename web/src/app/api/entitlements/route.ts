import { NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import { listEntitlements } from '@/lib/server/payments';

/** 我的权益（恢复购买的 Web 等价物：登录即恢复） */
export async function GET(req: NextRequest) {
  const user = await getSessionUser(req.cookies.get('daimon_session')?.value);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const entitlements = await listEntitlements(user.id);
  return Response.json({ entitlements });
}
