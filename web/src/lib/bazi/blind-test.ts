/**
 * Daimon Past-Life Blind Verification Engine ("時光盲測三連擊")
 *
 * Why users get hooked in the first 15 seconds:
 * Before asking the user to trust any future forecast, we deterministically scan
 * their past 12–15 years of stem-branch collisions against their Natal Day Pillar
 * (relational/home core), Month Command (career/authority spine), and Favorable
 * Elements — isolating the 3 highest-amplitude past turning-point years.
 *
 * Works even in Honest 3-Pillar Mode (since Year, Month, and Day pillars are 100% known!).
 */

import { BaziResult } from './calculator';
import { HEAVENLY_STEMS, EARTHLY_BRANCHES, STEM_ELEMENT, BRANCH_ELEMENT, ELEMENTS_EN } from './constants';
import { tenGodOf } from './geju';

export type BlindCardAxis = 'relational-shock' | 'career-crucible' | 'expansion-leap';
export type BlindHitVerdict = 'spot-on' | 'partial' | 'miss';

export interface BlindPastCard {
  id: string;
  year: number;
  age: number;
  ganZhi: string;
  tenGodZh: string;
  tenGodEn: string;
  axis: BlindCardAxis;
  triggerBadgeZh: string;
  triggerBadgeEn: string;
  coldReadZh: string;
  coldReadEn: string;
  uncutTruthZh: string;
  uncutTruthEn: string;
  amplitude: number; // internal ranking weight
}

export interface FutureSingularity {
  nextPeakYear: number;
  nextPeakGanZhi: string;
  monthsUntilPeak: number;
  peakHeadlineZh: string;
  peakHeadlineEn: string;
  nextPivotYear: number;
  nextPivotGanZhi: string;
  pivotHeadlineZh: string;
  pivotHeadlineEn: string;
}

export interface BlindTestSuite {
  cards: BlindPastCard[];
  futureSingularity: FutureSingularity;
}

const CLASH_PAIRS: Record<string, string> = {
  '子': '午', '午': '子', '丑': '未', '未': '丑',
  '寅': '申', '申': '寅', '卯': '酉', '酉': '卯',
  '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳',
};

const COMBO_PAIRS: Record<string, string> = {
  '子': '丑', '丑': '子', '寅': '亥', '亥': '寅',
  '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰',
  '巳': '申', '申': '巳', '午': '未', '未': '午',
};

const TEN_GOD_EN: Record<string, string> = {
  '比肩': 'Autonomous Spine',
  '劫财': 'Catalyst Burn',
  '食神': 'Creative Harvest',
  '伤官': 'Iconoclast Break',
  '偏财': 'Asymmetric Windfall',
  '正财': 'Grounded Contract',
  '七杀': 'Crucible Pressure',
  '正官': 'Formal Mandate',
  '偏印': 'Solitary Pivot',
  '正印': 'Sanctuary Backing',
};

function yearGanZhi(year: number): { stem: string; branch: string; ganZhi: string } {
  const idx = (((year - 4) % 60) + 60) % 60;
  const stem = HEAVENLY_STEMS[idx % 10];
  const branch = EARTHLY_BRANCHES[idx % 12];
  return { stem, branch, ganZhi: `${stem}${branch}` };
}

export function generatePastLifeBlindTest(bazi: BaziResult, now = new Date()): BlindTestSuite {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const birthYear = parseInt(bazi.birthInfo.solar.split('-')[0], 10) || 1994;
  const dayStem = bazi.dayMaster.stem;
  const dayBranch = bazi.day.branch;
  const monthBranch = bazi.month.branch;
  const fav = bazi.favorableElements;
  const unfav = bazi.unfavorableElements;

  // Scan past years from max(birthYear + 15, currentYear - 14) to currentYear - 1
  const startScan = Math.max(birthYear + 14, currentYear - 14);
  const endScan = currentYear - 1;

  const candidates: BlindPastCard[] = [];

  for (let y = startScan; y <= endScan; y++) {
    const age = y - birthYear;
    if (age < 12) continue;
    const { stem, branch, ganZhi } = yearGanZhi(y);
    const tg = tenGodOf(dayStem, stem);
    const tgEn = TEN_GOD_EN[tg] || tg;
    const stemEl = ELEMENTS_EN[STEM_ELEMENT[stem]];
    const branchEl = ELEMENTS_EN[BRANCH_ELEMENT[branch]];

    const clashesDay = CLASH_PAIRS[branch] === dayBranch;
    const combosDay = COMBO_PAIRS[branch] === dayBranch;
    const clashesMonth = CLASH_PAIRS[branch] === monthBranch;
    const isFavDouble = fav.includes(stemEl) && fav.includes(branchEl);
    const isUnfavDouble = unfav.includes(stemEl) && unfav.includes(branchEl);

    if (clashesDay || combosDay) {
      candidates.push({
        id: `blind-${y}`,
        year: y,
        age,
        ganZhi,
        tenGodZh: tg,
        tenGodEn: tgEn,
        axis: 'relational-shock',
        triggerBadgeZh: clashesDay ? `夫妻宮逢沖（${branch}沖${dayBranch}）` : `夫妻宮暗合（${branch}合${dayBranch}）`,
        triggerBadgeEn: clashesDay ? `Relational Core Clash (${branch}×${dayBranch})` : `Relational Core Fusion (${branch}+${dayBranch})`,
        coldReadZh: clashesDay
          ? `${y}年（${age}歲）：你的日支根基宮被正面沖開。這一年極大概率發生了一次親密關係的劇烈斷裂／重談邊界，或搬離熟悉居所、推翻了原本看似安穩的生活結構。`
          : `${y}年（${age}歲）：日支核心宮被流年緊密合動。一個關鍵人物或一段深度羈絆突然闖入你的私人領地，迫使你重新定義「承諾」與個人空間。`,
        coldReadEn: clashesDay
          ? `In ${y} (age ${age}), your Day Branch anchor took a direct structural hit. You likely lived through an unmistakable relational fracture, a cross-city relocation, or tearing down a safe-on-paper arrangement.`
          : `In ${y} (age ${age}), your relational palace locked into magnetic union — someone entered your orbit fast, or an existing bond demanded a real commitment threshold.`,
        uncutTruthZh: clashesDay
          ? `真話切面：那次震盪表面看是外部變故，實則是你潛意識裡早就受夠了舊模式的窒息感。`
          : `真話切面：那一年你最深的功課，是分清「真正的靈魂共振」與「害怕孤獨時的投射」。`,
        uncutTruthEn: clashesDay
          ? `Uncut truth: What looked like external disruption was actually your own psyche refusing to stay in an outgrown cage.`
          : `Uncut truth: That year tested whether you were choosing genuine alignment or just relief from solitude.`,
        amplitude: clashesDay ? 98 : 84,
      });
    } else if (clashesMonth || tg === '伤官' || tg === '七杀') {
      candidates.push({
        id: `blind-${y}`,
        year: y,
        age,
        ganZhi,
        tenGodZh: tg,
        tenGodEn: tgEn,
        axis: 'career-crucible',
        triggerBadgeZh: clashesMonth ? `提綱逢沖（${branch}沖${monthBranch}）` : `${tg}當頭破局年`,
        triggerBadgeEn: clashesMonth ? `Career Spine Clash (${branch}×${monthBranch})` : `${tgEn} Crucible`,
        coldReadZh: clashesMonth || tg === '伤官'
          ? `${y}年（${age}歲）：你對舊體制、舊頭銜或低效權威的容忍度徹底歸零。不是主動掀桌子換賽道，就是經歷了一次讓你迅速成熟的職場／學業身份重組。`
          : `${y}年（${age}歲）：高壓硬仗之年。外部考核、責任或競爭陡然壓到肩上，逼著你在極短時間內長出硬核骨架。`,
        coldReadEn: clashesMonth || tg === '伤官'
          ? `In ${y} (age ${age}), your tolerance for stale authority hit zero — triggering either a sharp career/academic lane change or outgrowing an old title overnight.`
          : `In ${y} (age ${age}), external pressure compressed hard (${tgEn}) — thrusting you into a high-stakes crucible that forged real authority under fire.`,
        uncutTruthZh: `真話切面：你那年最大的成長，是終於戒掉了「等別人給你發許可證」的幻想。`,
        uncutTruthEn: `Uncut truth: That was the year you stopped waiting for institutional permission to back your own judgment.`,
        amplitude: clashesMonth ? 95 : 83,
      });
    } else if (isFavDouble || isUnfavDouble || tg === '偏财' || tg === '劫财') {
      candidates.push({
        id: `blind-${y}`,
        year: y,
        age,
        ganZhi,
        tenGodZh: tg,
        tenGodEn: tgEn,
        axis: 'expansion-leap',
        triggerBadgeZh: isFavDouble ? `喜用雙透主升年` : `${tg}能量劇震年`,
        triggerBadgeEn: isFavDouble ? `Dual Favorable Tailwind` : `${tgEn} Inflection`,
        coldReadZh: isFavDouble || tg === '偏财'
          ? `${y}年（${age}歲）：視野與資源邊界突然被打開的一年——出現了意料之外的新機會、跨界貴人或一筆關鍵進帳，讓你第一次看清自己的非對稱上限。`
          : `${y}年（${age}歲）：典型的「花錢買教訓／精力大洗牌」之年——一筆計劃外支出、高消耗合作或社交斷捨離，幫你徹底看清了誰才值得深交。`,
        coldReadEn: isFavDouble || tg === '偏财'
          ? `In ${y} (age ${age}), tailwinds converged — opening an unexpected door, windfall, or new arena that permanently raised your ceiling.`
          : `In ${y} (age ${age}), high burn and resource friction forced a ruthless audit of who and what actually deserved your capital and energy.`,
        uncutTruthZh: isFavDouble
          ? `真話切面：順風年最怕把週期紅利誤當成永遠的常態。`
          : `真話切面：那筆損耗不是倒楣，是替你提前買斷了更大的隱患。`,
        uncutTruthEn: isFavDouble
          ? `Uncut truth: That tailwind showed what happens when you stop over-hedging.`
          : `Uncut truth: That costly tuition saved you from a far more expensive entanglement later.`,
        amplitude: isFavDouble ? 91 : 80,
      });
    }
  }

  // Fallback if user is very young (<18) so we always deliver 3 crisp cards
  if (candidates.length < 3) {
    for (let offset = 3; offset >= 1; offset--) {
      const y = currentYear - offset;
      if (candidates.some((c) => c.year === y)) continue;
      const age = Math.max(1, y - birthYear);
      const { stem, branch, ganZhi } = yearGanZhi(y);
      const tg = tenGodOf(dayStem, stem);
      candidates.push({
        id: `blind-${y}`,
        year: y,
        age,
        ganZhi,
        tenGodZh: tg,
        tenGodEn: TEN_GOD_EN[tg] || tg,
        axis: 'career-crucible',
        triggerBadgeZh: `${ganZhi}流年氣機引動`,
        triggerBadgeEn: `${ganZhi} Annual Trigger`,
        coldReadZh: `${y}年（${age}歲）：「${tg}」主事之年，你的內在重心與對外排序經歷了一次明顯的暗中切換。`,
        coldReadEn: `In ${y} (age ${age}), ${TEN_GOD_EN[tg] || tg} reshaped your internal priorities and daily rhythm.`,
        uncutTruthZh: `真話切面：每一次看似被動的調整，都在為下一輪主升期騰出空位。`,
        uncutTruthEn: `Uncut truth: Every quiet recalibration clears runway for the next surge.`,
        amplitude: 70,
      });
    }
  }

  // Pick up to 3 diverse high-amplitude cards sorted chronologically
  const sortedByAmp = [...candidates].sort((a, b) => b.amplitude - a.amplitude);
  const picked: BlindPastCard[] = [];
  const usedAxes = new Set<BlindCardAxis>();
  for (const c of sortedByAmp) {
    if (picked.length < 3 && !usedAxes.has(c.axis)) {
      picked.push(c);
      usedAxes.add(c.axis);
    }
  }
  for (const c of sortedByAmp) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.year === c.year)) picked.push(c);
  }
  picked.sort((a, b) => a.year - b.year);

  // Scan future 6 years for next Peak Surge & next Structural Pivot
  let nextPeak = { year: currentYear + 1, gz: yearGanZhi(currentYear + 1).ganZhi, score: -1 };
  let nextPivot = { year: currentYear + 2, gz: yearGanZhi(currentYear + 2).ganZhi, clash: false };

  for (let y = currentYear; y <= currentYear + 6; y++) {
    const { stem, branch, ganZhi } = yearGanZhi(y);
    const stemEl = ELEMENTS_EN[STEM_ELEMENT[stem]];
    const branchEl = ELEMENTS_EN[BRANCH_ELEMENT[branch]];
    let sc = 55 + (fav.includes(stemEl) ? 18 : 0) + (fav.includes(branchEl) ? 20 : 0) - (unfav.includes(branchEl) ? 14 : 0);
    if (y > currentYear && sc > nextPeak.score) {
      nextPeak = { year: y, gz: ganZhi, score: sc };
    }
    if (y >= currentYear && (CLASH_PAIRS[branch] === dayBranch || CLASH_PAIRS[branch] === monthBranch) && !nextPivot.clash) {
      nextPivot = { year: y, gz: ganZhi, clash: true };
    }
  }

  const monthsUntilPeak = Math.max(2, (nextPeak.year - currentYear) * 12 + (2 - currentMonth));

  return {
    cards: picked,
    futureSingularity: {
      nextPeakYear: nextPeak.year,
      nextPeakGanZhi: nextPeak.gz,
      monthsUntilPeak,
      peakHeadlineZh: `下一輪喜用主升奇點鎖定在 ${nextPeak.year} ${nextPeak.gz}年（距今約 ${monthsUntilPeak} 個月）——現在每一次蓄力都在為那波破局攢籌碼。`,
      peakHeadlineEn: `Your next high-conviction Strike Singularity arrives in ${nextPeak.year} (${nextPeak.gz}, ~${monthsUntilPeak} months out) — position your leverage ahead of the wave.`,
      nextPivotYear: nextPivot.year,
      nextPivotGanZhi: nextPivot.gz,
      pivotHeadlineZh: `${nextPivot.year} ${nextPivot.gz}年將迎來新一輪宮位換檔，提前主動重構的人將吃下全部紅利。`,
      pivotHeadlineEn: `${nextPivot.year} (${nextPivot.gz}) marks your next structural palace reset — proactive architects capture the upside.`,
    },
  };
}
