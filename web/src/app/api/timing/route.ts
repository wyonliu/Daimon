import { NextRequest } from 'next/server';
import { searchAuspiciousBirthTimes, timingResultsToText, TimingOptions } from '@/lib/bazi/timing';
import { getTimingReportPrompt } from '@/lib/ai/timing-prompt';
import { guardAiRequest, isValidDateWindow } from '@/lib/api-guard';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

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

    const aiResp = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://daimon.app',
        'X-Title': 'Daimon Auspicious Timing',
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat-v3-0324',
        stream: true,
        max_tokens: 1600,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Here are the ranked candidate birth times for this family. Write the report.\n\n${contextText}` },
        ],
      }),
    });

    if (!aiResp.ok || !aiResp.body) {
      return new Response(JSON.stringify({ results: lightResults, error: 'AI report temporarily unavailable' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }

    const encoder = new TextEncoder();
    const reader = aiResp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const stream = new ReadableStream({
      async start(controller) {
        let alive = true;
        const send = (s: string): boolean => {
          if (!alive) return false;
          try { controller.enqueue(encoder.encode(s)); return true; }
          catch { alive = false; return false; }
        };
        try {
          if (!send(`data: ${JSON.stringify({ results: lightResults })}\n\n`)) return;
          while (alive) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) {
              if (!line.startsWith('data: ')) continue;
              const data = line.slice(6).trim();
              if (data === '[DONE]') { send('data: [DONE]\n\n'); continue; }
              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta;
                if (delta?.content) send(`data: ${JSON.stringify({ text: delta.content })}\n\n`);
              } catch { /* skip */ }
            }
          }
          send('data: [DONE]\n\n');
        } catch (e) {
          console.error('Timing stream error:', e);
        } finally {
          try { await reader.cancel(); } catch { /* ignore */ }
          if (alive) { try { controller.close(); } catch { /* already closed */ } }
        }
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
    });
  } catch (error) {
    console.error('Timing error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
