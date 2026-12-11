import { describe, expect, it } from 'vitest';
import { SHENSHA_2027_GUIDES, getShenSha2027Guide } from './seo-shensha-2027';

describe('seo-shensha-2027 data integrity', () => {
  it('provides 8 unique bilingual 2027 Shen Sha & Nobleman Star guides', () => {
    expect(SHENSHA_2027_GUIDES).toHaveLength(8);
    const slugs = new Set(SHENSHA_2027_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(8);
  });

  it('populates required bilingual fields and resolves guides by slug', () => {
    for (const guide of SHENSHA_2027_GUIDES) {
      expect(guide.starZh.length).toBeGreaterThan(1);
      expect(guide.starEn.length).toBeGreaterThan(4);
      expect(guide.titleZh).toContain('2027');
      expect(guide.titleEn).toContain('2027');
      expect(guide.summaryZh.length).toBeGreaterThan(20);
      expect(guide.summaryEn.length).toBeGreaterThan(20);
      expect(guide.howToActivateZh.length).toBeGreaterThan(10);
      expect(guide.pitfallGuardZh.length).toBeGreaterThan(10);
      expect(getShenSha2027Guide(guide.slug)).toEqual(guide);
    }
    expect(getShenSha2027Guide('non-existent-star')).toBeUndefined();
  });
});
