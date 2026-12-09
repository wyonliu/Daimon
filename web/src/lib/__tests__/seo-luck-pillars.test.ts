import { describe, expect, it } from 'vitest';
import { LUCK_PILLAR_GUIDES, getLuckPillarGuideBySlug } from '@/lib/seo-luck-pillars';

describe('seo-luck-pillars data integrity', () => {
  it('covers 10 distinct high-intent DaYun transition & Ten-God decades', () => {
    expect(LUCK_PILLAR_GUIDES).toHaveLength(10);
    const slugs = new Set(LUCK_PILLAR_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(10);
  });

  it('resolves key slugs and provides bilingual copy + valid promo SKU', () => {
    const handover = getLuckPillarGuideBySlug('dayun-handover');
    expect(handover).toBeDefined();
    expect(handover?.hanzi).toBe('大運換運');
    expect(handover?.promoPrice).toBe('$4.79');

    for (const g of LUCK_PILLAR_GUIDES) {
      expect(g.titleZh.length).toBeGreaterThan(10);
      expect(g.titleEn.length).toBeGreaterThan(15);
      expect(g.seoDescription.length).toBeGreaterThan(40);
      expect(['annual-pivot', 'career-pivot', 'relationship-crossroads']).toContain(g.recommendedSku);
    }
  });
});
