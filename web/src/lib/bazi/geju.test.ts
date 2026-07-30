/**
 * 格局（月令透干 + 格成/格破）固定测试向量
 * 向量按《子平真诠》月令取格法手工推导。
 */
import { describe, it, expect } from 'vitest';
import { analyzeGeJu, tenGodOf } from './geju';

describe('tenGodOf 十神推导', () => {
  it('同五行：比肩/劫财', () => {
    expect(tenGodOf('甲', '甲')).toBe('比肩');
    expect(tenGodOf('甲', '乙')).toBe('劫财');
  });
  it('我生者：食神/伤官；我克者：偏财/正财', () => {
    expect(tenGodOf('甲', '丙')).toBe('食神');
    expect(tenGodOf('甲', '丁')).toBe('伤官');
    expect(tenGodOf('甲', '戊')).toBe('偏财');
    expect(tenGodOf('甲', '己')).toBe('正财');
  });
  it('克我者：七杀/正官；生我者：偏印/正印', () => {
    expect(tenGodOf('甲', '庚')).toBe('七杀');
    expect(tenGodOf('甲', '辛')).toBe('正官');
    expect(tenGodOf('甲', '壬')).toBe('偏印');
    expect(tenGodOf('甲', '癸')).toBe('正印');
  });
});

describe('月令透干取格', () => {
  it('本气透干：甲木日主生酉月透辛 → 正官格，main-qi-transparent', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '辛', monthStem: '癸', hourStem: '丙',
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.patternTenGod).toBe('正官');
    expect(r.patternSource).toBe('main-qi-transparent');
    expect(r.transparentStems.find(t => t.stem === '辛')?.isMonthHidden).toBe(true);
  });

  it('本气不透而余气透：壬水日主生寅月不透甲而透丙 → 偏财格', () => {
    // 寅藏甲丙戊；天干无甲有丙
    const r = analyzeGeJu({
      dayStem: '壬', yearStem: '丙', monthStem: '壬', hourStem: '庚',
      monthBranch: '寅', monthBranchClashed: false,
    });
    expect(r.patternTenGod).toBe('偏财');
    expect(r.patternSource).toBe('hidden-transparent');
  });

  it('藏干全不透：以本气立格', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '戊', monthStem: '己', hourStem: '戊',
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.patternTenGod).toBe('正官');
    expect(r.patternSource).toBe('main-qi');
  });

  it('建禄格：甲木日主生寅月', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '戊', monthStem: '丙', hourStem: null,
      monthBranch: '寅', monthBranchClashed: false,
    });
    expect(r.patternSource).toBe('jianlu');
    expect(r.patternTenGod).toBe('比肩');
  });

  it('羊刃格：庚金日主生酉月', () => {
    const r = analyzeGeJu({
      dayStem: '庚', yearStem: '壬', monthStem: '乙', hourStem: null,
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.patternSource).toBe('yangren');
  });

  it('时辰未知：仅用年月天干判断透干', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '戊', monthStem: '己', hourStem: null,
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.transparentStems).toHaveLength(2);
  });
});

describe('格成/格破', () => {
  it('正官格 + 伤官透 → 破（伤官见官）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '丁', monthStem: '辛', hourStem: '丙',
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.status).toBe('broken');
    expect(r.reasons.join('')).toContain('伤官见官');
  });

  it('正官格 + 七杀透 → 破（官杀混杂）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '庚', monthStem: '辛', hourStem: '丙',
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.status).toBe('broken');
    expect(r.reasons.join('')).toContain('官杀混杂');
  });

  it('正官格 + 财星透 → 成（财生官）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '戊', monthStem: '辛', hourStem: '丙',
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.status).toBe('established');
    expect(r.reasons.join('')).toContain('财');
  });

  it('七杀格 + 食神透 → 成（食神制杀）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '丙', monthStem: '庚', hourStem: '戊',
      monthBranch: '申', monthBranchClashed: false,
    });
    expect(r.patternTenGod).toBe('七杀');
    expect(r.status).toBe('established');
    expect(r.reasons.join('')).toContain('食神制杀');
  });

  it('七杀格 + 财透无制 → 破（财生杀无制）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '戊', monthStem: '庚', hourStem: '己',
      monthBranch: '申', monthBranchClashed: false,
    });
    expect(r.status).toBe('broken');
    expect(r.reasons.join('')).toContain('财生杀');
  });

  it('财格 + 比劫透 → 破（比劫夺财）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '乙', monthStem: '戊', hourStem: '庚',
      monthBranch: '辰', monthBranchClashed: false,
    });
    // 辰藏戊乙癸，本气戊透 → 偏财格；乙劫财透 → 破
    expect(r.patternTenGod).toBe('偏财');
    expect(r.status).toBe('broken');
    expect(r.reasons.join('')).toContain('比劫夺财');
  });

  it('印格 + 官杀透 → 成（官印相生）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '辛', monthStem: '癸', hourStem: '丙',
      monthBranch: '亥', monthBranchClashed: false,
    });
    // 亥藏壬甲，本气壬不透；无中余气透 → 本气偏印立格；辛正官透 → 成
    expect(r.patternTenGod).toBe('偏印');
    expect(r.status).toBe('established');
  });

  it('食神格 + 偏印透 → 破（枭神夺食）', () => {
    const r = analyzeGeJu({
      dayStem: '丙', yearStem: '壬', monthStem: '戊', hourStem: '甲',
      monthBranch: '戌', monthBranchClashed: false,
    });
    // 戌藏戊辛丁，本气戊透 → 食神格；时干壬...壬对丙为七杀，不透偏印。
    // 改为：年干庚? 丙日主，偏印=甲。甲在时干 → 枭神夺食
    expect(r.patternTenGod).toBe('食神');
    expect(r.status).toBe('broken');
    expect(r.reasons.join('')).toContain('枭神夺食');
  });

  it('伤官格 + 正官透 → 破（伤官见官）', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '辛', monthStem: '丁', hourStem: '戊',
      monthBranch: '午', monthBranchClashed: false,
    });
    // 午藏丁己，本气丁透 → 伤官格；辛正官透 → 破
    expect(r.patternTenGod).toBe('伤官');
    expect(r.status).toBe('broken');
  });

  it('月令逢冲：成格降为中立', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '戊', monthStem: '辛', hourStem: '丙',
      monthBranch: '酉', monthBranchClashed: true,
    });
    expect(r.status).toBe('neutral');
    expect(r.reasons.join('')).toContain('月令逢冲');
  });

  it('月令逢冲且无成格信号 → 破', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '乙', monthStem: '丙', hourStem: '乙',
      monthBranch: '酉', monthBranchClashed: true,
    });
    expect(r.status).toBe('broken');
  });

  it('羊刃格 + 七杀透 → 成（羊刃驾杀）', () => {
    const r = analyzeGeJu({
      dayStem: '庚', yearStem: '丙', monthStem: '乙', hourStem: null,
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.status).toBe('established');
    expect(r.reasons.join('')).toContain('羊刃驾杀');
  });

  it('无成败信号 → 中和', () => {
    const r = analyzeGeJu({
      dayStem: '甲', yearStem: '乙', monthStem: '丙', hourStem: '乙',
      monthBranch: '酉', monthBranchClashed: false,
    });
    expect(r.status).toBe('neutral');
  });
});
