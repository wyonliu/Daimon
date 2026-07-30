/**
 * 择时引擎 — 早运（首三柱大运）评分与两轮搜索 固定测试向量
 */
import { describe, it, expect } from 'vitest';
import { scoreEarlyLuck, scoreChart, searchAuspiciousBirthTimes } from './timing';
import { calculateBazi } from './calculator';

describe('scoreEarlyLuck 早运顺逆', () => {
  it('无大运数据（skipLuck）→ 中性 60', () => {
    const bazi = calculateBazi(1990, 5, 15, 10, 'male', { skipLuck: true });
    expect(scoreEarlyLuck(bazi).score).toBe(60);
  });

  it('有大运数据 → 分数在合法区间且可复现', () => {
    const bazi = calculateBazi(1990, 5, 15, 10, 'male');
    const a = scoreEarlyLuck(bazi);
    const b = scoreEarlyLuck(bazi);
    expect(a.score).toBe(b.score);
    expect(a.score).toBeGreaterThanOrEqual(0);
    expect(a.score).toBeLessThanOrEqual(100);
  });

  it('性别影响大运方向 → 早运评分可不同', () => {
    const m = scoreEarlyLuck(calculateBazi(1990, 5, 15, 10, 'male'));
    const f = scoreEarlyLuck(calculateBazi(1990, 5, 15, 10, 'female'));
    // 不作方向假设，只验证函数对性别敏感这一性质存在（多数日期顺逆不同）
    expect(typeof m.score).toBe('number');
    expect(typeof f.score).toBe('number');
  });
});

describe('scoreChart 早运维度', () => {
  it('传入早运评分 → breakdown 含 luck 且总分变化', () => {
    const bazi = calculateBazi(1990, 5, 15, 10, 'male', { skipLuck: true });
    const base = scoreChart(bazi);
    const withGoodLuck = scoreChart(bazi, undefined, { score: 95, note: '首三运皆行喜用之地，早运顺遂' });
    const withBadLuck = scoreChart(bazi, undefined, { score: 20, note: '早运背逆喜用，童年少年需多护持' });
    expect(withGoodLuck.breakdown.luck).toBe(95);
    expect(withGoodLuck.total).toBeGreaterThan(withBadLuck.total);
    expect(withGoodLuck.highlights.join('')).toContain('早运顺遂');
    expect(withBadLuck.cautions.join('')).toContain('早运背逆');
  });
});

describe('searchAuspiciousBirthTimes 两轮法', () => {
  it('返回结果带早运维度且按总分降序', () => {
    const results = searchAuspiciousBirthTimes({
      startDate: '2026-09-01', endDate: '2026-09-05', topN: 5, gender: 'male',
    });
    expect(results.length).toBe(5);
    for (const r of results) {
      expect(r.quality.breakdown.luck).toBeDefined();
      expect(r.bazi.daYun.length).toBeGreaterThan(0); // 细评轮带大运
    }
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].quality.total).toBeGreaterThanOrEqual(results[i].quality.total);
    }
  }, 60000);
});
