import { NextRequest } from 'next/server';
import { calculateBazi } from '@/lib/bazi/calculator';
import { generateNames, namingToText, NamingOptions } from '@/lib/bazi/naming';
import { getNamingReportPrompt } from '@/lib/ai/naming-prompt';
import { guardAiRequest, isValidBirthDate } from '@/lib/api-guard';
import { callLlm } from '@/lib/ai/provider';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

export async function POST(req: NextRequest) {
  const blocked = guardAiRequest(req, OPENROUTER_API_KEY, 'naming', 5);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const { year, month, day, hour, gender, surname, longitude, tzMeridian, timeZone, locale } = body;

    if (!year || !month || !day) {
      return new Response(JSON.stringify({ error: 'Birth date is required' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    const y = parseInt(year), m = parseInt(month), d = parseInt(day);
    const h = hour !== undefined && hour !== null && hour !== '' ? parseInt(hour) : null;
    if (isNaN(y) || isNaN(m) || isNaN(d) || (h !== null && isNaN(h))) {
      return new Response(JSON.stringify({ error: 'Invalid date values' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!isValidBirthDate(y, m, d, h ?? 12)) {
      return new Response(JSON.stringify({ error: 'Date values out of range' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    const g: 'male' | 'female' = gender === 'female' ? 'female' : 'male';
    const bazi = calculateBazi(y, m, d, h, g, {
      longitude: typeof longitude === 'number' ? longitude : undefined,
      tzMeridian: typeof tzMeridian === 'number' ? tzMeridian : undefined,
      timeZone: typeof timeZone === 'string' ? timeZone : undefined,
    });

    const cleanSurname = typeof surname === 'string' ? surname.trim().slice(0, 8) : '';
    const opts: NamingOptions = { surname: cleanSurname, gender: g, count: 8 };
    const candidates = generateNames(bazi, opts);

    const chart = {
      dayMaster: bazi.dayMaster,
      strength: bazi.dayMasterStrength,
      favorable: bazi.favorableElements,
      fiveElements: bazi.fiveElements,
    };

    const contextText = namingToText(bazi, candidates, opts);
    const systemPrompt = getNamingReportPrompt(locale);

    // 统一 AI 层：完整生成后一次性下发（基线口径：超时+审查+安全降级，不再裸流式）
    const llm = await callLlm({
      system: systemPrompt,
      user: `Here is the child's chart and the candidate names. Write the naming report.\n\n${contextText}`,
      maxTokens: 1600,
    });

    if (!llm.ok) {
      console.error('Naming AI unavailable:', llm.blockedBy || llm.attempts);
      return new Response(JSON.stringify({ candidates, chart, error: 'AI report temporarily unavailable' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }

    const sseBody = [
      `data: ${JSON.stringify({ candidates, chart })}`,
      `data: ${JSON.stringify({ text: llm.content, provider: llm.provider })}`,
      'data: [DONE]',
      '',
    ].join('\n\n');

    return new Response(sseBody, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    });
  } catch (error) {
    console.error('Naming error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
