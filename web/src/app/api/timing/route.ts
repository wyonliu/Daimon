import { NextRequest } from 'next/server';
import { searchAuspiciousBirthTimes, timingResultsToText, TimingOptions } from '@/lib/bazi/timing';
import { getTimingReportPrompt } from '@/lib/ai/timing-prompt';
import { guardAiRequest, isValidDateWindow } from '@/lib/api-guard';
import { callLlm } from '@/lib/ai/provider';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

export async function POST(req: NextRequest) {
  if (process.env.ENABLE_TIMING_RESEARCH !== 'true') {
    return new Response(JSON.stringify({ error: 'Birth timing research is not available' }), {
      status: 403, headers: { 'Content-Type': 'application/json' },
    });
  }

  const blocked = guardAiRequest(req, OPENROUTER_API_KEY, 'timing', 3);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const { startDate, endDate, allowedHours, gender, parents, longitude, tzMeridian, locale } = body;

    if (!startDate || !endDate) {
      return new Response(JSON.stringify({ error: 'startDate and endDate are required' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!isValidDateWindow(startDate, endDate, 90)) {
      return new Response(JSON.stringify({ error: 'Date window must be valid and no longer than 90 days' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    const opts: TimingOptions = {
      startDate,
      endDate,
      allowedHours: Array.isArray(allowedHours) ? allowedHours.slice(0, 24).map(Number).filter((n: number) => Number.isInteger(n) && n >= 0 && n <= 23) : undefined,
      gender: gender === 'female' ? 'female' : 'male',
      parents: Array.isArray(parents) ? parents.slice(0, 2) : undefined,
      longitude: typeof longitude === 'number' ? longitude : undefined,
      tzMeridian: typeof tzMeridian === 'number' ? tzMeridian : undefined,
      topN: 8,
    };

    const results = searchAuspiciousBirthTimes(opts);
    if (results.length === 0) {
      return new Response(JSON.stringify({ error: 'No feasible times in the given window' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }

    // Light payload for the client (drop the heavy full chart objects).
    const lightResults = results.map(r => ({
      date: r.date,
      shichen: r.shichen,
      ganZhi: r.ganZhi,
      dayMaster: r.dayMaster,
      dayMasterEn: r.dayMasterEn,
      pattern: r.bazi.chartPattern.name,
      patternEn: r.bazi.chartPattern.nameEn,
      strength: r.bazi.dayMasterStrength,
      quality: r.quality,
    }));

    const contextText = timingResultsToText(results, opts);
    const systemPrompt = getTimingReportPrompt(locale);

    // 统一AI层：完整生成后一次性下发（基线口径：超时＋审查＋安全降级）
    const llm = await callLlm({
      system: systemPrompt,
      user: `Here are the ranked candidate birth times for this family. Write the report.\n\n${contextText}`,
      maxTokens: 1600,
    });

    if (!llm.ok) {
      console.error('Timing AI unavailable:', llm.blockedBy || llm.attempts);
      return new Response(JSON.stringify({ results: lightResults, error: 'AI report temporarily unavailable' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }

    const sseBody = [
      `data: ${JSON.stringify({ results: lightResults })}`,
      `data: ${JSON.stringify({ text: llm.content, provider: llm.provider })}`,
      'data: [DONE]',
      '',
    ].join('\n\n');

    return new Response(sseBody, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    });
  } catch (error) {
    console.error('Timing error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
