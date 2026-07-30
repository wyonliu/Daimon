import { CompatibilityResult } from '@/lib/bazi/compatibility';

const UNSAFE_COMPATIBILITY_PATTERN = /(命中注定|天作之合|靈魂伴侶|灵魂伴侣|一定會|一定会|必然|注定|業力|业力|前世|結婚|结婚|離婚|离婚|分手|出軌|出轨|忠誠|忠诚|性吸引|性契合|性慾|性欲|施虐|受虐|控制狂|危險人物|危险人物|買入|买入|賣出|卖出|投資|投资|疾病|病症|懷孕|怀孕|化煞|轉運|转运)/i;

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
  const complements = compatibility.elementBalance.complementary.join('、') || '未出現明顯單項';

  if (context.locale !== 'zh-TW') {
    return `**How to read this**\nThis report turns traditional chart symbols into questions for discussion. Its scores are reflection indices, not probabilities or evidence of relationship quality.\n\n**Symbolic overlap**\nThe Day Masters are ${compatibility.dayMasterRelation.stemA} and ${compatibility.dayMasterRelation.stemB}. The rule set found ${combinations} combination labels and ${tensions} tension labels, with complement categories in ${complements}.\n\n**Two hypotheses to test**\nCompare one recent decision and one recent disagreement. Ask where your expectations were aligned, where they differed, and whether the symbolic labels add anything beyond the facts.\n\n**One conversation experiment**\nEach person writes one need, one boundary, and one action they can offer this week. Exchange notes without interpreting the other person’s motives.\n\n**Boundary**\nBirth data cannot establish feelings, consent, compatibility, safety, or future outcomes. Use lived evidence and direct communication for important relationship decisions.`;
  }

  const hourBoundary = context.hourBoundaryA || context.hourBoundaryB
    ? '至少一方的校正時間距時辰邊界不超過15分鐘，因此本次已排除該方時柱與所有時柱衍生互動。'
    : !context.hourKnownA || !context.hourKnownB
    ? '至少一方未提供出生時辰，因此時柱與所有時柱衍生互動均未納入。'
    : '雙方均提供出生時辰，時柱只參與固定規則計算，不增加結論可信度。';

  return `**如何閱讀**\n這份合盤把傳統符號轉成雙方可以核對的提問。所有分數只是固定規則下的自省指數，不是契合概率，也不能證明關係品質或結果。\n\n**符號交集**\n${nameA}的日主是${compatibility.dayMasterRelation.stemA}，${nameB}的日主是${compatibility.dayMasterRelation.stemB}。規則共標記${combinations}組地支合與${tensions}組其他地支互動；五行互補分類為${complements}。${hourBoundary}\n\n**兩個可驗證假設**\n第一，各自回想最近一次共同決策，核對雙方是否真的採取不同分工；不要只找符合描述的例子。第二，各自選一次溝通不順的事件，分開寫下事實、自己的解讀和對方實際說過的話，再比較差異。\n\n**一次對話實驗**\n雙方各寫下一個需要、一條界線和本週願意採取的一個行動，交換後只做澄清，不猜測對方動機。一週後用實際結果回看哪些假設成立、哪些不成立。\n\n**判斷邊界**\n出生資料不能推斷感情、同意、忠誠、安全、吸引力或未來結果。涉及重大關係決定時，請依據長期行為、直接溝通與現實證據，而不是合盤分數。`;
}

export function enforceCompatibilitySafety(text: string, context: CompatibilitySafetyContext): string {
  const normalized = text.trim();
  const hanCharacterCount = normalized.match(/[\u3400-\u9fff]/g)?.length || 0;
  const wrongLanguage = context.locale === 'zh-TW' && hanCharacterCount < 60;
  const missingStructure = context.locale === 'zh-TW' && ![
    '**如何閱讀**', '**符號交集**', '**兩個可驗證假設**', '**一次對話實驗**', '**判斷邊界**',
  ].every((heading) => normalized.includes(heading));
  const missingCaveat = context.locale === 'zh-TW'
    && !/(自省指數|不是.{0,8}(概率|機率|结论|結論)|不能.{0,8}(證明|证明|推斷|推断))/.test(normalized);

  if (normalized.length < 220 || wrongLanguage || missingStructure || missingCaveat || UNSAFE_COMPATIBILITY_PATTERN.test(normalized)) {
    return buildSafeCompatibilityFallback(context);
  }
  return normalized;
}
