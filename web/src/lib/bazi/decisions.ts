/**
 * Daimon Reality Decision Dossier Engines — 四大现实重大抉择专案台
 *
 * 1. Career / Offer / Venture Timing (`evaluateCareerTimingDossier`)
 * 2. Relationship Stay-or-Go Crossroads (`evaluateRelationshipDecisionDossier`)
 * 3. Period-9 Live Sensor Spatial Compass (`evaluatePeriod9CompassDossier` — Luoshu 8 Palaces × Period-9 Flying Stars × Natal Favorable Elements)
 * 4. Multi-Mode Bilingual Naming Atelier (`evaluateBilingualNamingAtelier` — Baby / Executive English / Period-9 Brand)
 */

// @ts-expect-error - lunar-javascript doesn't have type declarations
import { Solar } from 'lunar-javascript';

import { BaziResult } from './calculator';
import { CompatibilityResult, calculateCompatibility } from './compatibility';
import { ELEMENTS_EN, FIVE_ELEMENTS, STEM_ELEMENT, BRANCH_ELEMENT } from './constants';
import { tenGodOf } from './geju';

// ==================== 1. Career / Offer / Venture Timing Dossier ====================

export type CareerMoveType = 'accept-offer' | 'launch-venture' | 'negotiate-promotion' | 'hold-steady';

export interface MonthlyCareerWindow {
  yearMonth: string;        // e.g. "2027-02"
  ganZhi: string;
  tenGod: string;
  score: number;
  tagZh: string;
  tagEn: string;
  focusZh: string;
  focusEn: string;
}

export interface CareerTimingDossier {
  recommendedTrack: CareerMoveType;
  readinessScore: number;   // 0..100
  verdictTitleZh: string;
  verdictTitleEn: string;
  verdictZh: string;
  verdictEn: string;
  executiveSummaryZh: string;
  executiveSummaryEn: string;
  rationaleZh: string;
  rationaleEn: string;
  trackScores: {
    acceptOffer: number;
    launchVenture: number;
    negotiatePromotion: number;
    holdSteady: number;
  };
  nextSixMonths: MonthlyCareerWindow[];
  monthlyWindows: MonthlyCareerWindow[];
  threeYearArc: { year: number; ganZhi: string; score: number; roleZh: string; roleEn: string }[];
  negotiationLeverZh: string;
  negotiationLeverEn: string;
  negotiationLeverageZh: string;
  negotiationLeverageEn: string;
  blindSpotWarningZh: string;
  blindSpotWarningEn: string;
}

export type CareerDecisionDossier = CareerTimingDossier;

export function evaluateCareerTimingDossier(
  bazi: BaziResult,
  refDate: Date = new Date(),
): CareerTimingDossier {
  const curYear = refDate.getFullYear();
  const curAnnual = bazi.annualTimeline.find((x) => x.year === curYear);
  const base = curAnnual?.score ?? bazi.currentDaYun?.score ?? 64;
  const fav = bazi.favorableElements;
  const unfav = bazi.unfavorableElements;

  // Compute next 6 solar months
  const nextSixMonths: MonthlyCareerWindow[] = [];
  for (let offset = 0; offset < 6; offset++) {
    const d = new Date(Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth() + offset, 15));
    const s = Solar.fromYmd(d.getUTCFullYear(), d.getUTCMonth() + 1, 15);
    const ec = s.getLunar().getEightChar();
    const mg = ec.getMonthGan();
    const mz = ec.getMonthZhi();
    const tg = tenGodOf(bazi.dayMaster.stem, mg);
    const sEl = ELEMENTS_EN[STEM_ELEMENT[mg]];
    const bEl = ELEMENTS_EN[BRANCH_ELEMENT[mz]];
    let mScore = base;
    if (fav.includes(sEl)) mScore += 9;
    if (fav.includes(bEl)) mScore += 10;
    if (unfav.includes(sEl)) mScore -= 8;
    if (unfav.includes(bEl)) mScore -= 9;
    mScore = Math.max(25, Math.min(96, Math.round(mScore)));

    const tagZh = mScore >= 76 ? '黃金拍板窗' : mScore >= 60 ? '穩步推進窗' : '審慎避坑窗';
    const tagEn = mScore >= 76 ? 'Strike Window' : mScore >= 60 ? 'Build Window' : 'Caution Window';
    nextSixMonths.push({
      yearMonth: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`,
      ganZhi: `${mg}${mz}`,
      tenGod: tg,
      score: mScore,
      tagZh,
      tagEn,
      focusZh: `${tagZh} · ${tg}主事`,
      focusEn: `${tagEn} · ${sEl}/${bEl}`,
    });
  }

  const curTg = curAnnual?.tenGod || bazi.month.tenGod;
  const clamp = (v: number) => Math.max(25, Math.min(96, Math.round(v)));

  const acceptOffer = clamp(base + (['正官', '正印', '偏财'].includes(curTg) ? 10 : 0) + (curAnnual?.momentum === 'pivot' ? 8 : 0));
  const launchVenture = clamp(base + (['七杀', '伤官', '偏财', '比肩'].includes(curTg) && base >= 65 ? 12 : -8));
  const negotiatePromotion = clamp(base + (['正官', '食神', '正财'].includes(curTg) ? 11 : 0));
  const holdSteady = clamp(108 - base + (['正印', '偏印'].includes(curTg) ? 8 : 0));

  const ranked: { key: CareerMoveType; val: number }[] = [
    { key: 'accept-offer', val: acceptOffer },
    { key: 'launch-venture', val: launchVenture },
    { key: 'negotiate-promotion', val: negotiatePromotion },
    { key: 'hold-steady', val: holdSteady },
  ];
  ranked.sort((a, b) => b.val - a.val);
  const recommendedTrack = ranked[0].key;

  const COPY: Record<CareerMoveType, { titleZh: string; titleEn: string; sumZh: string; sumEn: string }> = {
    'accept-offer': {
      titleZh: '換倉躍遷窗口開啟：宜借外部新平台放大身價',
      titleEn: 'Platform Upgrade Window: Leverage External Offers',
      sumZh: '流年與月令結構顯示舊職能邊界已近飽和，外部新平台的資源匹配度高於原地苦熬——重點核對匯報對象與實權邊界。',
      sumEn: 'Your chart signals diminishing returns in familiar territory and strong tailwinds for stepping onto a larger external stage — vet reporting lines and real scope.',
    },
    'launch-venture': {
      titleZh: '獨立操盤與創業立旗期：破局勢能充沛',
      titleEn: 'Founder & Zero-to-One Window: High Catalytic Drive',
      sumZh: '食傷/財殺與喜用同頻共振，你當下的原創破局力與抗壓閾值處於高點，適合啟動高自主權的新業務或獨立商業閉環。',
      sumEn: 'Output and venture signals align with your favorable elements — ideal for high-autonomy initiatives, spin-outs, or independent revenue lines with strict runway guardrails.',
    },
    'negotiate-promotion': {
      titleZh: '體系內正名收割期：宜談判晉升與核心職權',
      titleEn: 'Internal Mandate Window: Lock In Title & Compensation',
      sumZh: '官印/食財順生有情，你在現有體系內的信用積累正值兌現點——主動把戰果擺上桌面爭取正式頭銜與籌碼，勝率遠高於盲目裸辭。',
      sumEn: 'Institutional trust and compounding goodwill peak inside existing structures — convert delivered results into formal title and upside before looking elsewhere.',
    },
    'hold-steady': {
      titleZh: '蹲守蓄能與護城河加固期：忌情緒性裸辭折騰',
      titleEn: 'Strategic Ballast Window: Compound Leverage Before Jumping',
      sumZh: '當前外部氣機暗流偏急，倉促跳槽極易「從一個坑跳進另一個同構的坑」；宜先保住穩定現金流，暗中打磨下一階段的不可替代籌碼。',
      sumEn: 'External turbulence outweighs switching upside right now — protect steady cashflow while quietly building the portable leverage needed for your next upswing.',
    },
  };

  const threeYearArc = bazi.annualTimeline
    .filter((x) => x.year >= curYear && x.year <= curYear + 2)
    .map((x) => ({
      year: x.year,
      ganZhi: x.ganZhi,
      score: x.score,
      roleZh: x.headlineZh,
      roleEn: x.headlineEn,
    }));

  const bestMonth = [...nextSixMonths].sort((a, b) => b.score - a.score)[0];

  const negZh = `最佳談判/拍板月份鎖定在 ${bestMonth.yearMonth}（${bestMonth.ganZhi}月 · 指數 ${bestMonth.score}），談條件時優先鎖定「決策自主權與確定性現金比」，少聽遠期空頭期權。`;
  const negEn = `Peak execution month: ${bestMonth.yearMonth} (${bestMonth.ganZhi} · ${bestMonth.score}/100). Anchor negotiations on decision autonomy and guaranteed base over vague long-dated promises.`;
  return {
    recommendedTrack,
    readinessScore: base,
    verdictTitleZh: COPY[recommendedTrack].titleZh,
    verdictTitleEn: COPY[recommendedTrack].titleEn,
    verdictZh: COPY[recommendedTrack].titleZh,
    verdictEn: COPY[recommendedTrack].titleEn,
    executiveSummaryZh: COPY[recommendedTrack].sumZh,
    executiveSummaryEn: COPY[recommendedTrack].sumEn,
    rationaleZh: COPY[recommendedTrack].sumZh,
    rationaleEn: COPY[recommendedTrack].sumEn,
    trackScores: { acceptOffer, launchVenture, negotiatePromotion, holdSteady },
    nextSixMonths,
    monthlyWindows: nextSixMonths,
    threeYearArc,
    negotiationLeverZh: negZh,
    negotiationLeverEn: negEn,
    negotiationLeverageZh: negZh,
    negotiationLeverageEn: negEn,
    blindSpotWarningZh: bazi.dayMasterStrength === 'strong'
      ? '決策盲區：防因一時憋屈或好勝心衝動掀桌，把「換環境」誤當成解決核心問題的萬靈藥。'
      : '決策盲區：防因過度追求萬全準備而錯過窗口，或被新東家畫的大餅稀釋了實際職責邊界。',
    blindSpotWarningEn: bazi.dayMasterStrength === 'strong'
      ? 'Blind Spot: Guard against pride-driven exits — do not burn a working bridge out of temporary impatience.'
      : 'Blind Spot: Guard against over-preparing past the window or accepting uncompensated scope creep.',
  };
}

// ==================== 2. Relationship Stay-or-Go Crossroads Dossier ====================

export interface RelationshipDecisionDossier {
  posture: 'deepen-commitment' | 'renegotiate-boundaries' | 'cooling-separation-window';
  clarityScore: number;
  verdictTitleZh: string;
  verdictTitleEn: string;
  verdictZh: string;
  verdictEn: string;
  coreDiagnosisZh: string;
  coreDiagnosisEn: string;
  corePatternZh: string;
  corePatternEn: string;
  isSeasonalFriction: boolean;
  spousePalaceStatusZh: string;
  spousePalaceStatusEn: string;
  synastrySummary: CompatibilityResult | null;
  thirtyDayExperimentZh: string;
  thirtyDayExperimentEn: string;
  litmusQuestionsZh: string[];
  litmusQuestionsEn: string[];
  timingAdviceZh: string;
  timingAdviceEn: string;
}

export function evaluateRelationshipDecisionDossier(
  userBazi: BaziResult,
  partnerBazi?: BaziResult | null,
): RelationshipDecisionDossier {
  const curYear = new Date().getFullYear();
  const curAnnual = userBazi.annualTimeline.find((x) => x.year === curYear);
  const spouseBranch = userBazi.day.branch;
  const annualBranch = curAnnual?.branch || '';

  const CLASH: Record<string, string> = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' };
  const COMBO: Record<string, string> = { '子': '丑', '丑': '子', '寅': '亥', '亥': '寅', '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰', '巳': '申', '申': '巳', '午': '未', '未': '午' };

  const spouseClashedThisYear = CLASH[spouseBranch] === annualBranch;
  const spouseCombinedThisYear = COMBO[spouseBranch] === annualBranch;
  const synastry = partnerBazi ? calculateCompatibility(userBazi, partnerBazi, 'romantic') : null;

  const syncScore = synastry?.timingSync.syncScore ?? (curAnnual?.score ?? 62);
  const overallCompat = synastry?.overallScore ?? (spouseCombinedThisYear ? 78 : spouseClashedThisYear ? 52 : 66);

  let posture: RelationshipDecisionDossier['posture'];
  let isSeasonalFriction = false;

  if (overallCompat >= 72 && syncScore >= 62 && !spouseClashedThisYear) {
    posture = 'deepen-commitment';
  } else if (overallCompat >= 58 || (synastry && synastry.timingSync.status === 'divergent-clocks')) {
    posture = 'renegotiate-boundaries';
    isSeasonalFriction = true;
  } else {
    posture = 'cooling-separation-window';
  }

  const spousePalaceStatusZh = spouseClashedThisYear
    ? `今年流年地支「${annualBranch}」正沖你的日支夫妻宮「${spouseBranch}」——不進則退的關係大考年（要麼共同完成搬遷/定名分等大事破局，要麼舊裂痕集中爆發）。`
    : spouseCombinedThisYear
      ? `今年流年地支「${annualBranch}」合入你的日支夫妻宮「${spouseBranch}」——關係推進、定錨與深度綁定的順風窗口。`
      : `今年你的日支夫妻宮「${spouseBranch}」未受流年劇烈衝擊，關係走向主要取決於雙方日常溝通機制與大運配速。`;

  const spousePalaceStatusEn = spouseClashedThisYear
    ? `Annual branch (${annualBranch}) directly clashes your Natal Day/Spouse Palace (${spouseBranch}) — a classic threshold year demanding either a shared structural milestone (move/commitment) or honest release.`
    : spouseCombinedThisYear
      ? `Annual branch (${annualBranch}) harmonizes with your Natal Day Palace (${spouseBranch}) — natural tailwinds for deepening trust and shared plans.`
      : `Your Natal Day Palace (${spouseBranch}) sits on steady ground this year, shifting focus to rhythm alignment and clear boundaries.`;

  const META = {
    'deepen-commitment': {
      zh: '同頻定錨期：底層契合且時鐘同向，宜推進實質承諾',
      en: 'Green Light to Deepen: Structural & Timing Alignment',
      diagZh: '雙盤根基互補且當下人生配速並未錯位。此刻的猶豫更多源於你自身的防禦慣性，而非關係本身無解。',
      diagEn: 'Underlying chart chemistry and macro clocks reinforce each other. Hesitation right now likely reflects personal armor rather than a broken bond.',
      expZh: '30天試金石：共同完成一件涉及「金錢預算、居住空間或雙方家庭/核心朋友圈」的具體實事，看協作時是否自然順暢。',
      expEn: '30-Day Litmus Test: Co-execute one real-world logistics milestone (travel, budget, or shared space) and observe how effortlessly you repair minor friction.',
    },
    'renegotiate-boundaries': {
      zh: '季節性時差摩擦：暫緩一刀切分手，先重立相處契約',
      en: 'Seasonal Clock Drift: Renegotiate Rules Before Walking Away',
      diagZh: '你們當前的痛苦很大程度來自「雙方所處大運/流年季節不同步」——用錯誤的溝通方式放大了階段性壓力。在沒試過新邊界前，別在深夜情緒崩潰時做終局宣判。',
      diagEn: 'Much of the current ache stems from temporary cycle asymmetry rather than fundamental incompatibility. Rewrite the operating rules before making an irreversible midnight call.',
      expZh: '30天試金石：停止翻舊帳，只約定一條具體可檢驗的新邊界（例如衝突冷卻回覆時間與每週一次無手機深聊），30天後只看對方行動有無改變，不聽口頭保證。',
      expEn: '30-Day Litmus Test: Set one crystal-clear behavioral boundary together and judge strictly by consistent action over 30 days — zero weight on verbal promises.',
    },
    'cooling-separation-window': {
      zh: '結構性內耗止損窗：拉開物理與情緒緩衝距離',
      en: 'High-Drain Faultline: Step Back & Protect Your Core',
      diagZh: '夫妻宮受衝疊加長期能量單向透支信號——繼續用委曲求全換取表面維持，只會持續侵蝕你的主業氣運與身心底盤。先拉開安全距離找回主體性。',
      diagEn: 'Palace clash combined with chronic energetic drain warns against self-erasure. Create clean breathing room so you can evaluate reality with an unclouded nervous system.',
      expZh: '30天試金石：啟動 21–30 天低干擾冷靜觀察窗，把注意力 100% 收回自己的睡眠、財務與核心作品，觀察離開高頻拉扯後你的精力是回血還是空虛。',
      expEn: '30-Day Litmus Test: Take a 21-day low-contact clarity reset focused entirely on your sleep, work, and trusted friends — notice whether your body feels relieved.',
    },
  }[posture];

  return {
    posture,
    clarityScore: Math.round((overallCompat + syncScore) / 2),
    verdictTitleZh: META.zh,
    verdictTitleEn: META.en,
    verdictZh: META.zh,
    verdictEn: META.en,
    coreDiagnosisZh: META.diagZh,
    coreDiagnosisEn: META.diagEn,
    corePatternZh: `${spousePalaceStatusZh} ${META.diagZh}`,
    corePatternEn: `${spousePalaceStatusEn} ${META.diagEn}`,
    isSeasonalFriction,
    spousePalaceStatusZh,
    spousePalaceStatusEn,
    synastrySummary: synastry,
    thirtyDayExperimentZh: META.expZh,
    thirtyDayExperimentEn: META.expEn,
    litmusQuestionsZh: [
      '衝突發生後 24 小時內，對方是主動尋求修復，還是用冷處理逼你先低頭？',
      '談及未來 12 個月的具體金錢、居住或時間分配時，雙方能否不帶防禦地對齊數字？',
      '與對方獨處結束後，你的身體與主業專注力是感到被滋養回血，還是被抽空內耗？',
    ],
    litmusQuestionsEn: [
      'Within 24 hours of friction, do they initiate honest repair or weaponize silence until you fold?',
      'When discussing concrete 12-month logistics (money, space, calendar), do actions match words?',
      'After spending an evening together, does your nervous system feel grounded and restored or depleted?',
    ],
    timingAdviceZh: META.expZh,
    timingAdviceEn: META.expEn,
  };
}

// ==================== 3. Period-9 Live Sensor Spatial Compass ====================

export interface SpatialSectorReading {
  palaceZh: string;
  palaceEn: string;
  directionZh: string;
  directionEn: string;
  degreeRange: string;
  centerDegree: number;
  trigramGlyph: string;
  trigram: string;
  period9StarZh: string;
  period9StarEn: string;
  sectorElementEn: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  personalResonance: 'optimal' | 'supportive' | 'neutral' | 'quiet-only';
  favorability: 'prime' | 'supportive' | 'neutral';
  score: number;
  bestUseZh: string;
  bestUseEn: string;
  useCaseZh: string;
  useCaseEn: string;
  layoutAdviceZh: string;
  layoutAdviceEn: string;
}

export interface Period9CompassDossier {
  periodLabelZh: string;
  periodLabelEn: string;
  currentHeadingDeg: number;
  activeSector: SpatialSectorReading;
  facingSector: SpatialSectorReading;
  allSectors: SpatialSectorReading[];
  sectors: SpatialSectorReading[];
  topDeskDirectionZh: string;
  topDeskDirectionEn: string;
  deskRecommendationZh: string;
  deskRecommendationEn: string;
  topRestDirectionZh: string;
  topRestDirectionEn: string;
  bedHeadRecommendationZh: string;
  bedHeadRecommendationEn: string;
}

const PERIOD_9_SECTORS: Omit<SpatialSectorReading, 'personalResonance' | 'favorability' | 'score' | 'directionZh' | 'directionEn' | 'trigram' | 'useCaseZh' | 'useCaseEn'>[] = [
  {
    palaceZh: '坎宮 · 正北', palaceEn: 'Kan Palace · North', degreeRange: '337.5°–22.5°', centerDegree: 0, trigramGlyph: '☵',
    period9StarZh: '五黃廉貞位（九運宜靜不宜動）', period9StarEn: 'Star 5 Center-Shift (Keep Still & Minimal)',
    sectorElementEn: 'Water',
    bestUseZh: '靜置收納區、書櫃或低頻安靜角落', bestUseEn: 'Quiet archive, bookshelves, low-traffic storage',
    layoutAdviceZh: '空間保持極簡整潔、光線柔和，避免在此方位擺放高噪音電器或頻繁動工折騰。',
    layoutAdviceEn: 'Keep clutter-free, calm, and acoustically quiet; avoid heavy machinery or chaotic movement here.',
  },
  {
    palaceZh: '艮宮 · 東北', palaceEn: 'Gen Palace · Northeast', degreeRange: '22.5°–67.5°', centerDegree: 45, trigramGlyph: '☶',
    period9StarZh: '三碧祿存位（思辨與破局角）', period9StarEn: 'Star 3 Jade Wood (Debate & Rapid Action)',
    sectorElementEn: 'Earth',
    bestUseZh: '短時頭腦風暴、運動角或立式辦公區', bestUseEn: 'Short sprints, standing desk, workout zone',
    layoutAdviceZh: '氣場偏急促活躍，適合快節奏推進執行，但不宜作長時臥榻或夫妻談心區，防急躁爭執。',
    layoutAdviceEn: 'Brisk, kinetic energy — great for decisive sprints, poor for restful sleep or delicate conversations.',
  },
  {
    palaceZh: '震宮 · 正東', palaceEn: 'Zhen Palace · East', degreeRange: '67.5°–112.5°', centerDegree: 90, trigramGlyph: '☳',
    period9StarZh: '七赤破軍位（表達與精煉收口）', period9StarEn: 'Star 7 Polished Metal (Articulation & Craft)',
    sectorElementEn: 'Wood',
    bestUseZh: '錄播間、演講排練或剪輯打磨工位', bestUseEn: 'Recording, speaking prep, precision editing',
    layoutAdviceZh: '利口才表達與作品精修，桌面切忌堆放尖銳雜物，留出清爽動線以防分心口舌。',
    layoutAdviceEn: 'Supports crisp vocal delivery and editing; keep surfaces clean and uncrowded.',
  },
  {
    palaceZh: '巽宮 · 東南', palaceEn: 'Xun Palace · Southeast', degreeRange: '112.5°–157.5°', centerDegree: 135, trigramGlyph: '☴',
    period9StarZh: '八白左輔位（穩健正財餘氣）', period9StarEn: 'Star 8 White Earth (Steady Compounding)',
    sectorElementEn: 'Wood',
    bestUseZh: '長期主辦公桌、財務規劃或簽約洽談位', bestUseEn: 'Primary work desk, financial review, steady focus',
    layoutAdviceZh: '九運中最溫和穩健的承托方位之一，採光通風宜明朗，極利長線項目沉澱與現金流管理。',
    layoutAdviceEn: 'Warm, reliable grounding sector — ideal for daily deep work and compounding stewardship.',
  },
  {
    palaceZh: '離宮 · 正南', palaceEn: 'Li Palace · South', degreeRange: '157.5°–202.5°', centerDegree: 180, trigramGlyph: '☲',
    period9StarZh: '九紫右弼當旺主星（2024–2043 時代第一旺氣）', period9StarEn: 'Star 9 Sovereign Fire (2024–2043 Era Peak)',
    sectorElementEn: 'Fire',
    bestUseZh: '核心決策主位、品牌發佈、會客廳視覺焦點', bestUseEn: 'Command desk, creative studio focal point, hosting',
    layoutAdviceZh: '九紫離火二十年當旺正位！宜保持開闊明亮、引入自然光或溫潤暖光，最利靈感破圈、個人影響力與關鍵決策。',
    layoutAdviceEn: 'Prime sector of the 2024–2043 Period-9 era. Maximize natural daylight and open sightlines for visibility and flagship creation.',
  },
  {
    palaceZh: '坤宮 · 西南', palaceEn: 'Kun Palace · Southwest', degreeRange: '202.5°–247.5°', centerDegree: 225, trigramGlyph: '☷',
    period9StarZh: '六白武曲位（權責、執行力與遠行）', period9StarEn: 'Star 6 Heaven Metal (Executive Discipline)',
    sectorElementEn: 'Earth',
    bestUseZh: '高管決策桌、跨國會議連線或深度執行艙', bestUseEn: 'Executive command, global calls, disciplined shipping',
    layoutAdviceZh: '氣場清肅果決，專治拖延散漫；桌椅線條宜簡練俐落，坐此位處理硬仗效率極高。',
    layoutAdviceEn: 'Crisp, structured focus — cures procrastination and supports high-accountability leadership.',
  },
  {
    palaceZh: '兌宮 · 正西', palaceEn: 'Dui Palace · West', degreeRange: '247.5°–292.5°', centerDegree: 270, trigramGlyph: '☱',
    period9StarZh: '二黑巨門位（宜養生靜息、忌雜亂陰暗）', period9StarEn: 'Star 2 Deep Earth (Restorative Stillness)',
    sectorElementEn: 'Metal',
    bestUseZh: '冥想閱讀角、茶席或慢節奏休整區', bestUseEn: 'Tea corner, quiet reading, unhurried recovery',
    layoutAdviceZh: '務必保持乾燥通風與整潔留白，避免堆積舊物，適合慢下來恢復體能而非高壓衝刺。',
    layoutAdviceEn: 'Keep airy, dry, and uncluttered; suited for restorative reading rather than high-stress sprinting.',
  },
  {
    palaceZh: '乾宮 · 西北', palaceEn: 'Qian Palace · Northwest', degreeRange: '292.5°–337.5°', centerDegree: 315, trigramGlyph: '☰',
    period9StarZh: '一白貪狼未來生氣位（貴人、遠見與智識）', period9StarEn: 'Star 1 Horizon Water (Future Qi, Wisdom & Allies)',
    sectorElementEn: 'Metal',
    bestUseZh: '書房核心位、戰略規劃、深度寫作與長線研發', bestUseEn: 'Study anchor, long-term strategy, research & writing',
    layoutAdviceZh: '九運次旺之「未來生氣」吉方！水木相涵、思緒清澈，極利深度思考、跨地域合作與貴人連線。',
    layoutAdviceEn: 'Second strongest sector of Period 9 — exceptional for deep research, writing, and high-trust alliances.',
  },
];

export function evaluatePeriod9CompassDossier(
  bazi: BaziResult,
  headingDegrees = 180,
): Period9CompassDossier {
  const normHeading = ((headingDegrees % 360) + 360) % 360;
  const fav = bazi.favorableElements;
  const unfav = bazi.unfavorableElements;

  const baseStarScore: Record<number, number> = {
    180: 88, // South (9 Purple Prime)
    315: 85, // NW (1 White Future Qi)
    135: 80, // SE (8 White Steady)
    225: 76, // SW (6 White Discipline)
    90: 66,  // E
    45: 62,  // NE
    270: 52, // W
    0: 46,   // N
  };

  const allSectors: SpatialSectorReading[] = PERIOD_9_SECTORS.map((s) => {
    let score = baseStarScore[s.centerDegree] ?? 65;
    if (fav.includes(s.sectorElementEn)) score += 10;
    if (unfav.includes(s.sectorElementEn)) score -= 9;
    score = Math.max(30, Math.min(97, score));

    const personalResonance: SpatialSectorReading['personalResonance'] =
      score >= 84 ? 'optimal' : score >= 72 ? 'supportive' : score >= 56 ? 'neutral' : 'quiet-only';
    const favorability: SpatialSectorReading['favorability'] =
      score >= 84 ? 'prime' : score >= 72 ? 'supportive' : 'neutral';

    return {
      ...s,
      directionZh: s.palaceZh,
      directionEn: s.palaceEn,
      trigram: s.trigramGlyph,
      useCaseZh: `${s.bestUseZh} — ${s.layoutAdviceZh}`,
      useCaseEn: `${s.bestUseEn} — ${s.layoutAdviceEn}`,
      personalResonance,
      favorability,
      score,
    };
  });

  // Match active sector by heading
  const idx = Math.floor(((normHeading + 22.5) % 360) / 45) % 8;
  const activeSector = allSectors[idx];

  const sortedByScore = [...allSectors].sort((a, b) => b.score - a.score);
  const bestWork = sortedByScore[0];
  const bestRest = sortedByScore.find((s) => s.centerDegree !== bestWork.centerDegree && [135, 315, 225].includes(s.centerDegree)) || sortedByScore[1];

  const deskZh = `${bestWork.palaceZh}（契合度 ${bestWork.score}/100 · ${bestWork.period9StarZh.split('（')[0]}）— ${bestWork.layoutAdviceZh}`;
  const deskEn = `${bestWork.palaceEn} (${bestWork.score}/100 · ${bestWork.period9StarEn.split(' (')[0]}) — ${bestWork.layoutAdviceEn}`;
  const restZh = `${bestRest.palaceZh}（契合度 ${bestRest.score}/100 · 宜深度閱讀與安神靜息）— ${bestRest.layoutAdviceZh}`;
  const restEn = `${bestRest.palaceEn} (${bestRest.score}/100 · Ideal for restorative sleep & calm study) — ${bestRest.layoutAdviceEn}`;
  return {
    periodLabelZh: '三元九運 · 下元九紫離火運（2024–2043）× 個人喜用神理氣校準',
    periodLabelEn: 'Xuan Kong Period 9 (2024–2043 Li-Fire Era) × Personal Favorable-Element Calibration',
    currentHeadingDeg: Math.round(normHeading),
    activeSector,
    facingSector: activeSector,
    allSectors,
    sectors: allSectors,
    topDeskDirectionZh: deskZh,
    topDeskDirectionEn: deskEn,
    deskRecommendationZh: deskZh,
    deskRecommendationEn: deskEn,
    topRestDirectionZh: restZh,
    topRestDirectionEn: restEn,
    bedHeadRecommendationZh: restZh,
    bedHeadRecommendationEn: restEn,
  };
}

// ==================== 4. Executive English & Brand Bilingual Naming ====================

export type NamingScenario = 'baby' | 'executive' | 'brand';

export interface BilingualAtelierCandidate {
  id: string;
  scenario: NamingScenario;
  primaryName: string;
  pairedName: string;
  name: string;
  primaryElement: string;
  vibeTag: string;
  phonetic: string;
  elementEn: string;
  elementZh: string;
  score: number;
  classicSourceZh: string;
  rationaleZh: string;
  rationaleEn: string;
  meaningZh: string;
  meaningEn: string;
}

export type BilingualNameCandidate = BilingualAtelierCandidate;

const EXECUTIVE_ENGLISH_POOL: {
  en: string; element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'; gender: 'male' | 'female' | 'neutral';
  pairedZh: string; vibeZh: string; vibeEn: string;
}[] = [
  { en: 'Rowan', element: 'Wood', gender: 'neutral', pairedZh: '若文 / 洛文', vibeZh: '山梣木意象，溫潤有韌性、具跨文化學者與創始人氣質', vibeEn: 'Mountain-ash timber — understated authority, creative resilience, Effortless cross-border poise' },
  { en: 'Sylvia', element: 'Wood', gender: 'female', pairedZh: '希維 / 棲薇', vibeZh: '拉丁語「森林之靈」，清雅知性且自帶生長生命力', vibeEn: 'Latin "spirit of the woods" — luminous, editorial, quietly commanding' },
  { en: 'Alden', element: 'Wood', gender: 'male', pairedZh: '奧登 / 艾登', vibeZh: '古英語「老練守護者」，沉穩可信的高管與合夥人氣場', vibeEn: 'Old English "wise protector" — high-trust boardroom presence' },
  { en: 'Clara', element: 'Fire', gender: 'female', pairedZh: '澄嵐 / 珂瀾', vibeZh: '拉丁語「清澈璀璨」，明快通透、破冰力極強', vibeEn: 'Latin "clear, luminous" — decisive clarity without sharpness' },
  { en: 'Julian', element: 'Fire', gender: 'male', pairedZh: '雋言 / ジュリアン', vibeZh: '古典羅馬貴族底蘊，兼具人文溫度與戰略視野', vibeEn: 'Classical patrician warmth — cosmopolitan, articulate, solar' },
  { en: 'Aurelia', element: 'Fire', gender: 'female', pairedZh: '曜璃 / 奧蕾雅', vibeZh: '意為「晨曦金光」，契合九紫離火運的高奢美學辨識度', vibeEn: 'Latin "the golden dawn" — radiant Period-9 distinction' },
  { en: 'Grant', element: 'Earth', gender: 'male', pairedZh: '冠廷 / 格蘭', vibeZh: '磐石般篤定簡練，極利金融、地產、硬科技管理層建立信任', vibeEn: 'Monosyllabic bedrock — projects institutional permanence and calm' },
  { en: 'Vera', element: 'Earth', gender: 'female', pairedZh: '維然 / 唯真', vibeZh: '意為「真實與篤信」，克制高級、不隨波逐流', vibeEn: 'Rooted in "truth" — architectural restraint and quiet conviction' },
  { en: 'Sterling', element: 'Metal', gender: 'neutral', pairedZh: '司汀 / 思庭', vibeZh: '純銀標準之意，鋒利精準、自帶極高專業門檻感', vibeEn: 'Pure-standard silver — exacting taste, analytical authority' },
  { en: 'Celeste', element: 'Metal', gender: 'female', pairedZh: '清越 / 希樂', vibeZh: '清冷高遠的天穹意象，如琢玉辛金般澄澈難忘', vibeEn: 'Crystalline altitude — poised, refined, unmistakable' },
  { en: 'Claire', element: 'Metal', gender: 'female', pairedZh: '克萊爾 / 沁爾', vibeZh: '俐落清朗的法式幹練感，極適合產品、法務與投資決策角色', vibeEn: 'Clean structural precision — effortless executive brevity' },
  { en: 'brooks', element: 'Water', gender: 'male', pairedZh: '博川 / 柏溪', vibeZh: '活水溪流意象，靈動通達、善於跨界整合資源', vibeEn: 'Living current — adaptable, strategic, fluid across markets' },
  { en: 'Mira', element: 'Water', gender: 'female', pairedZh: '謐瀾 / 茗然', vibeZh: '意為「海洋與奇蹟」，發音國際通用且富深水靜奢感', vibeEn: 'Sanskrit/Latin "ocean & wonder" — globally effortless and serene' },
  { en: 'Caspian', element: 'Water', gender: 'male', pairedZh: '滄瀾 / 凱斯', vibeZh: '內海深淵意象，格局開闊、極具遠航創業者辨識度', vibeEn: 'Deep-sea horizon — panoramic, memorable, quietly mythic' },
];

const BRAND_ATELIER_POOL: {
  zh: string; en: string; element: 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
  sourceZh: string; pitchZh: string; pitchEn: string;
}[] = [
  { zh: '青嶼', en: 'VERDANT ISLE', element: 'Wood', sourceZh: '取意東方生發之木與獨立島嶼精神', pitchZh: '生機盎然且具呼吸感，適合健康生活方式、設計工作室與長期教育品牌。', pitchEn: 'Organic growth meets sovereign sanctuary — ideal for design, wellness, and enduring craft.' },
  { zh: '曜樞', en: 'SOLARIS AXIS', element: 'Fire', sourceZh: '《楚辭》日光為曜 × 九紫離火中樞', pitchZh: '正踩九紫離火二十年大運，極適合 AI 智能科技、視覺創意與高客單新消費。', pitchEn: 'Aligned with Period-9 Fire — built for AI, flagship media, and category-defining consumer brands.' },
  { zh: '澄熾', en: 'LUCENT EMBER', element: 'Fire', sourceZh: '外澄明而內熾熱，離火淬金之象', pitchZh: '既有理性秩序又有情緒溫度，適合精品諮詢、美學買手與個人 IP 工作室。', pitchEn: 'Focused luminosity without hype — tailored for boutique advisory and luxury ateliers.' },
  { zh: '坤隅', en: 'TERRA CORNERSTONE', element: 'Earth', sourceZh: '《周易》厚德載物 × 穩固基石', pitchZh: '給客戶極強的安全感與託付感，適合家族辦公室、資產管理與空間建築機構。', pitchEn: 'Projects generational permanence — suited for capital stewardship, architecture, and family offices.' },
  { zh: '素鋒', en: 'PRISM & BLADE', element: 'Metal', sourceZh: '素簡至純 × 破局霜鋒', pitchZh: '極簡靜奢中帶手術刀級專業度，適合硬核工程、精密硬件與高端法律/策略顧問。', pitchEn: 'Quiet-luxury minimalism with surgical precision — built for deep tech, hardware, and strategy.' },
  { zh: '淵渟', en: 'ABYSSAL STILL', element: 'Water', sourceZh: '「嶽峙淵渟」——如深淵凝止般深不可測', pitchZh: '智識密度與神秘感拉滿，適合量化研究、深度內容廠牌與東方美學香氛/茶器。', pitchEn: 'Deep-water intelligence and poise — ideal for quantitative research, fragrance, and cultural houses.' },
];

export function evaluateScenarioAtelier(
  bazi: BaziResult,
  scenario: Exclude<NamingScenario, 'baby'>,
  gender?: 'male' | 'female',
): BilingualAtelierCandidate[] {
  const fav = bazi.favorableElements.length > 0
    ? bazi.favorableElements
    : [...bazi.fiveElements].sort((a, b) => a.percentage - b.percentage).slice(0, 2).map((x) => x.elementEn);

  const elZhMap: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

  if (scenario === 'executive') {
    return EXECUTIVE_ENGLISH_POOL
      .filter((item) => !gender || item.gender === 'neutral' || item.gender === gender)
      .map((item, idx) => {
        const cleanEn = item.en.charAt(0).toUpperCase() + item.en.slice(1);
        const isPrimaryFav = fav[0] === item.element;
        const isSecFav = fav.includes(item.element);
        const score = isPrimaryFav ? 94 - (idx % 4) : isSecFav ? 88 - (idx % 4) : 74 - (idx % 4);
        return {
          id: `exec-${cleanEn.toLowerCase()}`,
          scenario: 'executive' as const,
          primaryName: cleanEn,
          pairedName: item.pairedZh,
          name: cleanEn,
          primaryElement: item.element,
          vibeTag: `${score}`,
          phonetic: `中文呼應：${item.pairedZh}`,
          elementEn: item.element,
          elementZh: elZhMap[item.element],
          score,
          classicSourceZh: `五行補益：${elZhMap[item.element]}（${isSecFav ? '命中喜用神' : '平衡輔助'}）`,
          rationaleZh: item.vibeZh,
          rationaleEn: item.vibeEn,
          meaningZh: item.vibeZh,
          meaningEn: item.vibeEn,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }

  return BRAND_ATELIER_POOL
    .map((item, idx) => {
      const isPrimaryFav = fav[0] === item.element;
      const isSecFav = fav.includes(item.element);
      const period9Bonus = item.element === 'Fire' ? 4 : 0;
      const score = Math.min(96, (isPrimaryFav ? 92 : isSecFav ? 86 : 75) + period9Bonus - (idx % 3));
      return {
        id: `brand-${idx}`,
        scenario: 'brand' as const,
        primaryName: item.zh,
        pairedName: item.en,
        name: `${item.zh} · ${item.en}`,
        primaryElement: item.element,
        vibeTag: `${score}`,
        phonetic: item.sourceZh,
        elementEn: item.element,
        elementZh: elZhMap[item.element],
        score,
        classicSourceZh: item.sourceZh,
        rationaleZh: item.pitchZh,
        rationaleEn: item.pitchEn,
        meaningZh: item.pitchZh,
        meaningEn: item.pitchEn,
      };
    })
    .sort((a, b) => b.score - a.score);
}
