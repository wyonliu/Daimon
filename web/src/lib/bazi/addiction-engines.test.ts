import { describe, it, expect } from 'vitest';
import { calculateBazi } from './calculator';
import { generatePastLifeBlindTest } from './blind-test';
import { generateEditorialWhisper } from './oracle-whispers';
import { castMomentaryOracle } from './momentary-oracle';
import { calculateDailyDestiny } from './daily';
import { computeDailyBondWeather } from '../bond-roster';

describe('Daimon Visceral Addiction & Taste Engines', () => {
  const sampleBazi = calculateBazi(1993, 8, 18, 10, 'female', {
    minute: 30,
    longitude: -122.4194,
    tzMeridian: -120,
    timeZone: 'America/Los_Angeles',
    timeBasis: 'true-solar',
  });

  it('generates 3 distinct past-life blind verification cards and a future singularity countdown', () => {
    const suite = generatePastLifeBlindTest(sampleBazi, new Date('2026-12-06T12:00:00Z'));
    expect(suite.cards.length).toBe(3);
    // Chronologically ordered
    expect(suite.cards[0].year).toBeLessThan(suite.cards[1].year);
    expect(suite.cards[1].year).toBeLessThan(suite.cards[2].year);
    for (const card of suite.cards) {
      expect(card.coldReadEn.length).toBeGreaterThan(30);
      expect(card.coldReadZh.length).toBeGreaterThan(20);
      expect(card.uncutTruthEn.length).toBeGreaterThan(20);
    }
    expect(suite.futureSingularity.nextPeakYear).toBeGreaterThan(2026);
    expect(suite.futureSingularity.monthsUntilPeak).toBeGreaterThan(0);
  });

  it('works cleanly even in Honest 3-Pillar Mode (hour === null)', () => {
    const threePillar = calculateBazi(1990, 6, 15, null, 'male');
    const suite = generatePastLifeBlindTest(threePillar, new Date('2026-12-06T12:00:00Z'));
    expect(suite.cards.length).toBe(3);
  });

  it('generates razor-sharp editorial oracle whispers, 3x3 DO/DONT lists, and Uncut Mirror callouts', () => {
    const ed = generateEditorialWhisper(sampleBazi, '伤官');
    expect(ed.whisperEn).toContain('scalpel');
    expect(ed.doListEn.length).toBe(3);
    expect(ed.dontListEn.length).toBe(3);
    expect(ed.uncutCalloutEn.length).toBeGreaterThan(30);
    expect(ed.uncutCalloutZh.length).toBeGreaterThan(15);
  });

  it('casts deterministic Spacetime Four-Pillar + MeiHua 64-Hexagram Momentary Oracles with next 24h golden window', () => {
    const fixedTime = new Date('2026-12-06T22:15:00-08:00');
    const cast1 = castMomentaryOracle({
      bazi: sampleBazi,
      question: 'Should I text them tonight?',
      category: 'relationship',
      now: fixedTime,
    });
    const cast2 = castMomentaryOracle({
      bazi: sampleBazi,
      question: 'Should I text them tonight?',
      category: 'relationship',
      now: fixedTime,
    });
    // Deterministic for identical spacetime & intent
    expect(cast1.verdict).toBe(cast2.verdict);
    expect(cast1.hexagram.symbol).toBe(cast2.hexagram.symbol);
    expect(cast1.hexagram.movingLine).toBeGreaterThanOrEqual(1);
    expect(cast1.hexagram.movingLine).toBeLessThanOrEqual(6);
    expect(cast1.nextGoldenWindow.hoursUntilOpen).toBeGreaterThanOrEqual(2);
    expect(cast1.nextGoldenWindow.hoursUntilOpen).toBeLessThanOrEqual(22);
  });

  it('computes 7-day rolling qi forecast and live Soul Roster daily relationship temperature', () => {
    const now = new Date('2026-12-06T12:00:00Z');
    const daily = calculateDailyDestiny(sampleBazi, now);
    expect(daily.sevenDayForecast.length).toBe(7);
    expect(daily.editorialOracle.doListZh.length).toBe(3);

    const weather = computeDailyBondWeather(
      sampleBazi,
      {
        id: 'test-partner',
        name: 'Alex',
        mode: 'romantic',
        year: 1991,
        month: 11,
        day: 8,
        hour: 16,
        gender: 'male',
        addedAt: now.toISOString(),
      },
      now,
    );
    expect(weather.todayTemperature).toBeGreaterThanOrEqual(28);
    expect(weather.todayTemperature).toBeLessThanOrEqual(98);
    expect(weather.greenFlagsEn.length).toBeGreaterThan(0);
    expect(weather.todayScriptEn.length).toBeGreaterThan(20);
  });
});
