import { describe, expect, it } from 'vitest';
import { MARS_SIGN_GUIDES, getMarsSignGuide } from './seo-mars-signs';

describe('seo-mars-signs', () => {
  it('contains all 12 Mars Signs with unique slugs and rich bilingual copy', () => {
    expect(MARS_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(MARS_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);

    for (const guide of MARS_SIGN_GUIDES) {
      expect(guide.slug).toMatch(/^[a-z]+-mars$/);
      expect(guide.signZh.length).toBeGreaterThan(2);
      expect(guide.signEn.length).toBeGreaterThan(5);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(8);
      expect(guide.actionDriveZh.length).toBeGreaterThan(20);
      expect(guide.careerEdgeZh.length).toBeGreaterThan(20);
      expect(guide.dingWei2027En.length).toBeGreaterThan(20);
    }
  });

  it('resolves valid mars sign slugs and returns undefined for unknown slugs', () => {
    const capricorn = getMarsSignGuide('capricorn-mars');
    expect(capricorn).toBeDefined();
    expect(capricorn?.signZh).toBe('火星摩羯座');
    expect(getMarsSignGuide('unknown-mars')).toBeUndefined();
  });
});
