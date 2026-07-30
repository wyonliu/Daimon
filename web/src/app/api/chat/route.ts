import { NextRequest } from 'next/server';
import { getSystemPrompt, getInitialReadingPrompt, getTruncatedReadingPrompt } from '@/lib/ai/system-prompt';
import { buildSafeFollowupFallback, buildSafeReadingFallback, enforceFollowupSafety, enforceReadingSafety } from '@/lib/ai/reading-safety';
import { guardAiRequest, isPlainText } from '@/lib/api-guard';
import { callLlm } from '@/lib/ai/provider';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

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
    const llm = await callLlm({
      system: systemPrompt,
      messages: chatMessages,
      maxTokens: truncated ? 900 : 1600,
      timeoutMs: 12_000,
    });
    if (llm.ok) {
      safeReading = isInitial
        ? enforceReadingSafety(llm.content, safetyContext)
        : enforceFollowupSafety(llm.content, safetyContext, latestUserMessage);
    } else {
      console.error('Reading generation unavailable:', llm.blockedBy || llm.attempts);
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
