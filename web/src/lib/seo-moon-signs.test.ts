import { describe, expect, it } from 'vitest';
import { MOON_SIGN_GUIDES, getMoonSignGuide } from './seo-moon-signs';

describe('seo-moon-signs', () => {
  it('contains all 12 Moon Signs with unique slugs and rich bilingual copy', () => {
    expect(MOON_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(MOON_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);

    for (const guide of MOON_SIGN_GUIDES) {
      expect(guide.slug).toMatch(/^[a-z]+-moon$/);
      expect(guide.signZh.length).toBeGreaterThan(2);
      expect(guide.signEn.length).toBeGreaterThan(5);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(8);
      expect(guide.emotionalCoreZh.length).toBeGreaterThan(20);
      expect(guide.dingWei2027Zh.length).toBeGreaterThan(20);
      expect(guide.soothingRitualEn.length).toBeGreaterThan(20);
    }
  });

  it('resolves valid moon sign slugs and returns undefined for unknown slugs', () => {
    const scorpio = getMoonSignGuide('scorpio-moon');
    expect(scorpio).toBeDefined();
    expect(scorpio?.signZh).toBe('月亮天蠍座');
    expect(getMoonSignGuide('unknown-moon')).toBeUndefined();
  });
});
