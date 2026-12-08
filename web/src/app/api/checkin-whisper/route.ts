import { NextRequest, NextResponse } from 'next/server';
import { callLlm, aiConfigured } from '@/lib/ai/provider';
import { guardRequest } from '@/lib/api-guard';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'checkin-whisper', 20);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const locale = body.locale === 'zh-TW' ? 'zh-TW' : 'en';
    const zh = locale === 'zh-TW';
    const ganZhi = typeof body.ganZhi === 'string' ? body.ganZhi.slice(0, 12) : '';
    const tenGod = typeof body.tenGod === 'string' ? body.tenGod.slice(0, 24) : '';
    const accuracy = Number(body.accuracy) || 4;
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 240) : '';
    const soulMemory = typeof body.soulMemory === 'string' ? body.soulMemory.slice(0, 1200) : '';

    const fallback = zh
      ? `記下了。今日${ganZhi ? `「${ganZhi}」` : ''}的起伏已經落定，你沒有在雜訊裡丟掉自己的分寸——今晚安心睡，明早把第一份精力留給真正重要的人與事。`
      : `Noted and sealed into your timeline. Whatever friction today stirred, you stayed awake to your own pattern—rest tonight, and protect your first quiet hour tomorrow.`;

    if (!aiConfigured()) {
      return NextResponse.json({ whisper: fallback });
    }

    const llm = await callLlm({
      system: zh
        ? '你是 Daimon 守護靈。用戶剛完成今晚的「每日應驗打卡」，請用 55–85 字溫潤、沉靜、有哲學餘韻的繁體中文回一句「睡前耳語」：先精準接住他今天記下的真實處境與流日十神氣機的呼應，再給出一句讓他在枕邊安心放下的明日微錨點。禁止說教、禁止免責套話。'
        : 'You are Daimon. The user just completed their nightly reflection check-in. Reply with a 40–65 word intimate, luminous bedtime whisper in pure English (zero Chinese characters): acknowledge what they lived today through today’s timing current, then leave one calm, grounding thought so they can sleep without overthinking.',
      user: zh
        ? `今日干支：${ganZhi}（十神：${tenGod}）｜應驗度：${accuracy}/5\n用戶今晚記下：「${note || '安靜度過，留心觀察了自身節奏'}」${soulMemory ? `\n近期靈魂記憶：\n${soulMemory}` : ''}`
        : `Today's pillar: ${ganZhi} (${tenGod}) | Resonance rating: ${accuracy}/5\nUser's evening note: "${note || 'Observed my pace quietly today.'}"${soulMemory ? `\nRecent Soul Memory:\n${soulMemory}` : ''}`,
      maxTokens: 180,
      timeoutMs: 7500,
      tier: 'fast',
    });

    if (!llm.ok || llm.content.length < 24) {
      return NextResponse.json({ whisper: fallback });
    }
    const cjkLeak = !zh && (llm.content.match(/[\u4e00-\u9fff]/g)?.length || 0) > 4;
    return NextResponse.json({ whisper: cjkLeak ? fallback : llm.content.trim() });
  } catch {
    return NextResponse.json({ error: 'Unable to generate whisper' }, { status: 500 });
  }
}
