import { describe, expect, it } from 'vitest';
import { DAY_MASTER_2027_GUIDES, getDayMaster2027BySlug } from '../seo-2027-daymasters';

describe('seo-2027-daymasters', () => {
  it('contains all 10 unique BaZi Day Masters with bilingual content and valid SKUs', () => {
    expect(DAY_MASTER_2027_GUIDES).toHaveLength(10);
    const slugs = new Set(DAY_MASTER_2027_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(10);
    for (const g of DAY_MASTER_2027_GUIDES) {
      expect(g.titleZh.length).toBeGreaterThan(10);
      expect(g.titleEn.length).toBeGreaterThan(20);
      expect(g.strikeWindowZh.length).toBeGreaterThan(10);
      expect(['annual-pivot', 'career-pivot', 'relationship-crossroads']).toContain(g.recommendedSku);
      expect(getDayMaster2027BySlug(g.slug)).toEqual(g);
    }
    expect(getDayMaster2027BySlug('nonexistent')).toBeUndefined();
  });
});
