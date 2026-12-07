import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi } from '@/lib/bazi/calculator';
import { castMomentaryOracle, OracleQuestionCategory } from '@/lib/bazi/momentary-oracle';
import { callLlm, aiConfigured } from '@/lib/ai/provider';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const soulMem = typeof body.soulMemory === 'string' && body.soulMemory.trim() ? `\nRecent Soul Memory:\n${body.soulMemory.slice(0, 1000)}` : '';
    const year = Number(body.year) || 1994;
    const month = Number(body.month) || 6;
    const day = Number(body.day) || 15;
    const hour = body.hour === null || body.hour === undefined || body.hour === '' ? null : Number(body.hour);
    const minute = Number(body.minute) || 0;
    const gender: 'male' | 'female' = body.gender === 'male' ? 'male' : 'female';
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 280) : '';
    const locale = body.locale === 'zh-TW' ? 'zh-TW' : 'en';
    const voiceTone = body.voiceTone === 'uncut' ? 'uncut' : 'sanctuary';
    const validCats: OracleQuestionCategory[] = ['relationship', 'career', 'wealth', 'confrontation'];
    const category: OracleQuestionCategory = validCats.includes(body.category) ? body.category : 'relationship';

    const bazi = calculateBazi(year, month, day, hour, gender, {
      minute,
      longitude: typeof body.longitude === 'number' ? body.longitude : undefined,
      latitude: typeof body.latitude === 'number' ? body.latitude : undefined,
      tzMeridian: typeof body.tzMeridian === 'number' ? body.tzMeridian : undefined,
      timeZone: typeof body.timeZone === 'string' ? body.timeZone : undefined,
      timeBasis: body.timeBasis === 'true-solar' ? 'true-solar' : 'standard',
    });

    const cast = castMomentaryOracle({ bazi, question, category });

    let bespokeCounsel: string | null = null;
    if (question.length >= 3 && aiConfigured()) {
      const zh = locale === 'zh-TW';
      const toneLine = voiceTone === 'uncut'
        ? (zh ? '語氣：冷峻一針見血，不留情面戳破僥倖心理，保持高級克制。' : 'Tone: Surgical 2 AM candor—pierce wishful thinking with quiet elegance.')
        : (zh ? '語氣：沉靜溫潤而有骨力，給出篤定的進退分寸。' : 'Tone: Luminous, grounded, philosophically poised.');

      const llm = await callLlm({
        system: zh
          ? `你是 Daimon 此刻起課顧問。根據以下確定性「此刻流時×梅花易數起課盤」直接回答求問者的問題，寫 90–140 字繁體中文（禁止套話、禁止醫療/買賣股票/迷信化煞指令）。${toneLine}`
          : `You are Daimon's Momentary Oracle. Answer the seeker's exact question grounded strictly in the deterministic momentary cast below in 65–100 crisp words of pure English (zero Chinese characters, zero medical/trading commands). ${toneLine}`,
        user: zh
          ? `本命日主：${bazi.dayMaster}（喜用：${bazi.favorableElements.join('、')}）
此刻流時：${cast.momentPillars.hour}｜卦象：${cast.hexagram.titleZh}（裁決：${cast.verdictTitleZh}）
底稿信號：${cast.uncutGuidanceZh}
求問者問題：「${question}」${soulMem}
請直接給出針對此問題的當下破局判斷與 24 小時內的具體分寸：`
          : `Natal Day Master: ${bazi.dayMaster} (Favorable: ${bazi.favorableElements.join(', ')})
Hexagram: ${cast.hexagram.titleEn} (Verdict: ${cast.verdictTitleEn})
Baseline signal: ${cast.uncutGuidanceEn}
Seeker's Question: "${question}"${soulMem}
Give a direct, piercing read on this exact question and one 24-hour tactical boundary:`,
        maxTokens: 260,
        timeoutMs: 8500,
      });
      if (llm.ok && llm.content.length >= 40) {
        const cjkLeak = !zh && (llm.content.match(/[\u4e00-\u9fff]/g)?.length || 0) > 6;
        if (!cjkLeak) bespokeCounsel = llm.content.trim();
      }
    }

    return NextResponse.json({ cast, dayMaster: bazi.dayMaster, bespokeCounsel });
  } catch (err) {
    console.error('Momentary oracle error:', err);
    return NextResponse.json({ error: 'Unable to cast momentary oracle' }, { status: 500 });
  }
}
