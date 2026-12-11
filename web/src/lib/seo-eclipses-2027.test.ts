import { describe, expect, it } from 'vitest';
import { ECLIPSE_2027_GUIDES, getEclipse2027Guide } from './seo-eclipses-2027';

describe('seo-eclipses-2027 data integrity', () => {
  it('provides 8 unique bilingual 2027 eclipse & Mercury retrograde timing windows', () => {
    expect(ECLIPSE_2027_GUIDES).toHaveLength(8);
    const slugs = new Set(ECLIPSE_2027_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(8);
  });

  it('populates required bilingual fields and resolves guides by slug', () => {
    for (const guide of ECLIPSE_2027_GUIDES) {
      expect(guide.dateIso).toMatch(/^2027-\d{2}-\d{2}$/);
      expect(guide.eventZh.length).toBeGreaterThan(2);
      expect(guide.eventEn.length).toBeGreaterThan(4);
      expect(guide.titleZh).toContain('2027');
      expect(guide.titleEn).toContain('2027');
      expect(guide.summaryZh.length).toBeGreaterThan(20);
      expect(guide.summaryEn.length).toBeGreaterThan(20);
      expect(guide.doPlaybookZh.length).toBeGreaterThan(10);
      expect(guide.avoidPlaybookZh.length).toBeGreaterThan(10);
      expect(getEclipse2027Guide(guide.slug)).toEqual(guide);
    }
    expect(getEclipse2027Guide('non-existent-eclipse')).toBeUndefined();
  });
});
