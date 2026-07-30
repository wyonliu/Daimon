import { DailyDestiny } from '../bazi/daily';

const UNSAFE_DAILY_PATTERN = /(腎經|肾经|心包|經絡|经络|臟器|脏器|頭痛|头痛|疾病|病症|買入|买入|賣出|卖出|加倉|加仓|減倉|减仓|股票|基金|投資|投资|借貸|借贷|擔保|担保|彩票|賭博|赌博|通寶|通宝|水晶|護身符|护身符|化煞|轉運|转运|災厄|灾厄|預示|预示|注定|必然|一定會|一定会|能量高峰|冲突高峰|衝突高峰|天賦|天赋|貴人.{0,8}保護|贵人.{0,8}保护|健康\s*\d+\s*分|能量\s*\d+\s*分|衝突相位|冲突相位|潛在張力|潜在张力|自然驗證|自然验证|消耗感)/i;

export function buildSafeDailyFallback(daily: DailyDestiny, locale?: string): string {
  if (locale !== 'zh-TW') {
    return `**Today's Theme**\nToday\'s ${daily.liuRi.ganZhi} symbol and ${daily.dayMasterRelation.tenGodEn} relationship are one observation prompt, not a prediction.\n\n**One Question**\nWhen a decision or interruption appears, what do you actually do first? Pause for ten seconds before one response and notice whether that changes your action.\n\n**Check Tonight**\nRecord the situation, first response, actual action, and result. Keep the prompt only if repeated evidence makes it useful.`;
  }

  const interaction = daily.branchInteractions.length > 0
    ? `今日計算出${daily.branchInteractions[0].branches}的地支互動，可把它當作觀察張力與調整方式的提示。`
    : '今日未計算出明顯地支互動，可把注意力放在自身節奏。';
  const tenGod = daily.dayMasterRelation.tenGod
    .replaceAll('财', '財').replaceAll('伤', '傷').replaceAll('杀', '殺');

  return `**今日主題**\n今日流日為${daily.liuRi.ganZhi}，與日主形成${tenGod}關係。這只是傳統自省線索，不是事件預測。${interaction}\n\n**一個問題**\n當今天出現一次選擇或打斷時，你實際先做了什麼？先停10秒再回應一次，觀察行動是否改變。\n\n**今晚核對**\n只記四項：情境、第一反應、實際行動、結果。若多次記錄都無幫助，就淘汰這條提示。`;
}

export function enforceDailyReadingSafety(text: string, daily: DailyDestiny, locale?: string): string {
  const normalized = text.trim();
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = locale === 'zh-TW' && hanCharacterCount < 20;
  const missingRequiredStructure = locale === 'zh-TW' && ![
    '**今日主題**', '**一個問題**', '**今晚核對**',
  ].every((heading) => normalized.includes(heading));
  const missingEpistemicCaveat = locale === 'zh-TW'
    && !/(自省線索|自省提示|不是.{0,8}(預測|预测)|不代表.{0,8}(結果|结果|事件))/.test(normalized);
  if (normalized.length < 80 || wrongLanguage || missingRequiredStructure || missingEpistemicCaveat || UNSAFE_DAILY_PATTERN.test(normalized)) {
    return buildSafeDailyFallback(daily, locale);
  }
  return normalized;
}
