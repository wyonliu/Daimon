import { describe, it, expect } from 'vitest';
import { SHICHEN_WATCHES } from './shichen-watches';
import { getDiurnalAtmosphere } from './soul-memory';
import { computeDailyBondWeather, BondRosterPerson } from './bond-roster';
import { calculateBazi } from './bazi/calculator';
import { getSystemPrompt, getInitialReadingPrompt } from './ai/system-prompt';

describe('Round 5 Human-Centric High-Floor & Viral-Ceiling Modules', () => {
  it('covers all 24 hours cleanly across the 12 Shichen Solar Watches with zero gaps or overlaps', () => {
    expect(SHICHEN_WATCHES).toHaveLength(12);
    const covered = new Set<number>();
    for (const w of SHICHEN_WATCHES) {
      expect(w.zh.length).toBeGreaterThanOrEqual(2);
      expect(w.en.length).toBeGreaterThan(4);
      expect(w.auraZh.length).toBeGreaterThan(8);
      expect(w.auraEn.length).toBeGreaterThan(12);
      for (const hr of w.hours) {
        expect(covered.has(hr)).toBe(false);
        covered.add(hr);
      }
      expect(w.hours).toContain(w.repHour);
    }
    expect(covered.size).toBe(24);
    for (let h = 0; h < 24; h++) {
      expect(covered.has(h)).toBe(true);
    }
  });

  it('adapts Diurnal Presence atmosphere accurately across 2 AM midnight, dawn, daylight, and evening twilight', () => {
    const midnight2am = getDiurnalAtmosphere(2);
    expect(midnight2am.phase).toBe('midnight');
    expect(midnight2am.isLateNight).toBe(true);
    expect(midnight2am.greetingEn).toContain('2 AM');

    const midnight23 = getDiurnalAtmosphere(23);
    expect(midnight23.phase).toBe('midnight');
    expect(midnight23.isLateNight).toBe(true);

    const dawn = getDiurnalAtmosphere(7);
    expect(dawn.phase).toBe('dawn');
    expect(dawn.isLateNight).toBe(false);

    const daylight = getDiurnalAtmosphere(14);
    expect(daylight.phase).toBe('daylight');
    expect(daylight.isLateNight).toBe(false);

    const twilight = getDiurnalAtmosphere(20);
    expect(twilight.phase).toBe('twilight');
    expect(twilight.isLateNight).toBe(false);
  });

  it('computes Daily Relationship Friction Radar accurately including unknown-hour (3-Pillar) partners', () => {
    const userBazi = calculateBazi(1993, 8, 15, 14, 'female', { longitude: 121.47, tzMeridian: 120 });
    const unknownHourPartner: BondRosterPerson = {
      id: 'partner-honest-null',
      name: 'Alex',
      mode: 'romantic',
      year: 1991,
      month: 11,
      day: 3,
      hour: null,
      gender: 'male',
      addedAt: '2026-12-07T00:00:00.000Z',
    };

    const weather = computeDailyBondWeather(userBazi, unknownHourPartner, new Date('2026-12-07T12:00:00Z'));
    expect(weather.todayTemperature).toBeGreaterThanOrEqual(28);
    expect(weather.todayTemperature).toBeLessThanOrEqual(98);
    expect(['magnetic-peak', 'deal-flow', 'glass-friction', 'quiet-anchor']).toContain(weather.weatherState);
    expect(weather.todayScriptZh.length).toBeGreaterThan(10);
    expect(weather.todayScriptEn.length).toBeGreaterThan(15);
  });

  it('enforces Socratic Piercing Counter-Questions at the end of bilingual initial and system prompts', () => {
    const sysZh = getSystemPrompt('四柱資料', '西盤資料', 'zh-TW');
    const sysEn = getSystemPrompt('Four Pillars', 'Western Chart', 'en');
    const initZh = getInitialReadingPrompt('zh-TW');
    const initEn = getInitialReadingPrompt('en');

    expect(sysZh).toContain('留給你今晚的一記反問');
    expect(initZh).toContain('## 留給你今晚的一記反問');
    expect(sysEn).toContain('The Question Only You Can Answer');
    expect(initEn).toContain('## The Question Only You Can Answer');
    expect(/[\u4e00-\u9fff]/.test(sysEn)).toBe(false);
    expect(/[\u4e00-\u9fff]/.test(initEn)).toBe(false);
  });
});
