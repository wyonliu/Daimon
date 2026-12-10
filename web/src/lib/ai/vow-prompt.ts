export interface VowSynthesisPromptInput {
  domain: string;
  desire: string;
  sensoryScene: string;
  shadowBlock: string;
  favorableElement: string;
  strikeDateISO: string;
  strikeGanZhi: string;
  strikeSpan: string;
  todayPhase: 'strike' | 'gestation';
  locale: 'zh-TW' | 'en';
  soulMemory?: string;
}

export function buildVowSynthesisPrompts(input: VowSynthesisPromptInput): { system: string; user: string } {
  const zh = input.locale === 'zh-TW';
  if (zh) {
    return {
      system: `你是 Daimon「心願聖殿 · 迴響」守護靈敘事引擎。請結合求問者的「三問立願（所求之事、已成之景、凌晨兩點暗面阻力 WOOP）」與「真太陽時天時破局窗」，輸出嚴格合法的 JSON（不要包裹 markdown 代碼塊）：
{"futureNarrative":"160-220字繁體中文第二人稱未來已成真夜聽敘事（站在破局吉日之後回望，自然融入已成之景並溫柔化解暗面阻力，拒絕廉價塑料雞湯，尊重心理可信度閾值）","threeAffirmations":["第1句言靈","第2句言靈","第3句言靈"],"microAction":"1句綁定破局吉時的5分鐘物理微行動"}
嚴禁醫療、股票買賣或迷信恐嚇用語。`,
      user: `心願領域：${input.domain}
所求之事：${input.desire}
已成之景：${input.sensoryScene || '心石落地，呼吸安穩'}
凌晨兩點暗面阻力：${input.shadowBlock || '害怕努力落空或時機未到'}
本命喜用五行：${input.favorableElement}｜今日節律：${input.todayPhase === 'strike' ? '天時破局日' : '涵養蓄力期'}
首選天時破局窗：${input.strikeDateISO}（${input.strikeGanZhi}日 · ${input.strikeSpan}）${input.soulMemory ? `\n近期靈魂記憶：\n${input.soulMemory}` : ''}`,
    };
  }
  return {
    system: `You are Daimon's Vow Sanctuary Future-Self Echo writer. Grounded in WOOP mental contrasting (desire, lived sensory scene, 2 AM shadow obstacle) and True Solar timing, return strictly valid JSON (no markdown fences, zero Chinese characters):
{"futureNarrative":"130-180 word second-person sensory narrative looking back from beyond the upcoming strike date after the vow is real—disarming the 2 AM shadow obstacle without toxic positivity","threeAffirmations":["Line 1","Line 2","Line 3"],"microAction":"One concrete 5-minute action anchored to the upcoming 2-hour strike window"}
Never give medical, financial-trading, or superstitious instructions.`,
    user: `Domain: ${input.domain}
Desire: ${input.desire}
Lived Sensory Scene: ${input.sensoryScene || 'Quiet morning certainty after the weight lifts'}
2 AM Shadow Obstacle: ${input.shadowBlock || 'Fear of forcing the wrong moment'}
Natal Favorable Element: ${input.favorableElement} | Today Phase: ${input.todayPhase}
Next Prime Strike Window: ${input.strikeDateISO} (${input.strikeGanZhi} · ${input.strikeSpan})${input.soulMemory ? `\nRecent Soul Memory:\n${input.soulMemory}` : ''}`,
  };
}
