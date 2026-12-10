import { describe, expect, it } from 'vitest';
import { ELEMENT_NAMING_GUIDES, getElementNamingGuide } from './seo-naming';

describe('seo-naming guides', () => {
  it('defines all five elements with unique slugs and rich bilingual metadata', () => {
    expect(ELEMENT_NAMING_GUIDES).toHaveLength(5);
    const slugs = new Set(ELEMENT_NAMING_GUIDES.map((g) => g.slug));
    expect(slugs).toEqual(new Set(['wood', 'fire', 'earth', 'metal', 'water']));

    for (const guide of ELEMENT_NAMING_GUIDES) {
      expect(guide.titleZh.length).toBeGreaterThan(10);
      expect(guide.titleEn.length).toBeGreaterThan(15);
      expect(guide.radicalsZh.length).toBeGreaterThanOrEqual(5);
      expect(guide.sampleCharsZh.length).toBeGreaterThanOrEqual(8);
      expect(guide.englishArchetypes.length).toBeGreaterThanOrEqual(6);
      expect(guide.faq.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('resolves guides by slug and returns undefined for unknown slugs', () => {
    expect(getElementNamingGuide('water')?.hanzi).toBe('水');
    expect(getElementNamingGuide('fire')?.elementEn).toContain('Fire');
    expect(getElementNamingGuide('unknown')).toBeUndefined();
  });
});
