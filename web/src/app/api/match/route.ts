import { NextRequest } from 'next/server';
import { calculateBazi, baziToText } from '@/lib/bazi/calculator';
import { calculateCompatibility, compatibilityToText, RelationshipMode } from '@/lib/bazi/compatibility';
import { getCompatibilityPrompt, getCompatibilityReadingPrompt } from '@/lib/ai/system-prompt';
import { guardRequest, isPlainText, isValidBirthDate } from '@/lib/api-guard';
import { hashInviteCode, isInviteCode, parseInvitePerson } from '@/lib/match-invite';
import { getDaimonDatabase } from '@/lib/server/database';
import { buildSafeCompatibilityFallback, enforceCompatibilitySafety } from '@/lib/ai/compatibility-safety';
import { CITIES, findCity } from '@/lib/bazi/cities';
import { callLlmStream, aiConfigured } from '@/lib/ai/provider';
import {
  buildCacheKey,
  getEncryptedCachedReading,
  setEncryptedCachedReading,
} from '@/lib/server/ai-cache';

interface PersonInput {
  year: number;
  month: number;
  day: number;
  hour?: number | null;
  minute?: number;
  cityKey?: string;
  timeBasis?: 'standard' | 'true-solar';
  gender: 'male' | 'female';
  name: string;
}

interface MatchInviteRow {
  person_payload: string;
}

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'match', 10);
  if (blocked) return blocked;

  try {
    const body = await req.json() as {
      personA?: PersonInput;
      personB?: PersonInput;
      person1?: PersonInput;
      person2?: PersonInput;
      inviteCode?: string;
      mode?: RelationshipMode;
      relationshipMode?: RelationshipMode;
      locale?: string;
      previewOnly?: boolean;
      skipAi?: boolean;
    };
    const { locale, previewOnly, skipAi } = body;
    const personB = body.personB || body.person2;
    const rawMode = body.relationshipMode || body.mode;
    const mode: RelationshipMode =
      rawMode && ['romantic', 'cofounder', 'friend', 'family'].includes(rawMode)
        ? rawMode
        : 'romantic';
    let personA = body.personA || body.person1;
    let inviteCodeHash: string | null = null;

    if (body.inviteCode !== undefined) {
      if (!isInviteCode(body.inviteCode)) {
        return new Response(JSON.stringify({ error: 'Invitation not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const db = getDaimonDatabase();
      if (!db) {
        return new Response(JSON.stringify({ error: 'Invitations are temporarily unavailable' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      inviteCodeHash = await hashInviteCode(body.inviteCode);
      const invite = await db.prepare(
        'SELECT person_payload FROM match_invites WHERE code_hash = ? AND expires_at > ?',
      ).bind(inviteCodeHash, new Date().toISOString()).first<MatchInviteRow>();
      if (!invite) {
        return new Response(JSON.stringify({ error: 'Invitation not found or expired' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      try {
        personA = parseInvitePerson(JSON.parse(invite.person_payload)) ?? undefined;
      } catch {
        personA = undefined;
      }
    }

    if (!personA || !personB) {
      return new Response(JSON.stringify({ error: 'Both persons data required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if ((personA.name && !isPlainText(personA.name, 80)) || (personB.name && !isPlainText(personB.name, 80))) {
      return new Response(JSON.stringify({ error: 'Name is too long' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!personA.year || !personA.month || !personA.day || !personB.year || !personB.month || !personB.day) {
      return new Response(JSON.stringify({ error: 'Birth date is required for both persons' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const hourA = personA.hour !== undefined && personA.hour !== null ? personA.hour : null;
    const hourB = personB.hour !== undefined && personB.hour !== null ? personB.hour : null;
    const minuteA = hourA === null ? 0 : Number(personA.minute ?? 0);
    const minuteB = hourB === null ? 0 : Number(personB.minute ?? 0);

    if (!isValidBirthDate(Number(personA.year), Number(personA.month), Number(personA.day), hourA ?? 12)
      || !isValidBirthDate(Number(personB.year), Number(personB.month), Number(personB.day), hourB ?? 12)
      || !Number.isInteger(minuteA) || minuteA < 0 || minuteA > 59
      || !Number.isInteger(minuteB) || minuteB < 0 || minuteB > 59) {
      return new Response(JSON.stringify({ error: 'Date values out of range' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cityA = findCity(personA.cityKey);
    const cityB = findCity(personB.cityKey);
    const tzA = cityA && CITIES.some((c) => c.timeZone === cityA.timeZone) ? cityA.timeZone : undefined;
    const tzB = cityB && CITIES.some((c) => c.timeZone === cityB.timeZone) ? cityB.timeZone : undefined;

    const exactBaziA = calculateBazi(personA.year, personA.month, personA.day, hourA, personA.gender || 'male', {
      minute: minuteA,
      longitude: cityA?.lon,
      tzMeridian: cityA?.tz,
      timeZone: tzA,
      timeBasis: personA.timeBasis === 'true-solar' || Boolean(cityA) ? 'true-solar' : 'standard',
    });
    const exactBaziB = calculateBazi(personB.year, personB.month, personB.day, hourB, personB.gender || 'male', {
      minute: minuteB,
      longitude: cityB?.lon,
      tzMeridian: cityB?.tz,
      timeZone: tzB,
      timeBasis: personB.timeBasis === 'true-solar' || Boolean(cityB) ? 'true-solar' : 'standard',
    });

    const withoutBoundaryHour = (chart: typeof exactBaziA, genderValue: 'male' | 'female') => {
      if (!chart.calculation.boundaryWarning) return chart;
      const [datePart] = chart.calculation.calculatedTime.split(' ');
      const [correctedYear, correctedMonth, correctedDay] = datePart.split('-').map(Number);
      return calculateBazi(correctedYear, correctedMonth, correctedDay, null, genderValue);
    };
    const baziA = withoutBoundaryHour(exactBaziA, personA.gender || 'male');
    const baziB = withoutBoundaryHour(exactBaziB, personB.gender || 'male');

    const compatibility = calculateCompatibility(baziA, baziB, mode);
    const chartViewA = {
      fiveElements: baziA.fiveElements,
      soulPrism: baziA.soulPrism,
      hourStatus: exactBaziA.calculation.boundaryWarning ? 'boundary-excluded' : baziA.hourKnown ? 'included' : 'unknown',
    };
    const chartViewB = {
      fiveElements: baziB.fiveElements,
      soulPrism: baziB.soulPrism,
      hourStatus: exactBaziB.calculation.boundaryWarning ? 'boundary-excluded' : baziB.hourKnown ? 'included' : 'unknown',
    };

    if (inviteCodeHash && !previewOnly) {
      await getDaimonDatabase()?.prepare('DELETE FROM match_invites WHERE code_hash = ?').bind(inviteCodeHash).run();
    }

    // Fast 5-second `/bond` teaser mode or offline AI fallback -> ZERO LLM token cost!
    if (previewOnly || skipAi || !aiConfigured()) {
      return new Response(JSON.stringify({
        compatibility,
        baziA: chartViewA,
        baziB: chartViewB,
        aiConfigured: aiConfigured(),
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const cacheKey = await buildCacheKey([
      'compatibility',
      mode,
      `${baziA.year.stem}${baziA.year.branch}-${baziA.month.stem}${baziA.month.branch}-${baziA.day.stem}${baziA.day.branch}`,
      `${baziB.year.stem}${baziB.year.branch}-${baziB.month.stem}${baziB.month.branch}-${baziB.day.stem}${baziB.day.branch}`,
      new Date().toISOString().slice(0, 7),
      locale || 'en',
    ]);
    const cachedReading = await getEncryptedCachedReading(cacheKey);
    if (cachedReading) {
      const sseBody = [
        `data: ${JSON.stringify({ type: 'data', compatibility, baziA: chartViewA, baziB: chartViewB })}`,
        `data: ${JSON.stringify({ type: 'text', text: cachedReading, cached: true })}`,
        'data: [DONE]',
        '',
      ].join('\n\n');
      return new Response(sseBody, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, max-age=0' },
      });
    }

    const chartAText = baziToText(baziA);
    const chartBText = baziToText(baziB);
    const compatText = compatibilityToText(compatibility, personA.name || 'Person A', personB.name || 'Person B');

    const safetyContext = {
      compatibility,
      nameA: personA.name || '甲方',
      nameB: personB.name || '乙方',
      hourKnownA: baziA.hourKnown,
      hourKnownB: baziB.hourKnown,
      hourBoundaryA: exactBaziA.calculation.boundaryWarning,
      hourBoundaryB: exactBaziB.calculation.boundaryWarning,
      locale,
    };

    const systemPrompt = getCompatibilityPrompt(
      compatText, chartAText, chartBText,
      personA.name || 'Person A', personB.name || 'Person B',
      locale,
    );

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        send({ type: 'data', compatibility, baziA: chartViewA, baziB: chartViewB });
        let emitted = 0;
        try {
          const llm = await callLlmStream(
            { system: systemPrompt, user: getCompatibilityReadingPrompt(), maxTokens: 780, timeoutMs: 9_000 },
            (delta) => { emitted += delta.length; send({ type: 'text', text: delta }); },
          );
          if (llm.ok) {
            const safe = enforceCompatibilitySafety(llm.content, safetyContext);
            if (safe === llm.content.trim()) {
              await setEncryptedCachedReading({ cacheKey, scope: 'compatibility', plaintext: safe, provider: llm.provider, ttlSeconds: 7 * 86_400 });
            }
          } else if (emitted === 0) {
            send({ type: 'text', text: buildSafeCompatibilityFallback(safetyContext) });
          }
        } catch {
          if (emitted === 0) send({ type: 'text', text: buildSafeCompatibilityFallback(safetyContext) });
        } finally {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive' },
    });
  } catch (error) {
    console.error('Match error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
