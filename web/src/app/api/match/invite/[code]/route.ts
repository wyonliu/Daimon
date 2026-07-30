import { NextResponse } from 'next/server';
import { hashInviteCode, isInviteCode } from '@/lib/match-invite';
import { getDaimonDatabase } from '@/lib/server/database';

interface InvitePreviewRow {
  display_name: string;
  expires_at: string;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  if (!isInviteCode(code)) {
    return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
  }

  const db = getDaimonDatabase();
  if (!db) return NextResponse.json({ error: 'Invitations are temporarily unavailable' }, { status: 503 });

  const codeHash = await hashInviteCode(code);
  const row = await db.prepare(
    'SELECT display_name, expires_at FROM match_invites WHERE code_hash = ? AND expires_at > ?',
  ).bind(codeHash, new Date().toISOString()).first<InvitePreviewRow>();

  if (!row) return NextResponse.json({ valid: false }, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
  return NextResponse.json({
    valid: true,
    displayName: row.display_name || '一位朋友',
    expiresAt: row.expires_at,
  }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
