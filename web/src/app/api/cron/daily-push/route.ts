import { NextRequest } from 'next/server';
import { broadcastPush } from '@/lib/server/push';

/**
 * 每日指引推送触发端（由外部 cron 调用，如 Cloudflare Cron Trigger 或系统 cron）。
 * 需带 Authorization: Bearer $CRON_SECRET。
 * 文案只含通用问候，不含任何个人出生资料；个性化在用户打开 App 后本地完成。
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET || '';
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const stats = await broadcastPush((sub) => sub.locale === 'en'
    ? { title: 'Daimon', body: 'Your daily guidance is ready — one theme, one action.', url: '/daily' }
    : { title: 'Daimon 今日指引', body: '今天的指引已更新：一個主題、一個行動，打開看看。', url: '/daily' });
  return Response.json({ ok: true, ...stats });
}
