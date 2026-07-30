import { describe, expect, it } from 'vitest';
import { calculateBazi } from './calculator';
import { calculateDailyDestiny } from './daily';

describe('daily destiny', () => {
  const natal = calculateBazi(1990, 6, 15, 9, 'female', { skipLuck: true });

  it('is deterministic for the same natal chart and date', () => {
    const date = new Date(2026, 6, 30, 12);
    expect(calculateDailyDestiny(natal, date)).toEqual(calculateDailyDestiny(natal, date));
  });

  it('returns valid score and recommendation ranges', () => {
    const result = calculateDailyDestiny(natal, new Date(2026, 6, 30, 12));
    expect(result.date).toBe('2026-07-30');
    for (const score of Object.values(result.scores)) {
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
    expect(result.liuRi.ganZhi).toHaveLength(2);
    expect(result.luckyActivities.length).toBeGreaterThan(0);
    expect(result.avoidActivities.length).toBeGreaterThan(0);
  });
});
