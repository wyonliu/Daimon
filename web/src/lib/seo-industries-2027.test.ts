import { describe, expect, it } from 'vitest';
import { INDUSTRY_2027_GUIDES, getIndustry2027Guide } from './seo-industries-2027';

describe('seo-industries-2027 data integrity', () => {
  it('provides 8 unique bilingual 2027 Period-9 industry timing tracks', () => {
    expect(INDUSTRY_2027_GUIDES).toHaveLength(8);
    const slugs = new Set(INDUSTRY_2027_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(8);
  });

  it('populates required bilingual fields and resolves guides by slug', () => {
    for (const guide of INDUSTRY_2027_GUIDES) {
      expect(guide.nameZh.length).toBeGreaterThan(2);
      expect(guide.nameEn.length).toBeGreaterThan(4);
      expect(guide.titleZh).toContain('2027');
      expect(guide.titleEn).toContain('2027');
      expect(guide.summaryZh.length).toBeGreaterThan(20);
      expect(guide.summaryEn.length).toBeGreaterThan(20);
      expect(guide.peakWindowZh.length).toBeGreaterThan(5);
      expect(guide.peakWindowEn.length).toBeGreaterThan(5);
      expect(getIndustry2027Guide(guide.slug)).toEqual(guide);
    }
    expect(getIndustry2027Guide('non-existent-track')).toBeUndefined();
  });
});
