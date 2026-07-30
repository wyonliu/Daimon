import { NextRequest } from 'next/server';
import { verifyMagicLink, sessionCookie } from '@/lib/server/auth';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || '';
  const result = await verifyMagicLink(token);
  const base = (process.env.APP_BASE_URL || 'https://daimon-aqa.pages.dev').replace(/\/$/, '');
  if (!result) {
    return Response.redirect(`${base}/settings?auth=failed`, 302);
  }
  return new Response(null, {
    status: 302,
    headers: {
      'Location': `${base}/settings?auth=ok`,
      'Set-Cookie': sessionCookie(result.sessionToken),
    },
  });
}
