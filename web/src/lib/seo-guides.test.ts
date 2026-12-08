import { describe, it, expect } from 'vitest';
import { TIMING_GUIDES, getTimingGuideBySlug } from './seo-guides';

describe('Round 8 High-Intent Timing & Decision Guides SEO Hub', () => {
  it('provides all 6 bilingual evergreen guides with FAQs and valid conversion CTAs', () => {
    expect(TIMING_GUIDES).toHaveLength(6);
    const slugs = new Set<string>();
    for (const g of TIMING_GUIDES) {
      expect(slugs.has(g.slug)).toBe(false);
      slugs.add(g.slug);
      expect(getTimingGuideBySlug(g.slug)?.titleEn).toBe(g.titleEn);
      expect(g.ctaHref.startsWith('/')).toBe(true);
      expect(g.sections.length).toBeGreaterThanOrEqual(2);
      expect(g.faqs.length).toBeGreaterThanOrEqual(1);
    }
  });
});
