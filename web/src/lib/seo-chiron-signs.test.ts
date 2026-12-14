import { describe, expect, it } from 'vitest';
import { CHIRON_SIGN_GUIDES, getChironSignGuide } from './seo-chiron-signs';

describe('seo-chiron-signs', () => {
  it('provides all 12 Chiron sign guides with unique slugs and bilingual fields', () => {
    expect(CHIRON_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(CHIRON_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const g of CHIRON_SIGN_GUIDES) {
      expect(g.slug).toMatch(/-chiron$/);
      expect(g.chironZh.length).toBeGreaterThan(2);
      expect(g.chironEn).toContain('Chiron in ');
      expect(g.baziMirrorZh.length).toBeGreaterThan(8);
      expect(g.coreWoundZh.length).toBeGreaterThan(20);
      expect(g.alchemyGiftZh.length).toBeGreaterThan(20);
      expect(g.transit2027Zh.length).toBeGreaterThan(20);
      expect(g.vowAnchorZh.length).toBeGreaterThan(15);
    }
  });

  it('resolves individual Chiron guides by slug and returns undefined for unknown', () => {
    const taurus = getChironSignGuide('taurus-chiron');
    expect(taurus?.chironEn).toBe('Chiron in Taurus');
    expect(getChironSignGuide('unknown-chiron')).toBeUndefined();
  });
});
