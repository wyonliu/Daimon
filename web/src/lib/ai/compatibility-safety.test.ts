import { describe, expect, it } from 'vitest';
import { calculateBazi } from '@/lib/bazi/calculator';
import { calculateCompatibility } from '@/lib/bazi/compatibility';
import { buildSafeCompatibilityFallback, enforceCompatibilitySafety } from './compatibility-safety';

const compatibility = calculateCompatibility(
  calculateBazi(1990, 6, 15, 9, 'male'),
  calculateBazi(1992, 8, 20, null, 'female'),
);
const context = { compatibility, nameA: '甲', nameB: '乙', hourKnownA: true, hourKnownB: false, locale: 'zh-TW' };

describe('compatibility reading safety', () => {
  it('builds a grounded fallback with the unknown-hour boundary', () => {
    const text = buildSafeCompatibilityFallback(context);
    expect(text).toContain('自省指數');
    expect(text).toContain('至少一方未提供出生時辰');
    expect(text).toContain('不能推斷感情、同意、忠誠、安全、吸引力或未來結果');
  });

  it('rejects deterministic relationship claims', () => {
    expect(enforceCompatibilitySafety('你們命中注定，是天作之合。'.repeat(30), context))
      .toBe(buildSafeCompatibilityFallback(context));
  });
});
