import { NextRequest } from 'next/server';
import { destroySession, clearSessionCookie } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('daimon_session')?.value;
  if (token) await destroySession(token);
  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': clearSessionCookie() },
  });
}
