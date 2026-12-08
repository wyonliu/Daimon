import { describe, expect, it } from 'vitest';
import { EAST_WEST_CROSSOVERS, getCrossoverBySign } from './seo-crossovers';
import { SKU_CATALOG } from './server/payments';

describe('Programmatic SEO — 12 Western Zodiac × Eastern BaZi Crossover Dossiers', () => {
  it('covers all 12 zodiac signs with bilingual synthesis and valid DAIMON20 SKUs', () => {
    expect(EAST_WEST_CROSSOVERS).toHaveLength(12);
    for (const c of EAST_WEST_CROSSOVERS) {
      expect(getCrossoverBySign(c.sign)?.nameEn).toBe(c.nameEn);
      expect(SKU_CATALOG[c.recommendedSku]).toBeDefined();
      expect(c.tensionZh.length).toBeGreaterThan(20);
      expect(c.firePeak2027Zh.length).toBeGreaterThan(20);
    }
  });
});
