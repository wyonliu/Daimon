/**
 * Daimon Timing Engine — 择吉生子 / Auspicious Birth-Time Selection
 *
 * This is the highest-moat application of the BaZi engine: given a medically
 * feasible window (a date range + feasible hours, e.g. for a scheduled C-section),
 * it scores the resulting natal chart for every candidate 时辰 and ranks them.
 *
 * A general chatbot cannot do this reliably — it would mis-calculate the pillars
 * and the search. Here every candidate is a real astronomically-computed chart,
 * scored on classical "中和为贵" principles. Getting the time wrong is
 * irreversible, which is exactly why this calculation commands a trust premium.
 *
 * Nothing here predicts certainty — it ranks the relative quality of chart
 * structures, exactly as a human master would when consulted.
 */

import { calculateBazi, BaziResult } from './calculator';
import { Shichen, SHICHEN } from './shichen';
import { BRANCH_ELEMENT, ELEMENTS_EN } from './constants';

// 时辰 data + Shichen type live in ./shichen (engine-free, client-safe).
export type { Shichen };
export { SHICHEN };

// ==================== Types ====================

export interface BirthInput {
  year: number;
  month: number;
  day: number;
  hour?: number;
  gender?: 'male' | 'female';
}

export interface ChartQuality {
  total: number; // 0-100 overall structural quality
  breakdown: {
    balance: number;     // 五行平衡
    dayMaster: number;   // 日主中和
    pattern: number;     // 格局
    nobleStars: number;  // 神煞吉凶
    harmony: number;     // 地支无冲刑
    useGod: number;      // 用神到位度
    luck?: number;       // 早运顺逆（首三柱大运与喜用契合度；细评轮才有）
    parents?: number;    // 与父母合婚 (only if parents provided)
  };
  highlights: string[];  // auspicious reasons (Chinese)
  cautions: string[];    // cautionary reasons (Chinese)
}

export interface RankedBirthTime {
  date: string;          // YYYY-MM-DD
  shichen: Shichen;
  ganZhi: { year: string; month: string; day: string; hour: string };
  dayMaster: string;     // e.g. "甲" + element
  dayMasterEn: string;
  quality: ChartQuality;
  bazi: BaziResult;
}

export interface TimingOptions {
  startDate: string;            // YYYY-MM-DD
  endDate: string;              // YYYY-MM-DD inclusive
  allowedHours?: number[];      // feasible clock hours (0-23); default = all
  gender?: 'male' | 'female';   // baby's gender (affects luck-pillar direction)
  parents?: BirthInput[];       // optional: score harmony with parents
  longitude?: number;           // optional: birthplace longitude for 真太阳时 correction
  tzMeridian?: number;          // birthplace timezone standard meridian (default 120°E)
  topN?: number;                // how many ranked results to return (default 8)
}

// ==================== Chart Quality Scoring ====================

const AUSPICIOUS_STAR_WEIGHT: Record<string, number> = {
  '天乙贵人': 18,
  '天德贵人': 12,
  '月德贵人': 10,
  '文昌': 10,
  '将星': 9,
};

// Patterns of the "four noble uses" (财官印食) are the cleanest; others need control.
const PATTERN_SCORE: Record<string, number> = {
  '正官格': 92, '正财格': 90, '正印格': 90, '食神格': 88,
  '偏财格': 82, '偏印格': 78, '建禄格': 76,
  '七杀格': 72, '伤官格': 68, '羊刃格': 60,
};

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

/**
 * Score the early-life luck pillars (首三柱大运) against the chart's 喜用/忌神.
 * A structurally fine chart whose first three luck pillars all run through
 * unfavorable ground is classically read as "命好运背" — 择日 must weigh both.
 * Requires daYun to be computed (skipLuck=false, hour known).
 */
export function scoreEarlyLuck(bazi: BaziResult): { score: number; note?: string } {
  if (bazi.daYun.length === 0) return { score: 60 };
  const fav = bazi.favorableElements;
  const unfav = bazi.unfavorableElements;
  if (fav.length === 0) return { score: 60 };

  let net = 0;
  const first = bazi.daYun.slice(0, 3).filter(d => d.ganZhi);
  for (const d of first) {
    const stemEl = d.elementEn;
    const branchEl = ELEMENTS_EN[BRANCH_ELEMENT[d.branch]];
    if (fav.includes(stemEl)) net += 5;
    if (fav.includes(branchEl)) net += 5;
    if (unfav.includes(stemEl)) net -= 5;
    if (unfav.includes(branchEl)) net -= 5;
  }
  const score = clamp(60 + net * 2);
  let note: string | undefined;
  if (net >= 18) note = '首三运皆行喜用之地，早运顺遂';
  else if (net <= -12) note = '早运背逆喜用，童年少年需多护持';
  return { score, note };
}

/**
 * Score a single natal chart's structural quality on classical principles.
 * Optionally factor in harmony with the parents' charts, and the early-luck
 * assessment (细评轮, when daYun has been computed).
 */
export function scoreChart(
  bazi: BaziResult,
  parentBazis?: BaziResult[],
  luck?: { score: number; note?: string },
): ChartQuality {
  const highlights: string[] = [];
  const cautions: string[] = [];

  // --- 1. Five Elements balance (五行平衡) ---
  const missing = bazi.fiveElements.filter(e => e.percentage === 0);
  const maxEl = bazi.fiveElements.reduce((a, b) => (b.percentage > a.percentage ? b : a));
  let balance: number;
  if (bazi.isFollow) {
    // 从格 / 专旺: concentration is the structure's virtue, not a flaw — do not
    // penalise it for being unbalanced the way a normal chart would be.
    balance = 86;
    highlights.push('从格成局，一气专旺');
  } else {
    balance = 100;
    balance -= missing.length * 20;
    if (maxEl.percentage > 40) balance -= (maxEl.percentage - 40) * 1.3;
    if (maxEl.percentage > 55) balance -= 10;
    balance = clamp(balance);
    if (missing.length === 0 && maxEl.percentage <= 35) highlights.push('五行流通，无缺无偏');
    for (const m of missing) cautions.push(`五行缺${m.element}`);
    if (maxEl.percentage > 50) cautions.push(`${maxEl.element}过旺（${maxEl.percentage}%）`);
  }

  // --- 2. Day Master moderation (日主中和) ---
  let dayMaster: number;
  if (bazi.isFollow) { dayMaster = 85; } // 从格不以弱论
  else if (bazi.dayMasterStrength === 'balanced') { dayMaster = 100; highlights.push('日主中和，承财官有力'); }
  else if (bazi.dayMasterStrength === 'strong') { dayMaster = 82; }
  else { dayMaster = 55; cautions.push('日主偏弱，需印比扶助'); }

  // --- 3. Chart pattern (格局) ---
  const pattern = PATTERN_SCORE[bazi.chartPattern.name] ?? 72;
  if (pattern >= 88) highlights.push(`${bazi.chartPattern.name}，格局清纯`);
  if (bazi.chartPattern.name === '羊刃格') cautions.push('羊刃格，刚烈需制化');

  // --- 4. Noble / inauspicious stars (神煞) ---
  let nobleStars = 55;
  for (const s of bazi.shenSha) {
    if (AUSPICIOUS_STAR_WEIGHT[s.name]) {
      nobleStars += AUSPICIOUS_STAR_WEIGHT[s.name];
      highlights.push(`${s.name}${s.pillar ? `（${s.pillar}）` : ''}`);
    }
    if (s.name === '羊刃' && s.type === 'inauspicious') {
      nobleStars -= 12;
      if (!cautions.includes('羊刃格，刚烈需制化')) cautions.push('带羊刃，性烈防冲动');
    }
  }
  nobleStars = clamp(nobleStars);

  // --- 5. Branch cleanliness (地支无冲刑害) + 空亡 ---
  let harmony = 88;
  for (const bi of bazi.branchInteractions) {
    if (bi.type === 'clash') { harmony -= 16; cautions.push(`${bi.pillars.join('')}相冲（${bi.branches.join('')}）`); }
    else if (bi.type === 'punishment') { harmony -= 14; cautions.push(`${bi.branches.join('')}相刑`); }
    else if (bi.type === 'harm') { harmony -= 8; }
    else if (bi.type === 'combination') { harmony += 6; }
  }
  if (bazi.kongWang.affectedPillars.length > 0) {
    harmony -= bazi.kongWang.affectedPillars.length * 5;
  }
  harmony = clamp(harmony);

  // --- 用神到位度 (are the chart's own use-gods actually present and strong?) ---
  // The heart of 择日: a structurally pretty chart that lacks the very element it
  // needs is not a good chart for this child. Reward the favorable elements being
  // present and strong; penalise when a use-god is missing entirely.
  let useGod = 60;
  const favEls = bazi.favorableElements;
  if (favEls.length > 0) {
    const favPcts = favEls.map(f => bazi.fiveElements.find(e => e.elementEn === f)?.percentage ?? 0);
    const avgFav = favPcts.reduce((a, b) => a + b, 0) / favPcts.length;
    useGod = clamp(42 + avgFav * 2.2);
    if (favPcts.some(p => p === 0)) { useGod = clamp(useGod - 22); cautions.push('用神不现，力弱'); }
    else if (avgFav >= 18) highlights.push('用神到位有力');
  }

  // --- 6. Harmony with parents (optional, 与父母合婚) ---
  let parents: number | undefined;
  if (parentBazis && parentBazis.length > 0) {
    const babyBranches = [bazi.year.branch, bazi.month.branch, bazi.day.branch, bazi.hour.branch];
    let net = 0;
    for (const pb of parentBazis) {
      const pBranches = [pb.year.branch, pb.month.branch, pb.day.branch, pb.hour.branch];
      for (const a of babyBranches) {
        for (const b of pBranches) {
          if (isCombo(a, b)) net += 1;
          else if (isClash(a, b)) net -= 1;
        }
      }
    }
    parents = clamp(70 + net * 5);
    if (parents >= 82) highlights.push('与父母命合多冲少');
    if (parents <= 55) cautions.push('与父母略有刑冲');
  }

  // --- Weighted total (用神到位 & 五行平衡 lead; 神煞 is only a reference layer) ---
  // 细评轮加入早运维度：命与运并论，权重自其余维度等比例让出。
  let total: number;
  if (luck !== undefined) {
    if (luck.note) {
      if (luck.score >= 72) highlights.push(luck.note);
      else if (luck.score <= 46) cautions.push(luck.note);
    }
    if (parents !== undefined) {
      total =
        balance * 0.155 + dayMaster * 0.125 + pattern * 0.105 +
        nobleStars * 0.09 + harmony * 0.14 + useGod * 0.16 +
        luck.score * 0.11 + parents * 0.115;
    } else {
      total =
        balance * 0.18 + dayMaster * 0.145 + pattern * 0.125 +
        nobleStars * 0.105 + harmony * 0.16 + useGod * 0.175 +
        luck.score * 0.11;
    }
  } else if (parents !== undefined) {
    total =
      balance * 0.175 + dayMaster * 0.14 + pattern * 0.12 +
      nobleStars * 0.10 + harmony * 0.155 + useGod * 0.18 + parents * 0.13;
  } else {
    total =
      balance * 0.20 + dayMaster * 0.16 + pattern * 0.14 +
      nobleStars * 0.12 + harmony * 0.18 + useGod * 0.20;
  }

  return {
    total: Math.round(clamp(total)),
    breakdown: { balance: Math.round(balance), dayMaster: Math.round(dayMaster), pattern, nobleStars: Math.round(nobleStars), harmony: Math.round(harmony), useGod: Math.round(useGod), ...(luck !== undefined ? { luck: Math.round(luck.score) } : {}), ...(parents !== undefined ? { parents: Math.round(parents) } : {}) },
    highlights: dedupe(highlights),
    cautions: dedupe(cautions),
  };
}

// ==================== Search ====================

/**
 * Rank candidate birth times within the feasible window by chart quality.
 *
 * Two-pass search: the first pass scores every candidate without luck pillars
 * (the heaviest computation); only the shortlist gets a full recalculation
 * with 大运, so early-luck alignment (命与运并论) refines the final ranking
 * without paying the luck-pillar cost on hundreds of charts.
 */
export function searchAuspiciousBirthTimes(opts: TimingOptions): RankedBirthTime[] {
  const gender = opts.gender ?? 'male';
  const topN = opts.topN ?? 8;

  const parentBazis = (opts.parents ?? []).map(p =>
    calculateBazi(p.year, p.month, p.day, p.hour ?? 12, p.gender ?? 'male', { skipLuck: true })
  );

  // Feasible 时辰 by allowed clock hours
  const allowed = opts.allowedHours && opts.allowedHours.length > 0
    ? SHICHEN.filter(sc => hourInSpan(opts.allowedHours!, sc))
    : SHICHEN;

  const days = enumerateDays(opts.startDate, opts.endDate, 90);

  // ---- Pass 1: coarse structural scoring (no luck pillars) ----
  const coarse: RankedBirthTime[] = [];
  for (const d of days) {
    for (const sc of allowed) {
      const bazi = calculateBazi(d.y, d.m, d.d, sc.hour, gender, { skipLuck: true, longitude: opts.longitude, tzMeridian: opts.tzMeridian });
      const quality = scoreChart(bazi, parentBazis.length ? parentBazis : undefined);
      coarse.push({
        date: `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`,
        shichen: sc,
        ganZhi: {
          year: `${bazi.year.stem}${bazi.year.branch}`,
          month: `${bazi.month.stem}${bazi.month.branch}`,
          day: `${bazi.day.stem}${bazi.day.branch}`,
          hour: `${bazi.hour.stem}${bazi.hour.branch}`,
        },
        dayMaster: `${bazi.dayMaster.stem}（${bazi.dayMaster.element}）`,
        dayMasterEn: `${bazi.dayMaster.stem} ${bazi.dayMaster.elementEn}`,
        quality,
        bazi,
      });
    }
  }
  coarse.sort((a, b) => b.quality.total - a.quality.total);

  // ---- Pass 2: shortlist re-scored with early luck pillars ----
  const shortlist = coarse.slice(0, Math.max(topN * 3, 24));
  const refined = shortlist.map(r => {
    const [y, m, d] = r.date.split('-').map(Number);
    const full = calculateBazi(y, m, d, r.shichen.hour, gender, { skipLuck: false, longitude: opts.longitude, tzMeridian: opts.tzMeridian });
    const luck = scoreEarlyLuck(full);
    const quality = scoreChart(full, parentBazis.length ? parentBazis : undefined, luck);
    return { ...r, bazi: full, quality };
  });

  refined.sort((a, b) => b.quality.total - a.quality.total);
  return refined.slice(0, topN);
}

/** Compact text export of the ranked results for the AI report layer. */
export function timingResultsToText(results: RankedBirthTime[], opts: TimingOptions): string {
  const lines: string[] = [];
  lines.push('=== 择吉生子 · Auspicious Birth-Time Ranking ===');
  lines.push(`Window: ${opts.startDate} → ${opts.endDate}${opts.allowedHours?.length ? ` | feasible hours: ${opts.allowedHours.join(',')}` : ''}`);
  lines.push(`Baby gender: ${opts.gender ?? 'unspecified'} | Parents provided: ${opts.parents?.length ?? 0}`);
  lines.push('');
  results.forEach((r, i) => {
    lines.push(`#${i + 1} — ${r.date} ${r.shichen.name} (${r.shichen.span[0]}:00–${r.shichen.span[1]}:00) — Quality ${r.quality.total}/100`);
    lines.push(`   Pillars: ${r.ganZhi.year} ${r.ganZhi.month} ${r.ganZhi.day} ${r.ganZhi.hour} | Day Master: ${r.dayMaster}`);
    lines.push(`   Pattern: ${r.bazi.chartPattern.name} | Strength: ${r.bazi.dayMasterStrength}`);
    const b = r.quality.breakdown;
    lines.push(`   Scores — 平衡 ${b.balance} · 日主 ${b.dayMaster} · 格局 ${b.pattern} · 用神 ${b.useGod} · 神煞 ${b.nobleStars} · 和谐 ${b.harmony}${b.luck !== undefined ? ` · 早运 ${b.luck}` : ''}${b.parents !== undefined ? ` · 父母 ${b.parents}` : ''}`);
    if (r.quality.highlights.length) lines.push(`   吉: ${r.quality.highlights.join('、')}`);
    if (r.quality.cautions.length) lines.push(`   忌: ${r.quality.cautions.join('、')}`);
    lines.push('');
  });
  return lines.join('\n');
}

// ==================== Helpers ====================

const COMBOS = new Set(['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未']);
const CLASHES = new Set(['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥']);

function pairKey(a: string, b: string): string {
  return [a, b].sort().join('');
}
function isCombo(a: string, b: string): boolean {
  const k = pairKey(a, b);
  // COMBOS stored unsorted; normalize by checking both orders
  return COMBOS.has(a + b) || COMBOS.has(b + a) || COMBOS.has(k);
}
function isClash(a: string, b: string): boolean {
  return CLASHES.has(a + b) || CLASHES.has(b + a) || CLASHES.has(pairKey(a, b));
}

function hourInSpan(allowedHours: number[], sc: Shichen): boolean {
  const [s, e] = sc.span;
  const hours: number[] = [];
  if (s <= e) { for (let h = s; h < e; h++) hours.push(h); }
  else { for (let h = s; h < 24; h++) hours.push(h); for (let h = 0; h < e; h++) hours.push(h); }
  return hours.some(h => allowedHours.includes(h));
}

function enumerateDays(start: string, end: string, maxDays: number): { y: number; m: number; d: number }[] {
  const [sy, sm, sd] = start.split('-').map(Number);
  const [ey, em, ed] = end.split('-').map(Number);
  const out: { y: number; m: number; d: number }[] = [];
  const cur = new Date(sy, sm - 1, sd);
  const last = new Date(ey, em - 1, ed);
  let guard = 0;
  while (cur.getTime() <= last.getTime() && guard < maxDays) {
    out.push({ y: cur.getFullYear(), m: cur.getMonth() + 1, d: cur.getDate() });
    cur.setDate(cur.getDate() + 1);
    guard += 1;
  }
  return out;
}

function dedupe(xs: string[]): string[] {
  return Array.from(new Set(xs));
}
