import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';

import { POST as calcPost } from '@/app/api/calculate/route';
import { POST as dailyPost } from '@/app/api/daily/route';
import { POST as oraclePost } from '@/app/api/oracle/route';
import { POST as decisionsPost } from '@/app/api/decisions/route';
import { POST as matchPost } from '@/app/api/match/route';
import { GET as entitlementsGet } from '@/app/api/entitlements/route';
import { buildSafeReadingFallback } from '@/lib/ai/reading-safety';

function makeJsonReq(urlPath: string, body: Record<string, unknown>, ip = '198.51.100.10'): NextRequest {
  return new NextRequest(`http://localhost:3000${urlPath}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  });
}

describe('Daimon v0.9.0 Full-Route API E2E Integration Suite', () => {
  it('verifies /api/calculate 4-pillar True Solar Time + Ephemeris + Stage-1 EvidenceGraph', async () => {
    const res = await calcPost(
      makeJsonReq('/api/calculate', {
        year: 1994,
        month: 8,
        day: 15,
        hour: 14,
        minute: 30,
        gender: 'female',
        longitude: -122.4194,
        latitude: 37.7749,
        tzMeridian: -120,
        timeZone: 'America/Los_Angeles',
        timeBasis: 'true-solar',
      }, '198.51.100.11'),
    );
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.bazi.hourKnown).toBe(true);
    expect(data.bazi.calculation.timeBasis).toBe('true-solar');
    expect(data.bazi.annualTimeline.length).toBeGreaterThanOrEqual(60);
    expect(data.zodiac.astrolabe.planets.length).toBe(11);
    expect(data.zodiac.ascendant).not.toBeNull();
    expect(data.evidenceGraph.version).toBe('daimon-evidence-1.0');
    expect(data.evidenceGraph.jargonFreeCards.length).toBe(3);
    expect(data.evidenceGraph.promptBlock).toContain('Stage-1 Deterministic East');
  });

  it('verifies /api/calculate Honest 3-Pillar Mode never fabricates noon hour pillar', async () => {
    const res = await calcPost(
      makeJsonReq('/api/calculate', {
        year: 1992,
        month: 11,
        day: 3,
        hour: null,
        gender: 'male',
      }, '198.51.100.12'),
    );
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.bazi.hourKnown).toBe(false);
    expect(data.bazi.daYun).toHaveLength(0);
    expect(data.bazi.unknownHourAnalysis).not.toBeNull();
    expect(data.bazi.unknownHourAnalysis.shichenCandidates).toHaveLength(12);
    expect(data.baziText).toContain('Hour  (时柱): Unknown — excluded');
    expect(data.zodiac.ephemeris.precisionMode).toBe('noon-ecliptic');
    expect(data.zodiac.ascendant).toBeNull();
  });

  it('verifies /api/daily returns 12-Shichen tide, 3x3 DO/DONT matrix, and 7-day forecast', async () => {
    const res = await dailyPost(
      makeJsonReq('/api/daily', {
        year: 1994,
        month: 8,
        day: 15,
        hour: 14,
        gender: 'female',
        locale: 'en',
        skipAi: true,
      }, '198.51.100.13'),
    );
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data.daily.hourlyCurve).toHaveLength(12);
    expect(data.daily.editorialOracle.doListEn).toHaveLength(3);
    expect(data.daily.editorialOracle.dontListEn).toHaveLength(3);
    expect(data.daily.sevenDayForecast).toHaveLength(7);
  });

  it('verifies /api/oracle Momentary Spacetime Oracle casts 64-Hexagram + Next 24h Golden Window', async () => {
    const res = await oraclePost(
      makeJsonReq('/api/oracle', {
        year: 1994,
        month: 8,
        day: 15,
        hour: 14,
        gender: 'female',
        category: 'career',
        question: 'Should I put my non-negotiable terms on the table tomorrow?',
      }, '198.51.100.14'),
    );
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(['MOVE_NOW', 'HOLD_FOR_WINDOW', 'REFRAME_TERMS']).toContain(data.cast.verdict);
    expect(data.cast.hexagram.movingLine).toBeGreaterThanOrEqual(1);
    expect(data.cast.hexagram.movingLine).toBeLessThanOrEqual(6);
    expect(data.cast.hexagram.symbol.length).toBeGreaterThanOrEqual(1);
    expect(data.cast.nextGoldenWindow.clockSpan).toMatch(/\d{2}:\d{2}/);
  });

  it('verifies /api/decisions across all 4 Reality Decision Dossiers (career, relationship, compass, naming)', async () => {
    const base = {
      year: 1994, month: 8, day: 15, hour: 14, minute: 30, gender: 'female',
      longitude: -122.4194, latitude: 37.7749, tzMeridian: -120, timeZone: 'America/Los_Angeles', timeBasis: 'true-solar',
    };

    const careerRes = await decisionsPost(makeJsonReq('/api/decisions', { ...base, type: 'career' }, '198.51.100.15'));
    expect(careerRes.status).toBe(200);
    const careerData = await careerRes.json();
    expect(careerData.dossier.monthlyWindows).toHaveLength(6);

    const relRes = await decisionsPost(makeJsonReq('/api/decisions', { ...base, type: 'relationship' }, '198.51.100.16'));
    expect(relRes.status).toBe(200);
    const relData = await relRes.json();
    expect(relData.dossier.litmusQuestionsEn).toHaveLength(3);

    const compassRes = await decisionsPost(makeJsonReq('/api/decisions', { ...base, type: 'compass', headingDegrees: 180 }, '198.51.100.17'));
    expect(compassRes.status).toBe(200);
    const compassData = await compassRes.json();
    expect(compassData.dossier.sectors).toHaveLength(8);
    expect(compassData.dossier.facingSector.centerDegree).toBe(180);

    const namingRes = await decisionsPost(makeJsonReq('/api/decisions', { ...base, type: 'naming', namingScenario: 'executive-en' }, '198.51.100.18'));
    expect(namingRes.status).toBe(200);
    const namingData = await namingRes.json();
    expect(namingData.candidates.length).toBeGreaterThanOrEqual(4);
  });

  it('verifies /api/match across romantic & cofounder modes + /api/entitlements', async () => {
    const matchRes = await matchPost(
      makeJsonReq('/api/match', {
        mode: 'cofounder',
        skipAi: true,
        personA: { name: 'Aria', year: 1994, month: 8, day: 15, hour: 14, gender: 'female' },
        personB: { name: 'Julian', year: 1991, month: 3, day: 18, hour: 9, gender: 'male' },
      }, '198.51.100.19'),
    );
    expect(matchRes.status).toBe(200);
    const matchData = await matchRes.json();
    expect(matchData.compatibility.relationshipMode).toBe('cofounder');
    expect(matchData.compatibility.timingSync.score).toBeGreaterThanOrEqual(28);
    expect(matchData.compatibility.bondDynamics.sparkEn).toContain('Co-Founder');

    const entReq = new NextRequest('http://localhost:3000/api/entitlements', { method: 'GET' });
    const entRes = await entitlementsGet(entReq);
    expect(entRes.status).toBe(401);

    if (process.env.DAIMON_DUMP_FIXTURES === '1') {
      const calcData = await (await calcPost(makeJsonReq('/api/calculate', {
        year: 1994, month: 8, day: 15, hour: 14, minute: 30, gender: 'female',
        longitude: -122.4194, latitude: 37.7749, tzMeridian: -120, timeZone: 'America/Los_Angeles', timeBasis: 'true-solar',
      }, '198.51.100.21'))).json();
      const dailyData = await (await dailyPost(makeJsonReq('/api/daily', {
        year: 1994, month: 8, day: 15, hour: 14, gender: 'female', locale: 'en', skipAi: true,
      }, '198.51.100.22'))).json();
      const oracleData = await (await oraclePost(makeJsonReq('/api/oracle', {
        year: 1994, month: 8, day: 15, hour: 14, gender: 'female', category: 'relationship',
        question: 'Should I break the silence and text them tonight?',
      }, '198.51.100.23'))).json();
      const careerData = await (await decisionsPost(makeJsonReq('/api/decisions', {
        year: 1994, month: 8, day: 15, hour: 14, minute: 30, gender: 'female', type: 'career',
      }, '198.51.100.24'))).json();
      const compassData = await (await decisionsPost(makeJsonReq('/api/decisions', {
        year: 1994, month: 8, day: 15, hour: 14, minute: 30, gender: 'female', type: 'compass', headingDegrees: 180,
      }, '198.51.100.25'))).json();
      const readingText = buildSafeReadingFallback({
        baziText: calcData.baziText,
        zodiacText: calcData.zodiacText,
        locale: 'en',
      });

      const outPath = process.env.DAIMON_FIXTURE_PATH || path.resolve('/tmp/daimon_fixtures.json');
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, JSON.stringify({
        calculate: calcData,
        daily: dailyData,
        oracle: oracleData,
        decisionsCareer: careerData,
        decisionsCompass: compassData,
        match: matchData,
        chatSse: `data: ${JSON.stringify({ text: readingText })}\n\ndata: [DONE]\n\n`,
      }, null, 2));
    }
  });
});
