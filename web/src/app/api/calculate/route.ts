import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi, baziToText } from '@/lib/bazi/calculator';
import { calculateZodiac, zodiacToText } from '@/lib/astro/zodiac';
import { buildEvidenceGraph, evidenceGraphToText } from '@/lib/synthesis/evidence-graph';
import { guardRequest, isValidBirthDate } from '@/lib/api-guard';
import { CITIES, findCity } from '@/lib/bazi/cities';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'calculate', 30);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const {
      year, month, day, hour, minute, gender,
      cityKey, latitude, longitude, tzMeridian, timeZone,
      timeBasis, dayBoundarySect, houseSystem, recentResonances,
    } = body;

    if (!year || !month || !day) {
      return NextResponse.json({ error: 'Birth date is required' }, { status: 400 });
    }

    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const hourNum = hour !== undefined && hour !== null && hour !== '' ? parseInt(hour) : null;
    const minuteNum = hourNum !== null && minute !== undefined && minute !== null && minute !== '' ? parseInt(minute) : 0;

    const matchedCity = findCity(cityKey);
    const longitudeNum = longitude !== undefined && longitude !== null && longitude !== ''
      ? Number(longitude)
      : matchedCity?.lon;
    const latitudeNum = latitude !== undefined && latitude !== null && latitude !== ''
      ? Number(latitude)
      : matchedCity?.lat;
    const tzMeridianNum = tzMeridian !== undefined && tzMeridian !== null && tzMeridian !== ''
      ? Number(tzMeridian)
      : matchedCity?.tz;

    if (isNaN(yearNum) || isNaN(monthNum) || isNaN(dayNum) || (hourNum !== null && isNaN(hourNum)) || !Number.isInteger(minuteNum)) {
      return NextResponse.json({ error: 'Invalid date values' }, { status: 400 });
    }
    if (!isValidBirthDate(yearNum, monthNum, dayNum, hourNum ?? 12) || minuteNum < 0 || minuteNum > 59) {
      return NextResponse.json({ error: 'Date values out of range' }, { status: 400 });
    }
    if (longitudeNum !== undefined && (!Number.isFinite(longitudeNum) || longitudeNum < -180 || longitudeNum > 180)) {
      return NextResponse.json({ error: 'Longitude out of range' }, { status: 400 });
    }
    if (latitudeNum !== undefined && (!Number.isFinite(latitudeNum) || latitudeNum < -90 || latitudeNum > 90)) {
      return NextResponse.json({ error: 'Latitude out of range' }, { status: 400 });
    }
    if (tzMeridianNum !== undefined && (!Number.isFinite(tzMeridianNum) || tzMeridianNum < -180 || tzMeridianNum > 180)) {
      return NextResponse.json({ error: 'Timezone meridian out of range' }, { status: 400 });
    }

    const rawTz = timeZone || matchedCity?.timeZone;
    const validatedTimeZone = typeof rawTz === 'string' && CITIES.some((city) => city.timeZone === rawTz) ? rawTz : undefined;
    const resolvedTimeBasis = timeBasis === 'true-solar' ? 'true-solar' : timeBasis === 'standard' ? 'standard' : (longitudeNum !== undefined ? 'true-solar' : 'standard');

    const bazi = calculateBazi(
      yearNum,
      monthNum,
      dayNum,
      hourNum,
      gender === 'female' ? 'female' : 'male',
      {
        minute: minuteNum,
        longitude: longitudeNum,
        latitude: latitudeNum,
        tzMeridian: tzMeridianNum,
        timeZone: validatedTimeZone,
        timeBasis: resolvedTimeBasis,
        dayBoundarySect: dayBoundarySect === 2 ? 2 : 1,
      },
    );

    const zodiac = calculateZodiac(yearNum, monthNum, dayNum, {
      hour: hourNum,
      minute: minuteNum,
      latitude: latitudeNum,
      longitude: longitudeNum,
      timeZone: validatedTimeZone,
      tzMeridian: tzMeridianNum,
      houseSystem: houseSystem === 'placidus' ? 'placidus' : 'whole-sign',
    });

    const evidenceGraph = buildEvidenceGraph(bazi, zodiac, {
      recentResonances: Array.isArray(recentResonances) ? recentResonances.slice(0, 8) : undefined,
    });

    return NextResponse.json({
      bazi,
      zodiac,
      evidenceGraph,
      baziText: baziToText(bazi),
      zodiacText: zodiacToText(zodiac),
      evidenceText: evidenceGraphToText(evidenceGraph),
    });
  } catch (error) {
    console.error('Calculation error:', error);
    return NextResponse.json({ error: 'Failed to calculate chart' }, { status: 500 });
  }
}
