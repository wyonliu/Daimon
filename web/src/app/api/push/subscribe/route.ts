import { NextRequest } from 'next/server';
import { saveSubscription, removeSubscription, pushConfigured } from '@/lib/server/push';
import { getSessionUser } from '@/lib/server/auth';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'push-subscribe', 10);
  if (blocked) return blocked;
  if (!pushConfigured()) return Response.json({ error: 'Push not configured' }, { status: 503 });
  try {
    const body = await req.json();
    const sub = body.subscription;
    const user = await getSessionUser(req.cookies.get('daimon_session')?.value);
    const result = await saveSubscription({
      endpoint: typeof sub?.endpoint === 'string' ? sub.endpoint : '',
      keys: { p256dh: sub?.keys?.p256dh || '', auth: sub?.keys?.auth || '' },
      userId: user?.id ?? null,
      anonymousId: typeof body.anonymousId === 'string' ? body.anonymousId : '',
      locale: body.locale === 'en' ? 'en' : 'zh-TW',
    });
    return Response.json(result, { status: result.ok ? 200 : 400 });
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    if (typeof body.endpoint === 'string') await removeSubscription(body.endpoint);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
}
