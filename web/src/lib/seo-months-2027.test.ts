import { describe, expect, it } from 'vitest';
import { MONTHS_2027_GUIDES, getMonth2027Guide } from './seo-months-2027';

describe('MONTHS_2027_GUIDES', () => {
  it('covers all 12 solar months of 2027 Ding-Wei from Ren-Yin to Gui-Chou', () => {
    expect(MONTHS_2027_GUIDES).toHaveLength(12);
    const slugs = new Set(MONTHS_2027_GUIDES.map((m) => m.slug));
    expect(slugs.size).toBe(12);

    MONTHS_2027_GUIDES.forEach((m, idx) => {
      expect(m.monthIndex).toBe(idx + 1);
      expect(m.titleZh.length).toBeGreaterThan(10);
      expect(m.titleEn.length).toBeGreaterThan(10);
      expect(m.careerWealthZh.length).toBeGreaterThan(20);
      expect(m.pitfallGuardZh.length).toBeGreaterThan(12);
    });
  });

  it('resolves valid solar month slugs and returns undefined for invalid slugs', () => {
    expect(getMonth2027Guide('2027-01-renyin')?.monthIndex).toBe(1);
    expect(getMonth2027Guide('2027-06-dingwei')?.monthIndex).toBe(6);
    expect(getMonth2027Guide('2027-12-guichou')?.monthIndex).toBe(12);
    expect(getMonth2027Guide('2027-13-unknown')).toBeUndefined();
  });
});
