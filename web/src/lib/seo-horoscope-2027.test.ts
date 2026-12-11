import { describe, expect, it } from 'vitest';
import { HOROSCOPE_2027_GUIDES, getHoroscope2027Guide } from './seo-horoscope-2027';

describe('seo-horoscope-2027 guides', () => {
  it('covers all 12 Western zodiac signs with East-West 2027 Ding-Wei synthesis', () => {
    expect(HOROSCOPE_2027_GUIDES).toHaveLength(12);
    const slugs = new Set(HOROSCOPE_2027_GUIDES.map((g) => g.slug));
    expect(slugs).toEqual(
      new Set([
        'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
        'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
      ])
    );
    for (const g of HOROSCOPE_2027_GUIDES) {
      expect(g.titleZh.length).toBeGreaterThan(12);
      expect(g.titleEn.length).toBeGreaterThan(20);
      expect(g.westTransitZh.length).toBeGreaterThan(15);
      expect(g.eastDingWeiZh.length).toBeGreaterThan(15);
      expect(g.peakWindowZh.length).toBeGreaterThan(10);
    }
  });

  it('resolves zodiac signs cleanly and returns undefined for unknown slugs', () => {
    expect(getHoroscope2027Guide('leo')?.signZh).toBe('獅子座');
    expect(getHoroscope2027Guide('scorpio')?.themeBadgeEn).toContain('Midheaven');
    expect(getHoroscope2027Guide('ophiuchus')).toBeUndefined();
  });
});
