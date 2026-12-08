import { NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import { claimDailyCheckinCredits, getWalletSummary } from '@/lib/server/credits';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'credits-checkin', 10);
  if (blocked) return blocked;

  const user = await getSessionUser(req.cookies.get('daimon_session')?.value).catch(() => null);
  if (!user) {
    return Response.json({ ok: false, error: '請先登入帳號以領取每日簽到積分' }, { status: 401 });
  }

  const res = await claimDailyCheckinCredits(user.id);
  const wallet = await getWalletSummary(user.id);

  return Response.json({
    ok: true,
    claimed: res.claimed,
    reward: res.reward,
    wallet,
  });
}
