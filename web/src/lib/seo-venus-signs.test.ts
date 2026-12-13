import { describe, expect, it } from 'vitest';
import { VENUS_SIGN_GUIDES, getVenusSignGuide } from './seo-venus-signs';

describe('seo-venus-signs', () => {
  it('contains all 12 Venus Signs with unique slugs and rich bilingual copy', () => {
    expect(VENUS_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(VENUS_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);

    for (const guide of VENUS_SIGN_GUIDES) {
      expect(guide.slug).toMatch(/^[a-z]+-venus$/);
      expect(guide.signZh.length).toBeGreaterThan(2);
      expect(guide.signEn.length).toBeGreaterThan(5);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(8);
      expect(guide.loveMagnetZh.length).toBeGreaterThan(20);
      expect(guide.wealthStyleZh.length).toBeGreaterThan(20);
      expect(guide.dingWei2027En.length).toBeGreaterThan(20);
    }
  });

  it('resolves valid venus sign slugs and returns undefined for unknown slugs', () => {
    const taurus = getVenusSignGuide('taurus-venus');
    expect(taurus).toBeDefined();
    expect(taurus?.signZh).toBe('金星金牛座');
    expect(getVenusSignGuide('unknown-venus')).toBeUndefined();
  });
});
