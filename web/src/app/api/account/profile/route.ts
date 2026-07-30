import { NextRequest } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import { getDaimonDatabase } from '@/lib/server/database';

/**
 * 云端资料：登录用户把 localStorage 的命盘/打卡/偏好整包上云（匿名迁移的落点）。
 * payload 上限 64KB，只存 JSON，服务端不解析具体内容。
 */

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req.cookies.get('daimon_session')?.value);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDaimonDatabase();
  const row = await db?.prepare('SELECT payload, updated_at FROM user_profiles WHERE user_id = ?')
    .bind(user.id).first<{ payload: string; updated_at: string }>();
  return Response.json({
    user: { email: user.email, locale: user.locale },
    profile: row ? JSON.parse(row.payload) : null,
    updatedAt: row?.updated_at ?? null,
  });
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser(req.cookies.get('daimon_session')?.value);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const raw = await req.text();
  if (raw.length > 64_000) return Response.json({ error: 'Payload too large' }, { status: 413 });
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const db = getDaimonDatabase();
  if (!db) return Response.json({ error: 'Database unavailable' }, { status: 503 });
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  await db.prepare(
    `INSERT INTO user_profiles (user_id, payload, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
  ).bind(user.id, JSON.stringify(payload ?? {}), now).run();
  return Response.json({ ok: true, updatedAt: now });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser(req.cookies.get('daimon_session')?.value);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getDaimonDatabase();
  if (!db) return Response.json({ error: 'Database unavailable' }, { status: 503 });
  await db.prepare('DELETE FROM user_profiles WHERE user_id = ?').bind(user.id).run();
  return Response.json({ ok: true });
}
