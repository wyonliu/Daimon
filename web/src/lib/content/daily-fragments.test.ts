/**
 * 内容层 — 人工精写每日指引片段库 固定测试向量
 */
import { describe, it, expect } from 'vitest';
import { DAILY_FRAGMENTS, getDailyGuidance } from './daily-fragments';

const TEN_GODS = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'];

describe('片段库完整性', () => {
  it('十神全覆盖，每条四字段中英齐全', () => {
    for (const god of TEN_GODS) {
      const f = DAILY_FRAGMENTS[god];
      expect(f, god).toBeDefined();
      for (const key of ['theme', 'action', 'caution', 'observation'] as const) {
        expect(f[key].zh.length).toBeGreaterThan(10);
        expect(f[key].en.length).toBeGreaterThan(10);
      }
    }
  });

  it('品牌声音硬约束：无恐吓词、无确定性预言词', () => {
    const banned = ['災', '劫難', '必死', '一定會', '保證', '注定', '破財免災', 'disaster', 'guaranteed', 'destined', 'will definitely'];
    for (const god of TEN_GODS) {
      const f = DAILY_FRAGMENTS[god];
      const all = [f.theme, f.action, f.caution, f.observation].map(x => x.zh + x.en).join(' ');
      for (const word of banned) {
        expect(all, `${god} 含禁用词 ${word}`).not.toContain(word);
      }
    }
  });

  it('慎做字段是给回避建议而非恐惧', () => {
    for (const god of TEN_GODS) {
      const c = DAILY_FRAGMENTS[god].caution.zh;
      expect(c.startsWith('慎做')).toBe(true);
    }
  });
});

describe('getDailyGuidance 组合', () => {
  it('默认繁中，locale=en 输出英文', () => {
    const zh = getDailyGuidance('食神', 'neutral');
    const en = getDailyGuidance('食神', 'neutral', 'en');
    expect(zh.theme).toMatch(/[一-鿿]/);
    expect(en.theme).not.toMatch(/[一-鿿]/);
  });

  it('favorable/unfavorable 改变语气倾向', () => {
    const fav = getDailyGuidance('七杀', 'favorable');
    const unfav = getDailyGuidance('七杀', 'unfavorable');
    expect(fav.theme).toContain('順勢');
    expect(unfav.theme).toContain('不必緊張'); // 保护性表达而非恐吓
  });

  it('未知十神回退到比肩', () => {
    const g = getDailyGuidance('不存在', 'neutral');
    expect(g.tenGod).toBe('不存在');
    expect(g.theme).toBe(DAILY_FRAGMENTS['比肩'].theme.zh);
  });

  it('source 标注为 curated-fragment', () => {
    expect(getDailyGuidance('正官', 'neutral').source).toBe('curated-fragment');
  });
});
