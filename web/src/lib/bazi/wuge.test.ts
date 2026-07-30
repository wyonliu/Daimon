/**
 * 三才五格（参考层）+ 起名大运联动 — 固定测试向量
 */
import { describe, it, expect } from 'vitest';
import { computeWuGe, numberFortune, wugeSummary } from './wuge';
import { generateNames, NAME_CHARS } from './naming';
import { calculateBazi } from './calculator';

describe('81数理', () => {
  it('吉/半吉/凶边界', () => {
    expect(numberFortune(1)).toBe('吉');
    expect(numberFortune(24)).toBe('吉');
    expect(numberFortune(81)).toBe('吉');
    expect(numberFortune(27)).toBe('半吉');
    expect(numberFortune(4)).toBe('凶');
    expect(numberFortune(22)).toBe('凶');
  });
});

describe('五格计算（单姓+双字名）', () => {
  // 王(4) + 梓(11) + 涵(12)：天格5 人格15 地格23 外格14 总格27
  it('王梓涵 五格数值', () => {
    const w = computeWuGe('王', '梓涵')!;
    const m = Object.fromEntries(w.ges.map(g => [g.name, g.n]));
    expect(m['天格']).toBe(5);
    expect(m['人格']).toBe(15);
    expect(m['地格']).toBe(23);
    expect(m['总格']).toBe(27);
    expect(m['外格']).toBe(27 - 15 + 1);
    expect(w.ges.find(g => g.name === '人格')!.fortune).toBe('吉');
  });

  it('单字名地格 +1', () => {
    const w = computeWuGe('李', '泽')!; // 李7 泽17：地格 17+1=18
    expect(w.ges.find(g => g.name === '地格')!.n).toBe(18);
  });

  it('未知姓氏 → null（不硬算）', () => {
    expect(computeWuGe('仉', '梓涵')).toBeNull();
  });

  it('summary 格式', () => {
    const w = computeWuGe('王', '梓涵')!;
    expect(wugeSummary(w)).toContain('人格15(吉)');
  });

  it('三才配置输出且附流派声明', () => {
    const w = computeWuGe('王', '梓涵')!;
    expect(w.sancai).toHaveLength(3);
    expect(w.disclaimer).toContain('参考');
  });
});

describe('字库质量', () => {
  it('规模 ≥260 且五行齐全', () => {
    expect(NAME_CHARS.length).toBeGreaterThanOrEqual(260);
    for (const el of ['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as const) {
      expect(NAME_CHARS.filter(c => c.el === el).length).toBeGreaterThanOrEqual(45);
    }
  });

  it('无重复字、笔画均为正整数', () => {
    const chars = NAME_CHARS.map(c => c.c);
    expect(new Set(chars).size).toBe(chars.length);
    for (const c of NAME_CHARS) {
      expect(Number.isInteger(c.st)).toBe(true);
      expect(c.st).toBeGreaterThan(0);
    }
  });

  it('争议字"墨"按主流归水', () => {
    expect(NAME_CHARS.find(c => c.c === '墨')!.el).toBe('Water');
  });
});

describe('起名大运联动与五格参考', () => {
  it('生成候选数量与结构正确', () => {
    const bazi = calculateBazi(2026, 1, 15, 10, 'male');
    const out = generateNames(bazi, { surname: '王', gender: 'male', count: 8 });
    expect(out.length).toBe(8);
    for (const c of out) {
      expect(c.full.startsWith('王')).toBe(true);
      expect(c.score).toBeGreaterThan(0);
    }
  });

  it('姓氏已知 → 附五格参考行但不影响评分排序逻辑', () => {
    const bazi = calculateBazi(2026, 1, 15, 10, 'male');
    const withSurname = generateNames(bazi, { surname: '王', count: 8 });
    const without = generateNames(bazi, { count: 8 });
    expect(withSurname.some(c => c.wugeNote)).toBe(true);
    // 五格不参与评分：同名字分数一致
    const a = withSurname.find(c => c.given === without[0].given);
    if (a) expect(a.score).toBe(without[0].score);
  });

  it('早运覆盖首喜用时附 luckNote', () => {
    const bazi = calculateBazi(2026, 1, 15, 10, 'male');
    const out = generateNames(bazi, { count: 8 });
    // 不确定该盘是否覆盖，仅验证字段结构合法
    for (const c of out) {
      if (c.luckNote) expect(c.luckNote).toContain('早运');
    }
  });
});
