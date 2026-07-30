/**
 * 神煞落宫吉凶联动 — 固定测试向量
 */
import { describe, it, expect } from 'vitest';
import { assessShenShaPlacement, ShenSha } from './shensha';

const base: ShenSha = {
  name: '天乙贵人', nameEn: 'Heavenly Noble', pinyin: 'Tiān Yi Gui Ren',
  description: '', type: 'auspicious', branch: '未', pillar: 'Year',
};

describe('神煞落宫联动', () => {
  it('吉神落空亡 → 减力', () => {
    const [s] = assessShenShaPlacement([base], {
      voidBranches: ['未', '酉'], clashedBranches: [], favorableElements: [], unfavorableElements: [],
    });
    expect(s.potency).toBe('weakened');
    expect(s.palaceNote).toContain('空亡');
  });

  it('吉神逢冲 → 减力', () => {
    const [s] = assessShenShaPlacement([base], {
      voidBranches: [], clashedBranches: ['未'], favorableElements: [], unfavorableElements: [],
    });
    expect(s.potency).toBe('weakened');
    expect(s.palaceNote).toContain('逢冲');
  });

  it('吉神落喜用之地 → 增力', () => {
    // 未属土
    const [s] = assessShenShaPlacement([base], {
      voidBranches: [], clashedBranches: [], favorableElements: ['Earth'], unfavorableElements: [],
    });
    expect(s.potency).toBe('enhanced');
    expect(s.palaceNote).toContain('喜用');
  });

  it('凶煞落忌神之地 → 增势', () => {
    const blade: ShenSha = { ...base, name: '羊刃', type: 'inauspicious', branch: '午' }; // 午属火
    const [s] = assessShenShaPlacement([blade], {
      voidBranches: [], clashedBranches: [], favorableElements: [], unfavorableElements: ['Fire'],
    });
    expect(s.potency).toBe('enhanced');
    expect(s.palaceNote).toContain('忌神');
  });

  it('凶煞落喜用之地 → 受制减力', () => {
    const blade: ShenSha = { ...base, name: '羊刃', type: 'inauspicious', branch: '午' };
    const [s] = assessShenShaPlacement([blade], {
      voidBranches: [], clashedBranches: [], favorableElements: ['Fire'], unfavorableElements: [],
    });
    expect(s.potency).toBe('weakened');
  });

  it('凶煞逢冲 → 激起增凶', () => {
    const blade: ShenSha = { ...base, name: '羊刃', type: 'inauspicious', branch: '午' };
    const [s] = assessShenShaPlacement([blade], {
      voidBranches: [], clashedBranches: ['午'], favorableElements: [], unfavorableElements: [],
    });
    expect(s.potency).toBe('enhanced');
    expect(s.palaceNote).toContain('激起');
  });

  it('无地支（干查神煞）→ 常态', () => {
    const tiande: ShenSha = { ...base, name: '天德贵人', branch: undefined };
    const [s] = assessShenShaPlacement([tiande], {
      voidBranches: ['未'], clashedBranches: ['未'], favorableElements: ['Earth'], unfavorableElements: [],
    });
    expect(s.potency).toBe('normal');
    expect(s.palaceNote).toBeUndefined();
  });

  it('无落宫信号 → 常态无说明', () => {
    const [s] = assessShenShaPlacement([base], {
      voidBranches: [], clashedBranches: [], favorableElements: [], unfavorableElements: [],
    });
    expect(s.potency).toBe('normal');
    expect(s.palaceNote).toBeUndefined();
  });
});
