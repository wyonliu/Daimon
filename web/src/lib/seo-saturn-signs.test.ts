import { describe, expect, it } from 'vitest';
import {
  SATURN_SIGN_GUIDES,
  getSaturnSignGuide,
} from './seo-saturn-signs';

describe('seo-saturn-signs', () => {
  it('contains all 12 unique bilingual Saturn sign guides', () => {
    expect(SATURN_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(SATURN_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const guide of SATURN_SIGN_GUIDES) {
      expect(guide.slug).toMatch(/-saturn$/);
      expect(guide.signZh.length).toBeGreaterThan(2);
      expect(guide.signEn.length).toBeGreaterThan(4);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(4);
      expect(guide.karmaLessonZh.length).toBeGreaterThan(10);
      expect(guide.dingWei2027Zh).toContain('2027');
      expect(guide.masteryRuleEn.length).toBeGreaterThan(10);
    }
  });

  it('resolves known Saturn sign slugs and returns undefined for unknown', () => {
    const aries = getSaturnSignGuide('aries-saturn');
    expect(aries?.signZh).toBe('土星白羊座');
    expect(aries?.signEn).toBe('Aries Saturn');
    expect(getSaturnSignGuide('unknown-saturn')).toBeUndefined();
  });
});
