import { NextRequest, NextResponse } from 'next/server';
import { callLlm, aiConfigured } from '@/lib/ai/provider';
import { buildVowSynthesisPrompts } from '@/lib/ai/vow-prompt';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const desire = typeof body.desire === 'string' ? body.desire.trim().slice(0, 320) : '';
    if (desire.length < 2) {
      return NextResponse.json({ error: 'Desire is required' }, { status: 400 });
    }
    const locale: 'zh-TW' | 'en' = body.locale === 'zh-TW' ? 'zh-TW' : 'en';
    const domain = typeof body.domain === 'string' ? body.domain.slice(0, 32) : 'career';
    const sensoryScene = typeof body.sensoryScene === 'string' ? body.sensoryScene.trim().slice(0, 320) : '';
    const shadowBlock = typeof body.shadowBlock === 'string' ? body.shadowBlock.trim().slice(0, 320) : '';
    const favorableElement = typeof body.favorableElement === 'string' ? body.favorableElement.slice(0, 16) : 'Water';
    const strikeDateISO = typeof body.strikeDateISO === 'string' ? body.strikeDateISO.slice(0, 16) : '2026-12-15';
    const strikeGanZhi = typeof body.strikeGanZhi === 'string' ? body.strikeGanZhi.slice(0, 12) : '甲子';
    const strikeSpan = typeof body.strikeSpan === 'string' ? body.strikeSpan.slice(0, 24) : '09:00–11:00';
    const todayPhase: 'strike' | 'gestation' = body.todayPhase === 'strike' ? 'strike' : 'gestation';
    const soulMemory = typeof body.soulMemory === 'string' ? body.soulMemory.slice(0, 800) : '';

    if (aiConfigured()) {
      const prompts = buildVowSynthesisPrompts({
        domain,
        desire,
        sensoryScene,
        shadowBlock,
        favorableElement,
        strikeDateISO,
        strikeGanZhi,
        strikeSpan,
        todayPhase,
        locale,
        soulMemory,
      });

      const llm = await callLlm({
        system: prompts.system,
        user: prompts.user,
        maxTokens: 520,
        timeoutMs: 9500,
      });

      if (llm.ok && llm.content) {
        const cleaned = llm.content.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        try {
          const parsed = JSON.parse(cleaned) as {
            futureNarrative?: string;
            threeAffirmations?: string[];
            microAction?: string;
          };
          if (
            typeof parsed.futureNarrative === 'string' &&
            parsed.futureNarrative.length >= 40 &&
            Array.isArray(parsed.threeAffirmations) &&
            parsed.threeAffirmations.length >= 3
          ) {
            const cjkLeak = locale === 'en' && (parsed.futureNarrative.match(/[\u4e00-\u9fff]/g)?.length || 0) > 4;
            if (!cjkLeak) {
              return NextResponse.json({
                ok: true,
                source: 'llm',
                futureNarrative: parsed.futureNarrative.trim(),
                threeAffirmations: parsed.threeAffirmations.slice(0, 3).map((s) => String(s).trim()),
                microAction: typeof parsed.microAction === 'string' ? parsed.microAction.trim() : undefined,
              });
            }
          }
        } catch {
          // fall back cleanly to deterministic response on client
        }
      }
    }

    return NextResponse.json({ ok: true, source: 'deterministic-fallback' });
  } catch (err) {
    console.error('Vow synthesize error:', err);
    return NextResponse.json({ ok: false, error: 'Unable to synthesize vow echo' }, { status: 500 });
  }
}
