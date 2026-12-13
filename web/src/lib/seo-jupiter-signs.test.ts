import { describe, expect, it } from 'vitest';
import {
  JUPITER_SIGN_GUIDES,
  getJupiterSignGuide,
} from './seo-jupiter-signs';

describe('seo-jupiter-signs', () => {
  it('contains all 12 unique bilingual Jupiter sign guides', () => {
    expect(JUPITER_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(JUPITER_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const guide of JUPITER_SIGN_GUIDES) {
      expect(guide.slug).toMatch(/-jupiter$/);
      expect(guide.signZh.length).toBeGreaterThan(2);
      expect(guide.signEn.length).toBeGreaterThan(4);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(4);
      expect(guide.abundanceEngineZh.length).toBeGreaterThan(10);
      expect(guide.dingWei2027Zh).toContain('2027');
      expect(guide.expansionGuardEn.length).toBeGreaterThan(10);
    }
  });

  it('resolves known Jupiter sign slugs and returns undefined for unknown', () => {
    const leo = getJupiterSignGuide('leo-jupiter');
    expect(leo?.signZh).toBe('木星獅子座');
    expect(leo?.signEn).toBe('Leo Jupiter');
    expect(getJupiterSignGuide('unknown-jupiter')).toBeUndefined();
  });
});
