import { describe, expect, it } from 'vitest';
import { RISING_SIGN_GUIDES, getRisingSignGuideBySlug } from '@/lib/seo-rising';

describe('seo-rising data integrity', () => {
  it('covers all 12 Western Rising Signs with unique slugs', () => {
    expect(RISING_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(RISING_SIGN_GUIDES.map((r) => r.slug));
    expect(slugs.size).toBe(12);
  });

  it('resolves key rising signs with bilingual copy and valid promo SKU', () => {
    const scorpio = getRisingSignGuideBySlug('scorpio');
    expect(scorpio).toBeDefined();
    expect(scorpio?.signZh).toBe('上升天蠍');
    expect(scorpio?.promoPrice).toBe('$4.79');

    for (const r of RISING_SIGN_GUIDES) {
      expect(r.titleZh.length).toBeGreaterThan(10);
      expect(r.titleEn.length).toBeGreaterThan(15);
      expect(r.seoDescription.length).toBeGreaterThan(40);
      expect(['annual-pivot', 'career-pivot', 'bond-deep']).toContain(r.recommendedSku);
    }
  });
});
