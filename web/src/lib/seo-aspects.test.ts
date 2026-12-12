import { describe, expect, it } from 'vitest';
import { ASPECT_EAST_WEST_GUIDES, getAspectEastWestGuide } from './seo-aspects';

describe('ASPECT_EAST_WEST_GUIDES', () => {
  it('covers all 6 core Western aspects mapped to Eastern BaZi Xing-Chong-He-Hai', () => {
    expect(ASPECT_EAST_WEST_GUIDES).toHaveLength(6);
    const slugs = new Set(ASPECT_EAST_WEST_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(6);

    for (const g of ASPECT_EAST_WEST_GUIDES) {
      expect(g.angle).toMatch(/^\d+°$/);
      expect(g.titleZh.length).toBeGreaterThan(10);
      expect(g.titleEn.length).toBeGreaterThan(10);
      expect(g.timing2027Zh.length).toBeGreaterThan(20);
      expect(g.actionPlaybookZh.length).toBeGreaterThan(15);
      expect(g.pitfallGuardZh.length).toBeGreaterThan(15);
    }
  });

  it('resolves valid slugs and returns undefined for unknown slugs', () => {
    expect(getAspectEastWestGuide('square')?.angle).toBe('90°');
    expect(getAspectEastWestGuide('opposition')?.angle).toBe('180°');
    expect(getAspectEastWestGuide('semisquare')).toBeUndefined();
  });
});
