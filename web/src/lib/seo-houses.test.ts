import { describe, expect, it } from 'vitest';
import { HOUSE_EAST_WEST_GUIDES, getHouseEastWestGuide } from './seo-houses';

describe('HOUSE_EAST_WEST_GUIDES', () => {
  it('contains all 12 unique Western Houses mapped to BaZi pillars and 2027 Ding-Wei timing', () => {
    expect(HOUSE_EAST_WEST_GUIDES).toHaveLength(12);
    const slugs = new Set(HOUSE_EAST_WEST_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);

    HOUSE_EAST_WEST_GUIDES.forEach((guide, idx) => {
      expect(guide.houseNum).toBe(idx + 1);
      expect(guide.titleZh.length).toBeGreaterThan(10);
      expect(guide.titleEn.length).toBeGreaterThan(10);
      expect(guide.eastTiming2027Zh.length).toBeGreaterThan(20);
      expect(guide.actionPlaybookZh.length).toBeGreaterThan(15);
      expect(guide.pitfallGuardZh.length).toBeGreaterThan(15);
    });
  });

  it('resolves guides by slug and returns undefined for unknown slugs', () => {
    const first = getHouseEastWestGuide('1st-house');
    expect(first?.houseNum).toBe(1);
    const tenth = getHouseEastWestGuide('10th-house');
    expect(tenth?.houseNum).toBe(10);
    expect(getHouseEastWestGuide('13th-house')).toBeUndefined();
  });
});
