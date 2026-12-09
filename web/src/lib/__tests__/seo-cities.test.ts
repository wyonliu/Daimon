import { describe, it, expect } from 'vitest';
import { CITY_SOLAR_GUIDES, getCitySolarGuideBySlug } from '@/lib/seo-cities';

describe('seo-cities True Solar Time dataset', () => {
  it('contains all 10 global cities with unique slugs and valid longitude math', () => {
    expect(CITY_SOLAR_GUIDES.length).toBe(10);
    const slugs = new Set(CITY_SOLAR_GUIDES.map((c) => c.slug));
    expect(slugs.size).toBe(10);

    for (const c of CITY_SOLAR_GUIDES) {
      const expected = Math.round((c.longitude - c.standardMeridian) * 4);
      expect(Math.abs(c.meanOffsetMinutes - expected)).toBeLessThanOrEqual(1);
      expect(c.titleZh.length).toBeGreaterThan(8);
      expect(c.titleEn.length).toBeGreaterThan(15);
      expect(c.concreteExampleZh.length).toBeGreaterThan(15);
      expect(getCitySolarGuideBySlug(c.slug)?.slug).toBe(c.slug);
    }
  });

  it('returns undefined for unknown city slug', () => {
    expect(getCitySolarGuideBySlug('atlantis')).toBeUndefined();
  });
});
