import { describe, expect, it } from 'vitest';
import { ANIMALS_2027, getAnimal2027BySlug } from './seo-animals';
import { SKU_CATALOG } from './server/payments';

describe('Programmatic SEO — 2027 Ding-Wei 12 Zodiac Animals & Tai Sui Forecasts', () => {
  it('covers all 12 animals with accurate Tai Sui clash flags and valid SKU mappings', () => {
    expect(ANIMALS_2027).toHaveLength(12);
    const clashes = ANIMALS_2027.filter((a) => a.isClash).map((a) => a.slug).sort();
    expect(clashes).toEqual(['dog', 'goat', 'ox', 'rat']);
    for (const a of ANIMALS_2027) {
      expect(getAnimal2027BySlug(a.slug)?.animalZh).toBe(a.animalZh);
      expect(SKU_CATALOG[a.recommendedSku]).toBeDefined();
    }
  });
});
