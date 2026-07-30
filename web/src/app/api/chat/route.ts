import { NextRequest } from 'next/server';
import { getSystemPrompt, getInitialReadingPrompt, getTruncatedReadingPrompt } from '@/lib/ai/system-prompt';
import { buildSafeFollowupFallback, buildSafeReadingFallback, enforceFollowupSafety, enforceReadingSafety } from '@/lib/ai/reading-safety';
import { guardAiRequest, isPlainText } from '@/lib/api-guard';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-3.5-flash:nitro';

export async function POST(req: NextRequest) {
  const blocked = guardAiRequest(req, OPENROUTER_API_KEY, 'chat', 12);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const { messages, baziText, zodiacText, isInitial, truncated, locale } = body;

    if (!isPlainText(baziText, 12_000) || !isPlainText(zodiacText, 4_000)) {
      return new Response(JSON.stringify({ error: 'Chart data required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const systemPrompt = getSystemPrompt(baziText, zodiacText, locale);

    const chatMessages: { role: string; content: string }[] = [];

    if (isInitial && truncated) {
      chatMessages.push({ role: 'user', content: getTruncatedReadingPrompt() });
    } else if (isInitial) {
      chatMessages.push({ role: 'user', content: getInitialReadingPrompt() });
    } else if (Array.isArray(messages) && messages.length > 0) {
      for (const msg of messages.slice(-20)) {
        if (!msg || !['user', 'assistant'].includes(msg.role) || !isPlainText(msg.content, 4_000)) continue;
        chatMessages.push({ role: msg.role, content: msg.content });
      }
    } else {
      chatMessages.push({ role: 'user', content: getInitialReadingPrompt() });
    }

    const safetyContext = { baziText, zodiacText, locale };
    const latestUserMessage = [...chatMessages].reverse().find((message) => message.role === 'user')?.content || '';
    let safeReading = isInitial
      ? buildSafeReadingFallback(safetyContext)
      : buildSafeFollowupFallback(safetyContext, latestUserMessage);
    try {
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'https://daimon.app',
          'X-Title': 'Daimon Reflection Engine',
        },
        signal: AbortSignal.timeout(12_000),
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          stream: false,
          max_tokens: truncated ? 900 : 1600,
          provider: {
            sort: 'throughput',
            data_collection: 'deny',
            preferred_max_latency: { p90: 4 },
          },
          messages: [
            { role: 'system', content: systemPrompt },
            ...chatMessages,
          ],
        }),
      });
      if (response.ok) {
        const generated = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
        const generatedText = generated.choices?.[0]?.message?.content || '';
        safeReading = isInitial
          ? enforceReadingSafety(generatedText, safetyContext)
          : enforceFollowupSafety(generatedText, safetyContext, latestUserMessage);
      } else {
        console.error('OpenRouter error:', response.status, await response.text());
      }
    } catch (error) {
      console.error('Reading generation unavailable:', error);
    }
    const events = [
      `data: ${JSON.stringify({ text: safeReading })}`,
      ...(truncated ? [`data: ${JSON.stringify({ paywall: true })}`] : []),
      'data: [DONE]',
      '',
    ];

    return new Response(events.join('\n\n'), {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
