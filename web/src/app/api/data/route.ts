import { NextRequest, NextResponse } from 'next/server';
import { guardRequest, isAnonymousId } from '@/lib/api-guard';
import { getDaimonDatabase } from '@/lib/server/database';

export async function DELETE(req: NextRequest) {
  const blocked = guardRequest(req, 'data-delete', 5);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    if (!isAnonymousId(body.anonymousId)) {
      return NextResponse.json({ error: 'Invalid anonymous identifier' }, { status: 400 });
    }

    const db = getDaimonDatabase();
    if (db) {
      await db.batch([
        db.prepare('DELETE FROM product_events WHERE anonymous_id = ?').bind(body.anonymousId),
        db.prepare('DELETE FROM product_feedback WHERE anonymous_id = ?').bind(body.anonymousId),
        db.prepare('DELETE FROM match_invites WHERE creator_anonymous_id = ?').bind(body.anonymousId),
      ]);
    }

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: 'Invalid deletion request' }, { status: 400 });
  }
}
