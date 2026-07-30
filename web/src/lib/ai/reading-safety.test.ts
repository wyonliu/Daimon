import { describe, expect, it } from 'vitest';
import { baziToText, calculateBazi } from '../bazi/calculator';
import { calculateZodiac, zodiacToText } from '../astro/zodiac';
import { buildSafeFollowupFallback, enforceFollowupSafety, enforceReadingSafety } from './reading-safety';

const knownChart = calculateBazi(1990, 6, 15, 9, 'male', { skipLuck: true });
const unknownChart = calculateBazi(1990, 6, 15, null, 'male', { skipLuck: true });
const zodiacText = zodiacToText(calculateZodiac(1990, 6, 15));

describe('full reading safety gate', () => {
  it('rejects a birth-hour contradiction and unverifiable authority quote', () => {
    const unsafe = `這是自省提示，不是預測。命書云某句。你的真正的內在由時柱（未知）決定。${'補充文字'.repeat(80)}`;
    const result = enforceReadingSafety(unsafe, { baziText: baziToText(knownChart), zodiacText, locale: 'zh-TW' });
    expect(result).toContain('時柱可能');
    expect(result).not.toContain('命書云');
  });

  it('never fabricates an Hour Pillar when the birth hour is unknown', () => {
    const unsafe = `以下是自省假設，不代表事件。你的時柱是甲午。${'補充文字'.repeat(80)}`;
    const result = enforceReadingSafety(unsafe, { baziText: baziToText(unknownChart), zodiacText, locale: 'zh-TW' });
    expect(result).toContain('出生時辰未知');
    expect(result).not.toContain('你的時柱是甲午');
  });

  it('turns an explicit miss into three real-behavior questions instead of repeating the report', () => {
    const context = { baziText: baziToText(knownChart), zodiacText, locale: 'zh-TW' };
    const fallback = buildSafeFollowupFallback(context, '整體不像，請廢棄原判斷。');
    expect(fallback).toContain('原判斷已廢棄');
    expect(fallback).toContain('1．最近一次期限突然提前');
    expect(fallback).toContain('3．最近一次你明知標準不完整');

    const gated = enforceFollowupSafety('Too short', context, '整體不像，請廢棄原判斷。');
    expect(gated).toContain('不把「不像」解釋成你的盲點');
  });
});
