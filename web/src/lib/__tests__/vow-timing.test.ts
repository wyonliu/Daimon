import { describe, it, expect } from 'vitest';
import { calculateBazi } from '@/lib/bazi/calculator';
import { buildVowTalismanPlan, VOW_DOMAINS } from '@/lib/bazi/vow-timing';
import { ELEMENT_VOW_GUIDES } from '@/lib/seo-vows';
import { buildVowSynthesisPrompts } from '@/lib/ai/vow-prompt';

describe('Vow Sanctuary (心願聖殿 · 迴響) Timing, WOOP Narrative & SEO Guides', () => {
  it('computes 30-day True Solar strike windows, caution window, and 5-element soundscape accurately', () => {
    const chart = calculateBazi(1993, 5, 20, 10, 'female', {
      minute: 15,
      longitude: 114.1694,
      tzMeridian: 120,
      timeZone: 'Asia/Hong_Kong',
      timeBasis: 'true-solar',
    });

    expect(VOW_DOMAINS).toHaveLength(5);
    const plan = buildVowTalismanPlan({
      bazi: chart,
      domain: 'career',
      desire: 'Launch Vow Sanctuary globally across Web and App Store',
      sensoryScene: 'Morning coffee watching real seekers record own-voice vows',
      shadowBlock: 'Fear of rushing on a low-energy clash day',
      referenceDate: new Date('2026-12-10T06:00:00Z'),
    });

    expect(['Wood', 'Fire', 'Earth', 'Metal', 'Water']).toContain(plan.favorableElement);
    expect(plan.baseFrequencyHz).toBeGreaterThan(200);
    expect(plan.nextStrikeWindows).toHaveLength(3);
    expect(plan.nextStrikeWindows[0].score).toBeGreaterThanOrEqual(plan.nextStrikeWindows[1].score);
    expect(plan.cautionWindow.dateISO).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(plan.threeAffirmationsZh).toHaveLength(3);
    expect(plan.threeAffirmationsEn).toHaveLength(3);
    expect(plan.futureNarrativeEn).toContain('Fear of rushing');
  });

  it('provides 5 complete bilingual Element Vow SEO guides and clean bilingual LLM prompts', () => {
    expect(ELEMENT_VOW_GUIDES).toHaveLength(5);
    const slugs = ELEMENT_VOW_GUIDES.map((g) => g.slug);
    expect(slugs).toEqual(['wood', 'fire', 'earth', 'metal', 'water']);

    const enPrompts = buildVowSynthesisPrompts({
      domain: 'career',
      desire: 'Build sustainable recurring revenue',
      sensoryScene: 'Calm studio evening',
      shadowBlock: 'Impatience',
      favorableElement: 'Water',
      strikeDateISO: '2026-12-14',
      strikeGanZhi: '戊辰',
      strikeSpan: '15:00–17:00',
      todayPhase: 'gestation',
      locale: 'en',
    });
    expect(enPrompts.system).toContain('threeAffirmations');
    expect(enPrompts.user).toContain('Impatience');
  });
});
