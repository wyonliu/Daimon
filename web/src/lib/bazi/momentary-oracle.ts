/**
 * Daimon Momentary Oracle Engine ("此刻問事 · 時空四柱起課 × 梅花六十四卦")
 *
 * High-frequency 11 PM impulse ritual:
 * When the user faces an immediate dilemma ("Should I text them?", "Take the offer?",
 * "Push back in tomorrow's meeting?"), we cast a deterministic Spacetime Four-Pillar
 * Qi Ke (`流年×流月×流日×流時`) + MeiHua YiShu Hexagram (`年月日時起本卦、動爻、之卦`),
 * cross-checked against their Natal Day Master & Favorable Elements — and calculate
 * the EXACT next Golden Shichen Window within 24 hours.
 */

// @ts-expect-error - lunar-javascript has no bundled TS types
import { Solar } from 'lunar-javascript';
import { BaziResult } from './calculator';
import { EARTHLY_BRANCHES, HEAVENLY_STEMS, STEM_ELEMENT, BRANCH_ELEMENT, ELEMENTS_EN } from './constants';
import { tenGodOf } from './geju';

export type OracleQuestionCategory = 'relationship' | 'career' | 'wealth' | 'confrontation';
export type OracleVerdict = 'MOVE_NOW' | 'HOLD_FOR_WINDOW' | 'REFRAME_TERMS';

export interface HexagramInfo {
  upperTrigramZh: string;
  lowerTrigramZh: string;
  upperTrigramEn: string;
  lowerTrigramEn: string;
  symbol: string;
  titleZh: string;
  titleEn: string;
  movingLine: number; // 1..6
  transformedTitleZh: string;
  transformedTitleEn: string;
  judgmentZh: string;
  judgmentEn: string;
}

export interface NextGoldenWindow {
  shichenBranch: string;
  shichenGanZhi: string;
  clockSpan: string;
  hoursUntilOpen: number;
  reasonZh: string;
  reasonEn: string;
}

export interface MomentaryOracleCast {
  castAtISO: string;
  momentPillars: {
    year: string;
    month: string;
    day: string;
    hour: string;
  };
  hourTenGodZh: string;
  hourTenGodEn: string;
  verdict: OracleVerdict;
  verdictTitleZh: string;
  verdictTitleEn: string;
  sanctuaryGuidanceZh: string;
  sanctuaryGuidanceEn: string;
  uncutGuidanceZh: string;
  uncutGuidanceEn: string;
  hexagram: HexagramInfo;
  nextGoldenWindow: NextGoldenWindow;
}

// Early Heaven Bagua (先天八卦数: 1乾 2兑 3离 4震 5巽 6坎 7艮 8坤)
const TRIGRAMS: {
  num: number; zh: string; en: string; natureZh: string; natureEn: string; lines: [number, number, number]; el: string;
}[] = [
  { num: 1, zh: '乾', en: 'Heaven',   natureZh: '天', natureEn: 'Creative Sky',     lines: [1, 1, 1], el: 'Metal' },
  { num: 2, zh: '兌', en: 'Lake',     natureZh: '澤', natureEn: 'Joyous Lake',      lines: [1, 1, 0], el: 'Metal' },
  { num: 3, zh: '離', en: 'Fire',     natureZh: '火', natureEn: 'Clarity Flame',    lines: [1, 0, 1], el: 'Fire' },
  { num: 4, zh: '震', en: 'Thunder',  natureZh: '雷', natureEn: 'Arousing Thunder', lines: [1, 0, 0], el: 'Wood' },
  { num: 5, zh: '巽', en: 'Wind',     natureZh: '風', natureEn: 'Penetrating Wind', lines: [0, 1, 1], el: 'Wood' },
  { num: 6, zh: '坎', en: 'Water',    natureZh: '水', natureEn: 'Abysmal Gorge',    lines: [0, 1, 0], el: 'Water' },
  { num: 7, zh: '艮', en: 'Mountain', natureZh: '山', natureEn: 'Still Mountain',   lines: [0, 0, 1], el: 'Earth' },
  { num: 8, zh: '坤', en: 'Earth',    natureZh: '地', natureEn: 'Receptive Field',  lines: [0, 0, 0], el: 'Earth' },
];

const UNICODE_HEX_SYMBOLS = [
  '䷀', '䷁', '䷂', '䷃', '䷄', '䷅', '䷆', '䷇',
  '䷈', '䷉', '䷊', '䷋', '䷌', '䷍', '䷎', '䷏',
  '䷐', '䷑', '䷒', '䷓', '䷔', '䷕', '䷖', '䷗',
  '䷘', '䷙', '䷚', '䷛', '䷜', '䷝', '䷞', '䷟',
  '䷠', '䷡', '䷢', '䷣', '䷤', '䷥', '䷦', '䷧',
  '䷨', '䷩', '䷪', '䷫', '䷬', '䷭', '䷮', '䷯',
  '䷰', '䷱', '䷲', '䷳', '䷴', '䷵', '䷶', '䷷',
  '䷸', '䷹', '䷺', '䷻', '䷼', '䷽', '䷾', '䷿',
];

function trigramByLines(l0: number, l1: number, l2: number) {
  return TRIGRAMS.find((t) => t.lines[0] === l0 && t.lines[1] === l1 && t.lines[2] === l2) || TRIGRAMS[0];
}

function describeTrigramPair(upper: typeof TRIGRAMS[number], lower: typeof TRIGRAMS[number]) {
  const titleZh = upper.num === lower.num ? `${upper.zh}為${upper.natureZh}` : `${upper.natureZh}${lower.natureZh}${upper.zh}${lower.zh}`;
  const titleEn = `${upper.natureEn} over ${lower.natureEn}`;
  const idx64 = ((upper.num - 1) * 8 + (lower.num - 1)) % 64;
  return { titleZh, titleEn, symbol: UNICODE_HEX_SYMBOLS[idx64] };
}

function hashIntent(q: string): number {
  let sum = 0;
  for (let i = 0; i < q.length; i++) {
    sum = (sum + q.charCodeAt(i) * (i + 1)) % 997;
  }
  return sum;
}

const TEN_GOD_EN: Record<string, string> = {
  '比肩': 'Companion', '劫财': 'Rob Wealth', '食神': 'Eating God', '伤官': 'Hurting Officer',
  '偏财': 'Indirect Wealth', '正财': 'Direct Wealth', '七杀': 'Seven Killings', '正官': 'Direct Officer',
  '偏印': 'Indirect Resource', '正印': 'Direct Resource',
};

const CLASH_MAP: Record<string, string> = {
  '子': '午', '午': '子', '丑': '未', '未': '丑',
  '寅': '申', '申': '寅', '卯': '酉', '酉': '卯',
  '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳',
};

export function castMomentaryOracle(opts: {
  bazi: BaziResult;
  question: string;
  category: OracleQuestionCategory;
  now?: Date;
}): MomentaryOracleCast {
  const now = opts.now ?? new Date();
  const solar = Solar.fromYmdHms(
    now.getFullYear(), now.getMonth() + 1, now.getDate(),
    now.getHours(), now.getMinutes(), now.getSeconds(),
  );
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const yGZ = `${ec.getYearGan()}${ec.getYearZhi()}`;
  const mGZ = `${ec.getMonthGan()}${ec.getMonthZhi()}`;
  const dGZ = `${ec.getDayGan()}${ec.getDayZhi()}`;
  const hGZ = `${ec.getTimeGan()}${ec.getTimeZhi()}`;

  const yBranchNum = (EARTHLY_BRANCHES as readonly string[]).indexOf(ec.getYearZhi()) + 1;
  const lunarMonth = Math.abs(lunar.getMonth());
  const lunarDay = lunar.getDay();
  const hBranchIdx = (EARTHLY_BRANCHES as readonly string[]).indexOf(ec.getTimeZhi());
  const hBranchNum = hBranchIdx + 1;

  // MeiHua YiShu Spacetime + Intent Checksum
  const intentSalt = opts.question.trim() ? (hashIntent(opts.question.trim()) % 8) : 0;
  const upperIdx = ((yBranchNum + lunarMonth + lunarDay + intentSalt - 1) % 8 + 8) % 8;
  const lowerIdx = ((yBranchNum + lunarMonth + lunarDay + hBranchNum + intentSalt - 1) % 8 + 8) % 8;
  const movingLine = ((yBranchNum + lunarMonth + lunarDay + hBranchNum + hashIntent(opts.question || opts.category)) % 6) + 1;

  const upper = TRIGRAMS[upperIdx];
  const lower = TRIGRAMS[lowerIdx];
  const sixLines: [number, number, number, number, number, number] = [
    lower.lines[0], lower.lines[1], lower.lines[2],
    upper.lines[0], upper.lines[1], upper.lines[2],
  ];
  sixLines[movingLine - 1] = sixLines[movingLine - 1] === 1 ? 0 : 1;

  const transLower = trigramByLines(sixLines[0], sixLines[1], sixLines[2]);
  const transUpper = trigramByLines(sixLines[3], sixLines[4], sixLines[5]);

  const baseDesc = describeTrigramPair(upper, lower);
  const transDesc = describeTrigramPair(transUpper, transLower);

  // Evaluate current Hour Pillar against user's Natal Day Master & Favorable Elements
  const dmStem = opts.bazi.dayMaster.stem;
  const dmBranch = opts.bazi.day.branch;
  const fav = opts.bazi.favorableElements;
  const unfav = opts.bazi.unfavorableElements;

  const hStem = ec.getTimeGan();
  const hBranch = ec.getTimeZhi();
  const hourTenGod = tenGodOf(dmStem, hStem);
  const hStemEl = ELEMENTS_EN[STEM_ELEMENT[hStem]];
  const hBranchEl = ELEMENTS_EN[BRANCH_ELEMENT[hBranch]];
  const clashesSpouse = CLASH_MAP[hBranch] === dmBranch;

  let momentum = 58;
  if (fav.includes(hStemEl)) momentum += 16;
  if (fav.includes(hBranchEl)) momentum += 18;
  if (unfav.includes(hStemEl)) momentum -= 14;
  if (unfav.includes(hBranchEl)) momentum -= 15;
  if (clashesSpouse) momentum -= 12;

  const verdict: OracleVerdict =
    momentum >= 72
      ? 'MOVE_NOW'
      : momentum <= 46 || clashesSpouse
        ? 'HOLD_FOR_WINDOW'
        : 'REFRAME_TERMS';

  // Scan the next 12 Shichens (24 hours) to lock the exact sharpest Golden Window
  const dStemIdx = (HEAVENLY_STEMS as readonly string[]).indexOf(ec.getDayGan());
  let bestWindow: NextGoldenWindow = {
    shichenBranch: '巳',
    shichenGanZhi: '癸巳',
    clockSpan: '09:00–10:59',
    hoursUntilOpen: 4,
    reasonZh: '喜用印比透出，氣場轉為主動',
    reasonEn: 'Favorable support rises to back your initiative',
  };
  let bestWindowScore = -999;

  const SHICHEN_SPANS = [
    '23:00–00:59', '01:00–02:59', '03:00–04:59', '05:00–06:59',
    '07:00–08:59', '09:00–10:59', '11:00–12:59', '13:00–14:59',
    '15:00–16:59', '17:00–18:59', '19:00–20:59', '21:00–22:59',
  ];

  for (let step = 1; step <= 11; step++) {
    const candBranchIdx = (hBranchIdx + step) % 12;
    const dayRoll = hBranchIdx + step >= 12 ? 1 : 0;
    const effDayStemIdx = (dStemIdx + dayRoll) % 10;
    const candStemIdx = ((effDayStemIdx % 5) * 2 + candBranchIdx) % 10;
    const cStem = HEAVENLY_STEMS[candStemIdx];
    const cBranch = EARTHLY_BRANCHES[candBranchIdx];
    const cStemEl = ELEMENTS_EN[STEM_ELEMENT[cStem]];
    const cBranchEl = ELEMENTS_EN[BRANCH_ELEMENT[cBranch]];
    // Prefer waking hours (卯 05:00 through 戌 21:00) for real-world outreach
    const wakingBonus = candBranchIdx >= 3 && candBranchIdx <= 10 ? 12 : -8;
    const clashPenalty = CLASH_MAP[cBranch] === dmBranch ? -18 : 0;
    const sc =
      (fav.includes(cStemEl) ? 18 : 0)
      + (fav.includes(cBranchEl) ? 20 : 0)
      - (unfav.includes(cBranchEl) ? 12 : 0)
      + wakingBonus
      + clashPenalty;

    if (sc > bestWindowScore) {
      bestWindowScore = sc;
      bestWindow = {
        shichenBranch: cBranch,
        shichenGanZhi: `${cStem}${cBranch}`,
        clockSpan: SHICHEN_SPANS[candBranchIdx],
        hoursUntilOpen: step * 2,
        reasonZh: `${cStem}${cBranch}時（${cBranchEl === fav[0] ? '喜用當令' : '氣機順遂'}），對方防禦心最低、你方籌碼最穩`,
        reasonEn: `${cStem}${cBranch} window (${SHICHEN_SPANS[candBranchIdx]}) aligns with your ${fav[0] || cBranchEl} channel for maximum leverage`,
      };
    }
  }

  const verdictCopy: Record<OracleVerdict, {
    titleZh: string; titleEn: string;
    sancZh: string; sancEn: string;
    uncutZh: string; uncutEn: string;
  }> = {
    MOVE_NOW: {
      titleZh: '宜立即出手 · 當下時辰正托舉你',
      titleEn: 'MOVE NOW · Current Qi Backs Your Hand',
      sancZh: `此刻 ${hGZ} 時與你的本命喜用同頻（${hourTenGod}主事），卦象由「${baseDesc.titleZh}」第 ${movingLine} 爻動轉向「${transDesc.titleZh}」。不必反覆修飾措辭，現在直接把球發過去，主動權在你手裡。`,
      sancEn: `The active ${hGZ} pillar harmonizes with your core (${TEN_GOD_EN[hourTenGod] || hourTenGod}), shifting from ${baseDesc.titleEn} (Line ${movingLine}) into ${transDesc.titleEn}. Skip over-editing — make the clean move now while momentum is warm.`,
      uncutZh: `真話裁決：別再用「再準備一下」掩飾怕被拒絕。此刻就是今天勝率最高的窗口，直接給一句話結論，別寫小作文。`,
      uncutEn: `Uncut verdict: Stop rehearsing five versions of the message. Send three crisp lines right now and let them respond to your certainty.`,
    },
    HOLD_FOR_WINDOW: {
      titleZh: '宜按兵不動 · 此刻出手易落入下風',
      titleEn: 'HOLD YOUR FIRE · Wait for the Shift',
      sancZh: `此刻 ${hGZ} 時${clashesSpouse ? '正沖你的日支核心宮' : '氣機逆耗本命'}，動爻在第 ${movingLine} 爻提示「欲速則失勢」。現在發出去的話容易被誤讀為急躁或索取，先收住鋒芒，等 ${bestWindow.clockSpan}（${bestWindow.shichenGanZhi}時）再出手。`,
      sancEn: `Current ${hGZ} qi ${clashesSpouse ? 'clashes directly against your relational Day Branch' : 'drains your core reserve'}. Acting out of restlessness right now hands away your leverage. Hold until ${bestWindow.clockSpan} (${bestWindow.shichenGanZhi}).`,
      uncutZh: `真話裁決：你現在想開口，八成不是因為時機成熟，而是受不了懸而未決的焦慮。誰先在逆風時辰破功，誰就輸掉定價權——鎖屏睡覺，等到 ${bestWindow.clockSpan}。`,
      uncutEn: `Uncut verdict: You want to act right now to relieve your own anxiety, not because the board favors you. Whoever flinches in a drain window loses pricing power. Lock your phone until ${bestWindow.clockSpan}.`,
    },
    REFRAME_TERMS: {
      titleZh: '宜換招破局 · 試探底牌而非直接攤牌',
      titleEn: 'REDIRECT · Probe Terms Before Committing',
      sancZh: `此刻 ${hGZ} 時（${hourTenGod}）氣機半開半合，卦象「${baseDesc.titleZh}」變「${transDesc.titleZh}」提示局面尚有一層隱情未浮出水面。適合拋出一個開放式問題探清對方底牌，把正式拍板留到 ${bestWindow.clockSpan}。`,
      sancEn: `The ${hGZ} hour sits in balanced tension (${TEN_GOD_EN[hourTenGod] || hourTenGod}). Rather than an all-or-nothing ultimatum, float a light diagnostic question now and reserve final commitment for ${bestWindow.clockSpan}.`,
      uncutZh: `真話裁決：別把「非黑即白的逼問」當成勇敢。先丟一顆石子聽回聲，看對方拿什麼實際行動接招，再決定亮不亮底牌。`,
      uncutEn: `Uncut verdict: An ultimatum right now is a trap. Drop a calm single-question probe, watch what they actually do — not what they promise — then close at ${bestWindow.clockSpan}.`,
    },
  };

  const vc = verdictCopy[verdict];

  return {
    castAtISO: now.toISOString(),
    momentPillars: {
      year: yGZ,
      month: mGZ,
      day: dGZ,
      hour: hGZ,
    },
    hourTenGodZh: hourTenGod,
    hourTenGodEn: TEN_GOD_EN[hourTenGod] || hourTenGod,
    verdict,
    verdictTitleZh: vc.titleZh,
    verdictTitleEn: vc.titleEn,
    sanctuaryGuidanceZh: vc.sancZh,
    sanctuaryGuidanceEn: vc.sancEn,
    uncutGuidanceZh: vc.uncutZh,
    uncutGuidanceEn: vc.uncutEn,
    hexagram: {
      upperTrigramZh: upper.zh,
      lowerTrigramZh: lower.zh,
      upperTrigramEn: upper.en,
      lowerTrigramEn: lower.en,
      symbol: baseDesc.symbol,
      titleZh: baseDesc.titleZh,
      titleEn: baseDesc.titleEn,
      movingLine,
      transformedTitleZh: transDesc.titleZh,
      transformedTitleEn: transDesc.titleEn,
      judgmentZh: `上${upper.zh}（${upper.el}）下${lower.zh}（${lower.el}）· 第 ${movingLine} 爻動變「${transDesc.titleZh}」`,
      judgmentEn: `${upper.en} above ${lower.en} · Moving Line ${movingLine} → ${transDesc.titleEn}`,
    },
    nextGoldenWindow: bestWindow,
  };
}
