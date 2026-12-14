import { describe, expect, it } from 'vitest';
import { LILITH_SIGN_GUIDES, getLilithSignGuide } from './seo-lilith-signs';

describe('seo-lilith-signs', () => {
  it('provides all 12 Black Moon Lilith guides with unique slugs and bilingual fields', () => {
    expect(LILITH_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(LILITH_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const g of LILITH_SIGN_GUIDES) {
      expect(g.slug).toMatch(/-lilith$/);
      expect(g.lilithZh.length).toBeGreaterThan(2);
      expect(g.lilithEn).toContain('Lilith in ');
      expect(g.baziMirrorZh.length).toBeGreaterThan(8);
      expect(g.tabooShadowZh.length).toBeGreaterThan(20);
      expect(g.wildPowerZh.length).toBeGreaterThan(20);
      expect(g.spark2027Zh.length).toBeGreaterThan(20);
      expect(g.bondHookZh.length).toBeGreaterThan(15);
    }
  });

  it('resolves individual Lilith guides by slug and returns undefined for unknown', () => {
    const scorp = getLilithSignGuide('scorpio-lilith');
    expect(scorp?.lilithEn).toBe('Black Moon Lilith in Scorpio');
    expect(getLilithSignGuide('unknown-lilith')).toBeUndefined();
  });
});
