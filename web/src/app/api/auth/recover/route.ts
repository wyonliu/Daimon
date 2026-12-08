import { NextRequest } from 'next/server';
import { recoverAccountWithKey, sessionCookie } from '@/lib/server/auth';
import { getWalletSummary } from '@/lib/server/credits';
import { listActivePaidSkus } from '@/lib/server/payments';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'auth-recover', 6);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const recoveryKey = typeof body.recoveryKey === 'string' ? body.recoveryKey.trim() : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const anonymousId = typeof body.anonymousId === 'string' ? body.anonymousId.trim() : '';

    const result = await recoverAccountWithKey({
      email,
      recoveryKey,
      newPassword,
      anonymousId,
    });

    if (!result.ok) {
      return Response.json({ ok: false, error: result.error }, { status: 400 });
    }

    const [wallet, entitlements] = await Promise.all([
      getWalletSummary(result.user.id),
      listActivePaidSkus({ userId: result.user.id, anonymousId }),
    ]);

    return Response.json(
      {
        ok: true,
        user: result.user,
        recoveryKey: result.newRecoveryKey,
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
