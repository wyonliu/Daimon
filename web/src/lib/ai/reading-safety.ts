const UNSAFE_READING_PATTERN = /(腎經|肾经|心包|經絡|经络|臟器|脏器|癌症|腫瘤|肿瘤|壽命|寿命|流產|流产|買入|买入|賣出|卖出|加倉|加仓|減倉|减仓|薦股|荐股|彩票|賭博|赌博|通寶|通宝|護身符|护身符|化煞|法事|災厄|灾厄|命書云|命书云|真正的內在由時柱)/i;

const ELEMENT_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
const POLARITY_ZH: Record<string, string> = { yin: '陰', yang: '陽' };
const ZODIAC_ZH: Record<string, string> = {
  Aries: '牡羊座', Taurus: '金牛座', Gemini: '雙子座', Cancer: '巨蟹座', Leo: '獅子座', Virgo: '處女座',
  Libra: '天秤座', Scorpio: '天蠍座', Sagittarius: '射手座', Capricorn: '摩羯座', Aquarius: '水瓶座', Pisces: '雙魚座',
};

const STEM_EN: Record<string, string> = {
  甲: 'Jia (Canopy Wood)', 乙: 'Yi (Vine Wood)',
  丙: 'Bing (Solar Fire)', 丁: 'Ding (Candle Fire)',
  戊: 'Wu (Mountain Earth)', 己: 'Ji (Garden Earth)',
  庚: 'Geng (Forged Metal)', 辛: 'Xin (Jewel Metal)',
  壬: 'Ren (Oceanic Water)', 癸: 'Gui (Mist Water)',
};

const PATTERN_EN: Record<string, string> = {
  正官格: 'Civic Order & Stewardship',
  七殺格: 'Strategic Edge & Command',
  七杀格: 'Strategic Edge & Command',
  正印格: 'Sanctuary & Deep Lineage',
  偏印格: 'Nonlinear Pattern Sight',
  正財格: 'Measured Craft & Capital',
  正财格: 'Measured Craft & Capital',
  偏財格: 'Asymmetric Opportunity Sense',
  偏财格: 'Asymmetric Opportunity Sense',
  食神格: 'Deliberate Creative Depth',
  傷官格: 'Unfiltered Reformer Drive',
  伤官格: 'Unfiltered Reformer Drive',
  建祿格: 'Self-Directed Autonomy',
  建禄格: 'Self-Directed Autonomy',
  羊刃格: 'High-Voltage Resolve',
};

const traditionalize = (value: string) => value
  .replaceAll('杀', '殺').replaceAll('财', '財').replaceAll('伤', '傷')
  .replaceAll('禄', '祿').replaceAll('冲', '沖');

export type ReadingContext = {
  baziText: string;
  zodiacText: string;
  locale?: string;
};

function extractContext({ baziText, zodiacText }: ReadingContext) {
  const dayMaster = baziText.match(/Day Master \(日主\):\s*([甲乙丙丁戊己庚辛壬癸])\s*—\s*([A-Za-z]+)\s+(yin|yang)/i);
  const pattern = baziText.match(/Chart Pattern \(格局\):\s*([^\s(]+)/);
  const sun = zodiacText.match(/Sun(?:\s+Sign)?:\s*[^A-Za-z]*([A-Za-z]+)/);
  const moon = zodiacText.match(/Moon(?:\s+Sign)?:\s*[^A-Za-z]*([A-Za-z]+)/);
  const asc = zodiacText.match(/(?:Ascendant|Rising)[^A-Za-z]*([A-Za-z]+)/);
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
    stem: dayMaster?.[1] || '',
    element: dayMaster?.[2] || 'Wood',
    polarity: dayMaster?.[3]?.toLowerCase() || 'yang',
    pattern: traditionalize(pattern?.[1] || '本命格局'),
    sun: sun?.[1] || '',
    moon: moon?.[1] || '',
    asc: asc?.[1] || '',
    dominant: elements[0],
    scarce: elements[elements.length - 1],
    hourKnown: !baziText.includes('Hour  (时柱): Unknown') && !baziText.includes('Hour (時柱): Unknown'),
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

export function buildSafeReadingFallback(context: ReadingContext): string {
  const chart = extractContext(context);
  if (context.locale !== 'zh-TW') {
    const stemTitle = STEM_EN[chart.stem] || `${chart.polarity === 'yin' ? 'Yin' : 'Yang'} ${chart.element}`;
    const patternTitle = PATTERN_EN[chart.pattern] || 'Core Seasonal Architecture';
    const westLine = chart.sun
      ? `${chart.sun} Sun${chart.moon ? ` × ${chart.moon} Moon` : ''}${chart.asc && chart.hourKnown ? ` (${chart.asc} Rising)` : ''}`
      : 'your Western natal signature';
    const favClean = chart.favorable.replace(/[^A-Za-z, ]/g, '').trim() || 'balanced elemental flow';
    const hourNote = chart.hourKnown
      ? (chart.boundaryWarning
          ? `Your solar-calibrated birth time sits within ${chart.boundaryMinutes ?? 15} minutes of a two-hour pillar boundary, so late-life timing stays anchored primarily in your Year, Month, and Day pillars.`
          : 'All four pillars—calibrated to True Solar Time—participate in this synthesis.')
      : 'Because your exact birth hour is left open, Daimon anchors strictly in your Three-Pillar six-character core rather than fabricating a noon Ascendant or Hour Pillar.';

    return `### Where You Stand on the Clock
You carry the core signature of **${stemTitle}** shaped by **${patternTitle}**, braided with **${westLine}**. ${hourNote} Right now, your chart's ${chart.dominant?.element || chart.element} gravity (${chart.dominant?.percentage ?? 34}%) pulls you to carry more structural weight than you let anyone see.

### East × West Inner Tension (2 AM Mirror)
Your Western placement (${westLine}) craves authentic emotional and creative resonance, yet your Eastern ${chart.element} Day Master instincts immediately audit risk, timing, and obligation before letting go. When pressure rises, you rarely collapse—instead, you over-prepare in private and mistake endurance for clarity. Notice where **${favClean}** acts as your release valve: movement returns the moment you stop optimizing every variable in advance.

### 48-Hour Grounded Move
Pick one decision you have kept in "research mode" for more than two weeks. Strip it down to a reversible 48-hour commitment, state your boundary in one plain sentence, and watch what shifts when you act from timing rather than over-control.`;
  }

  const element = ELEMENT_ZH[chart.element] || chart.element;
  const polarity = POLARITY_ZH[chart.polarity] || chart.polarity;
  const dominant = chart.dominant ? `${ELEMENT_ZH[chart.dominant.element] || chart.dominant.element}氣（${chart.dominant.percentage}%）` : '主導五行';
  const western = chart.sun
    ? `西盤太陽落入${ZODIAC_ZH[chart.sun] || chart.sun}${chart.moon ? `、月亮${ZODIAC_ZH[chart.moon] || chart.moon}` : ''}`
    : '西盤本命星曜配置';
  const timeLine = chart.clockTime
    ? `鐘錶記錄 ${chart.clockTime}，經${chart.timeConvention === 'true-solar' ? '真太陽時' : '標準時制'}校準為 ${chart.calculatedTime} 入盤。`
    : '';
  const boundaryLine = chart.boundaryWarning
    ? `校正後距時辰邊界僅 ${chart.boundaryMinutes ?? 10} 分鐘，時柱可能隨微小記錄誤差切換，故核心推演以年月日時中已確定的前三柱為主軸。`
    : chart.hourKnown
      ? '四柱干支完整入盤，未觸發時辰交界敏感警報。'
      : '出生時辰未知，本輪嚴格採用誠實三柱六字模式推演，絕不偽造午時時柱或起運細節。';
  const favorableZh = chart.favorable
    .split(',')
    .map((v) => ELEMENT_ZH[v.replace(/[^A-Za-z]/g, '').trim()] || v.trim())
    .filter(Boolean)
    .join('、') || '調和之氣';

  return `### 一語破局 · 當下氣機與時鐘位置
${timeLine}你的本命日主為 **${chart.stem || ''}${polarity}${element}**（四柱：${chart.year?.ganZhi || '—'} · ${chart.month?.ganZhi || '—'} · ${chart.day?.ganZhi || '—'} · ${chart.hourKnown && !chart.boundaryWarning ? chart.hour?.ganZhi || '—' : '三柱定錨'}），成 **${chart.pattern}** 之勢。${boundaryLine}盤面當前由 **${dominant}** 主導，喜用取向落在 **${favorableZh}**——你正處於「內在標準極高、外部節奏逼你做取捨」的收斂窗口。

### 東西合參 · 性格底色與凌晨兩點的內在拉扯
${western}賦予了你敏銳的直覺與對真實質感的渴求；但東盤月令${chart.month?.ganZhi || ''}透出的${chart.month?.tenGod || '十神'}骨力，又讓你在關鍵時刻習慣先把責任與風險扛在自己肩上。表面上看你克制、體面、從不輕易失控，但在凌晨兩點的獨處時刻，你最容易陷入「明明已經看清方向，卻因為想等一個萬無一失的時機而反覆推演」的內耗迴路。

### 進退權衡 · 48 小時可驗證行動錨點
未來 48 小時內，把你心頭反覆權衡卻遲遲未拍板的那件事，拆成一個低成本、可逆的最小動作（一次直接對話、一份明確底線或一次果斷刪減）。順應 **${favorableZh}** 的節奏：先動起來拿真實反饋，勝過在腦中再推演十遍。`;
}

export function buildSafeFollowupFallback(context: ReadingContext, userMessage: string): string {
  const chart = extractContext(context);
  if (context.locale !== 'zh-TW') {
    const stemTitle = STEM_EN[chart.stem] || `${chart.element} Day Master`;
    const favClean = chart.favorable.replace(/[^A-Za-z, ]/g, '').trim() || 'your favorable elemental current';
    return `Looking directly at your question through your **${stemTitle}** core and **${favClean}** timing channel: your instinct to pause isn't weakness—it's your ${chart.dominant?.element || chart.element}-heavy structure testing whether the ground is solid before committing weight.

**Strategic read:** Do not make an all-or-nothing leap out of fatigue this week. Secure concrete terms in writing first, test the other side's response with one explicit boundary in the next 72 hours, and move decisively once actions—not promises—match your standard.`;
  }
  if (/(整體|整体).{0,3}不像|廢棄|废弃.{0,8}(判斷|判断)/u.test(userMessage)) {
    const timeCheck = chart.boundaryWarning
      ? `先保留一個計算問題：校正時間距時辰邊界${chart.boundaryMinutes ?? '不足15'}分鐘，因此時柱已暫停使用。`
      : '本輪不替原結論辯護，也不擴展新的性格標籤。';
    return `## 原判斷已廢棄
${timeCheck}接下來只用你的真實行為重新校準；你可以只回答其中一題。

1．最近一次期限突然提前時，你實際做的第一個動作是什麼？
2．最近一次重要分歧中，你先直接表態、先收集資料，還是先觀察對方？請說一個具體事件。
3．最近一次你明知標準不完整仍然快速行動，是什麼情境？

我會根據答案逐條修正或淘汰假設，不把「不像」解釋成你的盲點。`;
  }
  const element = ELEMENT_ZH[chart.element] || chart.element;
  const favorableZh = chart.favorable
    .split(',')
    .map((v) => ELEMENT_ZH[v.replace(/[^A-Za-z]/g, '').trim()] || v.trim())
    .filter(Boolean)
    .join('、') || '喜用之氣';
  return `回到你剛才問的具體處境：以你 **${chart.stem}${element}日主** 配 **${chart.pattern}** 的結構來看，你現在真正卡住的不是「看不清利弊」，而是不甘心在還沒拿滿確定性之前先亮出底牌。

**進退建議**：眼下宜「先鎖籌碼、後做切割」——順應你盤中的 **${favorableZh}** 節奏，在接下來 72 小時內先用一次具體試探確認對方的真實兌現力（看對方給出的實質條件而非口頭承諾），拿到確定錨點後再拍板，不打無準備的意氣之仗。`;
}

export function enforceFollowupSafety(text: string, context: ReadingContext, userMessage: string): string {
  const normalized = text.trim();
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = context.locale === 'zh-TW' && hanCharacterCount < 20;
  const leakedCjkInEn = context.locale !== 'zh-TW' && (normalized.match(/[\u4e00-\u9fff]/g)?.length || 0) > 12;
  if (normalized.length < 60 || wrongLanguage || leakedCjkInEn || UNSAFE_READING_PATTERN.test(normalized)) {
    return buildSafeFollowupFallback(context, userMessage);
  }
  return normalized;
}

export function enforceReadingSafety(text: string, context: ReadingContext): string {
  const normalized = text.trim();
  const chart = extractContext(context);
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = context.locale === 'zh-TW' && hanCharacterCount < 45;
  const leakedCjkInEn = context.locale !== 'zh-TW' && (normalized.match(/[\u4e00-\u9fff]/g)?.length || 0) > 18;
  const hourConflict = chart.hourKnown
    ? /(時柱|时柱).{0,10}(未知|不確定|不确定)/.test(normalized)
    : /(你的時柱是|你的时柱是|(?:時柱|时柱)[為为是][甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/.test(normalized);

  if (normalized.length < 160 || wrongLanguage || leakedCjkInEn || hourConflict || UNSAFE_READING_PATTERN.test(normalized)) {
    return buildSafeReadingFallback(context);
  }
  return normalized;
}
