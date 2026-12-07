/**
 * Daimon Stage-1 Deterministic East × West Evidence Graph
 *
 * Core Doctrine:
 * "Western astrology tells you WHO you are; Eastern Four Pillars tell you WHEN to move."
 *
 * Stage 1 computes a 100% deterministic, zero-hallucination structural synthesis BEFORE any LLM
 * is ever called — guaranteeing instant 0ms UI insights and anchoring Stage-2 AI readings in math.
 */

import { BaziResult } from '../bazi/calculator';
import { DailyDestiny } from '../bazi/daily';
import { ZodiacResult } from '../astro/zodiac';

export type StrategicPosture = 'strike' | 'compound' | 'restructure' | 'conserve';

export interface ResonancePoint {
  kind: 'convergence' | 'tension';
  titleZh: string;
  titleEn: string;
  eastSignalZh: string;
  eastSignalEn: string;
  westSignalZh: string;
  westSignalEn: string;
  insightZh: string;
  insightEn: string;
}

export interface PlainLanguageCard {
  id: string;
  tagZh: string;
  tagEn: string;
  headlineZh: string;
  headlineEn: string;
  bodyZh: string;
  bodyEn: string;
  evidenceFooterZh: string;
  evidenceFooterEn: string;
  technicalFootnote: string;
}

export interface ResonanceMemoryItem {
  date: string;
  ganZhi?: string;
  accuracy?: number;
  note?: string;
}

export interface EvidenceGraph {
  version: 'daimon-evidence-1.0';
  strategicPosture: StrategicPosture;
  timing: {
    posture: StrategicPosture;
    momentumScore: number;
  };
  postureBadgeZh: string;
  postureBadgeEn: string;
  postureSummaryZh: string;
  postureSummaryEn: string;
  fortyEightHourMoveZh: string;
  fortyEightHourMoveEn: string;
  nextInflectionYear: number | null;
  nextInflectionNoteZh: string;
  nextInflectionNoteEn: string;
  resonances: ResonancePoint[];
  jargonFreeCards: PlainLanguageCard[];
  userMemorySummary: string | null;
  promptBlock: string;
}

const EAST_TO_WEST_ELEMENT_AFFINITY: Record<string, ('Fire' | 'Earth' | 'Air' | 'Water')[]> = {
  Wood: ['Air', 'Fire'],
  Fire: ['Fire'],
  Earth: ['Earth'],
  Metal: ['Air', 'Earth'],
  Water: ['Water'],
};

export function buildEvidenceGraph(
  bazi: BaziResult,
  zodiac: ZodiacResult,
  opts?: {
    daily?: DailyDestiny | null;
    recentResonances?: ResonanceMemoryItem[];
  },
): EvidenceGraph {
  const astro = zodiac.astrolabe;
  const curYear = new Date().getFullYear();
  const thisAnnual = bazi.annualTimeline.find((x) => x.year === curYear) || bazi.liuNian.find((x) => x.isCurrent) || null;
  const curDecade = bazi.currentDaYun;

  // 1. Compute Strategic Posture from Eastern Cycle + Western Live Transits
  const baseTimingScore = thisAnnual?.score ?? curDecade?.score ?? 62;
  const peakExpansionTransit = astro.transits.find((t) => t.nature === 'expansion' && t.orb <= 2.2);
  const peakPressureTransit = astro.transits.find((t) => t.nature === 'pressure' && t.orb <= 2.2);
  const peakAwakeningTransit = astro.transits.find((t) => t.nature === 'awakening' && t.orb <= 2.2);

  let adjustedTiming = baseTimingScore;
  if (peakExpansionTransit) adjustedTiming += 6;
  if (peakPressureTransit) adjustedTiming -= 6;

  let strategicPosture: StrategicPosture;
  if (thisAnnual?.momentum === 'pivot' || peakAwakeningTransit) {
    strategicPosture = adjustedTiming >= 68 ? 'strike' : 'restructure';
  } else if (adjustedTiming >= 73) {
    strategicPosture = 'strike';
  } else if (adjustedTiming >= 57) {
    strategicPosture = 'compound';
  } else {
    strategicPosture = 'conserve';
  }

  const POSTURE_META: Record<StrategicPosture, {
    badgeZh: string; badgeEn: string;
    sumZh: string; sumEn: string;
    moveZh: string; moveEn: string;
  }> = {
    strike: {
      badgeZh: '順勢破局期 · 宜主動出擊',
      badgeEn: 'Strike Window · High-Leverage Expansion',
      sumZh: `你當下正處於十年大運與流年喜用氣機的上行共振帶（時機指數 ${Math.min(96, adjustedTiming)}/100），外部阻力處於近年低位，猶豫觀望是此刻最大的機會成本。`,
      sumEn: `Your current Decade and Annual pillars align in a high-leverage expansion band (${Math.min(96, adjustedTiming)}/100). External friction is unusually low — hesitation costs more than imperfect action right now.`,
      moveZh: '48小時行動錨點：把你反覆權衡最久的那個公開動作（發佈作品、約見關鍵決策人、提交核心提案）直接推向檯面。',
      moveEn: '48-Hour Move: Put your highest-conviction deferred move — a pitch, launch, or decisive ask — directly on the table.',
    },
    compound: {
      badgeZh: '深耕築底期 · 宜穩步複利',
      badgeEn: 'Compounding Season · Steady Architecture',
      sumZh: `當下氣機穩健可控（時機指數 ${adjustedTiming}/100），不靠奇襲爆冷，而靠把核心基本盤、專業口碑與高信任同盟一寸寸做厚。`,
      sumEn: `Your timing clock sits in a durable compounding regime (${adjustedTiming}/100) — built for brick-by-brick craft, deeper alliances, and repeatable systems rather than theatrical gambles.`,
      moveZh: '48小時行動錨點：砍掉一件分散精力的支線雜務，把省下的整塊時間投入你未來三年最倚重的代表作或核心關係。',
      moveEn: '48-Hour Move: Cut one distracting side-obligation and pour two uninterrupted hours into your primary three-year asset.',
    },
    restructure: {
      badgeZh: '結構換道期 · 宜破舊立新',
      badgeEn: 'Inflection Window · Deliberate Redesign',
      sumZh: `盤面正在經歷舊結構鬆動與跑道切換信號（時機指數 ${adjustedTiming}/100）——感覺舊環境變窄並非退步，而是週期在逼你完成升級換倉。`,
      sumEn: `Both charts signal a structural molt (${adjustedTiming}/100). Outgrown roles or dynamics feel constricting for a reason — redesign terms consciously before friction forces your hand.`,
      moveZh: '48小時行動錨點：寫下你當前最消耗心神的一條舊承諾或合作模式，制定明確的止損或重談時間表。',
      moveEn: '48-Hour Move: Name one outgrown obligation draining your marrow and draft clean terms to renegotiate or sunset it.',
    },
    conserve: {
      badgeZh: '潛龍蓄勢期 · 宜藏鋒養晦',
      badgeEn: 'Deep Wintering · Protect Core Bandwidth',
      sumZh: `當下正行經逆風淬煉區間（時機指數 ${adjustedTiming}/100），強行猛踩油門極易事倍功半；此刻最頂級的智慧是守住現金流、睡眠與核心邊界，為下一輪春訊攢足彈藥。`,
      sumEn: `You are moving through a high-gravity conservation phase (${adjustedTiming}/100). Forcing expansion against the tide burns capital and spirit — guard liquidity, sleep, and boundaries while sharpening your blade.`,
      moveZh: '48小時行動錨點：推掉一場純消耗的應酬或焦慮型加班，把待辦清單壓縮到只剩絕對必要的一件事。',
      moveEn: '48-Hour Move: Cancel one depleting commitment and narrow this week\'s agenda to a single non-negotiable priority.',
    },
  };

  // 2. Find Next Major Inflection Year (2027..2031)
  const upcoming = bazi.annualTimeline.filter((x) => x.year > curYear && x.year <= curYear + 5);
  const bestUpcoming = [...upcoming].sort((a, b) => b.score - a.score)[0] || null;
  const nextInflectionYear = bestUpcoming?.year ?? null;
  const nextInflectionNoteZh = bestUpcoming
    ? `${bestUpcoming.year}（${bestUpcoming.ganZhi}年 · 時機指數 ${bestUpcoming.score}）：${bestUpcoming.headlineZh}`
    : '補充出生時辰與城市後，可精確鎖定未來五年峰值窗口。';
  const nextInflectionNoteEn = bestUpcoming
    ? `${bestUpcoming.year} (${bestUpcoming.ganZhi} Year · Index ${bestUpcoming.score}): ${bestUpcoming.headlineEn}`
    : 'Add birth hour and city to lock your exact five-year peak inflection window.';

  // 3. Build East × West Convergence & Tension Points
  const resonances: ResonancePoint[] = [];
  const sunSign = zodiac.sunSign;
  const moonSign = zodiac.moonSign;
  const dmEl = bazi.dayMaster.elementEn;
  const affinities = EAST_TO_WEST_ELEMENT_AFFINITY[dmEl] || [];
  const sunAligned = affinities.includes(sunSign.element as 'Fire' | 'Earth' | 'Air' | 'Water');

  if (sunAligned) {
    resonances.push({
      kind: 'convergence',
      titleZh: '東西雙盤同頻底色：表裡合一的執行內核',
      titleEn: 'East × West Core Convergence: Unified Operating Spine',
      eastSignalZh: `${bazi.dayMaster.stem}${bazi.dayMaster.element}日主 × 月柱「${bazi.month.tenGodArchetypeZh}」`,
      eastSignalEn: `${bazi.dayMaster.stem} ${dmEl} Day Master × ${bazi.month.tenGodArchetypeEn}`,
      westSignalZh: `太陽${sunSign.nameZh}（${sunSign.element}象 · ${sunSign.modality}宮）`,
      westSignalEn: `${sunSign.name} Sun (${sunSign.element} · ${sunSign.modality})`,
      insightZh: `你的東方日主（${bazi.dayMaster.stem}${bazi.dayMaster.element}）與西方太陽（${sunSign.nameZh}）指向同一種生命燃料——一旦認準方向，你很少在自我懷疑裡空轉，決斷與氣場高度自洽。`,
      insightEn: `Your Eastern Day Master (${bazi.dayMaster.stem} ${dmEl}) and Western ${sunSign.name} Sun run on compatible fuel — when conviction clicks, your instinct and outward execution move as one.`,
    });
  } else {
    resonances.push({
      kind: 'tension',
      titleZh: '東西雙盤反差張力：外顯風格與底層本能的雙重奏',
      titleEn: 'East × West Creative Polarity: Dual-Engine Temperament',
      eastSignalZh: `骨子裡的東方日主：${bazi.dayMaster.stem}${bazi.dayMaster.element}（${bazi.soulPrism.guardianTitleZh}）`,
      eastSignalEn: `Eastern Marrow: ${bazi.dayMaster.stem} ${dmEl} (${bazi.soulPrism.guardianTitleEn})`,
      westSignalZh: `社會人格的西方太陽：${sunSign.nameZh}（${sunSign.descriptionZh.split('——')[0]}）`,
      westSignalEn: `Western Persona: ${sunSign.name} Sun (${sunSign.traits.slice(0, 2).join(', ')})`,
      insightZh: `為什麼別人常覺得看不透你？因為你在日常社交與職場中展現出${sunSign.nameZh}的節奏，但到了重大人生抉擇關頭，真正拍板的卻是骨子裡「${bazi.dayMaster.stem}${bazi.dayMaster.element}」的底線邏輯。這不是分裂，而是你進可攻退可守的雙重武器。`,
      insightEn: `Why do people often misread your next move? Socially you lead with ${sunSign.name} fluency, yet at high-stakes crossroads your ${bazi.dayMaster.stem} ${dmEl} marrow takes the wheel. That duality is your strategic range.`,
    });
  }

  // Second resonance: Natal tight aspect OR Live Transit × Eastern Annual Cycle
  const topTenseAspect = astro.aspects.find((a) => a.nature === 'tense') || astro.aspects[0];
  if (peakPressureTransit || peakExpansionTransit || peakAwakeningTransit) {
    const activeTr = peakPressureTransit || peakAwakeningTransit || peakExpansionTransit!;
    resonances.push({
      kind: activeTr.nature === 'pressure' && strategicPosture === 'strike' ? 'tension' : 'convergence',
      titleZh: '當下時鐘交叉驗證：東方流年 × 西方實時行運',
      titleEn: 'Live Timing Cross-Check: Annual Pillar × Planetary Transit',
      eastSignalZh: thisAnnual ? `${thisAnnual.year} ${thisAnnual.ganZhi}年（${thisAnnual.headlineZh.split('：')[0]}）` : `大運 ${curDecade?.ganZhi || '當前週期'}`,
      eastSignalEn: thisAnnual ? `${thisAnnual.year} ${thisAnnual.ganZhi} (${thisAnnual.headlineEn.split(':')[0]})` : `Current Cycle`,
      westSignalZh: activeTr.headlineZh,
      westSignalEn: activeTr.headlineEn,
      insightZh: `${activeTr.guidanceZh} 結合東方流年信號，這意味著眼前的壓力或機會絕非偶然雜訊，而是推動你完成階段躍遷的精準觸發器。`,
      insightEn: `${activeTr.guidanceEn} Paired with your Eastern annual pillar, this confirms the live pressure/opening you feel right now is structural, not random noise.`,
    });
  } else if (topTenseAspect && moonSign) {
    resonances.push({
      kind: 'tension',
      titleZh: '深夜內在拉扯源頭：月令格局 × 星盤核心相位',
      titleEn: 'Inner Tension Engine: Month Command × Natal Aspect',
      eastSignalZh: `${bazi.chartPattern.name}（${bazi.month.tenGodArchetypeZh}）`,
      eastSignalEn: `${bazi.chartPattern.nameEn} (${bazi.month.tenGodArchetypeEn})`,
      westSignalZh: `${topTenseAspect.bodyAZh}${topTenseAspect.symbol}${topTenseAspect.bodyBZh}（容許度 ${topTenseAspect.orb}°）`,
      westSignalEn: `${topTenseAspect.bodyA} ${topTenseAspect.symbol} ${topTenseAspect.bodyB} (${topTenseAspect.orb}° orb)`,
      insightZh: topTenseAspect.psychologicalNoteZh,
      insightEn: topTenseAspect.psychologicalNoteEn,
    });
  }

  // 4. Jargon-Free Cards (The Pattern × CHANI immediate clarity)
  const jargonFreeCards: PlainLanguageCard[] = [
    {
      id: 'identity-prism',
      tagZh: 'WHO YOU ARE · 性格底色與暗夜真相',
      tagEn: 'WHO YOU ARE · Core & 2 AM Truth',
      headlineZh: bazi.soulPrism.guardianTitleZh,
      headlineEn: bazi.soulPrism.guardianTitleEn,
      bodyZh: `${bazi.soulPrism.daylightAuraZh} 但${bazi.soulPrism.midnightShadowZh}`,
      bodyEn: `${bazi.soulPrism.daylightAuraEn} Yet ${bazi.soulPrism.midnightShadowEn.charAt(0).toLowerCase()}${bazi.soulPrism.midnightShadowEn.slice(1)}`,
      evidenceFooterZh: `底層依據：${bazi.dayMaster.stem}${bazi.dayMaster.element}日主 · ${astro.coreSignatureZh}`,
      evidenceFooterEn: `Grounded in: ${bazi.dayMaster.stem} ${dmEl} Day Master · ${astro.coreSignatureEn}`,
      technicalFootnote: `${bazi.dayMaster.stem} ${dmEl} · ${astro.coreSignatureEn}`,
    },
    {
      id: 'timing-window',
      tagZh: 'WHEN TO MOVE · 當下十年大運與流年進退',
      tagEn: 'WHEN TO MOVE · Live Cycle & Window',
      headlineZh: POSTURE_META[strategicPosture].badgeZh,
      headlineEn: POSTURE_META[strategicPosture].badgeEn,
      bodyZh: `${POSTURE_META[strategicPosture].sumZh} ${POSTURE_META[strategicPosture].moveZh}`,
      bodyEn: `${POSTURE_META[strategicPosture].sumEn} ${POSTURE_META[strategicPosture].moveEn}`,
      evidenceFooterZh: `底層依據：${curDecade?.ganZhi ? `${curDecade.ganZhi}大運 · ` : ''}${thisAnnual ? `${thisAnnual.year}${thisAnnual.ganZhi}流年` : '流年氣機'} · 喜用${bazi.favorableElements.join('/')}`,
      evidenceFooterEn: `Grounded in: ${curDecade?.ganZhi ? `${curDecade.ganZhi} Decade · ` : ''}${thisAnnual ? `${thisAnnual.year} ${thisAnnual.ganZhi} Year` : 'Annual Qi'} · Favors ${bazi.favorableElements.join(' & ')}`,
      technicalFootnote: `${curDecade?.ganZhi ? `${curDecade.ganZhi} Decade · ` : ''}${thisAnnual ? `${thisAnnual.year} ${thisAnnual.ganZhi}` : 'Annual Qi'} · Favors ${bazi.favorableElements.join('/')}`,
    },
    {
      id: 'superpower-lever',
      tagZh: 'ASYMMETRIC EDGE · 破局天賦與下一波大年',
      tagEn: 'ASYMMETRIC EDGE · Leverage & Next Peak',
      headlineZh: bazi.soulPrism.asymmetricGiftZh,
      headlineEn: bazi.soulPrism.asymmetricGiftEn,
      bodyZh: `${bazi.strengthAnalysisZh} 往後看，近期最值得提前佈局的高能年份為：${nextInflectionNoteZh}`,
      bodyEn: `${bazi.strengthAnalysis} Looking ahead, your standout multi-year inflection window is ${nextInflectionNoteEn}`,
      evidenceFooterZh: `底層依據：${bazi.chartPattern.name}（${bazi.chartPattern.status === 'established' ? '成格有力' : bazi.chartPattern.status === 'broken' ? '帶破待修' : '中和流暢'}）`,
      evidenceFooterEn: `Grounded in: ${bazi.chartPattern.nameEn} (${bazi.chartPattern.status || 'balanced'})`,
      technicalFootnote: `${bazi.chartPattern.nameEn} (${bazi.chartPattern.status || 'balanced'})`,
    },
  ];

  // 5. Personal Resonance Ledger Memory Summary
  const validLogs = (opts?.recentResonances || []).filter((r) => r.note || r.accuracy);
  const userMemorySummary = validLogs.length > 0
    ? validLogs
        .slice(0, 5)
        .map((r) => `[${r.date}${r.ganZhi ? ` ${r.ganZhi}` : ''}${r.accuracy ? ` resonance:${r.accuracy}/5` : ''}] ${r.note || ''}`.trim())
        .join(' | ')
    : null;

  const baseGraph: EvidenceGraph = {
    version: 'daimon-evidence-1.0',
    strategicPosture,
    timing: {
      posture: strategicPosture,
      momentumScore: Math.max(25, Math.min(96, Math.round(adjustedTiming))),
    },
    postureBadgeZh: POSTURE_META[strategicPosture].badgeZh,
    postureBadgeEn: POSTURE_META[strategicPosture].badgeEn,
    postureSummaryZh: POSTURE_META[strategicPosture].sumZh,
    postureSummaryEn: POSTURE_META[strategicPosture].sumEn,
    fortyEightHourMoveZh: POSTURE_META[strategicPosture].moveZh,
    fortyEightHourMoveEn: POSTURE_META[strategicPosture].moveEn,
    nextInflectionYear,
    nextInflectionNoteZh,
    nextInflectionNoteEn,
    resonances,
    jargonFreeCards,
    userMemorySummary,
    promptBlock: '',
  };
  baseGraph.promptBlock = evidenceGraphToText(baseGraph);
  return baseGraph;
}

export function evidenceGraphToText(graph: EvidenceGraph): string {
  const lines: string[] = [];
  lines.push('=== Stage-1 Deterministic East × West Evidence Graph ===');
  lines.push(`Strategic Posture: ${graph.strategicPosture.toUpperCase()} — ${graph.postureBadgeEn}`);
  lines.push(`Timing Summary: ${graph.postureSummaryEn}`);
  lines.push(`48-Hour Concrete Lever: ${graph.fortyEightHourMoveEn}`);
  if (graph.nextInflectionYear) {
    lines.push(`Next Peak Inflection Window: ${graph.nextInflectionNoteEn}`);
  }
  lines.push('');
  lines.push('East × West Resonances & Tensions:');
  for (const r of graph.resonances) {
    lines.push(`  [${r.kind.toUpperCase()}] ${r.titleEn}`);
    lines.push(`    East: ${r.eastSignalEn} | West: ${r.westSignalEn}`);
    lines.push(`    Synthesis: ${r.insightEn}`);
  }
  if (graph.userMemorySummary) {
    lines.push('');
    lines.push(`User Past Check-In Resonance Ledger (ground personal calibration in these real logs): ${graph.userMemorySummary}`);
  }
  return lines.join('\n');
}
