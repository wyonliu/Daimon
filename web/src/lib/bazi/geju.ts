/**
 * Daimon BaZi Engine — 格局深化：月令透干取格 + 格成/格破判定
 *
 * Classical basis (《子平真诠》 月令取格法):
 * - 取格以月令本气为主；本气透干则以透干立格，本气不透而中气/余气透，以透者立格。
 * - 格之成败：正官忌伤官见官、官杀混杂；七杀喜食神制、印绶化；财忌比劫夺；
 *   印忌财星破；食神忌枭夺；伤官忌见官。月令逢冲则格局根基动摇。
 *
 * All rules are school-dependent interpretations (子平法), exposed as auditable
 * labels with reasons — not as deterministic facts about a person.
 */

import {
  STEM_ELEMENT, STEM_POLARITY, BRANCH_HIDDEN_STEMS,
} from './constants';

// ==================== Types ====================

export interface TransparentStem {
  stem: string;          // 透出的天干
  pillar: string;        // 'Year' | 'Month' | 'Hour'
  tenGod: string;        // 该天干对日主的十神
  isMonthHidden: boolean; // 是否月令藏干透出（真透）vs 仅天干出现
}

export type PatternSource =
  | 'main-qi-transparent'   // 月令本气透干立格（最正）
  | 'hidden-transparent'    // 月令中气/余气透干立格
  | 'main-qi'               // 月令藏干不透，以本气立格（力弱）
  | 'jianlu'                // 建禄格（月支为日主禄地）
  | 'yangren';              // 羊刃格（月支为日主刃地）

export type PatternStatus = 'established' | 'broken' | 'neutral';

export interface GeJuAnalysis {
  /** 取格所用十神（建禄时返回 '比肩'，交由既有 建禄/羊刃 分支处理） */
  patternTenGod: string;
  patternSource: PatternSource;
  transparentStems: TransparentStem[];
  status: PatternStatus;
  /** 中文判定理由，可直接展示 */
  reasons: string[];
  /** English mirror of reasons */
  reasonsEn: string[];
}

// ==================== Ten God derivation ====================

/**
 * Compute the Ten God of `otherStem` relative to `dayStem` from first principles
 * (element + polarity), without relying on the lunar library — keeps pattern
 * logic self-contained and testable.
 */
export function tenGodOf(dayStem: string, otherStem: string): string {
  const de = STEM_ELEMENT[dayStem];
  const oe = STEM_ELEMENT[otherStem];
  const samePolarity = STEM_POLARITY[dayStem] === STEM_POLARITY[otherStem];

  if (oe === de) return samePolarity ? '比肩' : '劫财';
  if (oe === (de + 1) % 5) return samePolarity ? '食神' : '伤官';   // 我生者
  if (oe === (de + 2) % 5) return samePolarity ? '偏财' : '正财';   // 我克者
  if (oe === (de + 3) % 5) return samePolarity ? '七杀' : '正官';   // 克我者 ((oe+2)%5 === de)
  return samePolarity ? '偏印' : '正印';                            // 生我者 ((oe+1)%5 === de)
}

const YANGREN_BRANCH: Record<string, string> = {
  '甲': '卯', '丙': '午', '戊': '午', '庚': '酉', '壬': '子',
};

const TEN_GOD_EN: Record<string, string> = {
  '比肩': 'Companion', '劫财': 'Rob Wealth', '食神': 'Eating God', '伤官': 'Hurting Officer',
  '偏财': 'Indirect Wealth', '正财': 'Direct Wealth', '七杀': 'Seven Killings',
  '正官': 'Direct Officer', '偏印': 'Indirect Resource', '正印': 'Direct Resource',
};

// ==================== Main analysis ====================

export function analyzeGeJu(opts: {
  dayStem: string;
  yearStem: string;
  monthStem: string;
  hourStem: string | null;
  monthBranch: string;
  /** 月令是否被其他地支相冲（格局根基受损的经典条件） */
  monthBranchClashed: boolean;
}): GeJuAnalysis {
  const { dayStem, yearStem, monthStem, hourStem, monthBranch, monthBranchClashed } = opts;

  // 1. 可见天干（日主除外）及其十神
  const visible: { stem: string; pillar: string; tenGod: string }[] = [
    { stem: yearStem, pillar: 'Year' },
    { stem: monthStem, pillar: 'Month' },
    ...(hourStem ? [{ stem: hourStem, pillar: 'Hour' }] : []),
  ].map(v => ({ ...v, tenGod: tenGodOf(dayStem, v.stem) }));

  // 2. 月令藏干透出检查（透干）：月令所藏之干出现在天干为"透"
  const monthHidden = BRANCH_HIDDEN_STEMS[monthBranch] || [];
  const transparentStems: TransparentStem[] = visible.map(v => ({
    stem: v.stem,
    pillar: v.pillar,
    tenGod: v.tenGod,
    isMonthHidden: monthHidden.includes(v.stem),
  }));

  // 3. 取格：建禄/羊刃优先；否则本气透 > 中余气透 > 本气不透
  let patternTenGod: string;
  let patternSource: PatternSource;
  const mainQi = monthHidden[0] || '';
  const mainGod = mainQi ? tenGodOf(dayStem, mainQi) : '';

  if (mainGod === '比肩') {
    patternTenGod = '比肩';
    patternSource = 'jianlu';
  } else if (YANGREN_BRANCH[dayStem] === monthBranch) {
    patternTenGod = '劫财'; // 羊刃位即劫财本气，交由既有羊刃分支识别
    patternSource = 'yangren';
  } else {
    const mainTransparent = visible.some(v => v.stem === mainQi);
    const hiddenTransparent = monthHidden.slice(1).find(h => visible.some(v => v.stem === h));
    if (mainTransparent) {
      patternTenGod = mainGod;
      patternSource = 'main-qi-transparent';
    } else if (hiddenTransparent) {
      patternTenGod = tenGodOf(dayStem, hiddenTransparent);
      patternSource = 'hidden-transparent';
    } else {
      patternTenGod = mainGod;
      patternSource = 'main-qi';
    }
  }

  // 4. 格成/格破
  const gods = new Set(visible.map(v => v.tenGod));
  const has = (...list: string[]) => list.some(g => gods.has(g));
  const reasons: string[] = [];
  const reasonsEn: string[] = [];
  const en = (g: string) => TEN_GOD_EN[g] || g;
  let broken = false;
  let established = false;

  const breakWith = (cn: string, enText: string) => { broken = true; reasons.push(cn); reasonsEn.push(enText); };
  const establishWith = (cn: string, enText: string) => { established = true; reasons.push(cn); reasonsEn.push(enText); };

  switch (patternTenGod) {
    case '正官':
      if (has('伤官')) breakWith('伤官见官，格局受损', 'Hurting Officer confronts the Direct Officer — pattern damaged');
      if (has('七杀')) breakWith('官杀混杂，贵气不纯', 'Seven Killings mixes with Direct Officer — authority diluted');
      if (!broken && has('正财', '偏财')) establishWith('财星生官，官有源', 'Wealth feeds the Officer — pattern established');
      if (!broken && has('正印', '偏印')) establishWith('官印相生，贵而有护', 'Resource protects the Officer — pattern established');
      break;
    case '七杀':
      if (has('食神')) establishWith('食神制杀，威而有制', 'Eating God controls the Killings — pattern established');
      else if (has('正印', '偏印')) establishWith('杀印相生，化杀为权', 'Resource transforms the Killings — pattern established');
      else if (has('正财', '偏财')) breakWith('财生杀而无制，杀势攻身', 'Wealth feeds an uncontrolled Killings — pattern damaged');
      break;
    case '正财': case '偏财':
      if (has('比肩', '劫财')) breakWith('比劫夺财，财星受损', 'Peers contest the Wealth — pattern damaged');
      else if (has('食神', '伤官')) establishWith('食伤生财，财有源头', 'Output generates Wealth — pattern established');
      else if (has('正官', '七杀')) establishWith('财官相辅，富贵可期', 'Officer guards the Wealth — pattern established');
      break;
    case '正印': case '偏印':
      if (has('正财', '偏财')) breakWith('财星破印，学业护持受损', 'Wealth breaks the Resource — pattern damaged');
      else if (has('正官', '七杀')) establishWith('官杀生印，印有根基', 'Officer feeds the Resource — pattern established');
      break;
    case '食神':
      if (has('偏印')) breakWith('枭神夺食，秀气被夺', 'Indirect Resource robs the Eating God — pattern damaged');
      else if (has('正财', '偏财')) establishWith('食神生财，秀气流行', 'Eating God generates Wealth — pattern established');
      break;
    case '伤官':
      if (has('正官')) breakWith('伤官见官，是非难免', 'Hurting Officer confronts the Direct Officer — pattern damaged');
      else if (has('正财', '偏财')) establishWith('伤官生财，才华化为实利', 'Hurting Officer generates Wealth — pattern established');
      else if (has('正印', '偏印')) establishWith('伤官配印，锋芒有度', 'Resource tempers the Hurting Officer — pattern established');
      break;
    case '比肩': // 建禄格
      if (has('正官', '七杀') && has('正财', '偏财')) establishWith('禄格财官双美', 'Establishment pattern with both Wealth and Officer — established');
      else if (has('正官', '七杀')) establishWith('建禄用官，自立而成', 'Establishment pattern using Officer — established');
      else if (has('食神', '伤官')) establishWith('禄格食伤泄秀', 'Establishment pattern venting through Output — established');
      else if (has('劫财')) breakWith('禄劫重逢，分夺太过', 'Rob Wealth doubles the Establishment — pattern damaged');
      break;
    case '劫财': // 羊刃格（仅阳干）
      if (has('七杀')) establishWith('羊刃驾杀，刚而有制', 'Blade driven by Seven Killings — pattern established');
      else if (has('食神', '伤官')) establishWith('刃格食伤泄锐', 'Blade pattern venting through Output — established');
      else if (has('劫财', '比肩')) breakWith('刃劫无制，刚愎易折', 'Uncontrolled Blade with more peers — pattern damaged');
      break;
  }

  // 月令逢冲：格局根基动摇，独立于十神成败
  if (monthBranchClashed) {
    if (established) {
      // 成而逢冲：降为中立，提示根基不稳
      established = false;
      reasons.push('月令逢冲，成格根基不稳');
      reasonsEn.push('Month branch is clashed — the established pattern lacks a stable root');
    } else {
      breakWith('月令逢冲，格局根基受损', 'Month branch is clashed — the pattern root is damaged');
    }
  }

  const status: PatternStatus = broken ? 'broken' : established ? 'established' : 'neutral';
  if (status === 'neutral') {
    reasons.push('格局无显著成败信号，以中和论');
    reasonsEn.push('No decisive establishing or breaking signal — pattern reads as plain');
  }

  return { patternTenGod, patternSource, transparentStems, status, reasons, reasonsEn };
}

/** 格局来源的可读说明 */
export function patternSourceLabel(source: PatternSource): { cn: string; en: string } {
  const map: Record<PatternSource, { cn: string; en: string }> = {
    'main-qi-transparent': { cn: '月令本气透干（立格最正）', en: 'month main qi transparent (strongest rooting)' },
    'hidden-transparent': { cn: '月令余气透干', en: 'month secondary qi transparent' },
    'main-qi': { cn: '月令本气立格（不透，力弱）', en: 'month main qi, not transparent (weaker rooting)' },
    'jianlu': { cn: '月支为日主禄地', en: 'month branch is the day master\'s prosperity' },
    'yangren': { cn: '月支为日主刃地', en: 'month branch is the day master\'s blade' },
  };
  return map[source];
}
