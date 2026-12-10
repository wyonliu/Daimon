import { BaziResult } from './calculator';
import { calculateDailyDestiny } from './daily';

export type VowDomain = 'career' | 'bond' | 'wealth' | 'home' | 'vitality';
export type FiveElementEn = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

export interface VowDomainMeta {
  id: VowDomain;
  sigil: string;
  labelZh: string;
  labelEn: string;
  targetTenGodsZh: string[];
}

export const VOW_DOMAINS: VowDomainMeta[] = [
  { id: 'career', sigil: '◈', labelZh: '事業破局', labelEn: 'Career & Venture', targetTenGodsZh: ['正官', '七杀', '食神', '伤官'] },
  { id: 'bond', sigil: '○', labelZh: '靈魂羈絆', labelEn: 'Bond & Love', targetTenGodsZh: ['正财', '正官', '食神', '比肩'] },
  { id: 'wealth', sigil: '△', labelZh: '財富豐盛', labelEn: 'Wealth & Flow', targetTenGodsZh: ['正财', '偏财', '食神', '伤官'] },
  { id: 'home', sigil: '□', labelZh: '理想居所', labelEn: 'Sanctuary & Home', targetTenGodsZh: ['正印', '偏印', '正财'] },
  { id: 'vitality', sigil: '≈', labelZh: '身心修復', labelEn: 'Vitality & Calm', targetTenGodsZh: ['正印', '偏印', '比肩'] },
];

export interface VowStrikeWindow {
  dateISO: string;
  ganZhi: string;
  tenGodZh: string;
  tenGodEn: string;
  shichenBranch: string;
  shichenSpan: string;
  score: number;
  reasonZh: string;
  reasonEn: string;
}

export interface VowTalismanPlan {
  favorableElement: FiveElementEn;
  favorableElementZh: string;
  soundscapeTitleZh: string;
  soundscapeTitleEn: string;
  baseFrequencyHz: number;
  todayPhase: 'strike' | 'gestation';
  todayAlignmentScore: number;
  todayGanZhi: string;
  nextStrikeWindows: VowStrikeWindow[];
  cautionWindow: VowStrikeWindow;
  futureNarrativeZh: string;
  futureNarrativeEn: string;
  threeAffirmationsZh: [string, string, string];
  threeAffirmationsEn: [string, string, string];
  microActionZh: string;
  microActionEn: string;
}

const ELEMENT_SOUNDSCAPE: Record<FiveElementEn, { zhChar: string; titleZh: string; titleEn: string; hz: number }> = {
  Wood: { zhChar: '木', titleZh: '木音 · 晨林松風 (432 Hz 諧波)', titleEn: 'Wood · Pine Breeze & 432 Hz Chimes', hz: 432 },
  Fire: { zhChar: '火', titleZh: '火音 · 子夜爐火 (396 Hz 琥珀暖頻)', titleEn: 'Fire · Midnight Hearth & 396 Hz Amber Drone', hz: 396 },
  Earth: { zhChar: '土', titleZh: '土音 · 陶缽微雨 (256 Hz 定錨頌缽)', titleEn: 'Earth · Terracotta Bowl & Soft Rain (256 Hz)', hz: 256 },
  Metal: { zhChar: '金', titleZh: '金音 · 空谷清磬 (528 Hz 晶透泛音)', titleEn: 'Metal · Alpine Singing Bell (528 Hz)', hz: 528 },
  Water: { zhChar: '水', titleZh: '水音 · 深海潮汐 (0.08 Hz 迷走神經呼吸)', titleEn: 'Water · Deep Ocean Swell (6 Breaths/Min)', hz: 288 },
};

function normalizeElement(raw?: string): FiveElementEn {
  const valid: FiveElementEn[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  if (raw && valid.includes(raw as FiveElementEn)) return raw as FiveElementEn;
  const mapZh: Record<string, FiveElementEn> = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };
  if (raw && mapZh[raw]) return mapZh[raw];
  return 'Water';
}

export function getSoundscapeMeta(el: FiveElementEn) {
  return ELEMENT_SOUNDSCAPE[el] || ELEMENT_SOUNDSCAPE.Water;
}

export function buildVowTalismanPlan(opts: {
  bazi: BaziResult;
  domain: VowDomain;
  desire: string;
  sensoryScene: string;
  shadowBlock: string;
  referenceDate?: Date;
}): VowTalismanPlan {
  const { bazi, domain } = opts;
  const refDate = opts.referenceDate ? new Date(opts.referenceDate) : new Date();
  const domainMeta = VOW_DOMAINS.find((d) => d.id === domain) || VOW_DOMAINS[0];
  const favEl = normalizeElement(bazi.favorableElements?.[0] || bazi.dayMaster.elementEn);
  const sound = getSoundscapeMeta(favEl);

  const candidates: VowStrikeWindow[] = [];
  let lowestWindow: VowStrikeWindow | null = null;
  let todayScore = 72;
  let todayGanZhi = '甲子';

  for (let offset = 0; offset < 30; offset++) {
    const dayDate = new Date(refDate.getTime() + offset * 86_400_000);
    const iso = dayDate.toISOString().slice(0, 10);
    const daily = calculateDailyDestiny(bazi, dayDate);

    let bonus = 0;
    if (daily.liuRi.elementEn === favEl) bonus += 8;
    if (domainMeta.targetTenGodsZh.includes(daily.dayMasterRelation.tenGod)) bonus += 6;
    if (daily.dayMasterRelation.favorability === 'favorable') bonus += 4;
    if (daily.dayMasterRelation.favorability === 'unfavorable') bonus -= 6;

    const domainBase =
      domain === 'career'
        ? daily.scores.career
        : domain === 'bond'
          ? daily.scores.relationships
          : domain === 'wealth'
            ? daily.scores.wealth
            : domain === 'vitality'
              ? daily.scores.health
              : daily.scores.overall;

    const adjScore = Math.max(34, Math.min(98, Math.round((daily.scores.overall * 0.5 + domainBase * 0.5) + bonus)));
    if (offset === 0) {
      todayScore = adjScore;
      todayGanZhi = daily.liuRi.ganZhi;
    }

    const curve = daily.hourlyCurve || [];
    const bestSlot = curve.reduce((best, cur) => (cur.score > best.score ? cur : best), curve[0] || { branch: '巳', span: '09:00–11:00', score: 82 });
    const worstSlot = curve.reduce((worst, cur) => (cur.score < worst.score ? cur : worst), curve[0] || { branch: '戌', span: '19:00–21:00', score: 45 });

    if (offset >= 1) {
      const winScore = Math.min(99, Math.max(adjScore, Math.round((adjScore + bestSlot.score) / 2 + 4)));
      candidates.push({
        dateISO: iso,
        ganZhi: daily.liuRi.ganZhi,
        tenGodZh: daily.dayMasterRelation.archetypeZh || daily.dayMasterRelation.tenGod,
        tenGodEn: daily.dayMasterRelation.tenGodEn,
        shichenBranch: bestSlot.branch,
        shichenSpan: bestSlot.span,
        score: winScore,
        reasonZh: `${daily.liuRi.ganZhi}日（${daily.dayMasterRelation.tenGod}引動喜用${sound.zhChar}氣）· ${bestSlot.branch}時（${bestSlot.span}）最利為「${domainMeta.labelZh}」精準落子。`,
        reasonEn: `${daily.liuRi.ganZhi} (${daily.dayMasterRelation.tenGodEn} activating natal ${favEl}) · ${bestSlot.span} is your highest-leverage 2-hour strike window for ${domainMeta.labelEn}.`,
      });

      const lowWin: VowStrikeWindow = {
        dateISO: iso,
        ganZhi: daily.liuRi.ganZhi,
        tenGodZh: daily.dayMasterRelation.tenGod,
        tenGodEn: daily.dayMasterRelation.tenGodEn,
        shichenBranch: worstSlot.branch,
        shichenSpan: worstSlot.span,
        score: Math.min(adjScore, worstSlot.score),
        reasonZh: `${daily.liuRi.ganZhi}日氣機偏耗，宜聽五音養神蓄水，忌在焦慮中強推談判或逼問結果。`,
        reasonEn: `${daily.liuRi.ganZhi} carries friction; rest in your ${favEl} soundscape rather than forcing premature outcomes.`,
      };
      if (!lowestWindow || lowWin.score < lowestWindow.score) {
        lowestWindow = lowWin;
      }
    }
  }

  const nextStrikeWindows = candidates.sort((a, b) => b.score - a.score).slice(0, 3);
  const primary = nextStrikeWindows[0] || {
    dateISO: new Date(refDate.getTime() + 86_400_000).toISOString().slice(0, 10),
    ganZhi: '甲子',
    tenGodZh: '正官',
    tenGodEn: 'Direct Officer',
    shichenBranch: '巳',
    shichenSpan: '09:00–11:00',
    score: 88,
    reasonZh: '喜用神得令之兩小時天時破局窗。',
    reasonEn: 'Prime 2-hour favorable-element strike window.',
  };
  const cautionWindow = lowestWindow || primary;
  const todayPhase: 'strike' | 'gestation' = todayScore >= 75 ? 'strike' : 'gestation';

  const cleanDesire = opts.desire.trim() || '心中的關鍵破局之願';
  const cleanSceneZh = opts.sensoryScene.trim() || '晨光安靜落在窗前，心裡懸了許久的那口氣終於穩穩鬆開';
  const cleanSceneEn = opts.sensoryScene.trim() || 'morning light rests quietly across your desk and the weight you carried finally exhales';
  const cleanShadowZh = opts.shadowBlock.trim() || '凌晨兩點反覆自我懷疑的暗流';
  const cleanShadowEn = opts.shadowBlock.trim() || 'that 2 AM undercurrent of second-guessing';

  const futureNarrativeZh = `站在 ${primary.dateISO}（${primary.ganZhi}日）之後回望此刻，你會發現「${cleanDesire}」並不是靠透支焦慮硬搶來的。那天，${cleanSceneZh}。曾經在深夜拉扯你的「${cleanShadowZh}」，沒有變成阻斷你的高牆，反而成了你提前修補邊界的路標。你的本命喜${sound.zhChar}，在涵養日裡你允許自己安靜蓄水，在 ${primary.shichenBranch}時（${primary.shichenSpan}）破局吉時裡你只做最乾淨的一擊——當內在節律與真太陽時同頻，原本看似遙遠的局面，就這樣篤定地落進了現實。`;

  const futureNarrativeEn = `Looking back from beyond ${primary.dateISO} (${primary.ganZhi} Day), you realize "${cleanDesire}" never required frantic force. In that lived scene—${cleanSceneEn}—what once pulled at you at 2 AM ("${cleanShadowEn}") no longer governs your nervous system; it simply showed you which boundary to fortify first. Anchored in your natal ${favEl} cadence, you rested when the tide drew back and acted cleanly inside your two-hour ${primary.shichenSpan} strike window until reality met your quiet certainty.`;

  const threeAffirmationsZh: [string, string, string] =
    todayPhase === 'strike'
      ? [
          `今日天時與本命${sound.zhChar}氣同頻，我為「${domainMeta.labelZh}」乾淨落下一子。`,
          `我看見「${cleanShadowZh}」的舊影，但它不再替我掌舵。`,
          `不疾不徐，${cleanSceneZh}正在向我的時間線收斂。`,
        ]
      : [
          `今日是涵養蓄力之日，安頓好呼吸與心神本身就是在推進心願。`,
          `我接納「${cleanShadowZh}」的存在，允許新局在水面下安靜生根。`,
          `不必在逆風時自證，待 ${primary.ganZhi}日 ${primary.shichenSpan} 吉時一到，我自會精準出手。`,
        ];

  const threeAffirmationsEn: [string, string, string] =
    todayPhase === 'strike'
      ? [
          `Timing aligns with my natal ${favEl} today; I place one clean stone toward my ${domainMeta.labelEn} vow.`,
          `I recognize the shadow of "${cleanShadowEn}" without handing it the wheel.`,
          `Without panic or performance, the lived reality where ${cleanSceneEn} is converging on my timeline.`,
        ]
      : [
          `Today is for gestation; steadying my nervous system is real forward motion.`,
          `I hold calm space for "${cleanShadowEn}" while roots deepen quietly out of sight.`,
          `I owe nothing to urgency; when ${primary.ganZhi} (${primary.shichenSpan}) opens, my move will be unmistakable.`,
        ];

  const microActionZh = `在 ${primary.dateISO}（${primary.ganZhi}日）${primary.shichenSpan} 前，先花 5 分鐘把應對「${cleanShadowZh}」的最小具體動作寫成一句話，屆時準點推進。`;
  const microActionEn = `Before ${primary.dateISO} (${primary.ganZhi}) at ${primary.shichenSpan}, spend 5 quiet minutes writing one concrete counter-move for "${cleanShadowEn}", then execute inside that 2-hour window.`;

  return {
    favorableElement: favEl,
    favorableElementZh: sound.zhChar,
    soundscapeTitleZh: sound.titleZh,
    soundscapeTitleEn: sound.titleEn,
    baseFrequencyHz: sound.hz,
    todayPhase,
    todayAlignmentScore: todayScore,
    todayGanZhi,
    nextStrikeWindows,
    cautionWindow,
    futureNarrativeZh,
    futureNarrativeEn,
    threeAffirmationsZh,
    threeAffirmationsEn,
    microActionZh,
    microActionEn,
  };
}
