import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi } from '@/lib/bazi/calculator';
import { castMomentaryOracle, OracleQuestionCategory } from '@/lib/bazi/momentary-oracle';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const year = Number(body.year) || 1994;
    const month = Number(body.month) || 6;
    const day = Number(body.day) || 15;
    const hour = body.hour === null || body.hour === undefined || body.hour === '' ? null : Number(body.hour);
    const minute = Number(body.minute) || 0;
    const gender: 'male' | 'female' = body.gender === 'male' ? 'male' : 'female';
    const question = typeof body.question === 'string' ? body.question.slice(0, 240) : '';
    const validCats: OracleQuestionCategory[] = ['relationship', 'career', 'wealth', 'confrontation'];
    const category: OracleQuestionCategory = validCats.includes(body.category) ? body.category : 'relationship';

    const bazi = calculateBazi(year, month, day, hour, gender, {
      minute,
      longitude: typeof body.longitude === 'number' ? body.longitude : undefined,
      tzMeridian: typeof body.tzMeridian === 'number' ? body.tzMeridian : undefined,
      timeZone: typeof body.timeZone === 'string' ? body.timeZone : undefined,
      timeBasis: body.timeBasis === 'true-solar' ? 'true-solar' : 'standard',
    });

    const cast = castMomentaryOracle({
      bazi,
      question,
      category,
    });

    return NextResponse.json({
      cast,
      dayMaster: bazi.dayMaster,
    });
  } catch (err) {
    console.error('Momentary oracle error:', err);
    return NextResponse.json({ error: 'Unable to cast momentary oracle' }, { status: 500 });
  }
}
