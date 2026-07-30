import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi, baziToText } from '@/lib/bazi/calculator';
import { calculateZodiac, zodiacToText } from '@/lib/astro/zodiac';
import { guardRequest, isValidBirthDate } from '@/lib/api-guard';
import { CITIES } from '@/lib/bazi/cities';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'calculate', 30);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const { year, month, day, hour, minute, gender, longitude, tzMeridian, timeZone, timeBasis, dayBoundarySect } = body;

    if (!year || !month || !day) {
      return NextResponse.json({ error: 'Birth date is required' }, { status: 400 });
    }

    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const hourNum = hour !== undefined && hour !== null && hour !== '' ? parseInt(hour) : null;
    const minuteNum = hourNum !== null && minute !== undefined && minute !== null && minute !== '' ? parseInt(minute) : 0;
    const longitudeNum = longitude !== undefined && longitude !== null && longitude !== '' ? Number(longitude) : undefined;
    const tzMeridianNum = tzMeridian !== undefined && tzMeridian !== null && tzMeridian !== '' ? Number(tzMeridian) : undefined;

    if (isNaN(yearNum) || isNaN(monthNum) || isNaN(dayNum) || (hourNum !== null && isNaN(hourNum)) || !Number.isInteger(minuteNum)) {
      return NextResponse.json({ error: 'Invalid date values' }, { status: 400 });
    }
    if (!isValidBirthDate(yearNum, monthNum, dayNum, hourNum ?? 12) || minuteNum < 0 || minuteNum > 59) {
      return NextResponse.json({ error: 'Date values out of range' }, { status: 400 });
    }
    if (longitudeNum !== undefined && (!Number.isFinite(longitudeNum) || longitudeNum < -180 || longitudeNum > 180)) {
      return NextResponse.json({ error: 'Longitude out of range' }, { status: 400 });
    }
    if (tzMeridianNum !== undefined && (!Number.isFinite(tzMeridianNum) || tzMeridianNum < -180 || tzMeridianNum > 180)) {
      return NextResponse.json({ error: 'Timezone meridian out of range' }, { status: 400 });
    }
    const validatedTimeZone = typeof timeZone === 'string' && CITIES.some((city) => city.timeZone === timeZone) ? timeZone : undefined;

    const bazi = calculateBazi(
      yearNum,
      monthNum,
      dayNum,
      hourNum,
      gender === 'female' ? 'female' : 'male',
      {
        minute: minuteNum,
        longitude: longitudeNum,
        tzMeridian: tzMeridianNum,
        timeZone: validatedTimeZone,
        timeBasis: timeBasis === 'true-solar' ? 'true-solar' : 'standard',
        dayBoundarySect: dayBoundarySect === 2 ? 2 : 1,
      },
    );

    const zodiac = calculateZodiac(
      yearNum,
      monthNum,
      dayNum
    );

    return NextResponse.json({
      bazi,
      zodiac,
      baziText: baziToText(bazi),
      zodiacText: zodiacToText(zodiac),
    });
  } catch (error) {
    console.error('Calculation error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate chart' },
      { status: 500 }
    );
  }
}
