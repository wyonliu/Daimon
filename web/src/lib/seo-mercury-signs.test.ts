import { describe, expect, it } from 'vitest';
import {
  MERCURY_SIGN_GUIDES,
  getMercurySignGuide,
} from './seo-mercury-signs';

describe('seo-mercury-signs', () => {
  it('contains all 12 unique bilingual Mercury sign guides', () => {
    expect(MERCURY_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(MERCURY_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const guide of MERCURY_SIGN_GUIDES) {
      expect(guide.slug).toMatch(/-mercury$/);
      expect(guide.signZh.length).toBeGreaterThan(2);
      expect(guide.signEn.length).toBeGreaterThan(4);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(4);
      expect(guide.thinkStyleZh.length).toBeGreaterThan(10);
      expect(guide.dingWei2027Zh).toContain('2027');
      expect(guide.clarityGuardEn.length).toBeGreaterThan(10);
    }
  });

  it('resolves known Mercury sign slugs and returns undefined for unknown', () => {
    const virgo = getMercurySignGuide('virgo-mercury');
    expect(virgo?.signZh).toBe('水星處女座');
    expect(virgo?.signEn).toBe('Virgo Mercury');
    expect(getMercurySignGuide('unknown-mercury')).toBeUndefined();
  });
});
