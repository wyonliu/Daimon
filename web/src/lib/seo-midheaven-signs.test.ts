import { describe, expect, it } from 'vitest';
import {
  MIDHEAVEN_SIGN_GUIDES,
  getMidheavenSignGuide,
} from './seo-midheaven-signs';

describe('seo-midheaven-signs', () => {
  it('provides all 12 Midheaven guides with unique slugs and bilingual fields', () => {
    expect(MIDHEAVEN_SIGN_GUIDES).toHaveLength(12);
    const slugs = new Set(MIDHEAVEN_SIGN_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const g of MIDHEAVEN_SIGN_GUIDES) {
      expect(g.slug).toMatch(/-midheaven$/);
      expect(g.mcZh.length).toBeGreaterThan(2);
      expect(g.mcEn).toContain('Midheaven');
      expect(g.baziMirrorZh.length).toBeGreaterThan(8);
      expect(g.careerArchetypeZh.length).toBeGreaterThan(20);
      expect(g.monetizationEdgeZh.length).toBeGreaterThan(20);
      expect(g.pivot2027Zh.length).toBeGreaterThan(20);
      expect(g.actionHookZh.length).toBeGreaterThan(15);
    }
  });

  it('resolves individual Midheaven guides by slug and returns undefined for unknown', () => {
    const cap = getMidheavenSignGuide('capricorn-midheaven');
    expect(cap?.mcEn).toBe('Capricorn Midheaven (MC)');
    expect(getMidheavenSignGuide('unknown-midheaven')).toBeUndefined();
  });
});
