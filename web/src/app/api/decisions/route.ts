import { NextRequest, NextResponse } from 'next/server';
import { calculateBazi } from '@/lib/bazi/calculator';
import {
  evaluateCareerTimingDossier,
  evaluateRelationshipDecisionDossier,
  evaluatePeriod9CompassDossier,
  evaluateScenarioAtelier,
} from '@/lib/bazi/decisions';
import { generateNames } from '@/lib/bazi/naming';
import { guardRequest, isValidBirthDate } from '@/lib/api-guard';
import { CITIES, findCity } from '@/lib/bazi/cities';
import { callLlm, aiConfigured } from '@/lib/ai/provider';

export async function POST(req: NextRequest) {
  const blocked = guardRequest(req, 'decisions', 24);
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const soulMem = typeof body.soulMemory === 'string' && body.soulMemory.trim() ? `\nRecent Soul Memory:\n${body.soulMemory.slice(0, 1000)}` : '';
    const birthSrc = (body.birth && typeof body.birth === 'object') ? body.birth : body;
    const {
      kind, type,
      partner,
      headingDegrees,
      namingScenario, surname, targetGender,
      locale,
    } = body;
    const question = typeof body.question === 'string'
      ? body.question.trim().slice(0, 320)
      : (typeof body.context?.question === 'string' ? body.context.question.trim().slice(0, 320) : '');

    const dossierKind = kind || type;
    const y = parseInt(birthSrc.year);
    const m = parseInt(birthSrc.month);
    const d = parseInt(birthSrc.day);
    const rawH = birthSrc.hour;
    const h = rawH !== undefined && rawH !== null && rawH !== '' ? parseInt(rawH) : null;
    const rawMin = birthSrc.minute;
    const min = h !== null && rawMin !== undefined && rawMin !== null && rawMin !== '' ? parseInt(rawMin) : 0;

    if (!isValidBirthDate(y, m, d, h ?? 12) || min < 0 || min > 59) {
      return NextResponse.json({ error: 'Valid birth date required' }, { status: 400 });
    }

    const city = findCity(birthSrc.cityKey);
    const rawLon = city?.lon ?? (birthSrc.longitude !== undefined && birthSrc.longitude !== null ? Number(birthSrc.longitude) : undefined);
    const rawLat = city?.lat ?? (birthSrc.latitude !== undefined && birthSrc.latitude !== null ? Number(birthSrc.latitude) : undefined);
    const rawTzm = city?.tz ?? (birthSrc.tzMeridian !== undefined && birthSrc.tzMeridian !== null ? Number(birthSrc.tzMeridian) : undefined);
    const candidateTz = city?.timeZone || (typeof birthSrc.timeZone === 'string' ? birthSrc.timeZone : undefined);
    const validTz = candidateTz && CITIES.some((c) => c.timeZone === candidateTz) ? candidateTz : undefined;
    const genderVal: 'male' | 'female' = birthSrc.gender === 'female' ? 'female' : 'male';

    const bazi = calculateBazi(y, m, d, h, genderVal, {
      minute: min,
      longitude: Number.isFinite(rawLon) ? rawLon : undefined,
      latitude: Number.isFinite(rawLat) ? rawLat : undefined,
      tzMeridian: Number.isFinite(rawTzm) ? rawTzm : undefined,
      timeZone: validTz,
      timeBasis: birthSrc.timeBasis === 'true-solar' || Boolean(city) ? 'true-solar' : 'standard',
    });

    const zh = locale === 'zh-TW';

    if (dossierKind === 'career') {
      const dossier = evaluateCareerTimingDossier(bazi);
      let bespokeVerdict: string | null = null;
      if (question.length >= 4 && aiConfigured()) {
        const llm = await callLlm({
          system: zh
            ? '你是 Daimon 事業與創投擇時首席顧問。結合以下確定性大運流年擇時指標，直接針對用戶面臨的具體 Offer/跳槽/創業抉擇給出 110–160 字繁體中文決斷建議（先給明確傾向，再給談判籌碼或風險底線，禁止空話與股票買賣指令）。'
            : 'You are Daimon\'s Executive Career & Venture Timing Strategist. Grounded in the deterministic timing dossier below, answer the user\'s exact dilemma in 80–120 crisp words of pure English (zero Chinese characters; lead with a clear strategic leaning, then name the exact leverage or downside hedge).',
          user: zh
            ? `日主喜用：${bazi.favorableElements.join('、')}｜當前定調：${dossier.verdictZh}（準備度 ${dossier.readinessScore}/100）｜高分月份：${dossier.monthlyWindows.slice(0, 3).map((w) => w.yearMonth).join(', ')}
用戶真實抉擇：「${question}」${soulMem}`
            : `Favorable elements: ${bazi.favorableElements.join(', ')} | Current verdict: ${dossier.verdictEn} (Readiness ${dossier.readinessScore}/100) | Top months: ${dossier.monthlyWindows.slice(0, 3).map((w) => w.yearMonth).join(', ')}
User Dilemma: "${question}"${soulMem}`,
          maxTokens: 280,
          timeoutMs: 8500,
        });
        if (llm.ok && llm.content.length >= 40) bespokeVerdict = llm.content.trim();
      }
      return NextResponse.json({ kind: 'career', dossier, bespokeVerdict });
    }

    if (dossierKind === 'relationship') {
      let partnerBazi = null;
      if (partner && partner.year && partner.month && partner.day) {
        const py = parseInt(partner.year);
        const pm = parseInt(partner.month);
        const pd = parseInt(partner.day);
        const ph = partner.hour !== undefined && partner.hour !== null && partner.hour !== '' ? parseInt(partner.hour) : null;
        if (isValidBirthDate(py, pm, pd, ph ?? 12)) {
          partnerBazi = calculateBazi(py, pm, pd, ph, partner.gender === 'female' ? 'female' : 'male');
        }
      }
      const dossier = evaluateRelationshipDecisionDossier(bazi, partnerBazi);
      let bespokeVerdict: string | null = null;
      if (question.length >= 4 && aiConfigured()) {
        const llm = await callLlm({
          system: zh
            ? '你是 Daimon 關係進退決斷顧問。根據以下關係時機專卷，針對用戶描述的真實感情處境給出 110–160 字繁體中文冷靜洞察（點明留守修補或止損退場的觀察指標，不替用戶做道德審判，不作宿命斷言）。'
            : 'You are Daimon\'s Relationship Crossroads Strategist. Grounded in the timing dossier below, address the user\'s exact situation in 80–120 words of pure, incisive English (zero Chinese characters; name what concrete behavior to test before staying or walking away).',
          user: zh
            ? `關係定調：${dossier.verdictZh}（清晰度 ${dossier.clarityScore}/100）｜核心結構：${dossier.corePatternZh}
用戶處境：「${question}」`
            : `Verdict: ${dossier.verdictEn} (Clarity ${dossier.clarityScore}/100) | Structural pattern: ${dossier.corePatternEn}
User Situation: "${question}"`,
          maxTokens: 280,
          timeoutMs: 8500,
        });
        if (llm.ok && llm.content.length >= 40) bespokeVerdict = llm.content.trim();
      }
      return NextResponse.json({ kind: 'relationship', dossier, bespokeVerdict });
    }

    if (dossierKind === 'compass') {
      const deg = typeof headingDegrees === 'number' && Number.isFinite(headingDegrees) ? headingDegrees : 180;
      return NextResponse.json({
        kind: 'compass',
        dossier: evaluatePeriod9CompassDossier(bazi, deg),
      });
    }

    if (dossierKind === 'atelier' || dossierKind === 'naming') {
      const scenario =
        namingScenario === 'executive' || namingScenario === 'executive-en'
          ? 'executive'
          : namingScenario === 'brand'
            ? 'brand'
            : 'baby';
      if (scenario === 'baby') {
        const babyCandidates = generateNames(bazi, {
          surname: typeof surname === 'string' ? surname.slice(0, 4) : '',
          gender: (targetGender || genderVal) === 'female' ? 'female' : 'male',
          count: 8,
        });
        return NextResponse.json({
          kind: dossierKind,
          scenario: 'baby',
          candidates: babyCandidates,
          chineseCandidates: babyCandidates,
          favorable: bazi.favorableElements,
        });
      }
      const resolvedGender = (targetGender || genderVal) === 'female' ? 'female' : (targetGender || genderVal) === 'male' ? 'male' : undefined;
      const candidates = evaluateScenarioAtelier(bazi, scenario, resolvedGender);
      return NextResponse.json({ kind: dossierKind, scenario, candidates, favorable: bazi.favorableElements });
    }

    return NextResponse.json({ error: 'Unknown dossier kind' }, { status: 400 });
  } catch (error) {
    console.error('Decisions API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
