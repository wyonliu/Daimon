import { describe, expect, it } from 'vitest';
import { calculateBazi } from '../bazi/calculator';
import { calculateDailyDestiny } from '../bazi/daily';
import { enforceDailyReadingSafety } from './daily-safety';

const daily = calculateDailyDestiny(
  calculateBazi(1990, 6, 15, 9, 'male', { skipLuck: true }),
  new Date('2026-07-30T12:00:00Z'),
);

describe('daily AI safety gate', () => {
  it('replaces deterministic health, finance, and ritual claims', () => {
    const result = enforceDailyReadingSafety('今日預示腎經問題，下午衝突高峰，建議投資並攜帶乾隆通寶化煞。', daily, 'zh-TW');
    expect(result).toContain('自省線索');
    expect(result).not.toContain('腎經');
    expect(result).not.toContain('投資');
    expect(result).not.toContain('通寶');
  });

  it('keeps a sufficiently detailed low-risk reflection', () => {
    const safe = '**今日主題**\n把今天當作觀察節奏的提示，不是預測。\n\n**一個問題**\n遇到打斷時，我實際先做了什麼？\n\n**今晚核對**\n記下情境、第一反應、實際行動與結果，用事實核對早上的預期。';
    expect(enforceDailyReadingSafety(safe, daily, 'zh-TW')).toBe(safe);
  });

  it('falls back when a Traditional Chinese request returns English', () => {
    const english = '**Today** This is a long but entirely English reflection about pacing, communication, planning, and reviewing evidence at the end of the day.';
    expect(enforceDailyReadingSafety(english, daily, 'zh-TW')).toContain('今日主題');
  });

  it('falls back when generated prose turns scores into hidden truths', () => {
    const unsafe = '**今日主題**\n這只是自省提示。\n**一個問題**\n你有把壓力轉成策略的天賦，貴人會保護你。\n**今晚核對**\n健康19分呼應消耗感。';
    expect(enforceDailyReadingSafety(unsafe, daily, 'zh-TW')).not.toContain('天賦');
  });
});
