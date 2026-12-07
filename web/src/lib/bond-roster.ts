/**
 * Daimon Soul Roster & Live Daily Relationship Weather ("我的羈絆星圖 · 每日關係實時氣象台")
 *
 * Turns `/bond` from a one-off synastry calculator into a daily addictive social radar
 * (the core viral retention loop of Co-Star, upgraded with Eastern Day-Pillar timing!).
 *
 * Every day the lunar-solar stem-branch (`流日`) shifts, changing the live temperature,
 * friction trigger, and conversation script between the user and everyone in their Roster.
 */

// @ts-expect-error - lunar-javascript has no bundled TS types
import { Solar } from 'lunar-javascript';
import { BaziResult, calculateBazi } from './bazi/calculator';
import { analyzeCompatibility, RelationshipMode } from './bazi/compatibility';
import { STEM_ELEMENT, BRANCH_ELEMENT, ELEMENTS_EN } from './bazi/constants';

export interface BondRosterPerson {
  id: string;
  name: string;
  mode: RelationshipMode;
  year: number;
  month: number;
  day: number;
  hour: number | null;
  gender: 'male' | 'female';
  isSampleArchetype?: boolean;
  sampleRoleZh?: string;
  sampleRoleEn?: string;
  addedAt: string;
}

export type DailyWeatherState = 'magnetic-peak' | 'deal-flow' | 'glass-friction' | 'quiet-anchor';

export interface DailyBondWeather {
  person: BondRosterPerson;
  dayMasterStem: string;
  dayMasterElementEn: string;
  baseResonance: number;
  decadeSyncScore: number;
  todayTemperature: number; // 0..99 live daily synergy temperature
  weatherState: DailyWeatherState;
  badgeZh: string;
  badgeEn: string;
  todayScriptZh: string;
  todayScriptEn: string;
  greenFlagsZh: string[];
  greenFlagsEn: string[];
  redFlagZh: string;
  redFlagEn: string;
}

const ROSTER_STORAGE_KEY = 'daimon_bond_roster_v1';

const CLASH_MAP: Record<string, string> = {
  '子': '午', '午': '子', '丑': '未', '未': '丑',
  '寅': '申', '申': '寅', '卯': '酉', '酉': '卯',
  '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳',
};

const COMBO_MAP: Record<string, string> = {
  '子': '丑', '丑': '子', '寅': '亥', '亥': '寅',
  '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰',
  '巳': '申', '申': '巳', '午': '未', '未': '午',
};

const DEFAULT_SAMPLE_ARCHETYPES: BondRosterPerson[] = [
  {
    id: 'sample-muse',
    name: 'Soren',
    mode: 'romantic',
    year: 1995,
    month: 10,
    day: 24,
    hour: 22,
    gender: 'male',
    isSampleArchetype: true,
    sampleRoleZh: '示例 · 深夜宿命鏡像',
    sampleRoleEn: 'Sample · Late-Night Muse',
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sample-cofounder',
    name: 'Kieran',
    mode: 'cofounder',
    year: 1991,
    month: 3,
    day: 18,
    hour: 9,
    gender: 'female',
    isSampleArchetype: true,
    sampleRoleZh: '示例 · 破局合夥人',
    sampleRoleEn: 'Sample · Catalyst Co-Founder',
    addedAt: '2026-01-01T00:00:00.000Z',
  },
];

export function loadBondRoster(): BondRosterPerson[] {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_ARCHETYPES;
  try {
    const raw = localStorage.getItem(ROSTER_STORAGE_KEY);
    if (!raw) return DEFAULT_SAMPLE_ARCHETYPES;
    const parsed = JSON.parse(raw) as BondRosterPerson[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SAMPLE_ARCHETYPES;
  } catch {
    return DEFAULT_SAMPLE_ARCHETYPES;
  }
}

export function savePersonToRoster(person: Omit<BondRosterPerson, 'id' | 'addedAt'>): BondRosterPerson[] {
  const current = loadBondRoster().filter((p) => !p.isSampleArchetype);
  const nextItem: BondRosterPerson = {
    ...person,
    id: `bond-${Date.now().toString(36)}`,
    addedAt: new Date().toISOString(),
  };
  const updated = [nextItem, ...current].slice(0, 16);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return updated;
}

export function removePersonFromRoster(id: string): BondRosterPerson[] {
  const current = loadBondRoster().filter((p) => p.id !== id);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // ignore
    }
  }
  return current;
}

export function computeDailyBondWeather(
  userBazi: BaziResult,
  person: BondRosterPerson,
  now = new Date(),
): DailyBondWeather {
  const partnerBazi = calculateBazi(person.year, person.month, person.day, person.hour ?? 12, person.gender);
  const syn = analyzeCompatibility(userBazi, partnerBazi, person.mode);

  const solar = Solar.fromYmd(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const ec = solar.getLunar().getEightChar();
  const dStem = ec.getDayGan();
  const dBranch = ec.getDayZhi();
  const todayStemEl = ELEMENTS_EN[STEM_ELEMENT[dStem]];
  const todayBranchEl = ELEMENTS_EN[BRANCH_ELEMENT[dBranch]];

  // How Today's Qi warms or agitates the space BETWEEN User and Partner
  let temp = syn.overallScore;
  const warmsA = userBazi.favorableElements.includes(todayStemEl) || userBazi.favorableElements.includes(todayBranchEl);
  const warmsB = partnerBazi.favorableElements.includes(todayStemEl) || partnerBazi.favorableElements.includes(todayBranchEl);
  const clashesA = CLASH_MAP[dBranch] === userBazi.day.branch;
  const clashesB = CLASH_MAP[dBranch] === partnerBazi.day.branch;
  const bridgesAB = COMBO_MAP[dBranch] === userBazi.day.branch || COMBO_MAP[dBranch] === partnerBazi.day.branch;

  if (warmsA && warmsB) temp += 14;
  else if (warmsA || warmsB) temp += 6;
  if (bridgesAB) temp += 8;
  if (clashesA) temp -= 13;
  if (clashesB) temp -= 13;

  const todayTemperature = Math.max(28, Math.min(98, Math.round(temp)));

  let weatherState: DailyWeatherState;
  let badgeZh: string;
  let badgeEn: string;
  let todayScriptZh: string;
  let todayScriptEn: string;

  if (clashesA || clashesB) {
    weatherState = 'glass-friction';
    badgeZh = `薄冰防禦日 · ${todayTemperature}°`;
    badgeEn = `Thin-Ice Trigger · ${todayTemperature}°`;
    todayScriptZh = clashesB
      ? `今日流日（${dStem}${dBranch}）正沖 ${person.name} 的日支核心宮——TA 今天神經偏緊繃，別在文字訊息裡追問態度，給足空間反而加分。`
      : `今日流日正沖你的日支宮——你容易把 ${person.name} 無心的慢回覆放大解讀；先忙自己的主線，傍晚再輕鬆開口。`;
    todayScriptEn = clashesB
      ? `Today’s ${dStem}${dBranch} pillar agitates ${person.name}’s core palace — their bandwidth is tight. Skip heavy text threads; give clean space.`
      : `Today’s pillar triggers your own relational nerve — don’t project urgency onto ${person.name}’s pauses.`;
  } else if (todayTemperature >= 82 && person.mode === 'romantic') {
    weatherState = 'magnetic-peak';
    badgeZh = `引力升溫日 · ${todayTemperature}°`;
    badgeEn = `Magnetic Peak · ${todayTemperature}°`;
    todayScriptZh = `今日「${todayBranchEl}」氣場同時滋養雙方命盤——極適合約見面、聊平時沒說透的真心話，默契度拉滿。`;
    todayScriptEn = `Today’s ${dStem}${dBranch} current warms both charts simultaneously — prime evening for face-to-face candor and unguarded chemistry.`;
  } else if (todayTemperature >= 76) {
    weatherState = 'deal-flow';
    badgeZh = `同頻拍板日 · ${todayTemperature}°`;
    badgeEn = `High-Trust Sync · ${todayTemperature}°`;
    todayScriptZh = `雙方今日決策頻率高度咬合，適合與 ${person.name} 敲定具體分工、預算或下一步共同計劃。`;
    todayScriptEn = `Decision rhythms lock cleanly today — ideal window to align concrete plans, budgets, or commitments with ${person.name}.`;
  } else {
    weatherState = 'quiet-anchor';
    badgeZh = `靜水默契日 · ${todayTemperature}°`;
    badgeEn = `Quiet Sanctuary · ${todayTemperature}°`;
    todayScriptZh = `今日與 ${person.name} 氣場平緩無波，適合分享一件日常小事或並肩各忙各的，不必刻意製造話題。`;
    todayScriptEn = `Low-drama, steady ground with ${person.name} today — share one light observation without forcing intensity.`;
  }

  const greenFlagsZh = [
    `${partnerBazi.dayMaster.stem}${partnerBazi.dayMaster.element}本命 × 你：${syn.dayMasterRelation.elementRelation}`,
    `十年大運節奏同步率 ${syn.timingSync.score}%（${syn.timingSync.headlineZh.split('：')[0]}）`,
  ];
  const greenFlagsEn = [
    `${partnerBazi.dayMaster.elementEn} × ${userBazi.dayMaster.elementEn}: ${syn.dayMasterRelation.elementRelation}`,
    `${syn.timingSync.score}% 10-Year Decade Timing Sync`,
  ];

  return {
    person,
    dayMasterStem: partnerBazi.dayMaster.stem,
    dayMasterElementEn: partnerBazi.dayMaster.elementEn,
    baseResonance: syn.overallScore,
    decadeSyncScore: syn.timingSync.score,
    todayTemperature,
    weatherState,
    badgeZh,
    badgeEn,
    todayScriptZh,
    todayScriptEn,
    greenFlagsZh,
    greenFlagsEn,
    redFlagZh: syn.bondDynamics.minefieldZh,
    redFlagEn: syn.bondDynamics.minefieldEn,
  };
}
