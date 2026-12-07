import { NextRequest } from 'next/server';
import { getSystemPrompt, getInitialReadingPrompt, getTruncatedReadingPrompt } from '@/lib/ai/system-prompt';
import { buildSafeFollowupFallback, buildSafeReadingFallback, enforceFollowupSafety, enforceReadingSafety } from '@/lib/ai/reading-safety';
import { guardAiRequest, isPlainText } from '@/lib/api-guard';
import { callLlm } from '@/lib/ai/provider';
import {
  buildCacheKey,
  getEncryptedCachedReading,
  setEncryptedCachedReading,
  checkAndConsumeServerQuota,
} from '@/lib/server/ai-cache';
import { getSessionUser } from '@/lib/server/auth';
import { listEntitlements } from '@/lib/server/payments';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

export async function POST(req: NextRequest) {
  const blocked = guardAiRequest(req, OPENROUTER_API_KEY, 'chat', 12);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const {
      messages, baziText, zodiacText, evidenceGraph, evidencePromptBlock,
      isInitial, truncated, locale, anonymousId,
      recentResonances, recentCheckIns, blindTestVerdicts, voiceTone,
    } = body;

    if (!isPlainText(baziText, 16_000) || !isPlainText(zodiacText, 8_000)) {
      return new Response(JSON.stringify({ error: 'Chart data required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const toneMode: 'sanctuary' | 'uncut' = voiceTone === 'uncut' ? 'uncut' : 'sanctuary';

    const sessionToken = req.cookies.get('daimon_session')?.value;
    const user = await getSessionUser(sessionToken).catch(() => null);
    let isSubscriber = false;
    if (user) {
      const ents = await listEntitlements(user.id).catch(() => []);
      isSubscriber = ents.some((e) =>
        ['sanctuary-year', 'sanctuary-month', 'member-year', 'member-month'].includes(e.sku),
      );
    }

    const ip = req.headers.get('cf-connecting-ip')
      || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || 'anon';
    const subjectKey = user?.id || (typeof anonymousId === 'string' && anonymousId.length <= 64 ? `${anonymousId}:${ip}` : ip);

    const monthWindow = new Date().toISOString().slice(0, 7);
    const initialCacheKey = isInitial
      ? await buildCacheKey(['initial-reading', baziText.slice(0, 600), monthWindow, locale || 'en', toneMode, truncated ? 'trunc' : 'full'])
      : null;

    if (initialCacheKey) {
      const cached = await getEncryptedCachedReading(initialCacheKey);
      if (cached) {
        const events = [
          `data: ${JSON.stringify({ text: cached, cached: true })}`,
          ...(truncated ? [`data: ${JSON.stringify({ paywall: true })}`] : []),
          'data: [DONE]',
          '',
        ];
        return new Response(events.join('\n\n'), {
          headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
        });
      }
    }

    if (!isInitial) {
      const quota = await checkAndConsumeServerQuota({
        subjectKey,
        scope: 'chat_turn',
        dailyLimit: 3,
        isSubscriber,
      });
      if (!quota.allowed) {
        const events = [
          `data: ${JSON.stringify({ paywall: true, reason: 'daily_free_turns_exhausted' })}`,
          'data: [DONE]',
          '',
        ];
        return new Response(events.join('\n\n'), {
          headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
        });
      }
    }

    const checkInList = Array.isArray(recentCheckIns) ? recentCheckIns : (Array.isArray(recentResonances) ? recentResonances : []);
    const resonanceAddendum = checkInList.length > 0
      ? `\n\n## User Verified Daily Check-In Memory (Anchor insights in their lived patterns)\n${checkInList
          .slice(0, 5)
          .map((r: any) => `- ${String(r.date || '').slice(0, 12)} (${String(r.ganZhi || '')}, rating ${Number(r.accuracy || 0)}/5): ${String(r.note || '').slice(0, 160)}`)
          .join('\n')}`
      : '';

    const blindMemoryAddendum = Array.isArray(blindTestVerdicts) && blindTestVerdicts.length > 0
      ? `\n\n## User Confirmed Past-Year Blind Verification Hits\n${blindTestVerdicts
          .slice(0, 4)
          .map((b: any) => `- Year ${Number(b.year || 0)} (${String(b.ganZhi || '')}): user rated "${String(b.verdict || '')}" on trigger "${String(b.trigger || '').slice(0, 80)}"`)
          .join('\n')}`
      : '';

    const evidenceAddendum = typeof evidencePromptBlock === 'string' && evidencePromptBlock.trim()
      ? `\n\n## Stage-1 Evidence Graph Summary\n${evidencePromptBlock.slice(0, 3000)}`
      : '';

    const uncutAddendum = toneMode === 'uncut'
      ? (locale === 'zh-TW'
          ? '\n\n## 語氣模式：不留情面真話手術刀（UNCUT MIRROR MODE）\n命主主動開啟了「不討好真話模式」。請徹底收起溫柔安撫與端水套話，像一位洞察人性的頂級心理戰略家，一針見血戳破命主用「完美主義、扛責任、高標準或佛系」包裝的自我逃避迴路，字字見骨但保持高級克制（絕不辱罵，而是冷峻精準）。'
          : '\n\n## VOICE OVERRIDE: UNCUT MIRROR MODE (SURGICAL CANDOR)\nThe user explicitly enabled Uncut Mirror Mode. Drop all soothing padding. Write like a razor-sharp strategic confidant at 2 AM — name the exact self-sabotage loop they disguise as "high standards," "patience," or "being responsible," with literary elegance and unmistakable bite.')
      : '';

    const systemPrompt =
      getSystemPrompt(baziText, zodiacText, locale, evidenceGraph || null)
      + evidenceAddendum
      + resonanceAddendum
      + blindMemoryAddendum
      + uncutAddendum;

    const chatMessages: { role: string; content: string }[] = [];

    if (isInitial && truncated) {
      chatMessages.push({ role: 'user', content: getTruncatedReadingPrompt(locale) });
    } else if (isInitial) {
      chatMessages.push({ role: 'user', content: getInitialReadingPrompt(locale) });
    } else if (Array.isArray(messages) && messages.length > 0) {
      for (const msg of messages.slice(-20)) {
        if (!msg || !['user', 'assistant'].includes(msg.role) || !isPlainText(msg.content, 4_000)) continue;
        chatMessages.push({ role: msg.role, content: msg.content });
      }
    } else {
      chatMessages.push({ role: 'user', content: getInitialReadingPrompt(locale) });
    }

    const safetyContext = { baziText, zodiacText, locale };
    const latestUserMessage = [...chatMessages].reverse().find((message) => message.role === 'user')?.content || '';
    let safeReading = isInitial
      ? buildSafeReadingFallback(safetyContext)
      : buildSafeFollowupFallback(safetyContext, latestUserMessage);

    const llm = await callLlm({
      system: systemPrompt,
      messages: chatMessages,
      maxTokens: truncated ? 950 : 1800,
      timeoutMs: 14_000,
    });

    if (llm.ok) {
      safeReading = isInitial
        ? enforceReadingSafety(llm.content, safetyContext)
        : enforceFollowupSafety(llm.content, safetyContext, latestUserMessage);

      if (initialCacheKey) {
        await setEncryptedCachedReading({
          cacheKey: initialCacheKey,
          scope: 'initial-reading',
          plaintext: safeReading,
          provider: llm.provider,
          ttlSeconds: 7 * 86_400,
        });
      }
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
