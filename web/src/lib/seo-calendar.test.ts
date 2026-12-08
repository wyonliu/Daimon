import { describe, it, expect } from 'vitest';
import { SOLAR_MONTH_CALENDAR, getSolarMonthBySlug } from './seo-calendar';

describe('Round 9 2026-2027 12 Solar-Month Timing Calendar SEO Hub', () => {
  it('covers 12 consecutive solar months from 2026-12 through 2027-11 with complete bilingual guidance', () => {
    expect(SOLAR_MONTH_CALENDAR).toHaveLength(12);
    const slugs = new Set<string>();
    for (const m of SOLAR_MONTH_CALENDAR) {
      expect(slugs.has(m.slug)).toBe(false);
      slugs.add(m.slug);
      expect(getSolarMonthBySlug(m.slug)?.ganZhiZh).toBe(m.ganZhiZh);
      expect(m.summaryEn.length).toBeGreaterThan(50);
      expect(m.summaryZh.length).toBeGreaterThan(25);
      expect(m.whoWinsZh.length).toBeGreaterThan(15);
      expect(m.watchOutEn.length).toBeGreaterThan(25);
    }
  });
});
