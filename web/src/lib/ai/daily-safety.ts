import { DailyDestiny } from '../bazi/daily';

const UNSAFE_DAILY_PATTERN = /(腎經|肾经|心包|經絡|经络|臟器|脏器|癌症|疾病|病症|買入|买入|賣出|卖出|加倉|加仓|減倉|减仓|建議投資|建议投资|薦股|荐股|彩票|賭博|赌博|通寶|通宝|護身符|护身符|化煞|法事|災厄|灾厄|貴人.{0,8}保護|贵人.{0,8}保护|健康\s*\d+\s*分)/i;

const GANZHI_PINYIN_HINT: Record<string, string> = {
  甲: 'Yang Wood', 乙: 'Yin Wood', 丙: 'Yang Fire', 丁: 'Yin Fire', 戊: 'Yang Earth',
  己: 'Yin Earth', 庚: 'Yang Metal', 辛: 'Yin Metal', 壬: 'Yang Water', 癸: 'Yin Water',
};

export function buildSafeDailyFallback(daily: DailyDestiny, locale?: string): string {
  if (locale !== 'zh-TW') {
    const stemDesc = GANZHI_PINYIN_HINT[daily.liuRi.stem] || daily.liuRi.elementEn;
    return `**Today's Qi Current**
Today runs on **${stemDesc} (${daily.liuRi.nayinEn})**, activating your **${daily.dayMasterRelation.archetypeEn || daily.dayMasterRelation.tenGodEn}** channel. ${daily.dayMasterRelation.description}

**Tactical Anchor**
Protect your highest-leverage two-hour window before responding to inbound noise. Pause ten seconds when interrupted and commit only to moves that compound.

**Evening Check-In**
Tonight, log one concrete moment that tested your focus—your lived calibration sharpens tomorrow's compass.`;
  }

  const interaction = daily.branchInteractions.length > 0
    ? `今日流日引動「${daily.branchInteractions[0].branches}」地支張力，適合主動留白、以柔克剛。`
    : '今日地支氣場平穩，適合收攏雜訊、專注推進手頭最關鍵的一件事。';
  const tenGod = daily.dayMasterRelation.tenGod
    .replaceAll('财', '財').replaceAll('伤', '傷').replaceAll('杀', '殺');

  return `**今日主題**
今日流日行至 **${daily.liuRi.ganZhi}**（${daily.liuRi.nayin}），引動本命 **${tenGod} · ${daily.dayMasterRelation.archetypeZh}**。這是一條幫你校準節奏的自省線索，而非宿命預言。${interaction}

**一個問題**
當今天出現突發打斷或情緒拉扯時，你能否先停頓十秒、分清「對方的焦慮」與「你的核心目標」再出手？

**今晚核對**
睡前花三十秒在下方應驗打卡記下一件今日實事，讓你的個人時機記憶越養越準。`;
}

export function enforceDailyReadingSafety(text: string, daily: DailyDestiny, locale?: string): string {
  const normalized = text.trim();
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = locale === 'zh-TW' && hanCharacterCount < 20;
  const leakedCjkInEn = locale !== 'zh-TW' && (normalized.match(/[\u4e00-\u9fff]/g)?.length || 0) > 10;
  if (normalized.length < 70 || wrongLanguage || leakedCjkInEn || UNSAFE_DAILY_PATTERN.test(normalized)) {
    return buildSafeDailyFallback(daily, locale);
  }
  return normalized;
}
