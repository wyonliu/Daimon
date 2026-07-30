import { NextRequest } from 'next/server';
import { calculateBazi, baziToText } from '@/lib/bazi/calculator';
import { calculateDailyDestiny, dailyDestinyToText } from '@/lib/bazi/daily';
import { getDailyReadingPrompt } from '@/lib/ai/daily-prompt';
import { enforceDailyReadingSafety } from '@/lib/ai/daily-safety';
import { guardRequest, isValidBirthDate } from '@/lib/api-guard';
import { CITIES } from '@/lib/bazi/cities';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-3.5-flash:nitro';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'daily', 8);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const { year, month, day, hour, minute, gender, longitude, tzMeridian, timeZone, timeBasis, targetDate, locale } = body;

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

    // Calculate natal chart
    const natalChart = calculateBazi(
      yearNum, monthNum, dayNum, hourNum,
      gender === 'female' ? 'female' : 'male',
      {
        minute: minuteNum,
        longitude: typeof longitude === 'number' ? longitude : undefined,
        tzMeridian: typeof tzMeridian === 'number' ? tzMeridian : undefined,
        timeZone: typeof timeZone === 'string' && CITIES.some((city) => city.timeZone === timeZone) ? timeZone : undefined,
        timeBasis: timeBasis === 'true-solar' ? 'true-solar' : 'standard',
      },
    );

    // Calculate daily destiny
    const date = targetDate ? new Date(targetDate) : new Date();
    const dailyDestiny = calculateDailyDestiny(natalChart, date);

    // Generate text for AI context
    const baziText = baziToText(natalChart);
    const dailyText = dailyDestinyToText(dailyDestiny, natalChart);

    // The deterministic daily result remains available even when the optional
    // generative layer is not configured or temporarily unavailable.
    if (!OPENROUTER_API_KEY) {
      return new Response(JSON.stringify({ daily: dailyDestiny, aiConfigured: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Build AI prompt
    const systemPrompt = getDailyReadingPrompt(dailyDestiny, baziText, locale);

    // Stream AI reading
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://daimon.app',
        'X-Title': 'Daimon Daily Destiny',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        stream: false,
        max_tokens: 450,
        provider: { sort: 'throughput', data_collection: 'deny', preferred_max_latency: { p90: 4 } },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Give me my personalized daily reading for ${dailyDestiny.date}. Here is today's calculated data:\n\n${dailyText}` },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('OpenRouter error:', response.status, err);
      // Return daily data without AI reading
      return new Response(JSON.stringify({
        daily: dailyDestiny,
        error: 'AI reading temporarily unavailable',
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const generated = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const safeReading = enforceDailyReadingSafety(
      generated.choices?.[0]?.message?.content || '',
      dailyDestiny,
      locale,
    );
    const sseBody = [
      `data: ${JSON.stringify({ daily: dailyDestiny })}`,
      `data: ${JSON.stringify({ text: safeReading })}`,
      'data: [DONE]',
      '',
    ].join('\n\n');

    return new Response(sseBody, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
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
