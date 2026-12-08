import { describe, expect, it } from 'vitest';
import { DECISION_CROSSROADS, getDecisionCrossroadsBySlug } from './seo-decisions';
import { SKU_CATALOG } from './server/payments';

describe('Programmatic SEO — 8 Life Crossroads Decision Playbooks', () => {
  it('contains 8 unique decision playbooks with valid SKUs, bilingual content, and exact DAIMON20 20%-off prices', () => {
    expect(DECISION_CROSSROADS).toHaveLength(8);
    const slugs = new Set<string>();

    for (const item of DECISION_CROSSROADS) {
      expect(slugs.has(item.slug)).toBe(false);
      slugs.add(item.slug);
      expect(getDecisionCrossroadsBySlug(item.slug)?.slug).toBe(item.slug);

      const skuDef = SKU_CATALOG[item.sku];
      expect(skuDef).toBeDefined();
      const expectedPromoCents = Math.round(skuDef.amountCents * 0.8);
      expect(item.promoPriceUsd).toBe(`$${(expectedPromoCents / 100).toFixed(2)}`);
      expect(item.priceUsd).toBe(`$${(skuDef.amountCents / 100).toFixed(2)}`);

      expect(item.westernWhoEn.length).toBeGreaterThan(40);
      expect(item.westernWhoZh.length).toBeGreaterThan(20);
      expect(item.easternWhenEn.length).toBeGreaterThan(40);
      expect(item.easternWhenZh.length).toBeGreaterThan(20);
      expect(item.greenSignals.length).toBeGreaterThanOrEqual(1);
      expect(item.redFlags.length).toBeGreaterThanOrEqual(1);
      expect(item.faq.length).toBeGreaterThanOrEqual(1);
    }
  });
});
