import { describe, expect, it } from 'vitest';
import { SPOUSE_PALACE_2027_GUIDES, getSpousePalace2027Guide } from './seo-spouse-2027';

describe('seo-spouse-2027 guides', () => {
  it('covers all 12 Earthly Branch Spouse Palaces with rich bilingual synastry guidance', () => {
    expect(SPOUSE_PALACE_2027_GUIDES).toHaveLength(12);
    const slugs = new Set(SPOUSE_PALACE_2027_GUIDES.map((g) => g.slug));
    expect(slugs).toEqual(
      new Set(['zi', 'chou', 'yin', 'mao', 'chen', 'si', 'wu', 'wei', 'shen', 'you', 'xu', 'hai'])
    );
    for (const g of SPOUSE_PALACE_2027_GUIDES) {
      expect(g.titleZh.length).toBeGreaterThan(12);
      expect(g.titleEn.length).toBeGreaterThan(20);
      expect(g.singlesForecastZh.length).toBeGreaterThan(15);
      expect(g.couplesForecastZh.length).toBeGreaterThan(15);
      expect(g.decadeSyncTipZh.length).toBeGreaterThan(15);
    }
  });

  it('resolves wu (six-harmony) and chou (direct clash) accurately', () => {
    expect(getSpousePalace2027Guide('wu')?.relation2027Zh).toContain('午未六合');
    expect(getSpousePalace2027Guide('chou')?.relation2027Zh).toContain('丑未正沖');
    expect(getSpousePalace2027Guide('invalid')).toBeUndefined();
  });
});
