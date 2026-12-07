/**
 * Daimon Daily Qi & Time Compass Engine 3.5 — 今日氣機、神諭斷語與未來七日預報
 *
 * Computes:
 * 1. Exact 流年 / 流月 / 流日 pillars and Day Master Ten-God + Branch Resonance
 * 2. Editorial Midnight Whisper + Surgical 3 DOs / 3 DON'Ts + Uncut Mirror Shadow Callout (`editorialOracle`)
 * 3. 12-Shichen Intraday Energy Curve (`hourlyCurve`: 子..亥 2-hour windows)
 * 4. 7-Day Rolling Qi Weather Forecast (`sevenDayForecast`: upcoming peak strike days & spouse/month clash minefields)
 */

// @ts-expect-error - lunar-javascript doesn't have type declarations
import { Solar } from 'lunar-javascript';

import { BaziResult } from './calculator';
import {
  FIVE_ELEMENTS, ELEMENTS_EN,
  STEM_ELEMENT, STEM_POLARITY,
  NAYIN, NAYIN_EN,
  TEN_GODS_ARCHETYPE_EN, TEN_GODS_ARCHETYPE_ZH,
} from './constants';
import { EditorialOracle, generateEditorialWhisper } from './oracle-whispers';

export interface HourlyQiSlot {
  index: number;
  branch: string;
  ganZhi: string;
  span: string;
  tenGod: string;
  tenGodArchetypeEn: string;
  tenGodArchetypeZh: string;
  score: number;
  state: 'peak' | 'flow' | 'steady' | 'rest';
  cueZh: string;
  cueEn: string;
  isCurrent: boolean;
}

export type HourlyQiPoint = HourlyQiSlot;

export interface SevenDayForecastNode {
  dateISO: string;
  weekdayShortEn: string;
  weekdayShortZh: string;
  ganZhi: string;
  tenGodZh: string;
  tenGodEn: string;
  score: number;
  tag: 'strike-peak' | 'minefield' | 'steady';
  tagLabelZh: string;
  tagLabelEn: string;
  cueZh: string;
  cueEn: string;
}

export interface InterpersonalAura {
  headlineZh: string;
  headlineEn: string;
  allyCueZh: string;
  allyCueEn: string;
  frictionCueZh: string;
  frictionCueEn: string;
}

export interface DailyDestiny {
  date: string;
  liuRi: {
    stem: string;
    branch: string;
    ganZhi: string;
    element: string;
    elementEn: string;
    nayin: string;
    nayinEn: string;
  };
  liuYue: {
    stem: string;
    branch: string;
    ganZhi: string;
  };
  liuNian: {
    stem: string;
    branch: string;
    ganZhi: string;
  };

  dayMasterRelation: {
    tenGod: string;
    tenGodEn: string;
    archetypeZh: string;
    archetypeEn: string;
    favorability: 'favorable' | 'unfavorable' | 'neutral';
    description: string;
    descriptionZh: string;
  };

  branchInteractions: {
    type: string;
    withPillar: string;
    branches: string;
    impact: 'positive' | 'negative' | 'neutral';
  }[];

  scores: {
    overall: number;
    career: number;
    relationships: number;
    health: number;
    wealth: number;
  };

  editorialOracle: EditorialOracle;
  actionAnchor: { zh: string; en: string };
  avoidAnchor: { zh: string; en: string };
  actionAnchorZh: string;
  actionAnchorEn: string;
  avoidAnchorZh: string;
  avoidAnchorEn: string;
  interpersonalAura: InterpersonalAura;
  interpersonalAuraZh: string;
  interpersonalAuraEn: string;
  hourlyCurve: HourlyQiSlot[];
  sevenDayForecast: SevenDayForecastNode[];

  luckyColors: string[];
  luckyDirections: string[];
  avoidActivities: string[];
  luckyActivities: string[];
}

function calculateTenGod(dayMaster: string, otherStem: string): string {
  const dmElement = STEM_ELEMENT[dayMaster];
  const otherElement = STEM_ELEMENT[otherStem];
  const samePolarity = STEM_POLARITY[dayMaster] === STEM_POLARITY[otherStem];

  if (dmElement === otherElement) return samePolarity ? '比肩' : '劫财';
  if (otherElement === (dmElement + 1) % 5) return samePolarity ? '食神' : '伤官';
  if (otherElement === (dmElement + 2) % 5) return samePolarity ? '偏财' : '正财';
  if (otherElement === ((dmElement - 2) + 5) % 5) return samePolarity ? '七杀' : '正官';
  return samePolarity ? '偏印' : '正印';
}

function getTenGodEn(cnName: string): string {
  const cnToEn: Record<string, string> = {
    '比肩': 'Companion', '劫财': 'Rob Wealth', '食神': 'Eating God', '伤官': 'Hurting Officer',
    '偏财': 'Indirect Wealth', '正财': 'Direct Wealth', '七杀': 'Seven Killings', '正官': 'Direct Officer',
    '偏印': 'Indirect Resource', '正印': 'Direct Resource',
  };
  return cnToEn[cnName] || cnName;
}

const BRANCH_CLASHES: Record<string, string> = {
  '子午': '子午冲', '午子': '子午冲', '丑未': '丑未冲', '未丑': '丑未冲',
  '寅申': '寅申冲', '申寅': '寅申冲', '卯酉': '卯酉冲', '酉卯': '卯酉冲',
  '辰戌': '辰戌冲', '戌辰': '辰戌冲', '巳亥': '巳亥冲', '亥巳': '巳亥冲',
};

const BRANCH_COMBOS: Record<string, string> = {
  '子丑': '子丑合', '丑子': '子丑合', '寅亥': '寅亥合', '亥寅': '寅亥合',
  '卯戌': '卯戌合', '戌卯': '卯戌合', '辰酉': '辰酉合', '酉辰': '辰酉合',
  '巳申': '巳申合', '申巳': '巳申合', '午未': '午未合', '未午': '未午合',
};

const BRANCH_HARMS: Record<string, string> = {
  '子未': '子未害', '未子': '子未害', '丑午': '丑午害', '午丑': '丑午害',
  '寅巳': '寅巳害', '巳寅': '寅巳害', '卯辰': '卯辰害', '辰卯': '卯辰害',
  '申亥': '申亥害', '亥申': '申亥害', '酉戌': '酉戌害', '戌酉': '戌酉害',
};

const TAOHUA: Record<string, string> = {
  '申': '酉', '子': '酉', '辰': '酉',
  '寅': '卯', '午': '卯', '戌': '卯',
  '巳': '午', '酉': '午', '丑': '午',
  '亥': '子', '卯': '子', '未': '子',
};

function findDailyBranchInteractions(
  todayBranch: string,
  natalChart: BaziResult,
): DailyDestiny['branchInteractions'] {
  const interactions: DailyDestiny['branchInteractions'] = [];
  const pillars = [
    { branch: natalChart.year.branch, label: 'Year' },
    { branch: natalChart.month.branch, label: 'Month' },
    { branch: natalChart.day.branch, label: 'Day' },
  ];
  if (natalChart.hourKnown) pillars.push({ branch: natalChart.hour.branch, label: 'Hour' });

  for (const pillar of pillars) {
    const key = todayBranch + pillar.branch;
    if (BRANCH_CLASHES[key]) {
      interactions.push({ type: `Clash (冲) — ${BRANCH_CLASHES[key]}`, withPillar: pillar.label, branches: `${todayBranch}–${pillar.branch}`, impact: 'negative' });
    }
    if (BRANCH_COMBOS[key]) {
      interactions.push({ type: `Combination (合) — ${BRANCH_COMBOS[key]}`, withPillar: pillar.label, branches: `${todayBranch}–${pillar.branch}`, impact: 'positive' });
    }
    if (BRANCH_HARMS[key]) {
      interactions.push({ type: `Harm (害) — ${BRANCH_HARMS[key]}`, withPillar: pillar.label, branches: `${todayBranch}–${pillar.branch}`, impact: 'negative' });
    }
  }
  return interactions;
}

function calculateScores(
  tenGod: string,
  favorability: 'favorable' | 'unfavorable' | 'neutral',
  branchInteractions: DailyDestiny['branchInteractions'],
  todayBranch: string,
  natalChart: BaziResult,
): DailyDestiny['scores'] {
  let baseScore = favorability === 'favorable' ? 78 : favorability === 'unfavorable' ? 44 : 62;
  const clashCount = branchInteractions.filter((i) => i.impact === 'negative').length;
  const comboCount = branchInteractions.filter((i) => i.impact === 'positive').length;
  baseScore += comboCount * 8 - clashCount * 9;

  let career = baseScore;
  if (['正官', '偏财', '食神'].includes(tenGod)) career += 14;
  if (['七杀', '伤官'].includes(tenGod) && favorability === 'unfavorable') career -= 8;

  let relationships = baseScore;
  if (['正财', '正官', '食神'].includes(tenGod)) relationships += 12;
  if (['比肩', '劫财'].includes(tenGod)) relationships -= 5;
  const taohuaBranch = TAOHUA[natalChart.year.branch];
  if (taohuaBranch && todayBranch === taohuaBranch) relationships += 14;

  let health = baseScore + 4;
  const dayClash = branchInteractions.find((i) => i.withPillar === 'Day' && i.impact === 'negative');
  if (dayClash) health -= 16;
  if (['正印', '食神'].includes(tenGod)) health += 8;

  let wealth = baseScore;
  if (['正财', '偏财'].includes(tenGod)) wealth += 16;
  if (['劫财', '比肩'].includes(tenGod)) wealth -= 9;

  const clamp = (v: number) => Math.max(18, Math.min(97, Math.round(v)));
  const overall = clamp(Math.round((baseScore + career + relationships + health + wealth) / 5));
  return {
    overall,
    career: clamp(career),
    relationships: clamp(relationships),
    health: clamp(health),
    wealth: clamp(wealth),
  };
}

const SHICHEN_WINDOWS: { branch: string; span: string; sampleHour: number; cueZh: string; cueEn: string }[] = [
  { branch: '子', span: '23:00–01:00', sampleHour: 0,  cueZh: '收神歸元', cueEn: 'Deep reset' },
  { branch: '丑', span: '01:00–03:00', sampleHour: 2,  cueZh: '靜默沉澱', cueEn: 'Stillness' },
  { branch: '寅', span: '03:00–05:00', sampleHour: 4,  cueZh: '氣機初動', cueEn: 'Pre-dawn stir' },
  { branch: '卯', span: '05:00–07:00', sampleHour: 6,  cueZh: '晨起定錨', cueEn: 'Morning anchor' },
  { branch: '辰', span: '07:00–09:00', sampleHour: 8,  cueZh: '排兵佈陣', cueEn: 'Structuring' },
  { branch: '巳', span: '09:00–11:00', sampleHour: 10, cueZh: '高頻攻堅', cueEn: 'Prime execution' },
  { branch: '午', span: '11:00–13:00', sampleHour: 12, cueZh: '陽氣鼎盛', cueEn: 'High visibility' },
  { branch: '未', span: '13:00–15:00', sampleHour: 14, cueZh: '協作對齊', cueEn: 'Alignment' },
  { branch: '申', span: '15:00–17:00', sampleHour: 16, cueZh: '決斷收口', cueEn: 'Decisive close' },
  { branch: '酉', span: '17:00–19:00', sampleHour: 18, cueZh: '人際破冰', cueEn: 'Social warmth' },
  { branch: '戌', span: '19:00–21:00', sampleHour: 20, cueZh: '復盤過濾', cueEn: 'Evening review' },
  { branch: '亥', span: '21:00–23:00', sampleHour: 22, cueZh: '卸甲藏鋒', cueEn: 'Unwinding' },
];

function computeHourlyCurve(date: Date, natalChart: BaziResult, baseOverall: number): HourlyQiSlot[] {
  const nowHour = date.getHours();
  const currentSlotIdx = Math.floor(((nowHour + 1) % 24) / 2);
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  return SHICHEN_WINDOWS.map((slot, idx) => {
    const s = Solar.fromYmdHms(y, m, d, slot.sampleHour, 30, 0);
    const ec = s.getLunar().getEightChar();
    const hStem = ec.getTimeGan();
    const hBranch = ec.getTimeZhi();
    const tg = calculateTenGod(natalChart.dayMaster.stem, hStem);
    const stemEl = ELEMENTS_EN[STEM_ELEMENT[hStem]];
    const branchEl = ELEMENTS_EN[STEM_ELEMENT[hBranch]];

    let score = baseOverall;
    if (natalChart.favorableElements.includes(stemEl)) score += 9;
    if (natalChart.favorableElements.includes(branchEl)) score += 10;
    if (natalChart.unfavorableElements.includes(stemEl)) score -= 8;
    if (natalChart.unfavorableElements.includes(branchEl)) score -= 9;
    if (BRANCH_CLASHES[hBranch + natalChart.day.branch]) score -= 10;
    if (BRANCH_COMBOS[hBranch + natalChart.day.branch]) score += 9;

    const clamped = Math.max(22, Math.min(96, Math.round(score)));
    const state: HourlyQiSlot['state'] =
      clamped >= 78 ? 'peak' : clamped >= 64 ? 'flow' : clamped >= 48 ? 'steady' : 'rest';

    return {
      index: idx,
      branch: hBranch,
      ganZhi: `${hStem}${hBranch}`,
      span: slot.span,
      tenGod: tg,
      tenGodArchetypeEn: TEN_GODS_ARCHETYPE_EN[tg]?.title || getTenGodEn(tg),
      tenGodArchetypeZh: TEN_GODS_ARCHETYPE_ZH[tg]?.title || tg,
      score: clamped,
      state,
      cueZh: state === 'peak' ? `${slot.cueZh} · 黃金窗口` : state === 'rest' ? `${slot.cueZh} · 宜緩不宜急` : slot.cueZh,
      cueEn: state === 'peak' ? `${slot.cueEn} · Golden window` : state === 'rest' ? `${slot.cueEn} · Protect pace` : slot.cueEn,
      isCurrent: idx === currentSlotIdx,
    };
  });
}

const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

function computeSevenDayForecast(startDate: Date, natalChart: BaziResult): SevenDayForecastNode[] {
  const nodes: SevenDayForecastNode[] = [];
  for (let offset = 0; offset < 7; offset++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + offset);
    const s = Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const ec = s.getLunar().getEightChar();
    const stem = ec.getDayGan();
    const branch = ec.getDayZhi();
    const ganZhi = `${stem}${branch}`;
    const tg = calculateTenGod(natalChart.dayMaster.stem, stem);
    const tgEn = TEN_GODS_ARCHETYPE_EN[tg]?.title || getTenGodEn(tg);
    const elEn = ELEMENTS_EN[STEM_ELEMENT[stem]];
    const fav = natalChart.favorableElements.includes(elEn)
      ? 'favorable'
      : natalChart.unfavorableElements.includes(elEn)
        ? 'unfavorable'
        : 'neutral';
    const bInts = findDailyBranchInteractions(branch, natalChart);
    const sc = calculateScores(tg, fav, bInts, branch, natalChart).overall;
    const clashesDay = Boolean(BRANCH_CLASHES[branch + natalChart.day.branch]);

    const tag: SevenDayForecastNode['tag'] =
      clashesDay || sc <= 46
        ? 'minefield'
        : sc >= 76
          ? 'strike-peak'
          : 'steady';

    nodes.push({
      dateISO: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      weekdayShortEn: offset === 0 ? 'Today' : WEEKDAY_EN[d.getDay()],
      weekdayShortZh: offset === 0 ? '今日' : WEEKDAY_ZH[d.getDay()],
      ganZhi,
      tenGodZh: tg,
      tenGodEn: tgEn,
      score: sc,
      tag,
      tagLabelZh: tag === 'strike-peak' ? '破局高點' : tag === 'minefield' ? '防沖避坑' : '穩步推進',
      tagLabelEn: tag === 'strike-peak' ? 'Strike Peak' : tag === 'minefield' ? 'Guardrail' : 'Steady',
      cueZh: tag === 'strike-peak'
        ? `${ganZhi}喜用托舉：宜排入重要談判、簽約或公開發聲`
        : tag === 'minefield'
          ? `${ganZhi}${clashesDay ? '沖日支核心宮' : '氣機逆耗'}：避開攤牌爭執與大額衝動決策`
          : `${ganZhi}（${tg}）：適合按部就班深耕手頭主線`,
      cueEn: tag === 'strike-peak'
        ? `${ganZhi} peak tailwind — schedule high-stakes pitches, launches, or asks`
        : tag === 'minefield'
          ? `${ganZhi} ${clashesDay ? 'palace clash' : 'friction'} — avoid ultimatums and impulsive commitments`
          : `${ganZhi} (${tgEn}) — steady execution and deep craft`,
    });
  }
  return nodes;
}

const ANCHOR_COPY: Record<string, {
  doZh: string; doEn: string;
  avoidZh: string; avoidEn: string;
  auraZh: string; auraEn: string;
  allyZh: string; allyEn: string;
  fricZh: string; fricEn: string;
}> = {
  '比肩': {
    doZh: '把一件卡住的事拿去和同級夥伴平視對齊，先定各自邊界再分工。',
    doEn: 'Sync eye-to-eye with one trusted peer and draw clean ownership lines before starting.',
    avoidZh: '忌為了面子獨自硬扛本該協作的任務，或在無意義的意氣之爭裡耗神。',
    avoidEn: 'Skip pride-driven solo heroics and zero-sum turf debates.',
    auraZh: '今日氣場偏「平視獨立」——不適合討好迎合，越乾脆坦誠越贏得尊重。',
    auraEn: 'Your interpersonal field reads self-contained and direct — candor outperforms charm today.',
    allyZh: '同頻助力：說話直接、目標明確的實幹型同事或老友',
    allyEn: 'Best resonance: Candid, self-sufficient peers who respect boundaries',
    fricZh: '易擦火點：試圖越界替你做決定或道德綁架的人',
    fricEn: 'Friction trigger: Micromanagers or guilt-tripping requests',
  },
  '劫财': {
    doZh: '主動收回一個被打碎的兩小時整塊時間，並核對一筆近期計劃外支出。',
    doEn: 'Reclaim one uninterrupted two-hour block and audit one unplanned commitment.',
    avoidZh: '忌在群體熱鬧氛圍下衝動拍板、替人兜底或臨時加碼承諾。',
    avoidEn: 'Never sign, lend, or over-promise in the heat of group momentum.',
    auraZh: '今日人際磁場極熱但暗藏分流——熱鬧局多，守住底牌比廣結善緣更關鍵。',
    auraEn: 'High social magnetism with subtle resource drain — keep your core cards close.',
    allyZh: '同頻助力：懂規則、帳目清楚的外部合作方',
    allyEn: 'Best resonance: Partners who put terms in writing upfront',
    fricZh: '易擦火點：臨時借錢、甩鍋求救或模糊分成的熟人局',
    fricEn: 'Friction trigger: Vague favors and last-minute urgency from acquaintances',
  },
  '食神': {
    doZh: '把腦中打磨已久的一個靈感公開發出去，並留一頓不看螢幕的安靜正餐。',
    doEn: 'Publish or send one piece of original work, then take one unhurried screen-free meal.',
    avoidZh: '忌為了迎合他人審美過度修改初稿，或用熬夜刷手機替代真正的休息。',
    avoidEn: 'Avoid diluting your voice to please a committee or numbing out instead of resting.',
    auraZh: '今日氣場溫潤鬆弛——你的品味與善意很容易讓人卸下防備、主動親近。',
    auraEn: 'Warm, unhurried magnetism — people open up naturally around your calm.',
    allyZh: '同頻助力：有審美共鳴、能接住靈感的創作者與知己',
    allyEn: 'Best resonance: Imaginative collaborators who appreciate nuance',
    fricZh: '易擦火點：催命式奪命連環催與只看KPI的機械溝通',
    fricEn: 'Friction trigger: Relentless clock-watchers and rigid bureaucracy',
  },
  '伤官': {
    doZh: '把最犀利的那條改進洞察寫成可執行方案，只對真正拍板的人精準提出。',
    doEn: 'Channel your sharpest critique into a concrete redesign and pitch only the decision-maker.',
    avoidZh: '忌在公開群聊即興銳評，或在對方防禦心最重時當眾戳破體面。',
    avoidEn: 'Hold back off-the-cuff public takedowns — precision beats collateral damage.',
    auraZh: '今日氣場自帶刀鋒——你一眼就能看穿敷衍與漏洞，留三分餘地就是最高級的掌控。',
    auraEn: 'Electric, incisive presence — soften delivery by 20% so your brilliance actually lands.',
    allyZh: '同頻助力：聽得懂真話、重破局效率的聰明人',
    allyEn: 'Best resonance: Secure minds who welcome unfiltered truth',
    fricZh: '易擦火點：好面子、講資歷卻拿不出邏輯的權威角色',
    fricEn: 'Friction trigger: Fragile egos hiding behind rank or procedure',
  },
  '偏财': {
    doZh: '回覆一個跨界邀約或新線索，用 15 分鐘快速驗證它的真實賠率與可行性。',
    doEn: 'Follow up on one asymmetric lead or cross-domain introduction with a quick reality check.',
    avoidZh: '忌聽風就是雨地重倉投入，或為撐場面買單無效社交。',
    avoidEn: 'Skip status spending and anything pitched as effortless upside.',
    auraZh: '今日氣場開闊靈動——破冰與資源撮合極順，適合走出固定小圈子接觸新面孔。',
    auraEn: 'Fluid, expansive social reach — fresh networks yield more than familiar rooms today.',
    allyZh: '同頻助力：跨行業信息靈通、行動爽快的連接者',
    allyEn: 'Best resonance: Cross-disciplinary connectors and decisive operators',
    fricZh: '易擦火點：畫大餅卻不談具體兌現節點的空談客',
    fricEn: 'Friction trigger: Grand promises with zero concrete milestones',
  },
  '正财': {
    doZh: '清掉一件拖延的實務尾款、合約細節或預算核對，讓確定性落袋為安。',
    doEn: 'Close one tangible loop — an invoice, contract clause, or budget reconciliation.',
    avoidZh: '忌嫌麻煩跳過書面確認，或被短期捷徑打亂原本穩健的節奏。',
    avoidEn: 'Do not wave away fine print or trade durable craft for a flashy shortcut.',
    auraZh: '今日氣場沉穩可信——少說漂亮話、直接交付結果，最能鎖定長期信任。',
    auraEn: 'Grounded, high-trust aura — quiet follow-through speaks louder than any pitch.',
    allyZh: '同頻助力：守時重諾、注重細節交付的長期搭檔',
    allyEn: 'Best resonance: Reliable builders who honor exact timelines',
    fricZh: '易擦火點：朝令夕改、不尊重時間成本的臨時變卦',
    fricEn: 'Friction trigger: Flaky scheduling and moving goalposts',
  },
  '七杀': {
    doZh: '鎖定今天最硬的一塊骨頭，拆出第一步在上午黃金時段直接攻克。',
    doEn: 'Isolate today\'s hardest problem and execute step one during your peak morning window.',
    avoidZh: '忌在高壓催促下秒回重大承諾，給所有關鍵決定強制留出 30 分鐘冷卻期。',
    avoidEn: 'Insert a 30-minute circuit breaker before signing or firing back under pressure.',
    auraZh: '今日氣場凌厲緊繃——自帶生人勿近的決斷威懾力，適合攻堅破局，下班務必主動卸甲。',
    auraEn: 'Commanding, high-voltage presence — built for hard calls, but consciously disarm with loved ones.',
    allyZh: '同頻助力：扛得住事、不玻璃心的鐵血執行派',
    allyEn: 'Best resonance: Calm crisis-tested operators',
    fricZh: '易擦火點：推諉扯皮與反覆試探你底線的消耗戰',
    fricEn: 'Friction trigger: Excuse-making and boundary testing',
  },
  '正官': {
    doZh: '推進一件需要正式確認、合規落檔或公開定調的正事，走正門最快。',
    doEn: 'Advance one matter requiring formal sign-off, clear governance, or official alignment.',
    avoidZh: '忌在正式場合臨時脫稿僥倖繞路，或因顧忌體面而模糊自身訴求。',
    avoidEn: 'Skip informal workarounds in formal arenas — clean protocol protects you.',
    auraZh: '今日氣場端方有度——在談判、匯報與契約場合格外佔優，容易獲得上位者背書。',
    auraEn: 'Composed, authoritative poise — institutional doors open more easily today.',
    allyZh: '同頻助力：講規則、有公信力的前輩與決策層',
    allyEn: 'Best resonance: Principled mentors and institutional decision-makers',
    fricZh: '易擦火點：毫無章法的混亂協作與言而無信',
    fricEn: 'Friction trigger: Sloppy execution and broken commitments',
  },
  '偏印': {
    doZh: '給自己留出 60 分鐘徹底靜音的深度思考窗，從反常識角度重審手頭難題。',
    doEn: 'Guard 60 minutes of airplane-mode solitude to approach a knotty problem sideways.',
    avoidZh: '忌在睡眠不足或過度腦補時揣測他人用意，別把瞬間直覺直接當成最終判決。',
    avoidEn: 'Do not mistake late-night over-interpretation for fact — sleep on sudden suspicions.',
    auraZh: '今日氣場清冷抽離——社交電量偏低是正常的信號，不必強行合群營業。',
    auraEn: 'Cool, observant aura — honor your selective bandwidth rather than forcing small talk.',
    allyZh: '同頻助力：懂留白、不追問、聊得進深水區的極少數知音',
    allyEn: 'Best resonance: Deep thinkers comfortable with silence',
    fricZh: '易擦火點：密集破冰寒暄與淺層情緒宣洩',
    fricEn: 'Friction trigger: Forced small talk and noisy group chats',
  },
  '正印': {
    doZh: '向一位真正有閱歷的長輩或導師請教一個核心困惑，或系統讀完一份硬核長文。',
    doEn: 'Seek counsel from one seasoned mentor or immerse in foundational reading.',
    avoidZh: '忌用「我再準備一下」逃避已經該出手的行動，也別替成年人的課題過度操心。',
    avoidEn: 'Do not use endless preparation as a shelter to delay a clear move.',
    auraZh: '今日氣場安定寬厚——你很容易獲得他人的善意托舉，同時也是身邊人的定心丸。',
    auraEn: 'Restorative, grounded warmth — goodwill and mentorship flow naturally toward you.',
    allyZh: '同頻助力：溫厚有遠見的引路人、家人與老搭檔',
    allyEn: 'Best resonance: Trusted mentors, elders, and long-standing allies',
    fricZh: '易擦火點：急功近利的短期催逼與零和算計',
    fricEn: 'Friction trigger: Transactional hustlers and artificial urgency',
  },
};

const ELEMENT_COLORS: Record<string, string[]> = {
  Wood: ['Emerald', 'Sage', 'Teal'],
  Fire: ['Cinnabar', 'Terracotta', 'Amber'],
  Earth: ['Ochre', 'Champagne', 'Sandstone'],
  Metal: ['Ivory', 'Champagne Gold', 'Platinum'],
  Water: ['Obsidian', 'Midnight Ink', 'Slate Blue'],
};

const ELEMENT_DIRECTIONS: Record<string, string[]> = {
  Wood: ['East', 'Southeast'],
  Fire: ['South'],
  Earth: ['Center', 'Northeast', 'Southwest'],
  Metal: ['West', 'Northwest'],
  Water: ['North'],
};

export function calculateDailyDestiny(
  natalChart: BaziResult,
  targetDate?: Date,
): DailyDestiny {
  const date = targetDate || new Date();
  const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const ec = solar.getLunar().getEightChar();

  const dayGan = ec.getDayGan();
  const dayZhi = ec.getDayZhi();
  const monthGan = ec.getMonthGan();
  const monthZhi = ec.getMonthZhi();
  const yearGan = ec.getYearGan();
  const yearZhi = ec.getYearZhi();

  const dayGanZhi = `${dayGan}${dayZhi}`;
  const dayElement = STEM_ELEMENT[dayGan];
  const todayElementEn = ELEMENTS_EN[dayElement];

  const dmStem = natalChart.dayMaster.stem;
  const tenGod = calculateTenGod(dmStem, dayGan);
  const tenGodEn = getTenGodEn(tenGod);
  const archetypeEn = TEN_GODS_ARCHETYPE_EN[tenGod]?.title || tenGodEn;
  const archetypeZh = TEN_GODS_ARCHETYPE_ZH[tenGod]?.title || tenGod;

  let favorability: 'favorable' | 'unfavorable' | 'neutral' = 'neutral';
  if (natalChart.favorableElements.includes(todayElementEn)) favorability = 'favorable';
  else if (natalChart.unfavorableElements.includes(todayElementEn)) favorability = 'unfavorable';

  const anchor = ANCHOR_COPY[tenGod] || ANCHOR_COPY['比肩'];
  const editorialOracle = generateEditorialWhisper(natalChart, tenGod);
  const branchInteractions = findDailyBranchInteractions(dayZhi, natalChart);
  const scores = calculateScores(tenGod, favorability, branchInteractions, dayZhi, natalChart);

  if (natalChart.currentDaYun) {
    const dyEl = natalChart.currentDaYun.elementEn;
    if (natalChart.favorableElements.includes(dyEl)) scores.overall = Math.min(97, scores.overall + 4);
    else if (natalChart.unfavorableElements.includes(dyEl)) scores.overall = Math.max(18, scores.overall - 4);
  }

  const hourlyCurve = computeHourlyCurve(date, natalChart, scores.overall);
  const sevenDayForecast = computeSevenDayForecast(date, natalChart);
  const favorableElementsEn = natalChart.favorableElements.length > 0 ? natalChart.favorableElements : [todayElementEn];
  const luckyColors = favorableElementsEn.flatMap((el) => ELEMENT_COLORS[el] || []).slice(0, 3);
  const luckyDirections = favorableElementsEn.flatMap((el) => ELEMENT_DIRECTIONS[el] || []).slice(0, 3);

  const descriptionEn = favorability === 'favorable'
    ? `${archetypeEn} aligns with your favorable ${todayElementEn} current — momentum rewards deliberate initiative.`
    : favorability === 'unfavorable'
      ? `${archetypeEn} presses against your chart via ${todayElementEn} — pace yourself and protect clear boundaries.`
      : `${archetypeEn} sets a measured ${todayElementEn} tone — observe where effort flows naturally vs. where friction builds.`;

  const descriptionZh = favorability === 'favorable'
    ? `今日流日引動「${archetypeZh}」且恰逢喜用${FIVE_ELEMENTS[dayElement]}氣托舉——阻力較小，適合順勢推進核心事項。`
    : favorability === 'unfavorable'
      ? `今日流日觸發「${archetypeZh}」且帶忌神${FIVE_ELEMENTS[dayElement]}張力——先守節奏再求突破，留白比滿載更聰明。`
      : `今日流日呈現「${archetypeZh}」中性氣機——不預設吉凶，重點觀察你在關鍵選擇前的一念慣性。`;

  const dayNayin = NAYIN[dayGanZhi] || '';
  const dayNayinEn = NAYIN_EN[dayNayin] || '';
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  return {
    date: dateStr,
    liuRi: {
      stem: dayGan,
      branch: dayZhi,
      ganZhi: dayGanZhi,
      element: FIVE_ELEMENTS[dayElement],
      elementEn: todayElementEn,
      nayin: dayNayin,
      nayinEn: dayNayinEn,
    },
    liuYue: { stem: monthGan, branch: monthZhi, ganZhi: `${monthGan}${monthZhi}` },
    liuNian: { stem: yearGan, branch: yearZhi, ganZhi: `${yearGan}${yearZhi}` },
    dayMasterRelation: {
      tenGod,
      tenGodEn,
      archetypeZh,
      archetypeEn,
      favorability,
      description: descriptionEn,
      descriptionZh,
    },
    branchInteractions,
    scores,
    editorialOracle,
    actionAnchor: { zh: anchor.doZh, en: anchor.doEn },
    avoidAnchor: { zh: anchor.avoidZh, en: anchor.avoidEn },
    actionAnchorZh: anchor.doZh,
    actionAnchorEn: anchor.doEn,
    avoidAnchorZh: anchor.avoidZh,
    avoidAnchorEn: anchor.avoidEn,
    interpersonalAura: {
      headlineZh: anchor.auraZh,
      headlineEn: anchor.auraEn,
      allyCueZh: anchor.allyZh,
      allyCueEn: anchor.allyEn,
      frictionCueZh: anchor.fricZh,
      frictionCueEn: anchor.fricEn,
    },
    interpersonalAuraZh: anchor.auraZh,
    interpersonalAuraEn: anchor.auraEn,
    hourlyCurve,
    sevenDayForecast,
    luckyColors,
    luckyDirections,
    luckyActivities: [anchor.doEn],
    avoidActivities: [anchor.avoidEn],
  };
}

export function dailyDestinyToText(daily: DailyDestiny, natalChart: BaziResult): string {
  const peakHours = daily.hourlyCurve
    .filter((h) => h.state === 'peak' || h.state === 'flow')
    .slice(0, 2)
    .map((h) => `${h.branch} (${h.span}, ${h.score}/100)`)
    .join(', ');

  return [
    `=== Daily Qi & Time Compass (${daily.date}) ===`,
    `Pillars: Day ${daily.liuRi.ganZhi} (${daily.liuRi.elementEn} · ${daily.liuRi.nayinEn}) | Month ${daily.liuYue.ganZhi} | Year ${daily.liuNian.ganZhi}`,
    `Day Master Resonance: ${natalChart.dayMaster.stem} → ${daily.dayMasterRelation.tenGod} / ${daily.dayMasterRelation.archetypeEn} (${daily.dayMasterRelation.favorability})`,
    `Overall Momentum: ${daily.scores.overall}/100 (Career ${daily.scores.career} · Bond ${daily.scores.relationships} · Vitality ${daily.scores.health} · Capital ${daily.scores.wealth})`,
    `Editorial Whisper: ${daily.editorialOracle.whisperEn}`,
    `Action Anchor: ${daily.actionAnchor.en}`,
    `Boundary Caution: ${daily.avoidAnchor.en}`,
    `Interpersonal Aura: ${daily.interpersonalAura.headlineEn}`,
    peakHours ? `Prime Intraday Shichen Windows: ${peakHours}` : '',
    daily.branchInteractions.length > 0
      ? `Natal Palace Triggers: ${daily.branchInteractions.map((b) => `${b.type} [${b.withPillar}]`).join('; ')}`
      : 'Natal Palace Triggers: Quiet baseline (no direct clash/combination today)',
  ].filter(Boolean).join('\n');
}
