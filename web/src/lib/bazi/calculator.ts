/**
 * Daimon BaZi Engine 3.0 — Zero-Hallucination Astronomical & Classical Precision
 *
 * Upgrades in 0.9.0:
 * 1. Live True Solar Time Calibration (`previewTrueSolarTime`): Equation of Time + Longitude + Historical IANA DST + Early/Late Zi split
 * 2. Twelve Life Stages (`十二长生` — Yang forward / Yin reverse) on every pillar (Day Master stage + self-sitting stage)
 * 3. Heavenly Stem Combinations & Clashes (`天干五合/四冲`) + True Transformation vs. Bound Combination (`真合化` vs `合绊`)
 * 4. Complete Earthly Branch Spectrum: 六冲, 六合 (with transformation check), 六害, 六破, 三刑, 自刑, 三合局, 三会方
 * 5. Minute-Exact Solar Term (`节`) Audit & Full 80-Year Interactive Decade × Annual Timeline (`annualTimeline`)
 * 6. Honest Three-Pillar Mode (`hour === null`) with 12-Shichen Sensitivity Sweep & Reverse Calibration (`unknownHourAnalysis`)
 */

// @ts-expect-error - lunar-javascript doesn't have type declarations
import { Solar } from 'lunar-javascript';

import {
  FIVE_ELEMENTS, ELEMENTS_EN, ELEMENTS_COLOR, ELEMENTS_EMOJI,
  STEM_ELEMENT, STEM_POLARITY, BRANCH_ELEMENT, BRANCH_HIDDEN_STEMS, BRANCH_HIDDEN_WEIGHTS,
  HEAVENLY_STEMS, EARTHLY_BRANCHES,
  STEMS_PINYIN, BRANCHES_PINYIN,
  BRANCHES_ANIMAL, BRANCHES_ANIMAL_CN,
  TEN_GODS_MEANING, TEN_GODS_ARCHETYPE_EN, TEN_GODS_ARCHETYPE_ZH,
  NAYIN, NAYIN_EN,
  getChangSheng,
} from './constants';

import {
  analyzeShenSha, analyzeKongWang, analyzeChartPattern, assessShenShaPlacement,
  ShenSha, KongWang, ChartPattern,
} from './shensha';

import { analyzeGeJu, patternSourceLabel, tenGodOf } from './geju';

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
  hiddenStemWeights: number[];
  tenGod: string;
  tenGodEn: string;
  tenGodArchetypeEn: string;
  tenGodArchetypeZh: string;
  tenGodMeaning: string;
  tenGodZhi: string[];
  changSheng: string;        // Day Master's 12-stage in this branch
  changShengEn: string;
  selfChangSheng: string;    // Pillar stem's own sitting 12-stage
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
  tenGod: string;
  tenGodEn: string;
  changSheng: string;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  element: string;
  elementEn: string;
  branchElementEn: string;
  score: number;             // 0..100 favorability index for this decade
  phase: 'surge' | 'build' | 'pivot' | 'conserve';
  themeZh: string;
  themeEn: string;
  isCurrent: boolean;
}

export interface LiuNianInfo {
  year: number;
  ganZhi: string;
  stem: string;
  branch: string;
  age: number;
  tenGod: string;
  tenGodEn: string;
  decadeGanZhi: string;
  score: number;             // 0..100 deterministic annual timing score
  momentum: 'surge' | 'build' | 'pivot' | 'conserve';
  headlineZh: string;
  headlineEn: string;
  actionWindowZh: string;
  actionWindowEn: string;
  verificationCueZh: string; // For past years: "Did you experience X?"
  verificationCueEn: string;
  isCurrent: boolean;
}

export interface StemInteraction {
  type: 'combination' | 'clash';
  typeCn: string;
  stems: [string, string];
  pillars: [string, string];
  targetElementEn?: string;
  transformed: boolean;      // true = 真合化 (supported by Month Command), false = 合绊 (bound)
  descriptionZh: string;
  descriptionEn: string;
}

export interface BranchInteraction {
  type: 'clash' | 'combination' | 'harm' | 'punishment' | 'breach';
  typeCn: string;
  branches: string[];
  pillars: string[];
  transformed?: boolean;
  targetElementEn?: string;
  description: string;
  descriptionZh: string;
}

export interface SolarTermAudit {
  prevJieName: string;
  prevJieTime: string;
  minutesSincePrevJie: number;
  nextJieName: string;
  nextJieTime: string;
  minutesUntilNextJie: number;
  luckOnsetYears: number;
  luckOnsetMonths: number;
  luckStartSolarDate: string | null;
}

export interface ShichenCandidateSummary {
  shichenIndex: number;
  branch: string;
  nameZh: string;
  spanLabel: string;
  hourGanZhi: string;
  hourTenGod: string;
  dayMasterStrength: 'strong' | 'weak' | 'balanced';
  patternName: string;
  favorableElements: string[];
  triggersSpouseClash: boolean;
  traitHintZh: string;
  traitHintEn: string;
}

export interface UnknownHourAnalysis {
  stabilityScore: number;    // 0..100 how stable favorable elements remain across all 12 hours
  dominantStrengthConsensus: 'strong' | 'weak' | 'balanced';
  consensusFavorableElements: string[];
  invariantTruthsZh: string[];
  invariantTruthsEn: string[];
  sensitiveAxesZh: string[];
  sensitiveAxesEn: string[];
  calibrationQuestions: {
    id: string;
    questionZh: string;
    questionEn: string;
    options: { labelZh: string; labelEn: string; favoredBranches: string[] }[];
  }[];
  shichenCandidates: ShichenCandidateSummary[];
}

export interface SoulPrism {
  guardianTitleZh: string;
  guardianTitleEn: string;
  daylightAuraZh: string;
  daylightAuraEn: string;
  midnightShadowZh: string;
  midnightShadowEn: string;
  asymmetricGiftZh: string;
  asymmetricGiftEn: string;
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
    descriptionEn: string;
  };
  soulPrism: SoulPrism;
  fiveElements: ElementCount[];
  dayMasterStrength: 'strong' | 'weak' | 'balanced';
  isFollow: boolean;
  strengthAnalysis: string;
  strengthAnalysisZh: string;
  favorableElements: string[];
  unfavorableElements: string[];
  daYun: DaYunPillar[];
  currentDaYun: DaYunPillar | null;
  liuNian: LiuNianInfo[];
  annualTimeline: LiuNianInfo[];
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
  solarTermAudit: SolarTermAudit;
  stemInteractions: StemInteraction[];
  branchInteractions: BranchInteraction[];
  shenSha: ShenSha[];
  kongWang: KongWang;
  chartPattern: ChartPattern;
  unknownHourAnalysis: UnknownHourAnalysis | null;
}

export type TimeBasis = 'standard' | 'true-solar';

export interface CalculateBaziOptions {
  skipLuck?: boolean;
  skipUnknownSweep?: boolean;
  minute?: number;
  longitude?: number;
  latitude?: number;
  tzMeridian?: number;
  timeZone?: string;
  timeBasis?: TimeBasis;
  dayBoundarySect?: 1 | 2;
}

export interface CalculationAudit {
  engine: 'lunar-javascript';
  engineVersion: '1.7.7';
  methodVersion: 'daimon-bazi-3.0';
  inputClockTime: string;
  calculatedTime: string;
  timeBasis: TimeBasis;
  longitude: number | null;
  latitude: number | null;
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

// ==================== Day Master & Soul Prism Archetypes ====================

const DAY_MASTER_META: Record<string, {
  zh: string;
  en: string;
  guardianZh: string;
  guardianEn: string;
  dayZh: string;
  dayEn: string;
  nightZh: string;
  nightEn: string;
  giftZh: string;
  giftEn: string;
}> = {
  '甲': {
    zh: '甲木如破土巨杉，骨子裡重原則、有主心骨，寧折不彎。',
    en: 'Ancient Redwood (Yang Wood) — built for upward spine, structural principle, and sheltering responsibility.',
    guardianZh: '蒼林守界使 · 甲木',
    guardianEn: 'The Canopy Sovereign · Jia Wood',
    dayZh: '外人眼裡你扛得住事、講體面、給人極強的秩序感與依靠感，越混亂越像定海神針。',
    dayEn: 'By daylight you read as composed, load-bearing, and quietly unshakeable — the person everyone leans on when plans fracture.',
    nightZh: '凌晨兩點關上門，你極少向人示弱；一旦覺得自己失控或被迫低頭，內心會產生劇烈的自我苛責與孤獨感。',
    nightEn: 'At 2 AM you rarely know how to put the armor down; asking for help feels harder than carrying twice the weight alone.',
    giftZh: '在所有人猶豫觀望時，率先立起長期骨架與方向標。',
    giftEn: 'Setting the architectural spine of a venture while others are still negotiating the fog.',
  },
  '乙': {
    zh: '乙木如繞石青藤，感知極細、韌性驚人，懂得順勢生長。',
    en: 'Wind-Bent Bamboo (Yin Wood) — attuned to micro-currents, resilient through adaptation rather than brute force.',
    guardianZh: '幽篁聽風使 · 乙木',
    guardianEn: 'The Sylvan Weaver · Yi Wood',
    dayZh: '溫和有分寸、審美在線、極善察言觀色，總能讓緊繃的場子自然鬆弛下來。',
    dayEn: 'In company you move with effortless tact and aesthetic grace, reading the room three beats ahead.',
    nightZh: '深夜裡你常反覆咀嚼別人無心的一句話，表面退讓順從，心底卻有一條誰也碰不得的隱秘底線。',
    nightEn: 'Late at night you replay subtle shifts in tone, privately exhausted from absorbing everyone else\'s weather.',
    giftZh: '以柔克剛的迂迴滲透力——在看似無路處找到最省力的生長縫隙。',
    giftEn: 'Finding the oblique, low-friction path around obstacles that break more rigid minds.',
  },
  '丙': {
    zh: '丙火如正午烈陽，坦蕩熾熱、不藏私心，自帶破暗氣場。',
    en: 'Meridian Sun (Yang Fire) — unmistakable presence, candid warmth, and rapid catalytic momentum.',
    guardianZh: '曜日司辰使 · 丙火',
    guardianEn: 'The Solar Herald · Bing Fire',
    dayZh: '自帶聚光燈與感染力，說話直給、厭惡彎彎繞繞，能瞬間點燃一個團隊或一段關係。',
    dayEn: 'By day you radiate clarity and kinetic conviction — allergic to petty politics, quick to ignite momentum.',
    nightZh: '熱鬧散盡後的落差感最噬人；你照亮所有人，卻很少相信有人能真正接住你突然熄火時的倦意。',
    nightEn: 'At 2 AM the silence after high output hits hard; you warm the whole room yet struggle to let anyone witness your ember state.',
    giftZh: '一眼驅散曖昧與拖延的破局點火器。',
    giftEn: 'Cutting through months of hesitation with a single unmistakable act of conviction.',
  },
  '丁': {
    zh: '丁火如暗夜星燭，外靜內熾，洞察幽微而專注深情。',
    en: 'Obsidian Lantern (Yin Fire) — focused luminescence, psychological X-ray vision, quiet intensity.',
    guardianZh: '星燈觀心使 · 丁火',
    guardianEn: 'The Nocturne Flame · Ding Fire',
    dayZh: '克制、有禮、分寸極佳，平時不搶話鋒，可一旦開口往往一針見血切中要害。',
    dayEn: 'Outwardly measured, observant, and selective — when you speak, you name the exact nerve everyone else danced around.',
    nightZh: '精神長年處於高敏低耗的「微燃」狀態，對敷衍與背叛零容忍，容易在深夜陷入反覆推演的精神內耗。',
    nightEn: 'At 2 AM your mind refuses to dim, stress-testing motives and guarding a fiercely private inner altar.',
    giftZh: '在資訊迷霧中鎖定唯一真問題的穿透式直覺。',
    giftEn: 'Seeing the single decisive detail in the dark before consensus catches up.',
  },
  '戊': {
    zh: '戊土如蒼莽高山，沉穩厚重、重諾守信，能容萬物起伏。',
    en: 'Basalt Ridge (Yang Earth) — gravitational steadiness, institutional trust, long-horizon containment.',
    guardianZh: '崑崙鎮岳使 · 戊土',
    guardianEn: 'The Mountain Warden · Wu Earth',
    dayZh: '情緒極少外露，給人踏實可靠的壓艙石印象，越是大事臨頭越能穩住陣腳。',
    dayEn: 'You project calm gravity and high-trust permanence — people instinctively hand you their hardest problems.',
    nightZh: '習慣把焦慮壓進沉默裡獨自消化，最怕改變已經建立好的秩序，有時明明已經超載卻死活不肯喊停。',
    nightEn: 'At 2 AM unspoken weight calcifies into stubborn silence; you delay necessary pivots rather than admit uncertainty.',
    giftZh: '把散亂資源與人心聚合成長期資產的承載力。',
    giftEn: 'Holding high-pressure complexity steady long enough for compounding to work.',
  },
  '己': {
    zh: '己土如沃野庭園，細膩務實、包納百川，善於無聲成事。',
    en: 'Cultivated Loam (Yin Earth) — quiet craftsmanship, nuanced care, and grounded integrative skill.',
    guardianZh: '息壤司農使 · 己土',
    guardianEn: 'The Orchard Keeper · Ji Earth',
    dayZh: '周到、務實、不顯山露水，能把複雜瑣碎的局面打理得井井有條，讓人如沐春風。',
    dayEn: 'Practical, perceptive, and quietly indispensable — you make intricate systems and relationships actually work.',
    nightZh: '總是不自覺替別人兜底，深夜算帳時才驚覺照顧了所有人，唯獨把自己的真實慾望排在了最後。',
    nightEn: 'At 2 AM resentment whispers when over-accommodation goes unseen, leaving your own ambitions deferred.',
    giftZh: '把抽象構想落地為可持續運轉日常的培育手腕。',
    giftEn: 'Turning fragile ideas and people into durable, living realities.',
  },
  '庚': {
    zh: '庚金如淬火重劍，果決鋒利、黑白分明，天生為破局而生。',
    en: 'Forged Steel (Yang Metal) — surgical decisiveness, structural justice, zero tolerance for rot.',
    guardianZh: '霜刃斷機使 · 庚金',
    guardianEn: 'The Tempered Blade · Geng Metal',
    dayZh: '乾脆利落、重效率講結果，遇到爛攤子敢於直接揮刀止損，絕不拖泥帶水。',
    dayEn: 'Direct, unsentimental, and clarifying — you sever dead weight cleanly where others stall for months.',
    nightZh: '刀鋒對外也對內；深夜裡你對「不夠強、不夠快」的自己極度不耐煩，柔軟的一面只敢留給極少數絕對安全的人。',
    nightEn: 'At 2 AM the blade turns inward; tenderness feels risky, and impatience with imperfection keeps your jaw clenched.',
    giftZh: '關鍵時刻快刀斬亂麻的止損與重構魄力。',
    giftEn: 'Clean, courageous subtraction under extreme pressure.',
  },
  '辛': {
    zh: '辛金如琢玉霜晶，審美挑剔、清冷敏銳，追求極致純度。',
    en: 'Cut Diamond (Yin Metal) — crystalline precision, aristocratic taste, incorruptible standards.',
    guardianZh: '瑤光鑑微使 · 辛金',
    guardianEn: 'The Prism Jeweler · Xin Metal',
    dayZh: '體面、精緻、說話留三分餘地卻字字精準，對品質、美感與真實度有著近乎潔癖的標準。',
    dayEn: 'Refined, articulate, and exacting — you spot counterfeit quality or false sentiment within seconds.',
    nightZh: '自尊極薄極脆；表面雲淡風輕地翻篇，心裡卻把每一次失禮與粗糙記在暗帳上，很難真正原諒平庸。',
    nightEn: 'At 2 AM your sensitivity to coarseness aches; behind cool poise sits a fiercely guarded pride.',
    giftZh: '在90分基礎上提純出100分稀缺質感的點金之眼。',
    giftEn: 'Elevating good work into unmistakable, museum-grade distinction.',
  },
  '壬': {
    zh: '壬水如奔湧江海，格局開闊、縱橫跌宕，永不甘於死水一潭。',
    en: 'Oceanic Tide (Yang Water) — panoramic intelligence, strategic fluidity, unstoppable momentum.',
    guardianZh: '滄溟巡潮使 · 壬水',
    guardianEn: 'The Tidal Navigator · Ren Water',
    dayZh: '聰明通透、視野極廣、反應極快，無論扔進什麼新環境都能迅速摸清規則並掌握主動。',
    dayEn: 'Expansive, quick-silver, and cosmopolitan — you synthesize whole ecosystems while others stare at fragments.',
    nightZh: '因為看穿太多可能性，反而極難真正定錨；深夜裡常有一種「哪裡都能去，卻不知哪裡值得停靠」的漂泊感。',
    nightEn: 'At 2 AM boundless optionality turns into existential restlessness — fearing stagnation almost as much as confinement.',
    giftZh: '跨週期、跨領域調動全局勢能的宏觀操盤感。',
    giftEn: 'Reading macro currents early and routing momentum around any dam.',
  },
  '癸': {
    zh: '癸水如深谷寒露，至柔至靈、潛行無聲，直覺近乎通靈。',
    en: 'Subterranean Spring (Yin Water) — quiet omniscience, emotional alchemy, deep-time patience.',
    guardianZh: '玄淵聽露使 · 癸水',
    guardianEn: 'The Mist Oracle · Gui Water',
    dayZh: '低調內斂、不爭表面輸贏，讓人毫無防備，實則心如明鏡，把每個人的底牌看得清清楚楚。',
    dayEn: 'Gentle, understated, and disarming — yet nothing escapes your peripheral radar.',
    nightZh: '情緒滲透力太強，容易在深夜吸納周遭的暗流與悲觀，陷入無聲的抽離與精神冬眠。',
    nightEn: 'At 2 AM porous empathy floods the banks, pulling you into private withdrawal until your waters clear.',
    giftZh: '於無聲處洞察人心潛流與週期暗湧的先知型直覺。',
    giftEn: 'Sensing invisible inflection points long before they surface in data.',
  },
};

// ==================== Stem & Branch Interaction Rules ====================

const STEM_COMBOS: { pair: [string, string]; targetEl: string; cn: string }[] = [
  { pair: ['甲', '己'], targetEl: 'Earth', cn: '甲己合化土' },
  { pair: ['乙', '庚'], targetEl: 'Metal', cn: '乙庚合化金' },
  { pair: ['丙', '辛'], targetEl: 'Water', cn: '丙辛合化水' },
  { pair: ['丁', '壬'], targetEl: 'Wood', cn: '丁壬合化木' },
  { pair: ['戊', '癸'], targetEl: 'Fire', cn: '戊癸合化火' },
];

const STEM_CLASHES: { pair: [string, string]; cn: string }[] = [
  { pair: ['甲', '庚'], cn: '甲庚相冲' },
  { pair: ['乙', '辛'], cn: '乙辛相冲' },
  { pair: ['丙', '壬'], cn: '丙壬相冲' },
  { pair: ['丁', '癸'], cn: '丁癸相冲' },
];

const BRANCH_CLASHES: Record<string, string> = {
  '子午': '子午冲', '午子': '子午冲',
  '丑未': '丑未冲', '未丑': '丑未冲',
  '寅申': '寅申冲', '申寅': '寅申冲',
  '卯酉': '卯酉冲', '酉卯': '卯酉冲',
  '辰戌': '辰戌冲', '戌辰': '辰戌冲',
  '巳亥': '巳亥冲', '亥巳': '巳亥冲',
};

const BRANCH_COMBOS: Record<string, { cn: string; targetEl: string }> = {
  '子丑': { cn: '子丑合土', targetEl: 'Earth' }, '丑子': { cn: '子丑合土', targetEl: 'Earth' },
  '寅亥': { cn: '寅亥合木', targetEl: 'Wood' },  '亥寅': { cn: '寅亥合木', targetEl: 'Wood' },
  '卯戌': { cn: '卯戌合火', targetEl: 'Fire' },  '戌卯': { cn: '卯戌合火', targetEl: 'Fire' },
  '辰酉': { cn: '辰酉合金', targetEl: 'Metal' }, '酉辰': { cn: '辰酉合金', targetEl: 'Metal' },
  '巳申': { cn: '巳申合水', targetEl: 'Water' }, '申巳': { cn: '巳申合水', targetEl: 'Water' },
  '午未': { cn: '午未合土', targetEl: 'Earth' }, '未午': { cn: '午未合土', targetEl: 'Earth' },
};

const BRANCH_HARMS: Record<string, string> = {
  '子未': '子未害', '未子': '子未害',
  '丑午': '丑午害', '午丑': '丑午害',
  '寅巳': '寅巳害', '巳寅': '寅巳害',
  '卯辰': '卯辰害', '辰卯': '卯辰害',
  '申亥': '申亥害', '亥申': '申亥害',
  '酉戌': '酉戌害', '戌酉': '酉戌害',
};

const BRANCH_BREACHES: Record<string, string> = {
  '子酉': '子酉破', '酉子': '子酉破',
  '丑辰': '丑辰破', '辰丑': '丑辰破',
  '寅亥': '寅亥破', '亥寅': '寅亥破',
  '卯午': '卯午破', '午卯': '卯午破',
  '巳申': '巳申破', '申巳': '巳申破',
  '未戌': '未戌破', '戌未': '未戌破',
};

const BRANCH_PUNISHMENTS: Record<string, string> = {
  '子卯': '子卯無禮之刑', '卯子': '子卯無禮之刑',
  '寅巳': '寅巳無恩之刑', '巳寅': '寅巳無恩之刑',
  '巳申': '巳申相刑', '申巳': '巳申相刑',
  '寅申': '寅申相刑', '申寅': '寅申相刑',
  '丑戌': '丑戌恃勢之刑', '戌丑': '丑戌恃勢之刑',
  '戌未': '戌未恃勢之刑', '未戌': '戌未恃勢之刑',
  '丑未': '丑未相刑', '未丑': '丑未相刑',
  '辰辰': '辰辰自刑', '午午': '午午自刑', '酉酉': '酉酉自刑', '亥亥': '亥亥自刑',
};

function isTransformSupported(targetElementEn: string, monthBranch: string, visibleStems: string[]): boolean {
  const targetIdx = (ELEMENTS_EN as readonly string[]).indexOf(targetElementEn);
  if (targetIdx < 0) return false;
  const monthEl = BRANCH_ELEMENT[monthBranch];
  const monthSupports = monthEl === targetIdx || (monthEl + 1) % 5 === targetIdx;
  const stemSupports = visibleStems.some((s) => STEM_ELEMENT[s] === targetIdx);
  return monthSupports && stemSupports;
}

function findStemInteractions(
  stems: { stem: string; label: string }[],
  monthBranch: string,
): StemInteraction[] {
  const out: StemInteraction[] = [];
  const allVisible = stems.map((s) => s.stem);
  for (let i = 0; i < stems.length; i++) {
    for (let j = i + 1; j < stems.length; j++) {
      const a = stems[i].stem;
      const b = stems[j].stem;
      for (const c of STEM_COMBOS) {
        if ((a === c.pair[0] && b === c.pair[1]) || (a === c.pair[1] && b === c.pair[0])) {
          const adjacent = Math.abs(i - j) === 1;
          const transformed = adjacent && isTransformSupported(c.targetEl, monthBranch, allVisible);
          out.push({
            type: 'combination',
            typeCn: transformed ? `${c.cn}（真化）` : `${c.cn.slice(0, 3)}（合絆）`,
            stems: [a, b],
            pillars: [stems[i].label, stems[j].label],
            targetElementEn: c.targetEl,
            transformed,
            descriptionZh: transformed
              ? `${stems[i].label}與${stems[j].label}緊貼且得月令引化，構成「${c.cn}」真化局，能量徹底轉向${FIVE_ELEMENTS[(ELEMENTS_EN as readonly string[]).indexOf(c.targetEl)]}。`
              : `${stems[i].label}與${stems[j].label}天干相合但未得令成化，屬「合絆（合而不化）」，表現為彼此牽制與隱性羈絆。`,
            descriptionEn: transformed
              ? `Adjacent stems (${stems[i].label}–${stems[j].label}) backed by seasonal command achieve True Transformation into ${c.targetEl}.`
              : `Stems (${stems[i].label}–${stems[j].label}) bind in magnetic attraction without full seasonal transformation (Bound Combination).`,
          });
        }
      }
      for (const cl of STEM_CLASHES) {
        if ((a === cl.pair[0] && b === cl.pair[1]) || (a === cl.pair[1] && b === cl.pair[0])) {
          out.push({
            type: 'clash',
            typeCn: cl.cn,
            stems: [a, b],
            pillars: [stems[i].label, stems[j].label],
            transformed: false,
            descriptionZh: `${stems[i].label}與${stems[j].label}出現「${cl.cn}」，表層動機與外顯立場容易出現直接交鋒與決斷切換。`,
            descriptionEn: `Direct Heavenly Stem clash (${cl.cn}) between ${stems[i].label} and ${stems[j].label} — overt tension driving decisive pivots.`,
          });
        }
      }
    }
  }
  return out;
}

function findBranchInteractions(
  pillars: { branch: string; label: string }[],
  monthBranch: string,
  visibleStems: string[],
): BranchInteraction[] {
  const interactions: BranchInteraction[] = [];
  for (let i = 0; i < pillars.length; i++) {
    for (let j = i + 1; j < pillars.length; j++) {
      const key = pillars[i].branch + pillars[j].branch;
      if (BRANCH_CLASHES[key]) {
        interactions.push({
          type: 'clash',
          typeCn: '冲',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_CLASHES[key]} — Dynamic structural tension between ${pillars[i].label} and ${pillars[j].label} palaces; catalyzes movement and clean breaks.`,
          descriptionZh: `${BRANCH_CLASHES[key]}（${pillars[i].label}×${pillars[j].label}）——根基宮位對沖，主變動、遷移或舊結構打破重組。`,
        });
      }
      if (BRANCH_COMBOS[key]) {
        const meta = BRANCH_COMBOS[key];
        const adjacent = Math.abs(i - j) === 1;
        const transformed = adjacent && isTransformSupported(meta.targetEl, monthBranch, visibleStems);
        interactions.push({
          type: 'combination',
          typeCn: transformed ? '合化' : '六合',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          transformed,
          targetElementEn: meta.targetEl,
          description: transformed
            ? `${meta.cn} (True Transformation) — ${pillars[i].label} and ${pillars[j].label} fuse into ${meta.targetEl} backed by seasonal qi.`
            : `${meta.cn} (Bound Harmony) — ${pillars[i].label} and ${pillars[j].label} interlock in stabilizing affinity without full element conversion.`,
          descriptionZh: transformed
            ? `${meta.cn}（得令真化）——${pillars[i].label}與${pillars[j].label}緊貼成化，凝聚為強勁的同向合力。`
            : `${meta.cn}（合絆親和）——${pillars[i].label}與${pillars[j].label}暗中相吸互鎖，能緩衝衝突亦可能帶來黏著牽絆。`,
        });
      }
      if (BRANCH_HARMS[key]) {
        interactions.push({
          type: 'harm',
          typeCn: '害',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_HARMS[key]} — Unspoken expectation mismatch between ${pillars[i].label} and ${pillars[j].label}.`,
          descriptionZh: `${BRANCH_HARMS[key]}（${pillars[i].label}×${pillars[j].label}）——隱性錯位與未說破的期待落差，宜把邊界擺上檯面。`,
        });
      }
      if (BRANCH_PUNISHMENTS[key] && !BRANCH_CLASHES[key]) {
        interactions.push({
          type: 'punishment',
          typeCn: '刑',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_PUNISHMENTS[key]} — Internalized friction or perfectionist self-pressure across ${pillars[i].label} and ${pillars[j].label}.`,
          descriptionZh: `${BRANCH_PUNISHMENTS[key]}（${pillars[i].label}×${pillars[j].label}）——高標準自我較勁或程序性摩擦，切忌鑽牛角尖。`,
        });
      }
      if (BRANCH_BREACHES[key] && !BRANCH_COMBOS[key]) {
        interactions.push({
          type: 'breach',
          typeCn: '破',
          branches: [pillars[i].branch, pillars[j].branch],
          pillars: [pillars[i].label, pillars[j].label],
          description: `${BRANCH_BREACHES[key]} — Minor structural flaw requiring detail verification between ${pillars[i].label} and ${pillars[j].label}.`,
          descriptionZh: `${BRANCH_BREACHES[key]}（${pillars[i].label}×${pillars[j].label}）——細節縫隙或節奏小裂口，提前複核即可化解。`,
        });
      }
    }
  }

  // 三合局 / 三会方
  const TRIPLES: { set: string[]; name: string; targetEl: string; cn: '三合' | '三会' }[] = [
    { set: ['申', '子', '辰'], name: '申子辰三合水局', targetEl: 'Water', cn: '三合' },
    { set: ['亥', '卯', '未'], name: '亥卯未三合木局', targetEl: 'Wood', cn: '三合' },
    { set: ['寅', '午', '戌'], name: '寅午戌三合火局', targetEl: 'Fire', cn: '三合' },
    { set: ['巳', '酉', '丑'], name: '巳酉丑三合金局', targetEl: 'Metal', cn: '三合' },
    { set: ['寅', '卯', '辰'], name: '寅卯辰三會東方木', targetEl: 'Wood', cn: '三会' },
    { set: ['巳', '午', '未'], name: '巳午未三會南方火', targetEl: 'Fire', cn: '三会' },
    { set: ['申', '酉', '戌'], name: '申酉戌三會西方金', targetEl: 'Metal', cn: '三会' },
    { set: ['亥', '子', '丑'], name: '亥子丑三會北方水', targetEl: 'Water', cn: '三会' },
  ];
  for (const g of TRIPLES) {
    if (g.set.every((b) => pillars.some((p) => p.branch === b))) {
      const labels = Array.from(new Set(g.set.flatMap((b) => pillars.filter((p) => p.branch === b).map((p) => p.label))));
      interactions.push({
        type: 'combination',
        typeCn: g.cn,
        branches: g.set,
        pillars: labels,
        transformed: true,
        targetElementEn: g.targetEl,
        description: `${g.name} — Grand elemental convergence into ${g.targetEl} across ${labels.join('–')}.`,
        descriptionZh: `${g.name}——地支三方匯聚成局，形成貫穿全盤的強大${FIVE_ELEMENTS[(ELEMENTS_EN as readonly string[]).indexOf(g.targetEl)]}氣勢場。`,
      });
    }
  }

  return interactions;
}

// ==================== Pillar & Element Helpers ====================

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
  dayStem: string,
  stem: string,
  branch: string,
  nayin: string,
  tenGodGan: string,
  tenGodZhi: string[],
  hiddenStems: string[],
): Pillar {
  const si = getStemIdx(stem);
  const bi = getBranchIdx(branch);
  const dmStage = getChangSheng(dayStem, branch);
  const selfStage = getChangSheng(stem, branch);
  const archEn = TEN_GODS_ARCHETYPE_EN[tenGodGan]?.title || getTenGodEn(tenGodGan);
  const archZh = TEN_GODS_ARCHETYPE_ZH[tenGodGan]?.title || tenGodGan;
  const weights = BRANCH_HIDDEN_WEIGHTS[branch] || hiddenStems.map((_, idx) => (idx === 0 ? 0.6 : 0.2));

  return {
    stem,
    branch,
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
    hiddenStemWeights: weights,
    tenGod: tenGodGan,
    tenGodEn: getTenGodEn(tenGodGan),
    tenGodArchetypeEn: archEn,
    tenGodArchetypeZh: archZh,
    tenGodMeaning: TEN_GODS_MEANING[tenGodGan] || '',
    tenGodZhi: tenGodZhi.map((t) => getTenGodEn(t)),
    changSheng: dmStage.cn,
    changShengEn: dmStage.en,
    selfChangSheng: selfStage.cn,
  };
}

function calculateElements(pillars: Pillar[]): ElementCount[] {
  const counts = [0, 0, 0, 0, 0];
  const posW = [1.0, 1.85, 1.25, 0.95]; // Year, Month (月令司权), Day, Hour
  pillars.forEach((p, idx) => {
    const w = posW[idx] ?? 1;
    counts[STEM_ELEMENT[p.stem]] += 2.0;
    counts[BRANCH_ELEMENT[p.branch]] += 1.4 * w;
    for (let i = 0; i < p.hiddenStems.length; i++) {
      const hw = p.hiddenStemWeights[i] ?? (i === 0 ? 0.6 : 0.2);
      counts[STEM_ELEMENT[p.hiddenStems[i]]] += 1.4 * hw * w;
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

const TIAOHOU: Record<string, Record<string, string>> = {
  '丙': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
  '丁': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
  '甲': { '巳': 'Water', '午': 'Water', '未': 'Water', '亥': 'Fire', '子': 'Fire' },
  '乙': { '巳': 'Water', '午': 'Water', '未': 'Water', '亥': 'Fire', '子': 'Fire' },
  '戊': { '巳': 'Water', '午': 'Water', '未': 'Water', '亥': 'Fire', '子': 'Fire' },
  '己': { '巳': 'Water', '午': 'Water', '未': 'Water', '亥': 'Fire', '子': 'Fire' },
  '庚': { '巳': 'Water', '午': 'Water', '亥': 'Fire', '子': 'Fire' },
  '辛': { '巳': 'Water', '午': 'Water', '亥': 'Fire', '子': 'Fire' },
  '壬': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
  '癸': { '亥': 'Fire', '子': 'Fire', '丑': 'Fire' },
};

const EL_CN_SHORT: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

function analyzeDayMasterStrength(
  dayElement: number,
  dayStem: string,
  monthBranch: string,
  elements: ElementCount[],
) {
  const sealIdx = ((dayElement - 1) + 5) % 5;
  const outputIdx = (dayElement + 1) % 5;
  const el = ELEMENTS_EN[dayElement];
  const sealEn = ELEMENTS_EN[sealIdx];
  const drain = ELEMENTS_EN[outputIdx];
  const control = ELEMENTS_EN[(dayElement + 2) % 5];

  let support = elements[dayElement].percentage + elements[sealIdx].percentage;
  const monthMain = STEM_ELEMENT[(BRANCH_HIDDEN_STEMS[monthBranch] || [])[0]];
  let deLingEn: string;
  let deLingZh: string;
  if (monthMain === dayElement) {
    support += 12; deLingEn = 'commands the seasonal qi (得令)'; deLingZh = '得月令本氣當旺';
  } else if (monthMain === sealIdx) {
    support += 8; deLingEn = 'nourished by seasonal resource (月令印星相生)'; deLingZh = '得月令印星相生';
  } else if (monthMain === outputIdx) {
    support -= 8; deLingEn = 'venting into seasonal output (月令食傷泄氣)'; deLingZh = '月令食傷泄秀';
  } else {
    support -= 10; deLingEn = 'tempered against seasonal resistance (失令)'; deLingZh = '月令異黨制約';
  }
  const supp = Math.round(support);

  const selfPct = elements[dayElement].percentage;
  const sealPct = elements[sealIdx].percentage;
  const dominant = [...elements].sort((a, b) => b.percentage - a.percentage)[0];

  if (support < 14 && selfPct < 10 && sealPct < 10 && dominant.percentage >= 45) {
    const domIdx = (ELEMENTS_EN as readonly string[]).indexOf(dominant.elementEn);
    const flowsTo = ELEMENTS_EN[(domIdx + 1) % 5];
    const favorable = dominant.elementEn === flowsTo ? [dominant.elementEn] : [dominant.elementEn, flowsTo];
    const unfavorable = [el, sealEn];
    return {
      strength: 'weak' as const,
      isFollow: true,
      favorable,
      unfavorable,
      analysis: `Rootless Day Master ${el} enters a Follow Structure (從格) — thrives by riding dominant ${dominant.elementEn} momentum rather than resisting it.`,
      analysisZh: `日主${EL_CN_SHORT[el]}無根失勢而全局${dominant.element}氣專旺，入「棄命從勢格」——順應強勢主潮即可乘風破浪，反忌印比逆勢破局。`,
    };
  }

  let strength: 'strong' | 'weak' | 'balanced';
  let analysis: string;
  let analysisZh: string;
  let favorable: string[];
  let unfavorable: string[];

  if (support >= 50) {
    strength = 'strong';
    favorable = [drain, control];
    unfavorable = [el, sealEn];
    analysis = `High-capacity ${el} core (${deLingEn}, support index ${supp}) — reaches peak clarity when channeled into output (${drain}) and worthy structural challenges (${control}).`;
    analysisZh = `日主${EL_CN_SHORT[el]}能量充沛（${deLingZh}，支撐指數 ${supp}）——宜以「${EL_CN_SHORT[drain]}」疏導才華創造，以「${EL_CN_SHORT[control]}」立規攻堅，忌閉門囤積導致內耗。`;
  } else if (support <= 32) {
    strength = 'weak';
    favorable = [sealEn, el];
    unfavorable = [control, drain];
    analysis = `Refined, receptive ${el} core (${deLingEn}, support index ${supp}) — compounds fastest when backed by deep systems/mentors (${sealEn}) and trusted allies (${el}).`;
    analysisZh = `日主${EL_CN_SHORT[el]}氣機清靈偏斂（${deLingZh}，支撐指數 ${supp}）——宜借「${EL_CN_SHORT[sealEn]}」深耕系統壁壘、借「${EL_CN_SHORT[el]}」結盟借力，忌戰線過長透支精力。`;
  } else {
    strength = 'balanced';
    favorable = [...elements].sort((a, b) => a.percentage - b.percentage).slice(0, 2).map((e) => e.elementEn);
    unfavorable = [];
    analysis = `Equilibrated ${el} core (${deLingEn}, support index ${supp}) — highly adaptable across cycles, gaining edge by rounding out ${favorable.join(' & ')}.`;
    analysisZh = `日主${EL_CN_SHORT[el]}氣機中和流暢（${deLingZh}，支撐指數 ${supp}）——進退彈性極佳，隨大運流年補益稀缺之「${favorable.map((f) => EL_CN_SHORT[f]).join('、')}」即可順勢成事。`;
  }

  const tiao = TIAOHOU[dayStem]?.[monthBranch];
  if (tiao) {
    unfavorable = unfavorable.filter((e) => e !== tiao);
    favorable = [tiao, ...favorable.filter((e) => e !== tiao)];
    analysis += ` Seasonal climate calibration prioritizes ${tiao} (調候用神).`;
    analysisZh += ` 生於${monthBranch}月寒暖偏頗，首取「${EL_CN_SHORT[tiao]}」調候潤局。`;
  }

  return { strength, isFollow: false, favorable, unfavorable, analysis, analysisZh };
}

// ==================== True Solar Time & Offset Preview ====================

function pad2(v: number): string { return String(v).padStart(2, '0'); }

function formatDateTime(y: number, m: number, d: number, h: number, min: number): string {
  return `${y}-${pad2(m)}-${pad2(d)} ${pad2(h)}:${pad2(min)}`;
}

function isLeapYear(y: number): boolean {
  return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
}

function dayOfYear(y: number, m: number, d: number): number {
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86_400_000) + 1;
}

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

export function historicalUtcOffsetMinutes(
  timeZone: string,
  year: number, month: number, day: number, hour: number, minute: number,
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
      const asUtc = Date.UTC(
        Number(values.year), Number(values.month) - 1, Number(values.day),
        Number(values.hour), Number(values.minute), Number(values.second),
      );
      offset = Math.round((asUtc - guess) / 60_000);
      guess = targetWallTime - offset * 60_000;
    }
    return offset;
  } catch {
    return null;
  }
}

export interface TrueSolarPreview {
  totalOffsetMinutes: number;
  longitudeMinutes: number;
  equationOfTimeMinutes: number;
  dstAdjustmentMinutes: number;
  adjustedTimeLabel: string;
  shichenChanged: boolean;
}

/** Instant client/server True Solar Time preview for Threshold Ceremony UI */
export function previewTrueSolarTime(opts: {
  year: number; month: number; day: number; hour: number; minute: number;
  longitude: number; tzMeridian: number; timeZone?: string;
}): TrueSolarPreview {
  let dstAdj = 0;
  if (opts.timeZone) {
    const utcOff = historicalUtcOffsetMinutes(opts.timeZone, opts.year, opts.month, opts.day, opts.hour, opts.minute);
    if (utcOff !== null) dstAdj = opts.tzMeridian * 4 - utcOff;
  }
  const lonMin = (opts.longitude - opts.tzMeridian) * 4;
  const eotMin = equationOfTimeMinutes(opts.year, opts.month, opts.day, opts.hour);
  const total = dstAdj + lonMin + eotMin;

  const adj = new Date(Date.UTC(opts.year, opts.month - 1, opts.day, opts.hour, opts.minute, 0));
  adj.setUTCMinutes(adj.getUTCMinutes() + Math.round(total));
  const ah = adj.getUTCHours();
  const am = adj.getUTCMinutes();

  const shichenIdx = (h: number) => Math.floor(((h + 1) % 24) / 2);
  return {
    totalOffsetMinutes: Math.round(total * 10) / 10,
    longitudeMinutes: Math.round(lonMin * 10) / 10,
    equationOfTimeMinutes: Math.round(eotMin * 10) / 10,
    dstAdjustmentMinutes: Math.round(dstAdj * 10) / 10,
    adjustedTimeLabel: formatDateTime(adj.getUTCFullYear(), adj.getUTCMonth() + 1, adj.getUTCDate(), ah, am),
    shichenChanged: shichenIdx(opts.hour) !== shichenIdx(ah),
  };
}

function distanceToShichenBoundary(hour: number, minute: number): number {
  const value = hour * 60 + minute;
  const boundaries = Array.from({ length: 12 }, (_, index) => (index * 2 + 1) * 60);
  return Math.min(...boundaries.map((boundary) => {
    const direct = Math.abs(value - boundary);
    return Math.min(direct, 1440 - direct);
  }));
}

// ==================== Decade & Annual Timeline Scoring ====================

function scoreCyclePillar(
  stem: string,
  branch: string,
  dayStem: string,
  natalBranches: string[],
  favorable: string[],
  unfavorable: string[],
): { score: number; phase: 'surge' | 'build' | 'pivot' | 'conserve'; clashedSpouse: boolean; harmonized: boolean } {
  const stemEl = ELEMENTS_EN[STEM_ELEMENT[stem]] || '';
  const branchEl = ELEMENTS_EN[BRANCH_ELEMENT[branch]] || '';
  let score = 56;

  if (favorable.includes(stemEl)) score += 14;
  if (favorable.includes(branchEl)) score += 16;
  if (unfavorable.includes(stemEl)) score -= 12;
  if (unfavorable.includes(branchEl)) score -= 14;

  let clashedSpouse = false;
  let harmonized = false;
  natalBranches.forEach((nb, idx) => {
    const key = branch + nb;
    if (BRANCH_CLASHES[key]) {
      score -= idx === 1 ? 10 : idx === 2 ? 9 : 5;
      if (idx === 2) clashedSpouse = true;
    }
    if (BRANCH_COMBOS[key]) {
      score += 6;
      harmonized = true;
    }
  });

  const clamped = Math.max(22, Math.min(94, Math.round(score)));
  const phase: 'surge' | 'build' | 'pivot' | 'conserve' =
    clashedSpouse && clamped < 68
      ? 'pivot'
      : clamped >= 74
        ? 'surge'
        : clamped >= 58
          ? 'build'
          : 'conserve';

  return { score: clamped, phase, clashedSpouse, harmonized };
}

const TEN_GOD_ANNUAL_CUE: Record<string, {
  surgeZh: string; surgeEn: string;
  pivotZh: string; pivotEn: string;
  verifyZh: string; verifyEn: string;
}> = {
  '比肩': {
    surgeZh: '主場擴張年：獨立操盤、同儕結盟與個人品牌定錨窗口',
    surgeEn: 'Sovereign Expansion: Prime window for independent leadership and equal-footing alliances',
    pivotZh: '邊界重整年：同輩競爭升溫，宜分清權責、忌合夥糊塗帳',
    pivotEn: 'Boundary Reset: Peer friction rises — clarify ownership splits and protect solo focus',
    verifyZh: '回想這一年：是否出現明顯的「單飛自立」或與同輩重新劃分地盤？',
    verifyEn: 'Look back at this year: Did you step out on your own or renegotiate an equal partnership?',
  },
  '劫财': {
    surgeZh: '破局槓桿年：跨界搶灘、資源重組與高密度社交突破',
    surgeEn: 'Catalyst Leverage: High-momentum resource mobilization and bold market entry',
    pivotZh: '防耗止損年：大進大出之象，嚴控計劃外開支與情緒性擔保',
    pivotEn: 'Capital Guardrail: High burn risk — lock down liquidity and avoid impulsive commitments',
    verifyZh: '回想這一年：是否有一筆較大的資金流動、合夥博弈或計劃外大額投入？',
    verifyEn: 'Look back: Was this marked by a major capital outlay, competitive sprint, or costly alliance?',
  },
  '食神': {
    surgeZh: '作品豐收年：創造力自然流淌，口碑沉澱與生活質感雙升',
    surgeEn: 'Craft Harvest: Effortless creative output, audience goodwill, and restorative rhythm',
    pivotZh: '收心聚焦年：靈感雖多易散漫，宜鎖定單一代表作打穿閉環',
    pivotEn: 'Output Discipline: Comfort can dull urgency — ship one flagship piece instead of scattering',
    verifyZh: '回想這一年：是否交出了代表性作品、開啟新興趣，或生活節奏明顯放寬？',
    verifyEn: 'Look back: Did you ship signature creative work or enter a noticeably calmer season?',
  },
  '伤官': {
    surgeZh: '破舊立新年：打破舊職能天花板，以尖銳原創力實現躍遷',
    surgeEn: 'Iconoclast Leap: Outgrowing old titles, launching original IP, rewriting your role',
    pivotZh: '換道震盪年：對既有體制容忍度歸零，防口舌硬剛，宜主動轉軌',
    pivotEn: 'Structural Friction: Zero patience for stale authority — channel rebellion into deliberate redesign',
    verifyZh: '回想這一年：是否強烈想推翻舊工作/舊關係模式，或經歷了一次關鍵改道？',
    verifyEn: 'Look back: Did you outgrow an institution, challenge leadership, or make a sharp career pivot?',
  },
  '偏财': {
    surgeZh: '風口變現年：副業、跨地域機會與非對稱商業回報窗口開啟',
    surgeEn: 'Asymmetric Windfall: Deal flow, new markets, and non-linear commercial upside open up',
    pivotZh: '去泡沫守成年：機會紛雜真假難辨，忌追高加槓桿，見好就收',
    pivotEn: 'Signal over Hype: Too many shiny doors — take profits early and vet every counterparty',
    verifyZh: '回想這一年：是否出現意料之外的新財源、跨城機會或大額資產變動？',
    verifyEn: 'Look back: Did an unexpected revenue stream, geographic move, or deal reshape your finances?',
  },
  '正财': {
    surgeZh: '確定性複利年：主業深耕兌現、現金流穩健築底與契約落定',
    surgeEn: 'Compounding Anchor: Steady cashflow growth, durable contracts, and grounded milestones',
    pivotZh: '精算守盤年：回報重慢工不重奇襲，宜壓縮冗餘成本、穩守現金流',
    pivotEn: 'Measured Stewardship: Slow, exact execution wins — trim overhead and honor fundamentals',
    verifyZh: '回想這一年：重心是否回到務實攢錢、置業安家或敲定一份穩定契約？',
    verifyEn: 'Look back: Did your focus anchor around steady income, property, or long-term commitments?',
  },
  '七杀': {
    surgeZh: '高壓破陣年：臨危受命扛大旗，把極限挑戰直接鍛造成職級躍升',
    surgeEn: 'Crucible Command: Stepping into high-stakes authority and turning pressure into rank',
    pivotZh: '高負荷攻堅年：外部考核與責任驟增，務必留出體能緩衝、忌硬撐透支',
    pivotEn: 'High-Load Compression: Intense external demands — ruthlessly triage and guard physical recovery',
    verifyZh: '回想這一年：是否經歷了高強度硬仗、職責陡增或破釜沉舟的關鍵決斷？',
    verifyEn: 'Look back: Were you thrust into a high-pressure crucible that tested your stamina and spine?',
  },
  '正官': {
    surgeZh: '正名進階年：獲得正式頭銜、體系背書、合規落定與長期信譽加持',
    surgeEn: 'Earned Mandate: Formal recognition, institutional backing, and reputational elevation',
    pivotZh: '合規束縛年：條框與審視變嚴，宜按章辦事、切忌走灰色捷徑',
    pivotEn: 'Governance Check: Tighter scrutiny and rules — play strictly by the book and document everything',
    verifyZh: '回想這一年：是否涉及職稱晉升、身份簽證/執照落定，或進入更正規的平台？',
    verifyEn: 'Look back: Did a formal title, credential, visa, or institutional milestone define this year?',
  },
  '偏印': {
    surgeZh: '側翼頓悟年：獨門技術、深度研究與非主流賽道壁壘成型',
    surgeEn: 'Oblique Breakthrough: Deep-tech mastery, specialized research, and contrarian insight pay off',
    pivotZh: '閉關蟄伏年：外熱內冷易孤立，宜主動沉潛進修、忌在情緒低谷做絕決斷',
    pivotEn: 'Monastic Incubation: Lower social battery — invest in deep skill-building rather than forcing extroversion',
    verifyZh: '回想這一年：是否明顯更想獨處鑽研某門深水區學問，或想法發生底層轉向？',
    verifyEn: 'Look back: Did you pull inward for solitary study or completely reframe your worldview?',
  },
  '正印': {
    surgeZh: '貴人承托年：長輩導師護航、學歷資質進階與內心安全感回血',
    surgeEn: 'Sanctuary & Backing: Mentorship doors open, credentials land, and inner bandwidth restores',
    pivotZh: '蓄能養晦年：節奏偏慢不宜急功近利，適合系統充電、搭建護城河',
    pivotEn: 'Deep Replenishment: Momentum slows purposefully — build foundational leverage before the next sprint',
    verifyZh: '回想這一年：是否得到關鍵前輩提攜、重返學習深造，或獲得一段安穩喘息期？',
    verifyEn: 'Look back: Did a mentor step in, or did study and recovery take priority over sprinting?',
  },
};

// ==================== Unknown Hour 12-Shichen Sensitivity Sweep ====================

const SHICHEN_LABELS: { branch: string; zh: string; span: string; sampleHour: number }[] = [
  { branch: '子', zh: '子時', span: '23:00–00:59', sampleHour: 0 },
  { branch: '丑', zh: '丑時', span: '01:00–02:59', sampleHour: 2 },
  { branch: '寅', zh: '寅時', span: '03:00–04:59', sampleHour: 4 },
  { branch: '卯', zh: '卯時', span: '05:00–06:59', sampleHour: 6 },
  { branch: '辰', zh: '辰時', span: '07:00–08:59', sampleHour: 8 },
  { branch: '巳', zh: '巳時', span: '09:00–10:59', sampleHour: 10 },
  { branch: '午', zh: '午時', span: '11:00–12:59', sampleHour: 12 },
  { branch: '未', zh: '未時', span: '13:00–14:59', sampleHour: 14 },
  { branch: '申', zh: '申時', span: '15:00–16:59', sampleHour: 16 },
  { branch: '酉', zh: '酉時', span: '17:00–18:59', sampleHour: 18 },
  { branch: '戌', zh: '戌時', span: '19:00–20:59', sampleHour: 20 },
  { branch: '亥', zh: '亥時', span: '21:00–22:59', sampleHour: 22 },
];

function buildUnknownHourAnalysis(
  year: number, month: number, day: number,
  gender: 'male' | 'female',
  dayStem: string, dayBranch: string, monthBranch: string,
): UnknownHourAnalysis {
  const candidates: ShichenCandidateSummary[] = SHICHEN_LABELS.map((sc, idx) => {
    const sub = calculateBazi(year, month, day, sc.sampleHour, gender, {
      skipLuck: true,
      skipUnknownSweep: true,
    });
    const hourTg = sub.hour.tenGod;
    const archZh = TEN_GODS_ARCHETYPE_ZH[hourTg]?.title || hourTg;
    const archEn = TEN_GODS_ARCHETYPE_EN[hourTg]?.title || sub.hour.tenGodEn;
    const triggersSpouseClash = Boolean(BRANCH_CLASHES[sc.branch + dayBranch]);

    return {
      shichenIndex: idx,
      branch: sc.branch,
      nameZh: sc.zh,
      spanLabel: sc.span,
      hourGanZhi: `${sub.hour.stem}${sub.hour.branch}`,
      hourTenGod: hourTg,
      dayMasterStrength: sub.dayMasterStrength,
      patternName: sub.chartPattern.name,
      favorableElements: sub.favorableElements,
      triggersSpouseClash,
      traitHintZh: `晚年與私密內核偏「${archZh}」${triggersSpouseClash ? ' · 日時相沖（坐不住、晚年喜動）' : ''}`,
      traitHintEn: `Inner/late-life drive leans "${archEn}"${triggersSpouseClash ? ' · Day-Hour clash (restless, mobile)' : ''}`,
    };
  });

  // Compute stability across 12 hours
  const strengthCounts: Record<'strong' | 'weak' | 'balanced', number> = { strong: 0, weak: 0, balanced: 0 };
  const favCounts: Record<string, number> = {};
  for (const c of candidates) {
    strengthCounts[c.dayMasterStrength]++;
    for (const f of c.favorableElements) {
      favCounts[f] = (favCounts[f] || 0) + 1;
    }
  }
  const sortedStrengths = (Object.entries(strengthCounts) as ['strong' | 'weak' | 'balanced', number][])
    .sort((a, b) => b[1] - a[1]);
  const dominantStrengthConsensus = sortedStrengths[0][0];
  const stabilityScore = Math.round((sortedStrengths[0][1] / 12) * 100);
  const consensusFavorableElements = Object.entries(favCounts)
    .filter(([, cnt]) => cnt >= 7)
    .sort((a, b) => b[1] - a[1])
    .map(([el]) => el);

  const invariantTruthsZh = [
    `日主核心鎖定為「${dayStem}${FIVE_ELEMENTS[STEM_ELEMENT[dayStem]]}」，你對外處世的基本底色與日柱夫妻宮「${dayBranch}」100% 確定不變。`,
    `月令提綱鎖定為「${monthBranch}月」，人生上半場（1–35歲）的原生環境與職場起點結構不受時辰缺失影響。`,
    stabilityScore >= 75
      ? `全天 12 個時辰中有 ${Math.round((stabilityScore / 100) * 12)} 個時辰維持同一旺衰傾向（穩定度 ${stabilityScore}%），核心喜用方向高度收斂。`
      : `你的前三柱處於力量臨界點（穩定度 ${stabilityScore}%），不同出生時段會切換「扶抑喜忌」，建議用下方 3 道行為題輔助校準。`,
  ];

  const invariantTruthsEn = [
    `Your Day Master (${dayStem} ${ELEMENTS_EN[STEM_ELEMENT[dayStem]]}) and Day Branch relational core (${dayBranch}) are 100% locked regardless of birth hour.`,
    `Your Month Command (${monthBranch}) governing career temperament and ages 1–35 is fully deterministic.`,
    stabilityScore >= 75
      ? `${Math.round((stabilityScore / 100) * 12)} of 12 candidate hours preserve the same strength regime (${stabilityScore}% stability), keeping core favorable elements reliable.`
      : `Your three pillars sit near an energetic fulcrum (${stabilityScore}% stability) — birth hour can flip favorable elements, so use the 3 calibration cues below.`,
  ];

  const clashHour = candidates.find((c) => c.triggersSpouseClash);
  const sensitiveAxesZh = [
    '時柱決定 45 歲後的事業第二曲線、子女緣分與獨處時的隱秘慾望。',
    '大運干支序列方向確定，但精確起運歲數在時辰未知時存在 ±4 個月浮動，已按日中中位基準標註區間。',
    ...(clashHour ? [`若生於${clashHour.nameZh}（${clashHour.spanLabel}），會觸發「${dayBranch}${clashHour.branch}日時相沖」，表現為極難長期安於一地。`] : []),
  ];
  const sensitiveAxesEn = [
    'The Hour Pillar governs post-45 legacy trajectory, creative offspring, and unguarded private instincts.',
    'Decade pillar sequence is fixed, while exact onset age carries a ±4-month band without birth hour.',
    ...(clashHour ? [`Birth during ${clashHour.branch} (${clashHour.spanLabel}) triggers a Day–Hour clash, signaling high geographic or career mobility.`] : []),
  ];

  const fireWoodBranches = ['寅', '卯', '巳', '午'];
  const metalWaterBranches = ['申', '酉', '亥', '子'];
  const earthBranches = ['辰', '戌', '丑', '未'];

  return {
    stabilityScore,
    dominantStrengthConsensus,
    consensusFavorableElements,
    invariantTruthsZh,
    invariantTruthsEn,
    sensitiveAxesZh,
    sensitiveAxesEn,
    calibrationQuestions: [
      {
        id: 'solitude-mode',
        questionZh: '當重大壓力降臨時，你關起門來的本能反應更接近哪一種？',
        questionEn: 'Behind closed doors under heavy stress, what is your instinctive reflex?',
        options: [
          { labelZh: '立刻起身找突破口、睡不著也要推進', labelEn: 'Restless forward motion — I act immediately to clear the tension', favoredBranches: fireWoodBranches },
          { labelZh: '抽離冷靜覆盤、切斷無效社交獨處充電', labelEn: 'Cool withdrawal — I shut the door, analyze, and conserve energy', favoredBranches: metalWaterBranches },
          { labelZh: '穩住日常秩序、先把眼前具體小事做完', labelEn: 'Grounded containment — I stabilize routines and tangible tasks', favoredBranches: earthBranches },
        ],
      },
      {
        id: 'sleep-rhythm',
        questionZh: '不設鬧鐘的自然狀態下，你的大腦在什麼時段最清醒鋒利？',
        questionEn: 'Without an alarm, when does your mind hit peak clarity?',
        options: [
          { labelZh: '清晨至上午（05:00–11:00）思緒最清亮', labelEn: 'Early morning (05:00–11:00)', favoredBranches: ['卯', '辰', '巳'] },
          { labelZh: '午後至傍晚（11:00–19:00）執行力最強', labelEn: 'Midday to dusk (11:00–19:00)', favoredBranches: ['午', '未', '申', '酉'] },
          { labelZh: '入夜至凌晨（21:00–03:00）靈感大爆發', labelEn: 'Deep night (21:00–03:00)', favoredBranches: ['亥', '子', '丑'] },
        ],
      },
      {
        id: 'mobility-axis',
        questionZh: '回顧過往搬遷與換賽道的頻率，更符合哪一項？',
        questionEn: 'Looking at your history of relocations and major pivots, which fits best?',
        options: [
          { labelZh: '每隔 2–3 年必有大變動或跨國/跨城遷移', labelEn: 'Frequent cross-city / cross-border shifts every 2–3 years', favoredBranches: clashHour ? [clashHour.branch, '寅', '申', '巳', '亥'] : ['寅', '申', '巳', '亥'] },
          { labelZh: '一旦認定一個城市或領域，會深耕很多年', labelEn: 'Deep roots — once committed to a base, I build for years', favoredBranches: ['子', '午', '卯', '酉', '丑', '未'] },
        ],
      },
    ],
    shichenCandidates: candidates,
  };
}

// ==================== Main Calculator ====================

export function calculateBazi(
  year: number, month: number, day: number,
  hour: number | null = 12, gender: 'male' | 'female' = 'male',
  opts?: CalculateBaziOptions,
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

  // Default to standard unless explicitly set to 'true-solar' (UI forms pass 'true-solar' when birthplace is chosen)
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
    if (hasLongitude) {
      longitudeCorrection = (opts!.longitude! - standardMeridian) * 4;
      equationCorrection = equationOfTimeMinutes(year, month, day, hour);
      totalCorrection += longitudeCorrection + equationCorrection;
    }
    const adj = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
    adj.setUTCMinutes(adj.getUTCMinutes() + Math.round(totalCorrection));
    year = adj.getUTCFullYear();
    month = adj.getUTCMonth() + 1;
    day = adj.getUTCDate();
    hour = adj.getUTCHours();
    minute = adj.getUTCMinutes();
  }

  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  const dayBoundarySect = opts?.dayBoundarySect ?? 1;
  ec.setSect(dayBoundarySect);

  const yearStem = ec.getYearGan();
  const yearBranch = ec.getYearZhi();
  const monthStem = ec.getMonthGan();
  const monthBranch = ec.getMonthZhi();
  const dayStem = ec.getDayGan();
  const dayBranch = ec.getDayZhi();
  const hourStem = ec.getTimeGan();
  const hourBranch = ec.getTimeZhi();

  const yearPillar = buildPillar(dayStem, yearStem, yearBranch, ec.getYearNaYin(), ec.getYearShiShenGan(), ec.getYearShiShenZhi(), ec.getYearHideGan());
  const monthPillar = buildPillar(dayStem, monthStem, monthBranch, ec.getMonthNaYin(), ec.getMonthShiShenGan(), ec.getMonthShiShenZhi(), ec.getMonthHideGan());
  const dayPillar = buildPillar(dayStem, dayStem, dayBranch, ec.getDayNaYin(), '日主', ec.getDayShiShenZhi(), ec.getDayHideGan());
  dayPillar.tenGodEn = 'Day Master';
  dayPillar.tenGodArchetypeEn = 'Core Self';
  dayPillar.tenGodArchetypeZh = '本命核心';
  dayPillar.tenGodMeaning = 'Your sovereign energetic reference point';

  const hourPillar = buildPillar(dayStem, hourStem, hourBranch, ec.getTimeNaYin(), ec.getTimeShiShenGan(), ec.getTimeShiShenZhi(), ec.getTimeHideGan());

  const fiveElements = calculateElements(
    hourKnown ? [yearPillar, monthPillar, dayPillar, hourPillar] : [yearPillar, monthPillar, dayPillar],
  );
  const dayElementIdx = STEM_ELEMENT[dayStem];
  const { strength, analysis, analysisZh, favorable, unfavorable, isFollow } = analyzeDayMasterStrength(
    dayElementIdx, dayStem, monthBranch, fiveElements,
  );

  // Solar Term Exact Audit (`prevJie` / `nextJie`)
  const prevJie = lunar.getPrevJie();
  const nextJie = lunar.getNextJie();
  const prevSolar = prevJie?.getSolar?.();
  const nextSolar = nextJie?.getSolar?.();
  const calcUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);
  const prevMs = prevSolar
    ? Date.UTC(prevSolar.getYear(), prevSolar.getMonth() - 1, prevSolar.getDay(), prevSolar.getHour(), prevSolar.getMinute(), 0)
    : calcUtcMs;
  const nextMs = nextSolar
    ? Date.UTC(nextSolar.getYear(), nextSolar.getMonth() - 1, nextSolar.getDay(), nextSolar.getHour(), nextSolar.getMinute(), 0)
    : calcUtcMs;

  const natalBranches = hourKnown
    ? [yearBranch, monthBranch, dayBranch, hourBranch]
    : [yearBranch, monthBranch, dayBranch];

  let daYun: DaYunPillar[] = [];
  let currentDaYun: DaYunPillar | null = null;
  let liuNian: LiuNianInfo[] = [];
  let annualTimeline: LiuNianInfo[] = [];
  let luckOnsetYears = 0;
  let luckOnsetMonths = 0;
  let luckStartSolarDate: string | null = null;

  // Honest 3-pillar contract: only populate DaYun & LiuNian when birth hour is known
  if (!opts?.skipLuck && hourKnown) {
    const genderNum = gender === 'male' ? 1 : 0;
    const yun = ec.getYun(genderNum);
    luckOnsetYears = typeof yun.getStartYear === 'function' ? yun.getStartYear() : 0;
    luckOnsetMonths = typeof yun.getStartMonth === 'function' ? yun.getStartMonth() : 0;
    if (hourKnown && typeof yun.getStartSolar === 'function') {
      const ss = yun.getStartSolar();
      if (ss) luckStartSolarDate = `${ss.getYear()}-${pad2(ss.getMonth())}-${pad2(ss.getDay())}`;
    }

    const rawDaYun = yun.getDaYun();
    const currentYear = new Date().getFullYear();

    daYun = rawDaYun.slice(0, 9).map((d: any) => {
      const gz: string = d.getGanZhi() || '';
      const stem = gz ? gz[0] : '';
      const branch = gz && gz.length > 1 ? gz[1] : '';
      const startYear: number = d.getStartYear();
      const endYear: number = d.getEndYear();
      const startAge: number = d.getStartAge();
      const endAge: number = d.getEndAge();
      const tg = stem ? tenGodOf(dayStem, stem) : '';
      const archZh = TEN_GODS_ARCHETYPE_ZH[tg]?.title || tg || '童限蓄勢';
      const archEn = TEN_GODS_ARCHETYPE_EN[tg]?.title || (tg ? getTenGodEn(tg) : 'Foundational Prelude');
      const cs = branch ? getChangSheng(dayStem, branch).cn : '';
      const scored = stem && branch
        ? scoreCyclePillar(stem, branch, dayStem, natalBranches, favorable, unfavorable)
        : { score: 62, phase: 'build' as const, clashedSpouse: false, harmonized: false };

      // Populate full annual timeline across every valid decade
      const rawLN = typeof d.getLiuNian === 'function' ? d.getLiuNian() : [];
      for (const ln of rawLN) {
        const y: number = ln.getYear();
        const lgz: string = ln.getGanZhi() || '';
        if (!lgz || lgz.length < 2) continue;
        const ls = lgz[0];
        const lb = lgz[1];
        const ltg = tenGodOf(dayStem, ls);
        const lnScoreObj = scoreCyclePillar(ls, lb, dayStem, natalBranches, favorable, unfavorable);
        // Blend decade baseline (35%) + annual trigger (65%)
        const combinedScore = Math.max(20, Math.min(96, Math.round(scored.score * 0.35 + lnScoreObj.score * 0.65)));
        const momentum: LiuNianInfo['momentum'] =
          lnScoreObj.clashedSpouse && combinedScore < 70
            ? 'pivot'
            : combinedScore >= 73
              ? 'surge'
              : combinedScore >= 58
                ? 'build'
                : 'conserve';

        const cue = TEN_GOD_ANNUAL_CUE[ltg] || TEN_GOD_ANNUAL_CUE['比肩'];
        const high = momentum === 'surge' || momentum === 'build';

        annualTimeline.push({
          year: y,
          ganZhi: lgz,
          stem: ls,
          branch: lb,
          age: ln.getAge(),
          tenGod: ltg,
          tenGodEn: getTenGodEn(ltg),
          decadeGanZhi: gz || '童限',
          score: combinedScore,
          momentum,
          headlineZh: high ? cue.surgeZh : cue.pivotZh,
          headlineEn: high ? cue.surgeEn : cue.pivotEn,
          actionWindowZh: momentum === 'surge'
            ? '宜主動出擊：談判加碼、公開發佈、拍板核心決策'
            : momentum === 'build'
              ? '宜穩步築底：深耕複利項目、拓展高信任同盟'
              : momentum === 'pivot'
                ? '宜順勢換道：主動調整舊結構，忌逆勢死磕'
                : '宜收斂蓄力：護住現金流與身心帶寬，等待下一波春訊',
          actionWindowEn: momentum === 'surge'
            ? 'Strike Window: Launch, negotiate upward, and commit visibly'
            : momentum === 'build'
              ? 'Build Window: Compound craft, deepen alliances, lay infrastructure'
              : momentum === 'pivot'
                ? 'Pivot Window: Restructure outgrown terms deliberately rather than resisting change'
                : 'Conserve Window: Protect liquidity and bandwidth; prepare quietly for the next upswing',
          verificationCueZh: cue.verifyZh,
          verificationCueEn: cue.verifyEn,
          isCurrent: y === currentYear,
        });
      }

      return {
        ganZhi: gz,
        stem,
        branch,
        tenGod: tg,
        tenGodEn: tg ? getTenGodEn(tg) : '',
        changSheng: cs,
        startAge,
        endAge,
        startYear,
        endYear,
        element: stem ? (FIVE_ELEMENTS[STEM_ELEMENT[stem]] || '') : '',
        elementEn: stem ? (ELEMENTS_EN[STEM_ELEMENT[stem]] || '') : '',
        branchElementEn: branch ? (ELEMENTS_EN[BRANCH_ELEMENT[branch]] || '') : '',
        score: scored.score,
        phase: scored.phase,
        themeZh: archZh,
        themeEn: archEn,
        isCurrent: currentYear >= startYear && currentYear <= endYear,
      };
    });

    currentDaYun = daYun.find((d) => d.isCurrent && d.ganZhi) || daYun.find((d) => d.ganZhi) || null;
    if (currentDaYun) {
      liuNian = annualTimeline.filter((ln) => ln.year >= currentDaYun!.startYear && ln.year <= currentDaYun!.endYear);
    }
  }

  // Stem & Branch Interactions
  const stemsForInteraction = [
    { stem: yearStem, label: 'Year' },
    { stem: monthStem, label: 'Month' },
    { stem: dayStem, label: 'Day' },
    ...(hourKnown ? [{ stem: hourStem, label: 'Hour' }] : []),
  ];
  const pillarsForInteraction = [
    { branch: yearBranch, label: 'Year' },
    { branch: monthBranch, label: 'Month' },
    { branch: dayBranch, label: 'Day' },
    ...(hourKnown ? [{ branch: hourBranch, label: 'Hour' }] : []),
  ];
  const allStems = stemsForInteraction.map((s) => s.stem);
  const allBranches = pillarsForInteraction.map((p) => p.branch);

  const stemInteractions = findStemInteractions(stemsForInteraction, monthBranch);
  const branchInteractions = findBranchInteractions(pillarsForInteraction, monthBranch, allStems);

  const shenShaRaw = analyzeShenSha(dayStem, yearBranch, monthBranch, dayBranch, hourKnown ? hourBranch : '', allStems, allBranches);
  const kongWang = analyzeKongWang(dayStem, dayBranch, yearBranch, monthBranch, hourKnown ? hourBranch : '');
  const clashedBranches = Array.from(new Set(
    branchInteractions.filter((bi) => bi.type === 'clash').flatMap((bi) => bi.branches),
  ));
  const shenSha = assessShenShaPlacement(shenShaRaw, {
    voidBranches: kongWang.branches,
    clashedBranches,
    favorableElements: favorable,
    unfavorableElements: unfavorable,
  });

  const monthStemTenGod = ec.getMonthShiShenGan();
  const monthBranchClashed = branchInteractions.some((bi) => bi.type === 'clash' && bi.pillars.includes('Month'));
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

  const dmMeta = DAY_MASTER_META[dayStem] || DAY_MASTER_META['甲'];
  const soulPrism: SoulPrism = {
    guardianTitleZh: dmMeta.guardianZh,
    guardianTitleEn: dmMeta.guardianEn,
    daylightAuraZh: dmMeta.dayZh,
    daylightAuraEn: dmMeta.dayEn,
    midnightShadowZh: dmMeta.nightZh,
    midnightShadowEn: dmMeta.nightEn,
    asymmetricGiftZh: dmMeta.giftZh,
    asymmetricGiftEn: dmMeta.giftEn,
  };

  const unknownHourAnalysis = !hourKnown && !opts?.skipUnknownSweep
    ? buildUnknownHourAnalysis(inputYear, inputMonth, inputDay, gender, dayStem, dayBranch, monthBranch)
    : null;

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
      description: dmMeta.zh,
      descriptionEn: dmMeta.en,
    },
    soulPrism,
    fiveElements,
    dayMasterStrength: strength,
    isFollow,
    strengthAnalysis: analysis,
    strengthAnalysisZh: analysisZh,
    favorableElements: favorable,
    unfavorableElements: unfavorable,
    daYun,
    currentDaYun,
    liuNian,
    annualTimeline,
    birthInfo: {
      solar: `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}`,
      clockTime: hourKnown ? formatDateTime(inputYear, inputMonth, inputDay, inputHour, inputMinute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      calculatedTime: hourKnown ? formatDateTime(year, month, day, hour, minute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（三柱六字模式）`,
      lunar: lunarStr,
      lunarCn: lunarStr,
      animal: yearPillar.animal,
      animalCn: yearPillar.animalCn,
    },
    calculation: {
      engine: 'lunar-javascript',
      engineVersion: '1.7.7',
      methodVersion: 'daimon-bazi-3.0',
      inputClockTime: hourKnown ? formatDateTime(inputYear, inputMonth, inputDay, inputHour, inputMinute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      calculatedTime: hourKnown ? formatDateTime(year, month, day, hour, minute) : `${inputYear}-${pad2(inputMonth)}-${pad2(inputDay)}（時辰未知）`,
      timeBasis,
      longitude: hasLongitude ? opts!.longitude! : null,
      latitude: typeof opts?.latitude === 'number' ? opts.latitude : null,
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
      interpretationBoundary: '四柱干支、藏干權重、十二長生、精確節氣與刑沖破害屬確定性曆算真值；格局、喜用與人生建議供自我校準與決策參照。',
    },
    solarTermAudit: {
      prevJieName: prevJie?.getName?.() || '',
      prevJieTime: prevSolar ? formatDateTime(prevSolar.getYear(), prevSolar.getMonth(), prevSolar.getDay(), prevSolar.getHour(), prevSolar.getMinute()) : '',
      minutesSincePrevJie: Math.max(0, Math.round((calcUtcMs - prevMs) / 60_000)),
      nextJieName: nextJie?.getName?.() || '',
      nextJieTime: nextSolar ? formatDateTime(nextSolar.getYear(), nextSolar.getMonth(), nextSolar.getDay(), nextSolar.getHour(), nextSolar.getMinute()) : '',
      minutesUntilNextJie: Math.max(0, Math.round((nextMs - calcUtcMs) / 60_000)),
      luckOnsetYears,
      luckOnsetMonths,
      luckStartSolarDate,
    },
    stemInteractions,
    branchInteractions,
    shenSha,
    kongWang,
    chartPattern,
    unknownHourAnalysis,
  };
}

// ==================== Text Export ====================

export function baziToText(result: BaziResult): string {
  const lines: string[] = [];
  lines.push('=== BaZi Four Pillars of Destiny (八字命盘 · Daimon 3.0) ===');
  lines.push(`Recorded clock time: ${result.calculation.inputClockTime}`);
  lines.push(`Time used for chart: ${result.calculation.calculatedTime}`);
  lines.push(`Time convention: ${result.calculation.timeBasis}; total correction ${result.calculation.totalCorrectionMinutes} min (lon ${result.calculation.longitudeCorrectionMinutes}m, EoT ${result.calculation.equationOfTimeMinutes}m, DST ${result.calculation.civilTimeAdjustmentMinutes}m); day-boundary sect ${result.calculation.dayBoundarySect}`);
  lines.push(`Solar-term boundary: after ${result.solarTermAudit.prevJieName} (${result.solarTermAudit.prevJieTime}) by ${result.solarTermAudit.minutesSincePrevJie} min; next ${result.solarTermAudit.nextJieName} (${result.solarTermAudit.nextJieTime})`);
  if (result.hourKnown) lines.push(`Distance to shichen boundary: ${result.calculation.minutesToShichenBoundary} minutes`);
  if (result.calculation.boundaryWarning) lines.push('BOUNDARY WARNING: calculated time is within 15 minutes of a shichen boundary.');
  lines.push('');

  const fmt = (label: string, p: Pillar) =>
    `  ${label}: ${p.stem}${p.branch} (${p.stemPinyin} ${p.branchPinyin}) — ${p.stemElementEn} ${p.stemPolarity} — ${p.nayin} (${p.nayinEn}) — ${p.tenGod} (${p.tenGodArchetypeEn}) — 12-Stage: ${p.changSheng} (${p.changShengEn})`;

  lines.push('Four Pillars (四柱):');
  lines.push(fmt('Year  (年柱)', result.year) + ` — ${result.year.animalCn} ${result.year.animal}`);
  lines.push(fmt('Month (月柱)', result.month));
  lines.push(fmt('Day   (日柱)', result.day));
  if (result.hourKnown) {
    lines.push(fmt('Hour  (时柱)', result.hour));
  } else {
    lines.push(`  Hour  (时柱): Unknown — excluded from calculation (3-pillar 6-character mode · 12-hour stability ${result.unknownHourAnalysis?.stabilityScore ?? 75}%)`);
  }

  lines.push('');
  lines.push(`Day Master (日主): ${result.dayMaster.stem} — ${result.dayMaster.elementEn} ${result.dayMaster.polarity}`);
  lines.push(`Guardian Prism: ${result.soulPrism.guardianTitleEn} (${result.soulPrism.guardianTitleZh})`);
  lines.push(`  Daylight Aura: ${result.soulPrism.daylightAuraEn}`);
  lines.push(`  2 AM Inner Truth: ${result.soulPrism.midnightShadowEn}`);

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
  lines.push(`Day Master Strength: ${result.dayMasterStrength}${result.isFollow ? ' (Follow Structure 从格)' : ''}`);
  lines.push(`  ${result.strengthAnalysis}`);
  lines.push(`  Favorable (喜用): ${result.favorableElements.join(', ')}`);
  if (result.unfavorableElements.length > 0) {
    lines.push(`  Challenging (忌): ${result.unfavorableElements.join(', ')}`);
  }

  if (result.stemInteractions.length > 0) {
    lines.push('');
    lines.push('Heavenly Stem Interactions (天干合冲):');
    for (const si of result.stemInteractions) {
      lines.push(`  ${si.typeCn}: ${si.stems.join('–')} [${si.pillars.join('–')}] — ${si.descriptionEn}`);
    }
  }

  if (result.branchInteractions.length > 0) {
    lines.push('');
    lines.push('Earthly Branch Interactions (地支刑冲破害合会):');
    for (const bi of result.branchInteractions) {
      lines.push(`  ${bi.typeCn} (${bi.type}): ${bi.branches.join('–')} [${bi.pillars.join('–')}] — ${bi.description}`);
    }
  }

  if (result.daYun.length > 0) {
    lines.push('');
    lines.push(`Luck Pillars (大运${result.hourKnown ? `, onset ${result.solarTermAudit.luckStartSolarDate || ''}` : ', sequence reference ±4m onset band'}):`);
    for (const d of result.daYun) {
      if (!d.ganZhi) continue;
      const mark = d.isCurrent ? ' ← CURRENT DECADE' : '';
      lines.push(`  ${d.ganZhi} (${d.elementEn}, ${d.tenGod} / ${d.themeEn}, score ${d.score}/100, ${d.phase}) age ${d.startAge}-${d.endAge} (${d.startYear}-${d.endYear})${mark}`);
    }
  }

  if (result.liuNian.length > 0) {
    lines.push('');
    lines.push('Annual Fortune (当前大运内流年):');
    for (const ln of result.liuNian) {
      const mark = ln.isCurrent ? ' ← THIS YEAR' : '';
      lines.push(`  ${ln.year} ${ln.ganZhi} (${ln.tenGod}, score ${ln.score}/100, ${ln.momentum}): ${ln.headlineEn}${mark}`);
    }
  }

  lines.push('');
  lines.push(`Chart Pattern (格局): ${result.chartPattern.name} (${result.chartPattern.nameEn}) — status: ${result.chartPattern.status || 'neutral'}`);
  if (result.chartPattern.statusReasons?.length) {
    for (const r of result.chartPattern.statusReasons) lines.push(`  - ${r}`);
  }

  lines.push(`Void Branches (空亡): ${result.kongWang.branches.join(', ')}${result.kongWang.affectedPillars.length ? ` [Affects: ${result.kongWang.affectedPillars.join(', ')}]` : ''}`);

  return lines.join('\n');
}
