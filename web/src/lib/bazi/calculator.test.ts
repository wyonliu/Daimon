import { describe, expect, it } from 'vitest';
import { baziToText, calculateBazi, equationOfTimeMinutes, historicalUtcOffsetMinutes } from './calculator';

const pillars = (year: number, month: number, day: number, hour: number) => {
  const chart = calculateBazi(year, month, day, hour, 'male', { skipLuck: true });
  return [chart.year, chart.month, chart.day, chart.hour].map((pillar) => `${pillar.stem}${pillar.branch}`);
};

describe('BaZi calculation regression vectors', () => {
  it('respects the Li Chun year and month boundary', () => {
    expect(pillars(2024, 2, 3, 12)).toEqual(['癸卯', '乙丑', '丁酉', '丙午']);
    expect(pillars(2024, 2, 5, 12)).toEqual(['甲辰', '丙寅', '己亥', '庚午']);
  });

  it('keeps known four-pillar vectors stable', () => {
    expect(pillars(2000, 1, 1, 12)).toEqual(['己卯', '丙子', '戊午', '戊午']);
    expect(pillars(2020, 2, 29, 8)).toEqual(['庚子', '戊寅', '壬寅', '甲辰']);
  });

  it('locks the two customer-reported profiles as exact-minute gold vectors', () => {
    const male = calculateBazi(1986, 8, 12, 4, 'male', { minute: 0 });
    expect([male.year, male.month, male.day, male.hour].map((p) => `${p.stem}${p.branch}`))
      .toEqual(['丙寅', '丙申', '戊子', '甲寅']);
    expect(male.daYun[1]?.startYear).toBe(1995);

    const female = calculateBazi(1995, 4, 27, 13, 'female', { minute: 30 });
    expect([female.year, female.month, female.day, female.hour].map((p) => `${p.stem}${p.branch}`))
      .toEqual(['乙亥', '庚辰', '戊子', '己未']);
    expect(female.daYun[1]?.startYear).toBe(1998);
    expect(female.calculation.inputClockTime).toBe('1995-04-27 13:30');
  });

  it('applies longitude and equation-of-time corrections only in true-solar mode', () => {
    const standard = calculateBazi(1995, 4, 27, 13, 'female', {
      minute: 30,
      longitude: 104.1,
      tzMeridian: 120,
      timeBasis: 'standard',
      skipLuck: true,
    });
    const trueSolar = calculateBazi(1995, 4, 27, 13, 'female', {
      minute: 30,
      longitude: 104.1,
      tzMeridian: 120,
      timeBasis: 'true-solar',
      skipLuck: true,
    });
    expect(`${standard.hour.stem}${standard.hour.branch}`).toBe('己未');
    expect(`${trueSolar.hour.stem}${trueSolar.hour.branch}`).toBe('戊午');
    expect(trueSolar.calculation.totalCorrectionMinutes).toBeLessThan(-60);
    expect(trueSolar.calculation.calculatedTime).toMatch(/12:2\d$/);
  });

  it('keeps the NOAA equation-of-time approximation in its physical range', () => {
    expect(equationOfTimeMinutes(1986, 8, 12, 4)).toBeGreaterThan(-7);
    expect(equationOfTimeMinutes(1986, 8, 12, 4)).toBeLessThan(-3);
    expect(Math.abs(equationOfTimeMinutes(1995, 4, 27, 13))).toBeLessThan(5);
  });

  it('uses historical civil-time offsets before solar correction', () => {
    expect(historicalUtcOffsetMinutes('Asia/Shanghai', 1986, 8, 12, 4, 0)).toBe(540);
    expect(historicalUtcOffsetMinutes('Asia/Hong_Kong', 1986, 8, 12, 4, 0)).toBe(480);

    const mainland = calculateBazi(1986, 8, 12, 4, 'male', {
      minute: 0,
      longitude: 116.4,
      tzMeridian: 120,
      timeZone: 'Asia/Shanghai',
      timeBasis: 'true-solar',
      skipLuck: true,
    });
    const hongKong = calculateBazi(1986, 8, 12, 4, 'male', {
      minute: 0,
      longitude: 114.2,
      tzMeridian: 120,
      timeZone: 'Asia/Hong_Kong',
      timeBasis: 'true-solar',
      skipLuck: true,
    });
    expect(`${mainland.hour.stem}${mainland.hour.branch}`).toBe('癸丑');
    expect(`${hongKong.hour.stem}${hongKong.hour.branch}`).toBe('甲寅');
    expect(mainland.calculation.civilTimeAdjustmentMinutes).toBe(-60);
    expect(hongKong.calculation.civilTimeAdjustmentMinutes).toBe(0);
  });

  it('locks the reported Xiayi and Wuwei profiles after location correction', () => {
    const xiayi = calculateBazi(1986, 8, 12, 4, 'male', {
      minute: 0,
      longitude: 116.1393,
      tzMeridian: 120,
      timeZone: 'Asia/Shanghai',
      timeBasis: 'true-solar',
      skipLuck: true,
    });
    const wuwei = calculateBazi(1995, 4, 27, 13, 'female', {
      minute: 30,
      longitude: 102.6349,
      tzMeridian: 120,
      timeZone: 'Asia/Shanghai',
      timeBasis: 'true-solar',
      skipLuck: true,
    });

    expect(xiayi.calculation.calculatedTime).toBe('1986-08-12 02:39');
    expect(`${xiayi.hour.stem}${xiayi.hour.branch}`).toBe('癸丑');
    expect(wuwei.calculation.calculatedTime).toBe('1995-04-27 12:23');
    expect(`${wuwei.hour.stem}${wuwei.hour.branch}`).toBe('戊午');
    expect(wuwei.calculation.boundaryWarning).toBe(false);
  });

  it('returns internally complete and bounded chart data', () => {
    const chart = calculateBazi(1992, 7, 18, 6, 'female', { skipLuck: true });
    const percentageTotal = chart.fiveElements.reduce((sum, element) => sum + element.percentage, 0);
    expect(chart.fiveElements).toHaveLength(5);
    expect(percentageTotal).toBeGreaterThanOrEqual(98);
    expect(percentageTotal).toBeLessThanOrEqual(102);
    expect(chart.dayMaster.stem).toBe(chart.day.stem);
    expect(chart.favorableElements.length).toBeGreaterThan(0);
    expect(chart.kongWang).toBeTruthy();
  });

  it('marks an unknown birth hour and excludes the placeholder from interpretation', () => {
    const chart = calculateBazi(1990, 6, 15, null, 'male');
    expect(chart.hourKnown).toBe(false);
    expect(chart.branchInteractions.every((item) => !item.pillars.includes('Hour'))).toBe(true);
    expect(chart.daYun).toEqual([]);
    expect(chart.currentDaYun).toBeNull();
    expect(chart.liuNian).toEqual([]);
    expect(baziToText(chart)).toContain('Hour  (时柱): Unknown');
    expect(baziToText(chart)).not.toContain(`Hour: ${chart.hour.hiddenStems.join(', ')}`);
  });
});
