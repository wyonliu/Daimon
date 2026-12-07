/**
 * Daimon Full-Spectrum Synastry & Decade Timing Sync Engine 3.0
 *
 * Upgrades in 0.9.0:
 * 1. Four Relationship Modes (`romantic` | `cofounder` | `friend` | `family`)
 * 2. Decade & Annual Timing Synchronization (`timingSync`) — answers the killer question:
 *    "Even if our chemistry is strong, are our current 10-year & annual clocks moving at the same speed?"
 * 3. Magnetic Attraction Hook + 2 AM Shadow Trigger + Repair/De-escalation Protocol (`bondDynamics`)
 */

import { BaziResult } from './calculator';
import {
  STEM_ELEMENT, STEM_POLARITY,
  HEAVENLY_STEMS, ELEMENTS_EN,
  TEN_GODS_ARCHETYPE_EN, TEN_GODS_ARCHETYPE_ZH,
} from './constants';

export type RelationshipMode = 'romantic' | 'cofounder' | 'friend' | 'family';

export interface TimingSyncAnalysis {
  syncScore: number;         // 0..100
  score: number;             // alias of syncScore
  status: 'in-stride' | 'complementary-pace' | 'divergent-clocks';
  phaseAZh: string;
  phaseAEn: string;
  phaseBZh: string;
  phaseBEn: string;
  verdictZh: string;
  verdictEn: string;
  headlineZh: string;
  headlineEn: string;
  guidanceZh: string;
  guidanceEn: string;
  detailZh: string;
  detailEn: string;
}

export interface BondDynamics {
  mode: RelationshipMode;
  magneticSparkZh: string;
  magneticSparkEn: string;
  sparkZh: string;
  sparkEn: string;
  shadowMinefieldZh: string;
  shadowMinefieldEn: string;
  minefieldZh: string;
  minefieldEn: string;
  repairProtocolZh: string;
  repairProtocolEn: string;
  coldWarRepairZh: string;
  coldWarRepairEn: string;
  deepQuestionZh: string;
  deepQuestionEn: string;
  icebreakerZh: string;
  icebreakerEn: string;
}

export interface CompatibilityResult {
  relationshipMode: RelationshipMode;
  overallScore: number;

  dayMasterRelation: {
    stemA: string;
    stemB: string;
    elementA: string;
    elementB: string;
    elementRelation: string;
    tenGodAtoB: string;
    tenGodBtoA: string;
    archetypeAtoBEn: string;
    archetypeBtoAEn: string;
    score: number;
    description: string;
    descriptionEn: string;
  };

  branchInteractions: CrossBranchInteraction[];

  elementBalance: {
    score: number;
    aStrong: string[];
    aWeak: string[];
    bStrong: string[];
    bWeak: string[];
    complementary: string[];
    description: string;
    descriptionEn: string;
  };

  categoryScores: {
    emotional: number;
    intellectual: number;
    physical: number;
    spiritual: number;
    practical: number;
  };

  timingSync: TimingSyncAnalysis;
  bondDynamics: BondDynamics;

  strengths: string[];
  challenges: string[];
  strengthsEn: string[];
  challengesEn: string[];
}

export interface CrossBranchInteraction {
  type: 'clash' | 'combination' | 'harm' | 'punishment';
  typeCn: string;
  branchA: string;
  pillarA: string;
  branchB: string;
  pillarB: string;
  description: string;
  descriptionEn: string;
  impact: 'positive' | 'negative';
}

const PILLAR_LABELS = ['Year', 'Month', 'Day', 'Hour'] as const;

const ELEMENT_RELATION_NAMES: Record<string, string> = {
  same: 'mirror the same element',
  produce: 'nourishes',
  control: 'sculpts & challenges',
  produced_by: 'is nourished by',
  controlled_by: 'is sculpted by',
};

function getStemIndex(stem: string): number {
  return (HEAVENLY_STEMS as readonly string[]).indexOf(stem);
}

function deterministicOffset(stemA: string, stemB: string, range: number): number {
  const [low, high] = [getStemIndex(stemA), getStemIndex(stemB)].sort((a, b) => a - b);
  return (low * 11 + high * 7) % range;
}

function isSamePolarity(stemA: string, stemB: string): boolean {
  return STEM_POLARITY[stemA] === STEM_POLARITY[stemB];
}

function getElementRelation(elemA: number, elemB: number): string {
  if (elemA === elemB) return 'same';
  if ((elemA + 1) % 5 === elemB) return 'produce';
  if ((elemA + 2) % 5 === elemB) return 'control';
  if ((elemB + 1) % 5 === elemA) return 'produced_by';
  if ((elemB + 2) % 5 === elemA) return 'controlled_by';
  return 'same';
}

const TEN_GOD_NAMES: Record<number, string> = {
  0: 'Companion', 1: 'Rob Wealth', 2: 'Eating God', 3: 'Hurting Officer',
  4: 'Indirect Wealth', 5: 'Direct Wealth', 6: 'Seven Killings', 7: 'Direct Officer',
  8: 'Indirect Resource', 9: 'Direct Resource',
};

const TEN_GOD_NAMES_CN: Record<number, string> = {
  0: '比肩', 1: '劫财', 2: '食神', 3: '伤官',
  4: '偏财', 5: '正财', 6: '七杀', 7: '正官',
  8: '偏印', 9: '正印',
};

function getTenGodIndex(stemA: string, stemB: string): number {
  const elemA = STEM_ELEMENT[stemA];
  const elemB = STEM_ELEMENT[stemB];
  const samePol = isSamePolarity(stemA, stemB);
  const rel = getElementRelation(elemA, elemB);
  switch (rel) {
    case 'same': return samePol ? 0 : 1;
    case 'produce': return samePol ? 2 : 3;
    case 'control': return samePol ? 4 : 5;
    case 'controlled_by': return samePol ? 6 : 7;
    case 'produced_by': return samePol ? 8 : 9;
    default: return 0;
  }
}

export function getTenGodBetween(stemA: string, stemB: string): { en: string; cn: string; index: number } {
  const idx = getTenGodIndex(stemA, stemB);
  return { en: TEN_GOD_NAMES[idx], cn: TEN_GOD_NAMES_CN[idx], index: idx };
}

const SIX_CLASHES: [string, string][] = [
  ['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥'],
];
const SIX_COMBINATIONS: [string, string][] = [
  ['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未'],
];
const SIX_HARMS: [string, string][] = [
  ['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌'],
];
const THREE_PUNISHMENTS: [string, string][] = [
  ['寅', '巳'], ['巳', '申'], ['寅', '申'],
  ['丑', '戌'], ['戌', '未'], ['丑', '未'],
  ['子', '卯'],
];

function matchesPair(a: string, b: string, pair: [string, string]): boolean {
  return (a === pair[0] && b === pair[1]) || (a === pair[1] && b === pair[0]);
}

function findCrossBranchInteractions(baziA: BaziResult, baziB: BaziResult): CrossBranchInteraction[] {
  const interactions: CrossBranchInteraction[] = [];
  const pillarsA = baziA.hourKnown ? [baziA.year, baziA.month, baziA.day, baziA.hour] : [baziA.year, baziA.month, baziA.day];
  const pillarsB = baziB.hourKnown ? [baziB.year, baziB.month, baziB.day, baziB.hour] : [baziB.year, baziB.month, baziB.day];

  for (let i = 0; i < pillarsA.length; i++) {
    for (let j = 0; j < pillarsB.length; j++) {
      const brA = pillarsA[i].branch;
      const brB = pillarsB[j].branch;
      const pA = PILLAR_LABELS[i];
      const pB = PILLAR_LABELS[j];

      for (const pair of SIX_CLASHES) {
        if (matchesPair(brA, brB, pair)) {
          interactions.push({
            type: 'clash', typeCn: '冲', branchA: brA, pillarA: pA, branchB: brB, pillarB: pB,
            description: `${brA}${brB}沖（${pA}×${pB}）——雙方在該生活領域的本能節奏截然相反，既有強烈張力也最考驗邊界共識。`,
            descriptionEn: `${brA}–${brB} Clash (${pA}×${pB}) — high-voltage polarity in tempo and instinct; requires explicit space and rules.`,
            impact: 'negative',
          });
        }
      }
      for (const pair of SIX_COMBINATIONS) {
        if (matchesPair(brA, brB, pair)) {
          interactions.push({
            type: 'combination', typeCn: '合', branchA: brA, pillarA: pA, branchB: brB, pillarB: pB,
            description: `${brA}${brB}合（${pA}×${pB}）——天然的默契吸附點，不費力就能對齊節奏。`,
            descriptionEn: `${brA}–${brB} Bond (${pA}×${pB}) — effortless somatic or operational lock-in between charts.`,
            impact: 'positive',
          });
        }
      }
      for (const pair of SIX_HARMS) {
        if (matchesPair(brA, brB, pair)) {
          interactions.push({
            type: 'harm', typeCn: '害', branchA: brA, pillarA: pA, branchB: brB, pillarB: pB,
            description: `${brA}${brB}害（${pA}×${pB}）——容易因「以為對方懂」而產生隱性委屈，務必把期待說在明處。`,
            descriptionEn: `${brA}–${brB} Friction (${pA}×${pB}) — unspoken assumptions bruise easily; name expectations aloud.`,
            impact: 'negative',
          });
        }
      }
      for (const pair of THREE_PUNISHMENTS) {
        if (matchesPair(brA, brB, pair) && !SIX_CLASHES.some((cp) => matchesPair(brA, brB, cp))) {
          interactions.push({
            type: 'punishment', typeCn: '刑', branchA: brA, pillarA: pA, branchB: brB, pillarB: pB,
            description: `${brA}${brB}刑（${pA}×${pB}）——雙方都太想按自己的高標準改造對方，放下控制欲才能解套。`,
            descriptionEn: `${brA}–${brB} Grind (${pA}×${pB}) — mutual perfectionism; stop trying to edit each other's operating system.`,
            impact: 'negative',
          });
        }
      }
    }
  }
  return interactions;
}

function analyzeElementBalance(baziA: BaziResult, baziB: BaziResult): CompatibilityResult['elementBalance'] {
  const THRESHOLD_STRONG = 25;
  const THRESHOLD_WEAK = 12;
  const aStrong: string[] = [];
  const aWeak: string[] = [];
  const bStrong: string[] = [];
  const bWeak: string[] = [];
  const complementary: string[] = [];

  for (let i = 0; i < 5; i++) {
    const aPct = baziA.fiveElements[i].percentage;
    const bPct = baziB.fiveElements[i].percentage;
    const elName = ELEMENTS_EN[i];
    if (aPct >= THRESHOLD_STRONG) aStrong.push(elName);
    if (aPct <= THRESHOLD_WEAK) aWeak.push(elName);
    if (bPct >= THRESHOLD_STRONG) bStrong.push(elName);
    if (bPct <= THRESHOLD_WEAK) bWeak.push(elName);
    if ((aPct >= THRESHOLD_STRONG && bPct <= THRESHOLD_WEAK) || (bPct >= THRESHOLD_STRONG && aPct <= THRESHOLD_WEAK)) {
      complementary.push(elName);
    }
  }

  let score = 52 + complementary.length * 11;
  let sharedDeficit = 0;
  for (let i = 0; i < 5; i++) {
    if (baziA.fiveElements[i].percentage <= THRESHOLD_WEAK && baziB.fiveElements[i].percentage <= THRESHOLD_WEAK) {
      sharedDeficit++;
    }
  }
  score -= sharedDeficit * 7;

  // Mutual Favorable-Element Supply Bonus (喜用互补：最硬核的古典合盘核心)
  if (baziA.favorableElements.some((f) => bStrong.includes(f))) score += 9;
  if (baziB.favorableElements.some((f) => aStrong.includes(f))) score += 9;

  score = Math.max(24, Math.min(96, Math.round(score)));

  const description = complementary.length >= 2
    ? `雙方在 ${complementary.join('、')} 上形成天然拼圖互補——一方的短板恰好是另一方不費力的本能強項。`
    : sharedDeficit >= 2
      ? '雙方擁有相似的低權重元素，極易產生同類共鳴，但也需提防在關鍵盲點上同時踩空。'
      : '雙方五行底盤結構相近，溝通成本低，重在主動創造差異化分工。';

  const descriptionEn = complementary.length >= 2
    ? `Natural elemental lock-and-key across ${complementary.join(' & ')} — each person supplies the exact bandwidth the other runs low on.`
    : sharedDeficit >= 2
      ? 'Shared elemental blind spots create instant empathy, though both may overlook the same practical details.'
      : 'Closely matched elemental profiles — low translation cost, best paired with deliberate role differentiation.';

  return { score, aStrong, aWeak, bStrong, bWeak, complementary, description, descriptionEn };
}

function analyzeTimingSync(baziA: BaziResult, baziB: BaziResult): TimingSyncAnalysis {
  const curYear = new Date().getFullYear();
  const lnA = baziA.annualTimeline.find((x) => x.year === curYear);
  const lnB = baziB.annualTimeline.find((x) => x.year === curYear);
  const dyA = baziA.currentDaYun;
  const dyB = baziB.currentDaYun;

  const scoreA = lnA?.score ?? dyA?.score ?? 64;
  const scoreB = lnB?.score ?? dyB?.score ?? 64;
  const momA = lnA?.momentum ?? dyA?.phase ?? 'build';
  const momB = lnB?.momentum ?? dyB?.phase ?? 'build';

  const phaseLabelZh: Record<string, string> = {
    surge: '破局衝刺期', build: '穩步築底期', pivot: '結構換道期', conserve: '收斂蟄伏期',
  };
  const phaseLabelEn: Record<string, string> = {
    surge: 'Expansion Sprint', build: 'Steady Compounding', pivot: 'Structural Pivot', conserve: 'Quiet Consolidation',
  };

  const diff = Math.abs(scoreA - scoreB);
  const bothActive = ['surge', 'build'].includes(momA) && ['surge', 'build'].includes(momB);
  const onePivot = momA === 'pivot' || momB === 'pivot';
  const opposite = (momA === 'surge' && momB === 'conserve') || (momB === 'surge' && momA === 'conserve');

  let syncScore = Math.max(28, Math.min(96, Math.round(92 - diff * 0.9 - (opposite ? 14 : 0) - (onePivot ? 6 : 0))));
  if (bothActive && diff <= 12) syncScore = Math.min(96, syncScore + 6);

  const status: TimingSyncAnalysis['status'] =
    syncScore >= 76 ? 'in-stride' : syncScore >= 56 ? 'complementary-pace' : 'divergent-clocks';

  const verdictZh = status === 'in-stride'
    ? `大運流年高度同頻（同步率 ${syncScore}%）：當下兩人的時間鐘擺同向共振，極適合共同拍板重大承諾或聯手開新局。`
    : status === 'complementary-pace'
      ? `一攻一守錯峰互補（同步率 ${syncScore}%）：一人正處「${phaseLabelZh[momA]}」，另一人處「${phaseLabelZh[momB]}」——只要不強求對方按自己的配速跑，反而能互為後盾。`
      : `當下大運時差顯著（同步率 ${syncScore}%）：一人想猛踩油門，另一人正經歷結構換道或急需喘息——90% 的摩擦並非不愛或不合，而是「人生季節」暫未對齊。`;

  const verdictEn = status === 'in-stride'
    ? `Clocks in Lockstep (${syncScore}% Sync): Both charts are moving at compatible velocity in ${curYear} — a rare green light for shared milestones or co-building.`
    : status === 'complementary-pace'
      ? `Counter-Balanced Tempo (${syncScore}% Sync): One is in ${phaseLabelEn[momA]} while the other is in ${phaseLabelEn[momB]} — strong ballast if neither forces identical speed.`
      : `Seasonal Asymmetry (${syncScore}% Sync): One chart demands acceleration while the other is in ${onePivot ? 'a structural overhaul' : 'deep recovery'} — misreading timing difference as lack of care is the #1 trap right now.`;

  const guidanceZh = status === 'divergent-clocks'
    ? '行動錨點：未來 6 個月暫緩逼問長期終局，允許處於蟄伏/換道期的一方保有獨立緩衝艙。'
    : '行動錨點：在接下來 90 天內共同鎖定一件可交付的小目標，把默契轉化為現實正反饋。';

  const guidanceEn = status === 'divergent-clocks'
    ? 'Next 6 months: Decouple daily affection/trust from career or life-stage speed; let the person in consolidation breathe without guilt.'
    : 'Next 90 days: Co-commit to one concrete milestone together while your macro clocks reinforce each other.';

  return {
    syncScore,
    score: syncScore,
    status,
    phaseAZh: `${dyA?.ganZhi ? `${dyA.ganZhi}運 · ` : ''}${phaseLabelZh[momA]}`,
    phaseAEn: `${dyA?.ganZhi ? `${dyA.ganZhi} Decade · ` : ''}${phaseLabelEn[momA]}`,
    phaseBZh: `${dyB?.ganZhi ? `${dyB.ganZhi}運 · ` : ''}${phaseLabelZh[momB]}`,
    phaseBEn: `${dyB?.ganZhi ? `${dyB.ganZhi} Decade · ` : ''}${phaseLabelEn[momB]}`,
    verdictZh,
    verdictEn,
    headlineZh: verdictZh,
    headlineEn: verdictEn,
    guidanceZh,
    guidanceEn,
    detailZh: guidanceZh,
    detailEn: guidanceEn,
  };
}

function withBondAliases(core: {
  mode: RelationshipMode;
  magneticSparkZh: string;
  magneticSparkEn: string;
  shadowMinefieldZh: string;
  shadowMinefieldEn: string;
  repairProtocolZh: string;
  repairProtocolEn: string;
  deepQuestionZh: string;
  deepQuestionEn: string;
}): BondDynamics {
  return {
    ...core,
    sparkZh: core.magneticSparkZh,
    sparkEn: core.magneticSparkEn,
    minefieldZh: core.shadowMinefieldZh,
    minefieldEn: core.shadowMinefieldEn,
    coldWarRepairZh: core.repairProtocolZh,
    coldWarRepairEn: core.repairProtocolEn,
    icebreakerZh: core.deepQuestionZh,
    icebreakerEn: core.deepQuestionEn,
  };
}

function buildBondDynamics(
  mode: RelationshipMode,
  baziA: BaziResult,
  baziB: BaziResult,
  branchInteractions: CrossBranchInteraction[],
  timingSync: TimingSyncAnalysis,
): BondDynamics {
  const dayCombo = branchInteractions.some((b) => b.type === 'combination' && b.pillarA === 'Day' && b.pillarB === 'Day');
  const dayClash = branchInteractions.some((b) => b.type === 'clash' && b.pillarA === 'Day' && b.pillarB === 'Day');
  const tgAB = getTenGodBetween(baziA.dayMaster.stem, baziB.dayMaster.stem);

  if (mode === 'cofounder') {
    return withBondAliases({
      mode,
      magneticSparkZh: `戰略互補點：${baziA.dayMaster.stem}${baziA.dayMaster.element}的「${baziA.soulPrism.asymmetricGiftZh}」遇上${baziB.dayMaster.stem}${baziB.dayMaster.element}的「${baziB.soulPrism.asymmetricGiftZh}」，天然適合一人盯戰略破局、一人控產品與現金流閉環。`,
      magneticSparkEn: `Co-Founder Leverage: ${baziA.dayMaster.stem} (${baziA.dayMaster.elementEn}) pairs "${baziA.soulPrism.asymmetricGiftEn}" with ${baziB.dayMaster.stem}'s "${baziB.soulPrism.asymmetricGiftEn}".`,
      shadowMinefieldZh: dayClash
        ? '合夥暗雷：日支核心對沖，在融資條款、裁員止損或方向轉向的極限壓力下，極易出現「誰說了算」的決策死鎖。'
        : '合夥暗雷：壓力陡增時一方習慣閉門獨斷，另一方容易把沉默誤讀為不信任，積壓成路線分歧。',
      shadowMinefieldEn: dayClash
        ? 'Boardroom Faultline: Day-pillar clash creates deadlock risk under runway or pivot stress unless final veto domains are pre-assigned.'
        : 'Boardroom Faultline: Under crunch, one goes silent to process while the other reads silence as withdrawal or veto.',
      repairProtocolZh: '破局協議：事前書面切分「一票否決權領地」（如產品歸A、商業化歸B），禁止在深夜疲憊態爭論股權與路線。',
      repairProtocolEn: 'Operating Pact: Partition domain veto rights in writing on day one, and never debate strategy past 10 PM.',
      deepQuestionZh: '簽字前必問彼此：「如果公司只剩 3 個月現金流，你會優先保團隊體面、保核心產品，還是立刻砍線轉向？」',
      deepQuestionEn: 'Ask before signing: "With 90 days of runway left, do we protect the team, protect the vision, or pivot ruthlessly?"',
    });
  }

  if (mode === 'friend' || mode === 'family') {
    const isFamily = mode === 'family';
    return withBondAliases({
      mode,
      magneticSparkZh: isFamily
        ? `血脈與宿緣底色：雙方以「${tgAB.cn}」氣機相連，心底最深處其實都在替對方的安全感兜底。`
        : `知己共鳴點：無需鋪墊寒暄就能接住彼此的梗與沉默，是少數能看見對方凌晨兩點真實狀態的同路人。`,
      magneticSparkEn: isFamily
        ? `Kinship Thread: Linked via ${tgAB.en} dynamics — beneath any friction sits fierce protective care.`
        : `Kindred Frequency: Low-maintenance trust where neither has to perform their daylight persona.`,
      shadowMinefieldZh: isFamily
        ? '相處暗雷：把「為你好」包裝成控制或評價，越關心越容易踩進對方的自尊禁區。'
        : '相處暗雷：當人生階段拉開時差（' + timingSync.phaseAZh + ' vs ' + timingSync.phaseBZh + '），容易因不好意思打擾而漸行漸遠。',
      shadowMinefieldEn: isFamily
        ? 'Hidden Trigger: Care disguised as unsolicited correction hits raw pride instantly.'
        : `Hidden Trigger: Life-stage drift (${timingSync.phaseAEn} vs. ${timingSync.phaseBEn}) can turn polite distance into silence.`,
      repairProtocolZh: isFamily
        ? '溫和破冰法：少給指導建議，改為具體行動支持（一頓飯、一次傾聽），留出半步成年人邊界。'
        : '保鮮法則：不必事事同步，約一次無目的的散步或深夜長談即可瞬間接回頻率。',
      repairProtocolEn: isFamily
        ? 'Repair Rule: Trade advice for quiet presence; respect adult autonomy.'
        : 'Repair Rule: Skip status updates and share one unfiltered 30-minute conversation.',
      deepQuestionZh: isFamily
        ? '值得問出口的一句話：「過去這一年，我有沒有哪句本想關心你的話，其實讓你覺得很有壓力？」'
        : '破冰深聊一問：「最近哪件事你對所有人都說『還好』，但其實心裡還沒真正翻篇？」',
      deepQuestionEn: isFamily
        ? 'Ask gently: "Where has my care accidentally felt like pressure to you lately?"'
        : 'Ask tonight: "What have you been telling everyone is \'fine\' that actually isn\'t settled yet?"',
    });
  }

  // Default: Romantic / Situationship (`romantic`)
  return withBondAliases({
    mode: 'romantic',
    magneticSparkZh: dayCombo
      ? '致命吸引力：日支夫妻宮天然相合——初見就有似曾相識的身體與情緒安全感，極難真正對彼此冷漠。'
      : `致命吸引力：${baziA.dayMaster.stem}遇見${baziB.dayMaster.stem}（${TEN_GODS_ARCHETYPE_ZH[tgAB.cn]?.title || tgAB.cn}），對方身上恰好長著你最渴望卻習慣壓抑的那一塊拼圖。`,
    magneticSparkEn: dayCombo
      ? 'Magnetic Pull: Direct Day-Palace lock — immediate somatic familiarity that makes indifference nearly impossible.'
      : `Magnetic Pull: ${baziA.dayMaster.stem} meets ${baziB.dayMaster.stem} (${TEN_GODS_ARCHETYPE_EN[tgAB.cn]?.title || tgAB.en}) — each carries the exact aliveness the other secretly rationed.`,
    shadowMinefieldZh: dayClash
      ? '凌晨兩點暗雷：夫妻宮相沖——越在乎越容易用「推開或冷硬試探」確認安全感，嘴硬心軟是最大殺手。'
      : `凌晨兩點暗雷：一個在壓力下習慣「${baziA.dayMaster.polarity === 'yang' ? '立刻把問題攤開解決' : '先縮回殼裡安靜消化'}」，另一個卻將其誤讀為冷暴力或逼迫。`,
    shadowMinefieldEn: dayClash
      ? '2 AM Trigger: Spouse-Palace clash — testing attachment by pulling away or sharpening words right when vulnerability peaks.'
      : '2 AM Trigger: Mismatched nervous-system cooling — one seeks immediate verbal closure while the other needs quiet decompression first.',
    repairProtocolZh: '冷戰破局法：約定一個「暫停暗號」——需要獨處消化的一方必須給出明確回歸時間（如「給我兩小時，十點我們聊」），絕不玩消失。',
    repairProtocolEn: 'Cold-War Breaker: Never go dark without a timestamp — say "I need 90 minutes to clear my head, then I\'m yours," instead of vanishing.',
    deepQuestionZh: '今夜破冰一問：「當你突然安靜下來不說話的時候，你是希望我走過來抱住你，還是先給你留一點安靜的空間？」',
    deepQuestionEn: 'Ask each other: "When you go quiet under stress, do you want me to come closer, or hold space until you\'re ready?"',
  });
}

export function calculateCompatibility(
  baziA: BaziResult,
  baziB: BaziResult,
  mode: RelationshipMode = 'romantic',
): CompatibilityResult {
  const stemA = baziA.dayMaster.stem;
  const stemB = baziB.dayMaster.stem;
  const elemA = STEM_ELEMENT[stemA];
  const elemB = STEM_ELEMENT[stemB];
  const rel = getElementRelation(elemA, elemB);
  const tenGodAtoB = getTenGodBetween(stemA, stemB);
  const tenGodBtoA = getTenGodBetween(stemB, stemA);
  const archAtoBEn = TEN_GODS_ARCHETYPE_EN[tenGodAtoB.cn]?.title || tenGodAtoB.en;
  const archBtoAEn = TEN_GODS_ARCHETYPE_EN[tenGodBtoA.cn]?.title || tenGodBtoA.en;

  const elementRelation = rel === 'same'
    ? `Both ${ELEMENTS_EN[elemA]} — ${ELEMENT_RELATION_NAMES[rel]}`
    : `${ELEMENTS_EN[elemA]} ${ELEMENT_RELATION_NAMES[rel]} ${ELEMENTS_EN[elemB]}`;

  const offset10 = deterministicOffset(stemA, stemB, 10);
  let dmScore = 62 + offset10;
  if ([5, 7].includes(tenGodAtoB.index) || [5, 7].includes(tenGodBtoA.index)) dmScore = 82 + offset10;
  else if ([2, 9].includes(tenGodAtoB.index) || [2, 9].includes(tenGodBtoA.index)) dmScore = 76 + offset10;
  else if ([3, 6].includes(tenGodAtoB.index) || [3, 6].includes(tenGodBtoA.index)) dmScore = 58 + offset10;
  dmScore = Math.max(35, Math.min(95, dmScore));

  const dmDescZh = `${stemA}與${stemB}形成「${tenGodAtoB.cn} × ${tenGodBtoA.cn}」雙向張力結構，決定了兩人初見時的權力重心與能量流向。`;
  const dmDescEn = `${stemA} (${ELEMENTS_EN[elemA]}) and ${stemB} (${ELEMENTS_EN[elemB]}) form a "${archAtoBEn} × ${archBtoAEn}" polarity shaping instinctive give-and-take.`;

  const dayMasterRelation: CompatibilityResult['dayMasterRelation'] = {
    stemA,
    stemB,
    elementA: ELEMENTS_EN[elemA],
    elementB: ELEMENTS_EN[elemB],
    elementRelation,
    tenGodAtoB: `${tenGodAtoB.cn} (${archAtoBEn})`,
    tenGodBtoA: `${tenGodBtoA.cn} (${archBtoAEn})`,
    archetypeAtoBEn: archAtoBEn,
    archetypeBtoAEn: archBtoAEn,
    score: dmScore,
    description: dmDescZh,
    descriptionEn: dmDescEn,
  };

  const branchInteractions = findCrossBranchInteractions(baziA, baziB);
  const elementBalance = analyzeElementBalance(baziA, baziB);
  const timingSync = analyzeTimingSync(baziA, baziB);
  const bondDynamics = buildBondDynamics(mode, baziA, baziB, branchInteractions, timingSync);

  const combos = branchInteractions.filter((bi) => bi.type === 'combination').length;
  const clashes = branchInteractions.filter((bi) => bi.type === 'clash').length;
  const clamp = (v: number) => Math.max(28, Math.min(96, Math.round(v)));

  const categoryScores = {
    emotional: clamp(dmScore + combos * 5 - clashes * 4),
    intellectual: clamp(64 + ([2, 3, 8, 9].includes(tenGodAtoB.index) ? 14 : 4) + elementBalance.complementary.length * 3),
    physical: clamp(62 + combos * 8 - clashes * 3),
    spiritual: clamp(58 + ([8, 9].includes(tenGodAtoB.index) || [8, 9].includes(tenGodBtoA.index) ? 14 : 6) + combos * 3),
    practical: clamp((elementBalance.score * 0.55) + (timingSync.syncScore * 0.45)),
  };

  const overallScore = clamp(
    mode === 'cofounder'
      ? categoryScores.practical * 0.35 + timingSync.syncScore * 0.30 + categoryScores.intellectual * 0.20 + elementBalance.score * 0.15
      : dmScore * 0.22 + elementBalance.score * 0.20 + timingSync.syncScore * 0.22 + categoryScores.emotional * 0.22 + categoryScores.intellectual * 0.14,
  );

  const strengths = [
    bondDynamics.magneticSparkZh,
    elementBalance.description,
    timingSync.verdictZh,
  ];
  const strengthsEn = [
    bondDynamics.magneticSparkEn,
    elementBalance.descriptionEn,
    timingSync.verdictEn,
  ];
  const challenges = [
    bondDynamics.shadowMinefieldZh,
    bondDynamics.repairProtocolZh,
  ];
  const challengesEn = [
    bondDynamics.shadowMinefieldEn,
    bondDynamics.repairProtocolEn,
  ];

  return {
    relationshipMode: mode,
    overallScore,
    dayMasterRelation,
    branchInteractions,
    elementBalance,
    categoryScores,
    timingSync,
    bondDynamics,
    strengths,
    challenges,
    strengthsEn,
    challengesEn,
  };
}

export const analyzeCompatibility = calculateCompatibility;

export function compatibilityToText(result: CompatibilityResult, nameA: string, nameB: string): string {
  return [
    `=== Daimon Full-Spectrum Bond & Timing Sync (${result.relationshipMode.toUpperCase()}) ===`,
    `${nameA} × ${nameB} | Overall Resonance Index: ${result.overallScore}/100 | Decade Timing Sync: ${result.timingSync.syncScore}/100 (${result.timingSync.status})`,
    `Day Master Polarity: ${nameA} (${result.dayMasterRelation.stemA} ${result.dayMasterRelation.elementA}) × ${nameB} (${result.dayMasterRelation.stemB} ${result.dayMasterRelation.elementB}) — ${result.dayMasterRelation.elementRelation}`,
    `  ${nameB} to ${nameA}: ${result.dayMasterRelation.tenGodAtoB} | ${nameA} to ${result.dayMasterRelation.tenGodBtoA}`,
    `Decade Clocks: ${nameA} [${result.timingSync.phaseAEn}] vs ${nameB} [${result.timingSync.phaseBEn}]`,
    `  ${result.timingSync.verdictEn}`,
    `Elemental Complementarity (${result.elementBalance.score}/100): ${result.elementBalance.descriptionEn}`,
    `Magnetic Spark: ${result.bondDynamics.magneticSparkEn}`,
    `2 AM Shadow Faultline: ${result.bondDynamics.shadowMinefieldEn}`,
    `Repair / Operating Protocol: ${result.bondDynamics.repairProtocolEn}`,
    `Icebreaker Question: ${result.bondDynamics.deepQuestionEn}`,
  ].join('\n');
}
