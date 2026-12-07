import { NextRequest, NextResponse } from 'next/server';
import { guardRequest, isAnonymousId } from '@/lib/api-guard';
import {
  createInviteCode,
  hashInviteCode,
  MATCH_INVITE_TTL_MS,
  parseInvitePerson,
} from '@/lib/match-invite';
import { getDaimonDatabase } from '@/lib/server/database';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'match-invite-create', 10);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const rawAnon = typeof body.anonymousId === 'string' ? body.anonymousId.trim() : '';
    const safeAnon = isAnonymousId(rawAnon)
      ? rawAnon
      : (/^[A-Za-z0-9_-]{8,64}$/.test(rawAnon) ? rawAnon : '');
    if (!safeAnon) {
      return NextResponse.json({ error: 'Invalid anonymous identifier' }, { status: 400 });
    }
    const person = parseInvitePerson(body.person);
    if (!person) {
      return NextResponse.json({ error: 'Invalid birth profile' }, { status: 400 });
    }

    const db = getDaimonDatabase();
    if (!db) return NextResponse.json({ error: 'Invitations are temporarily unavailable' }, { status: 503 });

    const code = createInviteCode();
    const codeHash = await hashInviteCode(code);
    const expiresAt = new Date(Date.now() + MATCH_INVITE_TTL_MS).toISOString();
    const now = new Date().toISOString();

    await db.batch([
      db.prepare('DELETE FROM match_invites WHERE expires_at <= ?').bind(now),
      db.prepare('DELETE FROM match_invites WHERE creator_anonymous_id = ?').bind(safeAnon),
      db.prepare(
        'INSERT INTO match_invites (code_hash, creator_anonymous_id, display_name, person_payload, expires_at) VALUES (?, ?, ?, ?, ?)',
      ).bind(codeHash, safeAnon, person.name, JSON.stringify(person), expiresAt),
    ]);

    return NextResponse.json({ code, expiresAt }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid invitation request' }, { status: 400 });
  }
}
