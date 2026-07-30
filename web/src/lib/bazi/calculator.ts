/**
 * Daimon BaZi Engine — Powered by lunar-javascript for astronomical precision
 * Provides Four Pillars, Ten Gods, Five Elements, DaYun (Luck Pillars), LiuNian (Annual Fortune)
 */

// @ts-expect-error - lunar-javascript doesn't have type declarations
import { Solar } from 'lunar-javascript';

import {
  FIVE_ELEMENTS, ELEMENTS_EN, ELEMENTS_COLOR, ELEMENTS_EMOJI,
  STEM_ELEMENT, STEM_POLARITY, BRANCH_ELEMENT, BRANCH_HIDDEN_STEMS,
  HEAVENLY_STEMS, EARTHLY_BRANCHES,
  STEMS_PINYIN, BRANCHES_PINYIN, STEMS_EN,
  BRANCHES_ANIMAL, BRANCHES_ANIMAL_CN,
  TEN_GODS_EN, TEN_GODS_MEANING,
  NAYIN_EN,
} from './constants';

import {
  analyzeShenSha, analyzeKongWang, analyzeChartPattern, assessShenShaPlacement,
  ShenSha, KongWang, ChartPattern,
} from './shensha';

import { analyzeGeJu, patternSourceLabel } from './geju';

// ==================== Types ====================

export interface Pillar {
  stem: string;
  branch: string;
  stemPinyin: string;
  branchPinyin: string;
  stemElement: string;
  stemElementEn: string;
  branchElement: string;
  branchElementEn: string;
  stemPolarity: 'yang' | 'yin';
  animal: string;
  animalCn: string;
  nayin: string;
  nayinEn: string;
  hiddenStems: string[];
  tenGod: string;
  tenGodEn: string;
  tenGodMeaning: string;
  tenGodZhi: string[];   // Ten Gods for hidden stems in branch
}

export interface ElementCount {
  element: string;
  elementEn: string;
  color: string;
  emoji: string;
  count: number;
  percentage: number;
}

export interface DaYunPillar {
  ganZhi: string;
  stem: string;
  branch: string;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  element: string;
  elementEn: string;
  isCurrent: boolean;
}

export interface LiuNianInfo {
  year: number;
  ganZhi: string;
  age: number;
  isCurrent: boolean;
}

export interface BaziResult {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar;
  hourKnown: boolean;
  dayMaster: {
    stem: string;
    element: string;
    elementEn: string;
    polarity: 'yang' | 'yin';
    description: string;
  };
  fiveElements: ElementCount[];
  dayMasterStrength: 'strong' | 'weak' | 'balanced';
  isFollow: boolean;
  strengthAnalysis: string;
  favorableElements: string[];
  unfavorableElements: string[];
  daYun: DaYunPillar[];
  currentDaYun: DaYunPillar | null;
  liuNian: LiuNianInfo[];
  birthInfo: {
    solar: string;
    clockTime: string;
    calculatedTime: string;
    lunar: string;
    lunarCn: string;
    animal: string;
    animalCn: string;
  };
  calculation: CalculationAudit;
  branchInteractions: BranchInteraction[];
  shenSha: ShenSha[];
  kongWang: KongWang;
  chartPattern: ChartPattern;
}

export type TimeBasis = 'standard' | 'true-solar';

export interface CalculateBaziOptions {
  skipLuck?: boolean;
  minute?: number;
  longitude?: number;
  tzMeridian?: number;
  timeZone?: string;
  timeBasis?: TimeBasis;
  dayBoundarySect?: 1 | 2;
}

export interface CalculationAudit {
  engine: 'lunar-javascript';
  engineVersion: '1.7.7';
  methodVersion: 'daimon-bazi-2.0';
  inputClockTime: string;
  calculatedTime: string;
  timeBasis: TimeBasis;
  longitude: number | null;
  timezoneMeridian: number | null;
  timeZone: string | null;
  clockUtcOffsetMinutes: number | null;
  civilTimeAdjustmentMinutes: number;
  longitudeCorrectionMinutes: number;
  equationOfTimeMinutes: number;
  totalCorrectionMinutes: number;
  dayBoundarySect: 1 | 2;
  minutesToShichenBoundary: number | null;
  boundaryWarning: boolean;
  interpretationBoundary: string;
}

export interface BranchInteraction {
  type: 'clash' | 'combination' | 'harm' | 'punishment';
  typeCn: string;
  branches: string[];
  pillars: string[];
  description: string;
}

// ==================== Day Master Descriptions ====================

const DAY_MASTER_DESC: Record<string, string> = {
  '甲': '甲木是十神与五行映射的计算基准，不等于人格结论。',
  '乙': '乙木是十神与五行映射的计算基准，不等于人格结论。',
  '丙': '丙火是十神与五行映射的计算基准，不等于人格结论。',
  '丁': '丁火是十神与五行映射的计算基准，不等于人格结论。',
  '戊': '戊土是十神与五行映射的计算基准，不等于人格结论。',
  '己': '己土是十神与五行映射的计算基准，不等于人格结论。',
  '庚': '庚金是十神与五行映射的计算基准，不等于人格结论。',
  '辛': '辛金是十神与五行映射的计算基准，不等于人格结论。',
  '壬': '壬水是十神与五行映射的计算基准，不等于人格结论。',
  '癸': '癸水是十神与五行映射的计算基准，不等于人格结论。',
};

// ==================== Branch Interactions ====================

const BRANCH_CLASHES: Record<string, string> = {
  '子午': '子午冲', '午子': '子午冲',
  '丑未': '丑未冲', '未丑': '丑未冲',
  '寅申': '寅申冲', '申寅': '寅申冲',
  '卯酉': '卯酉冲', '酉卯': '卯酉冲',
  '辰戌': '辰戌冲', '戌辰': '辰戌冲',
  '巳亥': '巳亥冲', '亥巳': '巳亥冲',
};

const BRANCH_COMBOS: Record<string, string> = {
  '子丑': '子丑合化土', '丑子': '子丑合化土',
  '寅亥': '寅亥合化木', '亥寅': '寅亥合化木',
  '卯戌': '卯戌合化火', '戌卯': '卯戌合化火',
  '辰酉': '辰酉合化金', '酉辰': '辰酉合化金',
  '巳申': '巳申合化水', '申巳': '巳申合化水',
  '午未': '午未合化土', '未午': '午未合化土',
};

const BRANCH_HARMS: Record<string, string> = {
  '子未': '子未害', '未子': '子未害',
  '丑午': '丑午害', '午丑': '丑午害',
  '寅巳': '寅巳害', '巳寅': '寅巳害',
  '卯辰': '卯辰害', '辰卯': '卯辰害',
  '申亥': '申亥害', '亥申': '申亥害',
  '酉戌': '酉戌害', '戌酉': '酉戌害',
};

function findBranchInteractions(pillars: { branch: string; label: string }[]): BranchInteraction[] {
  const interactions: BranchInteraction[] = [];
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const key = pillars[i].branch + pillars[j].branch;
      if (BRANCH_CLASHES[key]) {
        interactions.push({
          type: 'clash', typeCn: '冲',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_CLASHES[key]} — Tension and conflict between ${pillars[i].label} and ${pillars[j].label} pillars. A dynamic force that demands resolution.`,
        });
      }
      if (BRANCH_COMBOS[key]) {
        interactions.push({
          type: 'combination', typeCn: '合',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_COMBOS[key]} — Harmony and attraction between ${pillars[i].label} and ${pillars[j].label} pillars. Energies merge and transform.`,
        });
      }
      if (BRANCH_HARMS[key]) {
        interactions.push({
          type: 'harm', typeCn: '害',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_HARMS[key]} — Hidden friction between ${pillars[i].label} and ${pillars[j].label} pillars. Subtle undermining energy.`,
        });
      }
    }
  }

  // 三合局 / 三会方 — three-branch combinations, stronger than pairwise 六合.
  const TRIPLES: { set: string[]; name: string; cn: '三合' | '三会' }[] = [
    { set: ['申', '子', '辰'], name: '申子辰三合水局', cn: '三合' },
    { set: ['亥', '卯', '未'], name: '亥卯未三合木局', cn: '三合' },
    { set: ['寅', '午', '戌'], name: '寅午戌三合火局', cn: '三合' },
    { set: ['巳', '酉', '丑'], name: '巳酉丑三合金局', cn: '三合' },
    { set: ['寅', '卯', '辰'], name: '寅卯辰三会东方木', cn: '三会' },
    { set: ['巳', '午', '未'], name: '巳午未三会南方火', cn: '三会' },
    { set: ['申', '酉', '戌'], name: '申酉戌三会西方金', cn: '三会' },
    { set: ['亥', '子', '丑'], name: '亥子丑三会北方水', cn: '三会' },
  ];
  for (const g of TRIPLES) {
    if (g.set.every(b => pillars.some(p => p.branch === b))) {
      const labels = Array.from(new Set(g.set.flatMap(b => pillars.filter(p => p.branch === b).map(p => p.label))));
      interactions.push({
        type: 'combination', typeCn: g.cn,
        branches: g.set,
        pillars: labels,
        description: `${g.name} — a powerful elemental concentration; these branches merge into a dominant force in the chart.`,
      });
    }
  }

  return interactions;
}

// ==================== Helper Functions ====================

function getStemIdx(stem: string): number { return (HEAVENLY_STEMS as readonly string[]).indexOf(stem); }
function getBranchIdx(branch: string): number { return (EARTHLY_BRANCHES as readonly string[]).indexOf(branch); }

function getTenGodEn(cnName: string): string {
  const cnToEn: Record<string, string> = {
    '比肩': 'Companion', '劫财': 'Rob Wealth', '食神': 'Eating God', '伤官': 'Hurting Officer',
    '偏财': 'Indirect Wealth', '正财': 'Direct Wealth', '七杀': 'Seven Killings', '正官': 'Direct Officer',
    '偏印': 'Indirect Resource', '正印': 'Direct Resource',
  };
  return cnToEn[cnName] || cnName;
}

function buildPillar(
  stem: string, branch: string, nayin: string,
  tenGodGan: string, tenGodZhi: string[],
  hiddenStems: string[]
): Pillar {
  const si = getStemIdx(stem);
  const bi = getBranchIdx(branch);
  return {
    stem, branch,
    stemPinyin: STEMS_PINYIN[si] || '',
    branchPinyin: BRANCHES_PINYIN[bi] || '',
    stemElement: FIVE_ELEMENTS[STEM_ELEMENT[stem]] || '',
    stemElementEn: ELEMENTS_EN[STEM_ELEMENT[stem]] || '',
    branchElement: FIVE_ELEMENTS[BRANCH_ELEMENT[branch]] || '',
    branchElementEn: ELEMENTS_EN[BRANCH_ELEMENT[branch]] || '',
    stemPolarity: STEM_POLARITY[stem] || 'yang',
    animal: BRANCHES_ANIMAL[bi] || '',
    animalCn: BRANCHES_ANIMAL_CN[bi] || '',
    nayin,
    nayinEn: NAYIN_EN[nayin] || '',
    hiddenStems,
    tenGod: tenGodGan,
    tenGodEn: getTenGodEn(tenGodGan),
    tenGodMeaning: TEN_GODS_MEANING[tenGodGan] || '',
    tenGodZhi: tenGodZhi.map(t => getTenGodEn(t)),
  };
}

// Five Elements counting — position-aware (月令司权: the month branch commands the
// most weight, the day branch next), so the distribution reflects seasonal strength
// rather than treating all four pillars equally.
function calculateElements(pillars: Pillar[]): ElementCount[] {
  const counts = [0, 0, 0, 0, 0];
  const posW = [1.0, 1.8, 1.25, 0.9]; // year, month, day, hour
  pillars.forEach((p, idx) => {
    const w = posW[idx] ?? 1;
    counts[STEM_ELEMENT[p.stem]] += 2;
    counts[BRANCH_ELEMENT[p.branch]] += 1.5 * w;
    for (let i = 0; i < p.hiddenStems.length; i++) {
      counts[STEM_ELEMENT[p.hiddenStems[i]]] += (i === 0 ? 1 : 0.5) * w;
    }
  });
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  return counts.map((count, i) => ({
    element: FIVE_ELEMENTS[i],
    elementEn: ELEMENTS_EN[i],
    color: ELEMENTS_COLOR[i],
    emoji: ELEMENTS_EMOJI[i],
    count: Math.round(count * 10) / 10,
    percentage: Math.round((count / total) * 100),
  }));
}

// 调候用神 (climate use-god, 《穷通宝鉴》 essence) — only the cases where climate
// overrides plain 扶抑: winter Fire/Water masters need warmth, summer Wood/Earth/Metal
// need moisture, 金水伤官 in winter needs Fire. Maps Day Stem → Month Branch → element.
const TIAOHOU: Record<string, Record<string, string>> = {
  '丙': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
  '丁': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
  '甲': { '巳': 'Water', '午': 'Water', '未': 'Water' },
  '乙': { '巳': 'Water', '午': 'Water', '未': 'Water' },
  '戊': { '巳': 'Water', '午': 'Water', '未': 'Water' },
  '己': { '巳': 'Water', '午': 'Water', '未': 'Water' },
  '庚': { '巳': 'Water', '午': 'Water', '亥': 'Fire', '子': 'Fire' },
  '辛': { '巳': 'Water', '午': 'Water', '亥': 'Fire', '子': 'Fire' },
  '壬': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
  '癸': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
};

const EL_CN_SHORT: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

// Day Master strength via 扶抑 (% support) corrected by 得令 (month command), then
// 喜用神 chosen by 扶抑 and overridden by 调候 where climate demands it.
function analyzeDayMasterStrength(
  dayElement: number, dayStem: string, monthBranch: string, elements: ElementCount[]
) {
  const sealIdx = ((dayElement - 1) + 5) % 5;   // 印 (produces day master)
  const outputIdx = (dayElement + 1) % 5;        // 食伤 (day master produces)
  const el = ELEMENTS_EN[dayElement];
  const sealEn = ELEMENTS_EN[sealIdx];
  const drain = ELEMENTS_EN[outputIdx];
  const control = ELEMENTS_EN[(dayElement + 2) % 5];

  // Base 扶抑 support + 得令 (the heaviest classical factor, previously ignored).
  let support = elements[dayElement].percentage + elements[sealIdx].percentage;
  const monthMain = STEM_ELEMENT[(BRANCH_HIDDEN_STEMS[monthBranch] || [])[0]];
  let deLing: string;
  if (monthMain === dayElement) { support += 12; deLing = 'commands the month (禄刃)'; }
  else if (monthMain === sealIdx) { support += 8; deLing = 'resourced by the month (印)'; }
  else if (monthMain === outputIdx) { support -= 8; deLing = 'drained by the month (食伤)'; }
  else { support -= 10; deLing = 'unsupported by the month (失令)'; }
  const supp = Math.round(support);

  let strength: 'strong' | 'weak' | 'balanced';
  let analysis: string;
  let favorable: string[];
  let unfavorable: string[];
  let isFollow = false;

  const selfPct = elements[dayElement].percentage;
  const sealPct = elements[sealIdx].percentage;
  const dominant = [...elements].sort((a, b) => b.percentage - a.percentage)[0];

  // 从格 (Follow structure): a rootless, unsupported day master overwhelmed by one
  // force prospers by yielding to the dominant element; resource and peers become
  // 忌神 that would break the follow.
  if (support < 14 && selfPct < 10 && sealPct < 10 && dominant.percentage >= 45) {
    isFollow = true;
    strength = 'weak';
    const domIdx = (ELEMENTS_EN as readonly string[]).indexOf(dominant.elementEn);
    const flowsTo = ELEMENTS_EN[(domIdx + 1) % 5];
    favorable = dominant.elementEn === flowsTo ? [dominant.elementEn] : [dominant.elementEn, flowsTo];
    unfavorable = [el, sealEn];
    analysis = `Day Master ${el} is rootless and overwhelmed — a Follow (从) structure that prospers by yielding to the dominant ${dominant.elementEn}; resource and peers (${sealEn}, ${el}) would break it. Support ${supp}.`;
    return { strength, analysis, favorable, unfavorable, isFollow };
  }

  if (support >= 50) {
    strength = 'strong';
    favorable = [drain, control];
    unfavorable = [el, sealEn];
    analysis = `Day Master ${el} is strong — ${deLing}; support ${supp}. A strong chart benefits from expression (${drain}) and discipline (${control}).`;
  } else if (support <= 30) {
    strength = 'weak';
    favorable = [el, sealEn];
    unfavorable = [drain, control];
    analysis = `Day Master ${el} is weak — ${deLing}; support ${supp}. Needs resource and peers (${sealEn}, ${el}) to strengthen.`;
  } else {
    strength = 'balanced';
    // A balanced chart is rounded out by supplementing its weakest elements.
    favorable = [...elements].sort((a, b) => a.percentage - b.percentage).slice(0, 2).map(e => e.elementEn);
    unfavorable = [];
    analysis = `Day Master ${el} is balanced — ${deLing}; support ${supp}. A versatile chart that favors flow and rounding out what is scarce.`;
  }

  // 调候 override: when climate demands it, the climate element leads the use-gods.
  const tiao = TIAOHOU[dayStem]?.[monthBranch];
  if (tiao) {
    unfavorable = unfavorable.filter(e => e !== tiao);
    favorable = [tiao, ...favorable.filter(e => e !== tiao)];
    analysis += ` Climate use-god: ${EL_CN_SHORT[tiao]}/${tiao} (born in ${monthBranch} month).`;
  }

  return { strength, analysis, favorable, unfavorable, isFollow };
}

// ==================== Main Calculator ====================

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatDateTime(year: number, month: number, day: number, hour: number, minute: number): string {
  return `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(minute)}`;
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function dayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - start) / 86_400_000) + 1;
}

/**
 * NOAA fractional-year approximation for the equation of time. The returned
 * value is apparent solar time minus mean solar time, in minutes.
 */
export function equationOfTimeMinutes(year: number, month: number, day: number, hour = 12): number {
  const days = isLeapYear(year) ? 366 : 365;
  const gamma = (2 * Math.PI / days) * (dayOfYear(year, month, day) - 1 + (hour - 12) / 24);
  return 229.18 * (
    0.000075
    + 0.001868 * Math.cos(gamma)
    - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma)
    - 0.040849 * Math.sin(2 * gamma)
  );
}

function distanceToShichenBoundary(hour: number, minute: number): number {
  const value = hour * 60 + minute;
  const boundaries = Array.from({ length: 12 }, (_, index) => (index * 2 + 1) * 60);
  return Math.min(...boundaries.map((boundary) => {
    const direct = Math.abs(value - boundary);
    return Math.min(direct, 1440 - direct);
  }));
}

/** Resolve the historical UTC offset for a recorded local wall time. */
export function historicalUtcOffsetMinutes(
  timeZone: string,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): number | null {
  try {
    const targetWallTime = Date.UTC(year, month - 1, day, hour, minute, 0);
    let guess = targetWallTime;
    let offset = 0;
    for (let iteration = 0; iteration < 2; iteration++) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(new Date(guess));
      const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
      const asUtc = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), Number(values.hour), Number(values.minute), Number(values.second));
      offset = Math.round((asUtc - guess) / 60_000);
      guess = targetWallTime - offset * 60_000;
    }
    return offset;
  } catch {
    return null;
  }
}

export function calculateBazi(
  year: number, month: number, day: number,
  hour: number | null = 12, gender: 'male' | 'female' = 'male',
  opts?: CalculateBaziOptions
): BaziResult {
  const inputYear = year;
  const inputMonth = month;
  const inputDay = day;
  const hourKnown = hour !== null;
  hour = hour ?? 12;
  const inputHour = hour;
  const inputMinute = hourKnown && Number.isInteger(opts?.minute) ? Math.min(59, Math.max(0, opts!.minute!)) : 0;
  let minute = inputMinute;
  const hasLongitude = hourKnown && opts?.longitude !== undefined && Number.isFinite(opts.longitude);
  // Respect the recorded clock time by default. True-solar conversion is an
  // explicit school choice and must never be inferred merely from a city.
  const timeBasis: TimeBasis = opts?.timeBasis ?? 'standard';
  let longitudeCorrection = 0;
  let equationCorrection = 0;
  let civilTimeAdjustment = 0;
  let clockUtcOffset: number | null = null;
  let totalCorrection = 0;
  const standardMeridian = opts?.tzMeridian ?? 120;
  if (hourKnown && timeBasis === 'true-solar' && opts?.timeZone) {
    clockUtcOffset = historicalUtcOffsetMinutes(opts.timeZone, year, month, day, hour, minute);
    if (clockUtcOffset !== null) {
      civilTimeAdjustment = standardMeridian * 4 - clockUtcOffset;
    }
  }
  if (hourKnown && timeBasis === 'true-solar' && (civilTimeAdjustment !== 0 || hasLongitude)) {
    totalCorrection = civilTimeAdjustment;
    if (hasLongitude && timeBasis === 'true-solar') {
      longitudeCorrection = (opts.longitude! - standardMeridian) * 4;
      equationCorrection = equationOfTimeMinutes(year, month, day, hour);
      totalCorrection += longitudeCorrection + equationCorrection;
    }
    const adj = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
    adj.setUTCMinutes(adj.getUTCMinutes() + Math.round(totalCorrection));
    year = adj.getUTCFullYear(); month = adj.getUTCMonth() + 1; day = adj.getUTCDate();
    hour = adj.getUTCHours(); minute = adj.getUTCMinutes();
  }
  // Use lunar-javascript for precision calculation
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  // Use sect=1: 子时换日 (mainstream convention — 23:00 starts next day's pillar)
  // This ensures day stem and hour stem are internally consistent
  const dayBoundarySect = opts?.dayBoundarySect ?? 1;
  ec.setSect(dayBoundarySect);

  // Extract four pillars from library
  const yearStem = ec.getYearGan();
  const yearBranch = ec.getYearZhi();
  const monthStem = ec.getMonthGan();
  const monthBranch = ec.getMonthZhi();
  const dayStem = ec.getDayGan();
  const dayBranch = ec.getDayZhi();
  const hourStem = ec.getTimeGan();
  const hourBranch = ec.getTimeZhi();

  // Build pillar objects
  const yearPillar = buildPillar(
    yearStem, yearBranch, ec.getYearNaYin(),
    ec.getYearShiShenGan(), ec.getYearShiShenZhi(),
    ec.getYearHideGan()
  );
  const monthPillar = buildPillar(
    monthStem, monthBranch, ec.getMonthNaYin(),
    ec.getMonthShiShenGan(), ec.getMonthShiShenZhi(),
    ec.getMonthHideGan()
  );
  const dayPillar = buildPillar(
    dayStem, dayBranch, ec.getDayNaYin(),
    '日主', ec.getDayShiShenZhi(),
    ec.getDayHideGan()
  );
  dayPillar.tenGodEn = 'Day Master';
  dayPillar.tenGodMeaning = 'The core of your destiny — who you fundamentally are';

  const hourPillar = buildPillar(
    hourStem, hourBranch, ec.getTimeNaYin(),
    ec.getTimeShiShenGan(), ec.getTimeShiShenZhi(),
    ec.getTimeHideGan()
  );

  // Five Elements
  const fiveElements = calculateElements(hourKnown
    ? [yearPillar, monthPillar, dayPillar, hourPillar]
    : [yearPillar, monthPillar, dayPillar]);
  const dayElementIdx = STEM_ELEMENT[dayStem];
  const { strength, analysis, favorable, unfavorable, isFollow } = analyzeDayMasterStrength(dayElementIdx, dayStem, monthBranch, fiveElements);

  // 大运 (Luck Pillars) — skippable for high-volume scoring (e.g. timing search),
  // where only the natal structure matters and the luck-pillar computation
  // (the heaviest part) would otherwise dominate cost.
  let daYun: DaYunPillar[] = [];
  let currentDaYun: DaYunPillar | null = null;
  let liuNian: LiuNianInfo[] = [];

  // 起运点会受出生时辰影响。未提供时辰时宁可留空，也不使用内部的
  // 正午占位值制造一个看似精确的大运结果。
  if (!opts?.skipLuck && hourKnown) {
    const genderNum = gender === 'male' ? 1 : 0;
    const yun = ec.getYun(genderNum);
    const rawDaYun = yun.getDaYun();
    const currentYear = new Date().getFullYear();
    const currentAge = currentYear - inputYear;

    daYun = rawDaYun.slice(0, 9).map((d: any) => {
      const gz = d.getGanZhi();
      const stem = gz ? gz[0] : '';
      const branch = gz && gz.length > 1 ? gz[1] : '';
      const startAge = d.getStartAge();
      const endAge = d.getEndAge();
      return {
        ganZhi: gz || '',
        stem, branch,
        startAge, endAge,
        startYear: d.getStartYear(),
        endYear: d.getEndYear(),
        element: stem ? (FIVE_ELEMENTS[STEM_ELEMENT[stem]] || '') : '',
        elementEn: stem ? (ELEMENTS_EN[STEM_ELEMENT[stem]] || '') : '',
        isCurrent: currentAge >= startAge && currentAge <= endAge,
      };
    });

    currentDaYun = daYun.find(d => d.isCurrent) || null;

    // 流年 (Annual Fortune) - current decade
    if (currentDaYun) {
      const cdIdx = rawDaYun.findIndex((d: any) => d.getStartAge() === currentDaYun!.startAge);
      if (cdIdx >= 0) {
        const rawLN = rawDaYun[cdIdx].getLiuNian();
        liuNian = rawLN.map((ln: any) => ({
          year: ln.getYear(),
          ganZhi: ln.getGanZhi(),
          age: ln.getAge(),
          isCurrent: ln.getYear() === currentYear,
        }));
      }
    }
  }

  // Branch interactions (冲合害)
  const pillarsForInteraction = [
    { branch: yearBranch, label: 'Year' },
    { branch: monthBranch, label: 'Month' },
    { branch: dayBranch, label: 'Day' },
  ];
  if (hourKnown) pillarsForInteraction.push({ branch: hourBranch, label: 'Hour' });
  const branchInteractions = findBranchInteractions(pillarsForInteraction);

  // ShenSha, KongWang, ChartPattern
  const allStems = hourKnown ? [yearStem, monthStem, dayStem, hourStem] : [yearStem, monthStem, dayStem];
  const allBranches = hourKnown ? [yearBranch, monthBranch, dayBranch, hourBranch] : [yearBranch, monthBranch, dayBranch];
  const shenShaRaw = analyzeShenSha(dayStem, yearBranch, monthBranch, dayBranch, hourBranch, allStems, allBranches);
  const kongWang = analyzeKongWang(dayStem, dayBranch, yearBranch, monthBranch, hourKnown ? hourBranch : '');
  // 神煞落宫吉凶联动：空亡减半、逢冲动摇、喜忌增减
  const clashedBranches = Array.from(new Set(
    branchInteractions.filter(bi => bi.type === 'clash').flatMap(bi => bi.branches)
  ));
  const shenSha = assessShenShaPlacement(shenShaRaw, {
    voidBranches: kongWang.branches,
    clashedBranches,
    favorableElements: favorable,
    unfavorableElements: unfavorable,
  });

  // Chart Pattern: 月令透干取格（子平法）+ 格成/格破判定
  const monthHiddenTenGods = ec.getMonthShiShenZhi();
  const monthStemTenGod = ec.getMonthShiShenGan();
  const monthBranchClashed = branchInteractions.some(
    bi => bi.type === 'clash' && bi.pillars.includes('Month')
  );
  const geju = analyzeGeJu({
    dayStem,
    yearStem,
    monthStem,
    hourStem: hourKnown ? hourStem : null,
    monthBranch,
    monthBranchClashed,
  });
  const chartPattern = analyzeChartPattern(geju.patternTenGod, monthStemTenGod, dayStem, monthBranch);
  chartPattern.transparent = geju.transparentStems;
  chartPattern.patternSource = patternSourceLabel(geju.patternSource).cn;
  chartPattern.status = geju.status;
  chartPattern.statusReasons = geju.reasons;

  // Lunar info
  const lunarStr = `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`;

  return {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
    hourKnown,
    dayMaster: {
      stem: dayStem,
      element: FIVE_ELEMENTS[dayElementIdx],
      elementEn: ELEMENTS_EN[dayElementIdx],
      polarity: STEM_POLARITY[dayStem],
      description: DAY_MASTER_DESC[dayStem] || '',
    },
    fiveElements,
    dayMasterStrength: strength,
    isFollow,
    strengthAnalysis: analysis,
    favorableElements: favorable,
    unfavorableElements: unfavorable,
    daYun,
    currentDaYun,
    liuNian,
    birthInfo: {
      solar: `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}`,
      clockTime: hourKnown ? formatDateTime(inputYear, inputMonth, inputDay, inputHour, inputMinute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      calculatedTime: hourKnown ? formatDateTime(year, month, day, hour, minute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      lunar: lunarStr,
      lunarCn: lunarStr,
      animal: yearPillar.animal,
      animalCn: yearPillar.animalCn,
    },
    calculation: {
      engine: 'lunar-javascript',
      engineVersion: '1.7.7',
      methodVersion: 'daimon-bazi-2.0',
      inputClockTime: hourKnown ? formatDateTime(inputYear, inputMonth, inputDay, inputHour, inputMinute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      calculatedTime: hourKnown ? formatDateTime(year, month, day, hour, minute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      timeBasis,
      longitude: hasLongitude ? opts!.longitude! : null,
      timezoneMeridian: hourKnown && (hasLongitude || Boolean(opts?.timeZone)) ? standardMeridian : null,
      timeZone: opts?.timeZone ?? null,
      clockUtcOffsetMinutes: clockUtcOffset,
      civilTimeAdjustmentMinutes: Math.round(civilTimeAdjustment * 10) / 10,
      longitudeCorrectionMinutes: Math.round(longitudeCorrection * 10) / 10,
      equationOfTimeMinutes: Math.round(equationCorrection * 10) / 10,
      totalCorrectionMinutes: Math.round(totalCorrection * 10) / 10,
      dayBoundarySect,
      minutesToShichenBoundary: hourKnown ? distanceToShichenBoundary(hour, minute) : null,
      boundaryWarning: hourKnown ? distanceToShichenBoundary(hour, minute) <= 15 : false,
      interpretationBoundary: '四柱與十神為規則計算；旺衰、格局、喜忌及人格映射屬流派性詮釋，必須用本人經歷校準。',
    },
    branchInteractions,
    shenSha,
    kongWang,
    chartPattern,
  };
}

// ==================== Text Export ====================

export function baziToText(result: BaziResult): string {
  const lines: string[] = [];
  lines.push(`=== BaZi Four Pillars of Destiny (八字命盘) ===`);
  lines.push(`Recorded clock time: ${result.calculation.inputClockTime}`);
  lines.push(`Time used for chart: ${result.calculation.calculatedTime}`);
  lines.push(`Time convention: ${result.calculation.timeBasis}; correction ${result.calculation.totalCorrectionMinutes} minutes; day-boundary sect ${result.calculation.dayBoundarySect}`);
  if (result.calculation.timeZone) lines.push(`Historical clock zone: ${result.calculation.timeZone}; recorded UTC offset ${result.calculation.clockUtcOffsetMinutes} minutes; civil-to-standard adjustment ${result.calculation.civilTimeAdjustmentMinutes} minutes`);
  lines.push(`Method: ${result.calculation.engine} ${result.calculation.engineVersion} / ${result.calculation.methodVersion}`);
  if (result.hourKnown) lines.push(`Distance to shichen boundary: ${result.calculation.minutesToShichenBoundary} minutes`);
  lines.push(`Lunar: ${result.birthInfo.lunarCn}`);
  if (result.calculation.boundaryWarning) lines.push('BOUNDARY WARNING: calculated time is within 15 minutes of a shichen boundary; hour-derived interpretation has elevated uncertainty.');
  lines.push('Evidence boundary: Four Pillars, hidden stems, Ten-God mapping and listed branch relations are deterministic outputs. Strength, pattern, favorable elements, special stars and all personality/life interpretations are school-dependent hypotheses, not measured facts.');
  lines.push('');

  const fmt = (label: string, p: Pillar) =>
    `  ${label}: ${p.stem}${p.branch} (${p.stemPinyin} ${p.branchPinyin}) — ${p.stemElementEn} ${p.stemPolarity} — ${p.nayin} (${p.nayinEn}) — ${p.tenGod} (${p.tenGodEn})`;

  lines.push('Four Pillars (四柱):');
  lines.push(fmt('Year  (年柱)', result.year) + ` — ${result.year.animalCn} ${result.year.animal} Year`);
  lines.push(fmt('Month (月柱)', result.month));
  lines.push(fmt('Day   (日柱)', result.day));
  if (result.hourKnown) lines.push(fmt('Hour  (时柱)', result.hour));
  else lines.push('  Hour  (时柱): Unknown — excluded from element balance, interactions, and AI interpretation');

  lines.push('');
  lines.push(`Day Master (日主): ${result.dayMaster.stem} — ${result.dayMaster.elementEn} ${result.dayMaster.polarity}`);
  lines.push('  A single Day Master label is insufficient for personality inference; combine it with month command, roots, Ten Gods and branch relations.');

  lines.push('');
  lines.push('Hidden Stems (藏干):');
  lines.push(`  Year: ${result.year.hiddenStems.join(', ')} → ${result.year.tenGodZhi.join(', ')}`);
  lines.push(`  Month: ${result.month.hiddenStems.join(', ')} → ${result.month.tenGodZhi.join(', ')}`);
  lines.push(`  Day: ${result.day.hiddenStems.join(', ')} → ${result.day.tenGodZhi.join(', ')}`);
  if (result.hourKnown) lines.push(`  Hour: ${result.hour.hiddenStems.join(', ')} → ${result.hour.tenGodZhi.join(', ')}`);

  lines.push('');
  lines.push('Five Elements (五行):');
  for (const e of result.fiveElements) {
    lines.push(`  ${e.emoji} ${e.elementEn} (${e.element}): ${e.percentage}%`);
  }

  lines.push('');
  lines.push(`Day Master Strength: ${result.dayMasterStrength}`);
  lines.push(`  ${result.strengthAnalysis}`);
  lines.push(`  Favorable (喜用): ${result.favorableElements.join(', ')}`);
  if (result.unfavorableElements.length > 0) {
    lines.push(`  Challenging (忌): ${result.unfavorableElements.join(', ')}`);
  }

  if (result.branchInteractions.length > 0) {
    lines.push('');
    lines.push('Branch Interactions (地支关系):');
    for (const bi of result.branchInteractions) {
      lines.push(`  ${bi.typeCn} (${bi.type}): ${bi.branches.join('–')} [${bi.pillars.join('–')}] — deterministic relation label; behavioral meaning remains unverified.`);
    }
  }

  if (result.daYun.length > 0) {
    lines.push('');
    lines.push('Luck Pillars (大运):');
    for (const d of result.daYun) {
      if (!d.ganZhi) continue;
      const mark = d.isCurrent ? ' ← CURRENT' : '';
      lines.push(`  ${d.ganZhi} (${d.elementEn}) age ${d.startAge}-${d.endAge} (${d.startYear}-${d.endYear})${mark}`);
    }
  }

  if (result.liuNian.length > 0) {
    lines.push('');
    lines.push('Annual Fortune (流年) for current luck period:');
    for (const ln of result.liuNian) {
      const mark = ln.isCurrent ? ' ← THIS YEAR' : '';
      lines.push(`  ${ln.year} ${ln.ganZhi} (age ${ln.age})${mark}`);
    }
  }

  // Chart Pattern
  lines.push('');
  lines.push(`Chart Pattern (格局): ${result.chartPattern.name} (${result.chartPattern.nameEn})`);
  lines.push('  School-dependent classification derived from the month command; do not use it alone for personality, career, or outcome claims.');
  if (result.chartPattern.patternSource) {
    lines.push(`  Pattern source (取格): ${result.chartPattern.patternSource}`);
  }
  if (result.chartPattern.transparent && result.chartPattern.transparent.length > 0) {
    lines.push(`  Transparent stems (透干): ${result.chartPattern.transparent.map(t => `${t.stem}@${t.pillar}(${t.tenGod})${t.isMonthHidden ? ' 月令真透' : ''}`).join(', ')}`);
  }
  if (result.chartPattern.status) {
    const statusCn = result.chartPattern.status === 'established' ? '格成' : result.chartPattern.status === 'broken' ? '格破' : '中和';
    lines.push(`  Pattern status (格局成败): ${statusCn} (${result.chartPattern.status})`);
    for (const r of result.chartPattern.statusReasons || []) lines.push(`    - ${r}`);
  }

  // ShenSha
  if (result.shenSha.length > 0) {
    lines.push('');
    lines.push('Special Stars (神煞):');
    for (const s of result.shenSha) {
      const pillarInfo = s.pillar ? ` [${s.pillar}]` : '';
      const potencyCn = s.potency === 'enhanced' ? '增力' : s.potency === 'weakened' ? '减力' : '';
      lines.push(`  ${s.name} (${s.nameEn} / ${s.pinyin})${pillarInfo} — ${s.type}${potencyCn ? ` · ${potencyCn}` : ''}`);
      if (s.palaceNote) lines.push(`    落宫: ${s.palaceNote}`);
      lines.push('    Low-weight traditional lookup label; it cannot establish a trait, event, relationship, talent, or source of support.');
    }
  }

  // KongWang
  lines.push('');
  lines.push(`Void Branches (空亡): ${result.kongWang.branches.join(', ')}`);
  if (result.kongWang.affectedPillars.length > 0) {
    lines.push(`  Affected pillars: ${result.kongWang.affectedPillars.join(', ')}`);
  } else {
    lines.push('  No pillars affected by void.');
  }

  return lines.join('\n');
}
