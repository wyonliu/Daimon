import { NextRequest } from 'next/server';
import { calculateBazi } from '@/lib/bazi/calculator';
import { generateNames, namingToText, NamingOptions } from '@/lib/bazi/naming';
import { getNamingReportPrompt } from '@/lib/ai/naming-prompt';
import { guardAiRequest, isValidBirthDate } from '@/lib/api-guard';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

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

    const aiResp = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://daimon.app',
        'X-Title': 'Daimon BaZi Naming',
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat-v3-0324',
        stream: true,
        max_tokens: 1600,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Here is the child's chart and the candidate names. Write the naming report.\n\n${contextText}` },
        ],
      }),
    });

    if (!aiResp.ok || !aiResp.body) {
      return new Response(JSON.stringify({ candidates, chart, error: 'AI report temporarily unavailable' }), {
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
          if (!send(`data: ${JSON.stringify({ candidates, chart })}\n\n`)) return;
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
          console.error('Naming stream error:', e);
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
    console.error('Naming error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
}
