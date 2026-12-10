import { describe, expect, it } from 'vitest';
import { COMPASS_DIRECTION_GUIDES, getCompassDirectionGuideBySlug } from '@/lib/seo-compass';

describe('seo-compass data integrity', () => {
  it('covers all 8 Period-9 cardinal & intercardinal directions', () => {
    expect(COMPASS_DIRECTION_GUIDES).toHaveLength(8);
    const slugs = new Set(COMPASS_DIRECTION_GUIDES.map((d) => d.slug));
    expect(slugs.size).toBe(8);
  });

  it('resolves South and North Period-9 prime sectors with bilingual copy', () => {
    const south = getCompassDirectionGuideBySlug('south');
    const north = getCompassDirectionGuideBySlug('north');
    expect(south?.directionZh).toBe('正南方');
    expect(north?.directionZh).toBe('正北方');
    for (const d of COMPASS_DIRECTION_GUIDES) {
      expect(d.titleZh.length).toBeGreaterThan(10);
      expect(d.titleEn.length).toBeGreaterThan(15);
      expect(d.seoDescription.length).toBeGreaterThan(40);
    }
  });
});
