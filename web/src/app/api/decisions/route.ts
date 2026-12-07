import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi } from '@/lib/bazi/calculator';
import {
  evaluateCareerTimingDossier,
  evaluateRelationshipDecisionDossier,
  evaluatePeriod9CompassDossier,
  evaluateScenarioAtelier,
} from '@/lib/bazi/decisions';
import { generateNames } from '@/lib/bazi/naming';
import { guardRequest, isValidBirthDate } from '@/lib/api-guard';
import { CITIES, findCity } from '@/lib/bazi/cities';

/**
 * 100% Deterministic Zero-Token Reality Decision Dossiers API (`/api/decisions`)
 * Handles:
 * - `kind: 'career'` — Offer / Jump-Ship / Venture Timing Dossier
 * - `kind: 'relationship'` — Stay-or-Go Relationship Crossroads Dossier
 * - `kind: 'compass'` — Period-9 Live Sensor Spatial Compass Sector Reading
 * - `kind: 'atelier'` — Baby / Executive English / Period-9 Brand Bilingual Naming
 */
export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'decisions', 24);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const {
      kind, type,
      year, month, day, hour, minute, gender, cityKey, timeBasis,
      longitude, latitude, tzMeridian, timeZone,
      partner,
      headingDegrees,
      namingScenario, surname, targetGender,
    } = body;
    const dossierKind = kind || type;

    const y = parseInt(year);
    const m = parseInt(month);
    const d = parseInt(day);
    const h = hour !== undefined && hour !== null && hour !== '' ? parseInt(hour) : null;
    const min = h !== null && minute !== undefined && minute !== null && minute !== '' ? parseInt(minute) : 0;

    if (!isValidBirthDate(y, m, d, h ?? 12) || min < 0 || min > 59) {
      return NextResponse.json({ error: 'Valid birth date required' }, { status: 400 });
    }

    const city = findCity(cityKey);
    const rawLon = city?.lon ?? (longitude !== undefined && longitude !== null ? Number(longitude) : undefined);
    const rawLat = city?.lat ?? (latitude !== undefined && latitude !== null ? Number(latitude) : undefined);
    const rawTzm = city?.tz ?? (tzMeridian !== undefined && tzMeridian !== null ? Number(tzMeridian) : undefined);
    const candidateTz = city?.timeZone || (typeof timeZone === 'string' ? timeZone : undefined);
    const validTz = candidateTz && CITIES.some((c) => c.timeZone === candidateTz) ? candidateTz : undefined;
    const bazi = calculateBazi(y, m, d, h, gender === 'female' ? 'female' : 'male', {
      minute: min,
      longitude: Number.isFinite(rawLon) ? rawLon : undefined,
      latitude: Number.isFinite(rawLat) ? rawLat : undefined,
      tzMeridian: Number.isFinite(rawTzm) ? rawTzm : undefined,
      timeZone: validTz,
      timeBasis: timeBasis === 'true-solar' || Boolean(city) ? 'true-solar' : 'standard',
    });

    if (dossierKind === 'career') {
      return NextResponse.json({ kind: 'career', dossier: evaluateCareerTimingDossier(bazi) });
    }

    if (dossierKind === 'relationship') {
      let partnerBazi = null;
      if (partner && partner.year && partner.month && partner.day) {
        const py = parseInt(partner.year);
        const pm = parseInt(partner.month);
        const pd = parseInt(partner.day);
        const ph = partner.hour !== undefined && partner.hour !== null && partner.hour !== '' ? parseInt(partner.hour) : null;
        if (isValidBirthDate(py, pm, pd, ph ?? 12)) {
          partnerBazi = calculateBazi(py, pm, pd, ph, partner.gender === 'female' ? 'female' : 'male');
        }
      }
      return NextResponse.json({
        kind: 'relationship',
        dossier: evaluateRelationshipDecisionDossier(bazi, partnerBazi),
      });
    }

    if (dossierKind === 'compass') {
      const deg = typeof headingDegrees === 'number' && Number.isFinite(headingDegrees) ? headingDegrees : 180;
      return NextResponse.json({
        kind: 'compass',
        dossier: evaluatePeriod9CompassDossier(bazi, deg),
      });
    }

    if (dossierKind === 'atelier' || dossierKind === 'naming') {
      const scenario =
        namingScenario === 'executive' || namingScenario === 'executive-en'
          ? 'executive'
          : namingScenario === 'brand'
            ? 'brand'
            : 'baby';
      if (scenario === 'baby') {
        const babyCandidates = generateNames(bazi, {
          surname: typeof surname === 'string' ? surname.slice(0, 4) : '',
          gender: (targetGender || gender) === 'female' ? 'female' : 'male',
          count: 8,
        });
        return NextResponse.json({
          kind: dossierKind,
          scenario: 'baby',
          candidates: babyCandidates,
          chineseCandidates: babyCandidates,
          favorable: bazi.favorableElements,
        });
      }
      const resolvedGender = (targetGender || gender) === 'female' ? 'female' : (targetGender || gender) === 'male' ? 'male' : undefined;
      const candidates = evaluateScenarioAtelier(bazi, scenario, resolvedGender);
      return NextResponse.json({ kind: dossierKind, scenario, candidates, favorable: bazi.favorableElements });
    }

    return NextResponse.json({ error: 'Unknown dossier kind' }, { status: 400 });
  } catch (error) {
    console.error('Decisions API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
