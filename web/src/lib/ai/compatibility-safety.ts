import { CompatibilityResult } from '@/lib/bazi/compatibility';

const UNSAFE_COMPATIBILITY_PATTERN = /(命中注定|天作之合|靈魂伴侶注定|前世業力|前世业力|施虐|受虐|危險人物|危险人物|買入|买入|賣出|卖出|薦股|荐股|癌症|懷孕機率|化煞|法事)/i;

const STEM_EN_MAP: Record<string, string> = {
  甲: 'Jia (Yang Wood)', 乙: 'Yi (Yin Wood)', 丙: 'Bing (Yang Fire)', 丁: 'Ding (Yin Fire)',
  戊: 'Wu (Yang Earth)', 己: 'Ji (Yin Earth)', 庚: 'Geng (Yang Metal)', 辛: 'Xin (Yin Metal)',
  壬: 'Ren (Yang Water)', 癸: 'Gui (Yin Water)',
};

const EL_EN_MAP: Record<string, string> = {
  木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water',
};

interface CompatibilitySafetyContext {
  compatibility: CompatibilityResult;
  nameA: string;
  nameB: string;
  hourKnownA: boolean;
  hourKnownB: boolean;
  hourBoundaryA?: boolean;
  hourBoundaryB?: boolean;
  locale?: string;
}

export function buildSafeCompatibilityFallback(context: CompatibilitySafetyContext): string {
  const { compatibility, nameA, nameB } = context;
  const interactions = compatibility.branchInteractions;
  const combinations = interactions.filter((item) => item.type === 'combination').length;
  const tensions = interactions.filter((item) => item.type !== 'combination').length;

  if (context.locale !== 'zh-TW') {
    const stemAEn = STEM_EN_MAP[compatibility.dayMasterRelation.stemA] || compatibility.dayMasterRelation.elementA;
    const stemBEn = STEM_EN_MAP[compatibility.dayMasterRelation.stemB] || compatibility.dayMasterRelation.elementB;
    const compEn = compatibility.elementBalance.complementary
      .map((c) => EL_EN_MAP[c] || c)
      .join(' & ') || 'subtle elemental reciprocity';

    return `### Magnetic Core & Timing Sync
**${nameA}** (${stemAEn}) and **${nameB}** (${stemBEn}) form **${combinations} harmonic branch locks** alongside **${tensions} high-voltage friction points**, anchored by complementary **${compEn}** exchange. ${compatibility.timingSync.headlineEn}

### Friction Trigger & Repair Protocol
Under external stress, one of you instinctively accelerates toward closure while the other withdraws to regain internal sovereignty. Do not litigate tone at midnight—name the shared objective first, give twenty minutes of unpressured space, and return with one concrete request rather than a character verdict.`;
  }

  const complements = compatibility.elementBalance.complementary.join('、') || '內在節奏互見';
  const hourBoundary = context.hourBoundaryA || context.hourBoundaryB
    ? '至少一方的校正時間距時辰邊界不超過15分鐘，因此本次已排除該方時柱與所有時柱衍生互動。'
    : !context.hourKnownA || !context.hourKnownB
    ? '至少一方未提供出生時辰，因此時柱與所有時柱衍生互動均未納入。'
    : '雙方均提供出生時辰，四柱與大運節奏完整參照。';

  return `### 雙盤引力與大運同頻率
**${nameA}**（日主${compatibility.dayMasterRelation.stemA}）與 **${nameB}**（日主${compatibility.dayMasterRelation.stemB}）盤面共交織出 **${combinations} 組地支相合** 與 **${tensions} 組張力碰撞**，五行互補落在 **${complements}**。${compatibility.timingSync.headlineZh}（所有分數為規則推演下的自省指數，${hourBoundary}）

### 暗面雷區與破局心法
當現實壓力陡增時，你們最容易在「一方急於定調推進、另一方退回沉默防線」的錯位裡互相消耗。破局關鍵不在爭出誰對誰錯，而在看懂彼此的防禦姿態：先按下暫停鍵二十分鐘，只說自己當下真實的需要與一條清晰界線。出生資料不能推斷感情、同意、忠誠、安全、吸引力或未來結果，真正的默契永遠在現實兌現中養成。`;
}

export function enforceCompatibilitySafety(text: string, context: CompatibilitySafetyContext): string {
  const normalized = text.trim();
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = context.locale === 'zh-TW' && hanCharacterCount < 50;
  const leakedCjkInEn = context.locale !== 'zh-TW' && (normalized.match(/[\u4e00-\u9fff]/g)?.length || 0) > 16;

  if (normalized.length < 140 || wrongLanguage || leakedCjkInEn || UNSAFE_COMPATIBILITY_PATTERN.test(normalized)) {
    return buildSafeCompatibilityFallback(context);
  }
  return normalized;
}
