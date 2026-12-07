import { NextRequest } from 'next/server';
import { calculateBazi, baziToText } from '@/lib/bazi/calculator';
import { calculateDailyDestiny, dailyDestinyToText } from '@/lib/bazi/daily';
import { getDailyReadingPrompt } from '@/lib/ai/daily-prompt';
import { buildSafeDailyFallback, enforceDailyReadingSafety } from '@/lib/ai/daily-safety';
import { guardRequest, isValidBirthDate } from '@/lib/api-guard';
import { CITIES, findCity } from '@/lib/bazi/cities';
import { callLlmStream, aiConfigured } from '@/lib/ai/provider';
import { getDailyGuidance } from '@/lib/content/daily-fragments';
import {
  buildCacheKey,
  getEncryptedCachedReading,
  setEncryptedCachedReading,
} from '@/lib/server/ai-cache';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'daily', 20);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const {
      year, month, day, hour, minute, gender,
      cityKey, longitude, latitude, tzMeridian, timeZone, timeBasis,
      targetDate, locale, recentResonances, soulMemory,
    } = body;

    if (!year || !month || !day) {
      return new Response(JSON.stringify({ error: 'Birth date is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const hourNum = hour !== undefined && hour !== null && hour !== '' ? parseInt(hour) : null;
    const minuteNum = hourNum !== null && minute !== undefined && minute !== null && minute !== '' ? parseInt(minute) : 0;

    if (isNaN(yearNum) || isNaN(monthNum) || isNaN(dayNum) || (hourNum !== null && isNaN(hourNum)) || !Number.isInteger(minuteNum)) {
      return new Response(JSON.stringify({ error: 'Invalid date values' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!isValidBirthDate(yearNum, monthNum, dayNum, hourNum ?? 12) || minuteNum < 0 || minuteNum > 59) {
      return new Response(JSON.stringify({ error: 'Date values out of range' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (targetDate && (typeof targetDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate))) {
      return new Response(JSON.stringify({ error: 'Invalid target date' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const city = findCity(cityKey);
    const resolvedLon = typeof longitude === 'number' ? longitude : city?.lon;
    const resolvedLat = typeof latitude === 'number' ? latitude : city?.lat;
    const resolvedTzm = typeof tzMeridian === 'number' ? tzMeridian : city?.tz;
    const rawTz = timeZone || city?.timeZone;
    const validatedTz = typeof rawTz === 'string' && CITIES.some((c) => c.timeZone === rawTz) ? rawTz : undefined;

    const natalChart = calculateBazi(
      yearNum, monthNum, dayNum, hourNum,
      gender === 'female' ? 'female' : 'male',
      {
        minute: minuteNum,
        longitude: resolvedLon,
        latitude: resolvedLat,
        tzMeridian: resolvedTzm,
        timeZone: validatedTz,
        timeBasis: timeBasis === 'true-solar' ? 'true-solar' : 'standard',
      },
    );

    const date = targetDate ? new Date(targetDate) : new Date();
    const dailyDestiny = calculateDailyDestiny(natalChart, date);

    const guidance = getDailyGuidance(
      dailyDestiny.dayMasterRelation.tenGod,
      dailyDestiny.dayMasterRelation.favorability,
      locale,
    );

    if (!aiConfigured()) {
      return new Response(JSON.stringify({ daily: dailyDestiny, guidance, aiConfigured: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const chartSig = `${natalChart.year.stem}${natalChart.year.branch}-${natalChart.month.stem}${natalChart.month.branch}-${natalChart.day.stem}${natalChart.day.branch}-${natalChart.hourKnown ? natalChart.hour.stem + natalChart.hour.branch : 'XX'}`;
    const cacheKey = await buildCacheKey(['daily-v2', chartSig, dailyDestiny.date, locale || 'en']);
    const cachedText = await getEncryptedCachedReading(cacheKey);
    if (cachedText) {
      const sseBody = [
        `data: ${JSON.stringify({ daily: dailyDestiny, guidance })}`,
        `data: ${JSON.stringify({ text: cachedText, provider: 'encrypted-cache', cached: true })}`,
        'data: [DONE]',
        '',
      ].join('\n\n');
      return new Response(sseBody, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
      });
    }

    const baziText = baziToText(natalChart);
    const dailyText = dailyDestinyToText(dailyDestiny, natalChart);
    const memoryLine = Array.isArray(recentResonances) && recentResonances.length > 0
      ? `\n\nRecent user check-in notes (weave subtly without quoting verbatim): ${recentResonances
          .slice(0, 3)
          .map((r: any) => `${String(r.date || '')}: ${String(r.note || '').slice(0, 100)}`)
          .join(' | ')}`
      : '';

    const soulLine = typeof soulMemory === 'string' && soulMemory.trim() ? `\n\nLongitudinal Soul Memory (connect today's timing subtly to their ongoing life threads):\n${soulMemory.slice(0, 1200)}` : '';
    const systemPrompt = getDailyReadingPrompt(dailyDestiny, baziText, locale, guidance) + memoryLine + soulLine;
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj: unknown) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        };

        // 0.01s instant flush of deterministic daily chart & 12-shichen curve!
        send({ daily: dailyDestiny, guidance });

        let emitted = 0;
        try {
          const llm = await callLlmStream(
            {
              system: systemPrompt,
              user: `Give me my personalized daily reading for ${dailyDestiny.date}. Here is today's calculated data:\n\n${dailyText}`,
              maxTokens: 450,
              timeoutMs: 8_500,
            },
            (delta) => {
              emitted += delta.length;
              send({ text: delta });
            },
          );

          if (llm.ok) {
            const safeReading = enforceDailyReadingSafety(llm.content, dailyDestiny, locale);
            if (safeReading === llm.content.trim()) {
              await setEncryptedCachedReading({
                cacheKey,
                scope: 'daily',
                plaintext: safeReading,
                provider: llm.provider,
                ttlSeconds: 36 * 3600,
              });
            }
          } else if (emitted === 0) {
            send({ text: buildSafeDailyFallback(dailyDestiny, locale), provider: 'fallback' });
          }
        } catch {
          if (emitted === 0) {
            send({ text: buildSafeDailyFallback(dailyDestiny, locale), provider: 'fallback' });
          }
        } finally {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Daily destiny error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
