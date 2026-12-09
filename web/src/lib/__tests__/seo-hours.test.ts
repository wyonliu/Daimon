import { describe, it, expect } from 'vitest';
import { BIRTH_HOUR_GUIDES, getBirthHourGuideBySlug } from '@/lib/seo-hours';

describe('seo-hours 12 Shichen dataset', () => {
  it('contains all 12 traditional birth hours with unique slugs and complete bilingual copy', () => {
    expect(BIRTH_HOUR_GUIDES.length).toBe(12);
    const slugs = new Set(BIRTH_HOUR_GUIDES.map((h) => h.slug));
    expect(slugs.size).toBe(12);

    for (const h of BIRTH_HOUR_GUIDES) {
      expect(h.hanzi.endsWith('時')).toBe(true);
      expect(h.windowLabel).toMatch(/^\d{2}:\d{2}–\d{2}:\d{2}$/);
      expect(h.titleZh.length).toBeGreaterThan(10);
      expect(h.titleEn.length).toBeGreaterThan(20);
      expect(getBirthHourGuideBySlug(h.slug)?.slug).toBe(h.slug);
    }
  });

  it('returns undefined for invalid hour slug', () => {
    expect(getBirthHourGuideBySlug('midnight-foo')).toBeUndefined();
  });
});
