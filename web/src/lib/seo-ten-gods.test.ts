import { describe, expect, it } from 'vitest';
import { TEN_GOD_GUIDES, getTenGodBySlug } from './seo-ten-gods';
import { SKU_CATALOG } from './server/payments';

describe('Programmatic SEO — 10 Eastern Ten-Gods (Shi Shen) 2026-2027 Guides', () => {
  it('covers all 10 Ten Gods with bilingual guidance and valid SKU mappings', () => {
    expect(TEN_GOD_GUIDES).toHaveLength(10);
    for (const g of TEN_GOD_GUIDES) {
      expect(getTenGodBySlug(g.slug)?.hanzi).toBe(g.hanzi);
      expect(SKU_CATALOG[g.recommendedSku]).toBeDefined();
      expect(g.cycle2027Zh.length).toBeGreaterThan(20);
      expect(g.leverageZh.length).toBeGreaterThan(10);
    }
  });
});
