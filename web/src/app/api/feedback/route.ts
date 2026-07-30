import { NextRequest, NextResponse } from 'next/server';
import { guardRequest, isAnonymousId } from '@/lib/api-guard';
import { getDaimonDatabase } from '@/lib/server/database';

const CATEGORIES = new Set(['reading', 'daily', 'match', 'usability', 'bug', 'other']);

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'feedback', 8);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const rating = Number(body.rating);
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const path = typeof body.path === 'string' ? body.path.slice(0, 200) : '';

    if (!isAnonymousId(body.anonymousId)
      || !CATEGORIES.has(body.category)
      || !Number.isInteger(rating)
      || rating < 1
      || rating > 5
      || message.length > 1000) {
      return NextResponse.json({ error: 'Invalid feedback' }, { status: 400 });
    }

    const db = getDaimonDatabase();
    if (!db) {
      return NextResponse.json({ accepted: false, stored: false }, { status: 202 });
    }

    await db.prepare(
      'INSERT INTO product_feedback (anonymous_id, category, rating, message, path) VALUES (?, ?, ?, ?, ?)',
    ).bind(body.anonymousId, body.category, rating, message, path).run();

    return NextResponse.json({ accepted: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid feedback payload' }, { status: 400 });
  }
}
