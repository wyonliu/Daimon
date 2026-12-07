import { NextRequest } from 'next/server';
import { requestMagicLink, isValidEmail } from '@/lib/server/auth';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'auth-request', 5);
  if (blocked) return blocked;
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!isValidEmail(email)) {
      return Response.json({ error: 'Invalid email' }, { status: 400 });
    }
    const anon = typeof body.anonymousId === 'string' ? body.anonymousId.trim() : '';
    const result = await requestMagicLink(email, anon);
    // 防枚举：无论邮箱是否存在都返回相同口径
    return Response.json({ ok: true, sent: result.sent });
  } catch {
    return Response.json({ error: 'Bad request' }, { status: 400 });
  }
}
