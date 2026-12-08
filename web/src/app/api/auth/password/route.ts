import { NextRequest } from 'next/server';
import {
  authenticateOrRegisterWithPassword,
  sessionCookie,
} from '@/lib/server/auth';
import { getWalletSummary } from '@/lib/server/credits';
import { listActivePaidSkus } from '@/lib/server/payments';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'auth-password', 12);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const rawMode = typeof body.mode === 'string' ? body.mode : 'auto';
    const mode: 'auto' | 'login' | 'register' =
      rawMode === 'login' || rawMode === 'register' ? rawMode : 'auto';
    const anonymousId = typeof body.anonymousId === 'string' ? body.anonymousId.trim() : '';
    const referralCode = typeof body.referralCode === 'string' ? body.referralCode.trim() : '';
    const locale = typeof body.locale === 'string' ? body.locale : 'zh-TW';

    const result = await authenticateOrRegisterWithPassword({
      mode,
      email,
      password,
      anonymousId,
      referralCode,
      locale,
    });

    if (!result.ok) {
      return Response.json(
        { ok: false, error: result.error, code: result.code },
        { status: 400 },
      );
    }

    const [wallet, entitlements] = await Promise.all([
      getWalletSummary(result.user.id),
      listActivePaidSkus({ userId: result.user.id, anonymousId }),
    ]);

    return Response.json(
      {
        ok: true,
        action: result.action,
        user: result.user,
        recoveryKey: result.recoveryKey ?? null,
        referralBonusApplied: Boolean(result.referralBonusApplied),
        wallet,
        entitlements,
      },
      {
        status: 200,
        headers: {
          'Set-Cookie': sessionCookie(result.sessionToken),
        },
      },
    );
  } catch {
    return Response.json({ ok: false, error: 'Bad request' }, { status: 400 });
  }
}
