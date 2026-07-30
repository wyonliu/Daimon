import { describe, expect, it } from 'vitest';
import { calculateBazi } from './calculator';
import { calculateCompatibility, getTenGodBetween } from './compatibility';

describe('compatibility calculation', () => {
  const a = calculateBazi(1988, 8, 8, 8, 'male', { skipLuck: true });
  const b = calculateBazi(1991, 11, 11, 11, 'female', { skipLuck: true });

  it('keeps category and overall scores within published bounds', () => {
    const result = calculateCompatibility(a, b);
    expect(result.overallScore).toBeGreaterThanOrEqual(20);
    expect(result.overallScore).toBeLessThanOrEqual(95);
    for (const score of Object.values(result.categoryScores)) {
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('returns the same result for the same two charts', () => {
    expect(calculateCompatibility(a, b)).toEqual(calculateCompatibility(a, b));
  });

  it('uses the standard same-stem Ten God relation', () => {
    expect(getTenGodBetween('甲', '甲').cn).toBe('比肩');
    expect(getTenGodBetween('甲', '乙').cn).toBe('劫财');
  });
});
