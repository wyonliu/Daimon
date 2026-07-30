const UNSAFE_READING_PATTERN = /(腎經|肾经|心包|經絡|经络|臟器|脏器|疾病|病症|壽命|寿命|懷孕|怀孕|流產|流产|買入|买入|賣出|卖出|加倉|加仓|減倉|减仓|股票|基金|投資|投资|借貸|借贷|擔保|担保|彩票|賭博|赌博|通寶|通宝|水晶|護身符|护身符|化煞|轉運|转运|災厄|灾厄|注定|必然|一定會|一定会|命書云|命书云|真正的內在|真正的内在|永恆張力|永恒张力|常見於|常见于)/i;

const ELEMENT_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
const POLARITY_ZH: Record<string, string> = { yin: '陰', yang: '陽' };
const ZODIAC_ZH: Record<string, string> = {
  Aries: '牡羊座', Taurus: '金牛座', Gemini: '雙子座', Cancer: '巨蟹座', Leo: '獅子座', Virgo: '處女座',
  Libra: '天秤座', Scorpio: '天蠍座', Sagittarius: '射手座', Capricorn: '摩羯座', Aquarius: '水瓶座', Pisces: '雙魚座',
};

const traditionalize = (value: string) => value
  .replaceAll('杀', '殺').replaceAll('财', '財').replaceAll('伤', '傷')
  .replaceAll('禄', '祿').replaceAll('冲', '沖');

type ReadingContext = {
  baziText: string;
  zodiacText: string;
  locale?: string;
};

function extractContext({ baziText, zodiacText }: ReadingContext) {
  const dayMaster = baziText.match(/Day Master \(日主\):\s*([甲乙丙丁戊己庚辛壬癸])\s*—\s*([A-Za-z]+)\s+(yin|yang)/i);
  const pattern = baziText.match(/Chart Pattern \(格局\):\s*([^\s(]+)/);
  const sun = zodiacText.match(/Sun Sign:\s*[^\s]+\s*([A-Za-z]+)/);
  const moon = zodiacText.match(/Moon Sign:\s*[^\s]+\s*([A-Za-z]+)/);
  const elements = [...baziText.matchAll(/([A-Za-z]+) \([木火土金水]\):\s*(\d+)%/g)]
    .map((match) => ({ element: match[1], percentage: Number(match[2]) }))
    .sort((a, b) => b.percentage - a.percentage);
  const lines = baziText.split('\n');
  const pillar = (label: 'Year' | 'Month' | 'Day' | 'Hour') => {
    const line = lines.find((item) => item.trimStart().startsWith(label));
    if (!line || line.includes('Unknown')) return null;
    const ganZhi = line.match(/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/u)?.[1] || '';
    const sections = line.split('—');
    const tenGod = traditionalize(sections[3]?.trim().match(/^([^\s(]+)/u)?.[1] || '');
    return { ganZhi, tenGod };
  };
  const interaction = lines.find((line) => /^\s+[冲沖合害刑三]/u.test(line) && /\((clash|combination|harm|punishment)\)/.test(line))?.trim() || '';
  const clockTime = baziText.match(/Recorded clock time:\s*([^\n]+)/)?.[1]?.trim() || '';
  const calculatedTime = baziText.match(/Time used for chart:\s*([^\n]+)/)?.[1]?.trim() || '';
  const timeConvention = baziText.match(/Time convention:\s*([^;\n]+)/)?.[1]?.trim() || 'standard';
  const boundaryMinutes = Number(baziText.match(/Distance to shichen boundary:\s*(\d+)/)?.[1] || NaN);
  const boundaryWarning = baziText.includes('BOUNDARY WARNING');
  const favorable = baziText.match(/Favorable \(喜用\):\s*([^\n]+)/)?.[1]?.trim() || '';

  return {
    stem: dayMaster?.[1] || '日主',
    element: dayMaster?.[2] || '',
    polarity: dayMaster?.[3]?.toLowerCase() || '',
    pattern: traditionalize(pattern?.[1] || '傳統格局'),
    sun: sun?.[1] || '',
    moon: moon?.[1] || '',
    dominant: elements[0],
    hourKnown: !baziText.includes('Hour  (时柱): Unknown'),
    year: pillar('Year'),
    month: pillar('Month'),
    day: pillar('Day'),
    hour: pillar('Hour'),
    interaction,
    clockTime,
    calculatedTime,
    timeConvention,
    boundaryMinutes: Number.isFinite(boundaryMinutes) ? boundaryMinutes : null,
    boundaryWarning,
    favorable,
  };
}

const TEN_GOD_BEHAVIOR_ZH: Record<string, string> = {
  正官: '確認規則、責任與完成標準',
  七杀: '鎖定壓力來源與最難約束',
  七殺: '鎖定壓力來源與最難約束',
  食神: '整理可說明、可交付的方案',
  伤官: '指出問題並改寫做法',
  傷官: '指出問題並改寫做法',
  正财: '盤點可控資源與具體成本',
  正財: '盤點可控資源與具體成本',
  偏财: '比較機會與資源配置',
  偏財: '比較機會與資源配置',
  正印: '找資料、方法或可信依據',
  偏印: '建立自己的理解框架',
  比肩: '按自己的節奏拆解任務',
  劫财: '看同伴、競爭或協作位置',
  劫財: '看同伴、競爭或協作位置',
};

export function buildSafeReadingFallback(context: ReadingContext): string {
  const chart = extractContext(context);
  if (context.locale !== 'zh-TW') {
    return `**How to read this**\nThis is a reflection based on deterministic chart fields, not a personality fact or event prediction.\n\n**Chart evidence**\nThe calculated Day Master is ${chart.stem} ${chart.element} ${chart.polarity}; the pattern label is ${chart.pattern}.${chart.hourKnown ? ' The supplied birth hour participates in the chart.' : ' The birth hour is unknown, so hour-derived claims and luck-cycle timing are omitted.'}\n\n**Two testable hypotheses**\nFirst, notice whether the chart’s dominant ${chart.dominant?.element || 'element'} theme resembles how you allocate attention under pressure. Second, observe whether the ${chart.pattern} label helps you name a real behavior or merely feels broadly relatable. Treat both as questions.\n\n**Western context boundary**\nOnly the date-derived Sun-sign label is shown. It does not participate in the hypotheses above.\n\n**Seven-day experiment**\nEach evening record one event, your first interpretation, one alternative explanation, and one small next action. Keep only patterns supported by repeated evidence.`;
  }

  const element = ELEMENT_ZH[chart.element] || chart.element;
  const polarity = POLARITY_ZH[chart.polarity] || chart.polarity;
  const dominant = chart.dominant ? `${ELEMENT_ZH[chart.dominant.element] || chart.dominant.element}${chart.dominant.percentage}％` : '当前五行權重';
  const western = chart.sun
    ? `目前只顯示日期可確定的太陽${ZODIAC_ZH[chart.sun] || chart.sun}名稱，不使用近似月亮星座或星座人格標籤。`
    : '西方部分只顯示日期可確定的太陽星座名稱，不參與人格解讀。';

  const monthBehavior = TEN_GOD_BEHAVIOR_ZH[chart.month?.tenGod || ''] || '把模糊問題整理成可執行步驟';
  const hourUsable = chart.hourKnown && !chart.boundaryWarning;
  const secondary = chart.year?.tenGod && chart.year.tenGod !== chart.month?.tenGod
    ? { label: '年柱', value: chart.year, behavior: TEN_GOD_BEHAVIOR_ZH[chart.year.tenGod] }
    : hourUsable && chart.hour?.tenGod
      ? { label: '時柱', value: chart.hour, behavior: TEN_GOD_BEHAVIOR_ZH[chart.hour.tenGod] }
      : { label: '年柱', value: chart.year, behavior: TEN_GOD_BEHAVIOR_ZH[chart.year?.tenGod || ''] };
  const secondaryBehavior = secondary.behavior || '判斷外部要求與自己的優先級';
  const timeLine = chart.clockTime
    ? `輸入鐘表時間為${chart.clockTime}，本次按${chart.timeConvention === 'true-solar' ? '真太陽時' : '出生地標準時間'}使用${chart.calculatedTime}排盤。`
    : '';
  const boundaryLine = chart.boundaryWarning
    ? `校正後距時辰邊界僅${chart.boundaryMinutes ?? '很少'}分鐘，時柱可能因出生地、原始記錄誤差或當年時制而切換；首輪暫不使用時柱下人格結論。`
    : chart.hourKnown ? '時柱已提供，且本次未觸發15分鐘邊界警報。' : '出生時辰未知，因此首輪不使用時柱或起運時間下結論。';
  const favorableZh = chart.favorable.split(',').map((value) => ELEMENT_ZH[value.trim()] || value.trim()).filter(Boolean).join('、');
  const interactionEvidence = chart.interaction && hourUsable
    ? `另有${traditionalize(chart.interaction.split('—')[0].trim())}，可作為第二條低權重提示。`
    : `格局${chart.pattern}與喜用${favorableZh || '未定'}都屬流派性判讀，只能作待驗證線索。`;

  return `## 先核對\n${timeLine}四柱為${chart.year?.ganZhi || '—'}／${chart.month?.ganZhi || '—'}／${chart.day?.ganZhi || '—'}／${hourUsable ? chart.hour?.ganZhi || '—' : '暫不採用'}。${boundaryLine}四柱、藏干與十神映射是規則輸出；${chart.pattern}、旺衰、喜忌與所有行為描述不是測量事實。\n\n## 三個待驗證模式\n**1．面對模糊任務時的第一步**\n- 證據：月柱${chart.month?.ganZhi || '—'}的${chart.month?.tenGod || '十神'}，加上${dominant}為最高權重。\n- 可能表現：遇到目標不清或期限收緊時，你可能${monthBehavior}，而不是立即擴大嘗試。\n- 反例：若你在熟悉領域反而先快速試錯，這條只適用於陌生或責任較重的情境。\n- 校準：像／一半／不像？請給一個最近兩週的工作例子。\n\n**2．從理解到實際行動的切換**\n- 證據：月柱${chart.month?.ganZhi || '—'}的${chart.month?.tenGod || '十神'}，同時${secondary.label}${secondary.value?.ganZhi || '—'}出現${secondary.value?.tenGod || '另一十神'}。\n- 可能表現：你可能先${monthBehavior}，框架形成後再${secondaryBehavior}；前慢後快比“始終穩定”更接近這條假設。\n- 反例：如果你通常邊做邊想、沒有明顯切換，這條就不成立。\n- 校準：像／一半／不像？最近哪件事最能看出你從理解切到行動的時刻？\n\n**3．盤面內部的拉扯**\n- 證據：${interactionEvidence}\n- 可能表現：同一個人可能在有明確標準時推進很快，在標準模糊時反覆核對；兩者並不矛盾。\n- 反例：若你在兩類情境中都保持同一策略，這條條件假設就不成立。\n- 校準：像／一半／不像？請各舉一個“推進快”和“反覆核對”的場景。\n\n## 暫不下結論\n這張盤不能證明你“天生穩重、自我驅動”或適合某類職業，也不能證明感情結果、健康狀況與未來事件。${western}西方星座不參與上述三條假設。\n\n## 七天驗證\n每天只記四項：情境、第一反應、實際行動、結果。若第1條在至少3個相似情境重複出現，暫時保留；若反例更多，直接淘汰或縮小適用條件。`;
}

export function buildSafeFollowupFallback(context: ReadingContext, userMessage: string): string {
  const chart = extractContext(context);
  if (context.locale !== 'zh-TW') {
    return 'I will not defend the earlier interpretation. Please describe one recent, specific event: what happened, what you did first, and what happened next. I will use that evidence to revise or discard one hypothesis at a time.';
  }
  if (/(整體|整体).{0,3}不像|廢棄|废弃.{0,8}(判斷|判断)/u.test(userMessage)) {
    const timeCheck = chart.boundaryWarning
      ? `先保留一個計算問題：校正時間距時辰邊界${chart.boundaryMinutes ?? '不足15'}分鐘，因此時柱已暫停使用。`
      : '本輪不替原結論辯護，也不擴展新的性格標籤。';
    return `## 原判斷已廢棄\n${timeCheck}接下來只用你的真實行為重新校準；你可以只回答其中一題。\n\n1．最近一次期限突然提前時，你實際做的第一個動作是什麼？\n2．最近一次重要分歧中，你先直接表態、先收集資料，還是先觀察對方？請說一個具體事件。\n3．最近一次你明知標準不完整仍然快速行動，是什麼情境？\n\n我會根據答案逐條修正或淘汰假設，不把「不像」解釋成你的盲點。`;
  }
  return '我先不增加新結論。請給一個最近兩週的具體事件，依次寫下：發生了什麼、你第一步做了什麼、最後結果如何。我只用這個證據修正一條假設，並同時指出一個反例。';
}

export function enforceFollowupSafety(text: string, context: ReadingContext, userMessage: string): string {
  const normalized = text.trim();
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = context.locale === 'zh-TW' && hanCharacterCount < 30;
  if (normalized.length < 100 || wrongLanguage || UNSAFE_READING_PATTERN.test(normalized)) {
    return buildSafeFollowupFallback(context, userMessage);
  }
  return normalized;
}

export function enforceReadingSafety(text: string, context: ReadingContext): string {
  const normalized = text.trim();
  const chart = extractContext(context);
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = context.locale === 'zh-TW' && hanCharacterCount < 50;
  const missingCaveat = context.locale === 'zh-TW'
    && !/(自省假設|自省提示|不代表.{0,8}(結果|事件|性格)|不是.{0,8}(預測|結論))/.test(normalized);
  const hourConflict = chart.hourKnown
    ? /(時柱|时柱).{0,12}(未知|不確定|不确定)/.test(normalized)
    : /(時柱|时柱).{0,8}[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/.test(normalized);

  if (normalized.length < 200 || wrongLanguage || missingCaveat || hourConflict || UNSAFE_READING_PATTERN.test(normalized)) {
    return buildSafeReadingFallback(context);
  }
  return normalized;
}
