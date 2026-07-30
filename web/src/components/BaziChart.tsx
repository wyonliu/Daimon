'use client';

import { BaziResult, DaYunPillar, LiuNianInfo } from '@/lib/bazi/calculator';
import { ShenSha as ShenShaType, KongWang, ChartPattern } from '@/lib/bazi/shensha';
import { ZodiacResult } from '@/lib/astro/zodiac';

interface BaziChartProps {
  bazi: BaziResult;
  zodiac: ZodiacResult;
  locale?: string;
}

const EC: Record<string, string> = {
  '木': '#22c55e', '火': '#ef4444', '土': '#eab308', '金': '#f59e0b', '水': '#3b82f6',
};

const ELEMENT_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水', Air: '風' };
const TEN_GOD_ZH: Record<string, string> = {
  Friend: '比肩', 'Rob Wealth': '劫財', 'Eating God': '食神', 'Hurting Officer': '傷官',
  'Direct Wealth': '正財', 'Indirect Wealth': '偏財', 'Direct Officer': '正官',
  'Seven Killings': '七殺', 'Direct Resource': '正印', 'Indirect Resource': '偏印',
};
const TEN_GOD_NAME_ZH: Record<string, string> = {
  比肩: '比肩', 劫财: '劫財', 食神: '食神', 伤官: '傷官', 正财: '正財', 偏财: '偏財',
  正官: '正官', 七杀: '七殺', 正印: '正印', 偏印: '偏印', 日主: '日主',
};
const traditionalizeTerm = (value: string) => value
  .replaceAll('杨', '楊').replaceAll('钗', '釵').replaceAll('钏', '釧')
  .replaceAll('灯', '燈').replaceAll('头', '頭').replaceAll('蜡', '蠟').replaceAll('长', '長').replaceAll('驿', '驛')
  .replaceAll('贵', '貴').replaceAll('马', '馬').replaceAll('华', '華')
  .replaceAll('运', '運').replaceAll('财', '財').replaceAll('伤', '傷').replaceAll('杀', '殺');
const ANIMAL_ZH: Record<string, string> = {
  Rat: '鼠', Ox: '牛', Tiger: '虎', Rabbit: '兔', Dragon: '龍', Snake: '蛇',
  Horse: '馬', Goat: '羊', Monkey: '猴', Rooster: '雞', Dog: '狗', Pig: '豬',
};
const DAY_MASTER_ZH: Record<string, string> = {
  甲: '甲木如大樹，重視方向、原則與持續成長。優勢是承擔和開創；壓力下需避免過度剛直。',
  乙: '乙木如藤蔓，善於感知環境並柔韌調整。優勢是協調和審美；需避免因迎合而失去邊界。',
  丙: '丙火如太陽，外放、直接，擅長照亮方向。優勢是感染力和行動力；需留意過度消耗。',
  丁: '丁火如燈燭，細膩、專注，善於提供持續溫度。優勢是洞察和表達；需避免情緒內耗。',
  戊: '戊土如高山，穩定、可靠，重視承諾與秩序。優勢是承載和整合；需避免固守既有做法。',
  己: '己土如田園，務實、包容，擅長培育人與事。優勢是照料和落地；需避免替他人承擔過多。',
  庚: '庚金如礦石與刀鋒，果斷、重效率，敢於處理難題。優勢是決斷和改革；需留意表達過硬。',
  辛: '辛金如珠玉與精工，敏銳、精準，對品質和真實有高要求。優勢是審美與判斷；需避免苛求自己。',
  壬: '壬水如江海，視野開闊、流動性強，善於連接資源。優勢是適應和想像；需避免方向過多。',
  癸: '癸水如雨露，內斂、敏感，善於捕捉細微信號。優勢是直覺和滋養；需避免把感受長期壓在心裡。',
};
const PATTERN_ZH: Record<string, string> = {
  建禄格: '建祿格', 羊刃格: '羊刃格', 正官格: '正官格', 七杀格: '七殺格', 正财格: '正財格',
  偏财格: '偏財格', 正印格: '正印格', 偏印格: '偏印格', 食神格: '食神格', 伤官格: '傷官格',
};
const SHENSHA_ZH: Record<string, string> = {
  天乙贵人: '天乙貴人', 文昌: '文昌', 驿马: '驛馬', 桃花: '桃花', 华盖: '華蓋', 羊刃: '羊刃',
  将星: '將星', 天德贵人: '天德貴人', 月德贵人: '月德貴人',
};
const ZODIAC_ZH: Record<string, string> = {
  Aries: '牡羊座', Taurus: '金牛座', Gemini: '雙子座', Cancer: '巨蟹座', Leo: '獅子座', Virgo: '處女座',
  Libra: '天秤座', Scorpio: '天蠍座', Sagittarius: '射手座', Capricorn: '摩羯座', Aquarius: '水瓶座', Pisces: '雙魚座',
};

const stemToElement = (s: string): string => {
  const m: Record<string, string> = { '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水' };
  return m[s] || '';
};

// ==================== Sub Components ====================

function PillarCard({ label, labelCn, pillar, isDayMaster, zh }: {
  label: string; labelCn: string; pillar: BaziResult['year']; isDayMaster?: boolean; zh: boolean;
}) {
  return (
    <div className={`relative rounded-xl p-3 md:p-4 text-center transition-all duration-300 hover:border-opacity-60 ${isDayMaster
      ? 'bg-gradient-to-b from-gold-500/10 to-transparent border border-gold-500/30 hover:shadow-[0_0_20px_rgba(200,169,110,0.1)]'
      : 'bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] hover:border-white/[0.1]'
    }`}>
      {isDayMaster && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void text-[9px] px-3 py-0.5 rounded-full font-semibold tracking-[0.15em] uppercase" style={{ letterSpacing: '0.15em' }}>
          日主
        </div>
      )}

      <div className="text-[10px] text-gray-500 mb-1">{label}</div>
      <div className="text-xs text-gold-500/70 chinese-char mb-3">{labelCn}</div>

      {/* Ten God */}
      <div className="text-[10px] text-gray-400 mb-2 h-4">
        {pillar.tenGodEn !== 'Day Master' ? (
          <span className="px-1.5 py-0.5 rounded bg-white/[0.05]">{zh ? (TEN_GOD_NAME_ZH[pillar.tenGod] || traditionalizeTerm(pillar.tenGod)) : pillar.tenGodEn}</span>
        ) : null}
      </div>

      {/* Stem */}
      <div className="mb-1">
        <span className="text-3xl md:text-4xl font-bold chinese-char leading-none" style={{ color: EC[pillar.stemElement] || '#c8a96e' }}>
          {pillar.stem}
        </span>
      </div>
      <div className="text-[10px] text-gray-500 mb-4">
        {zh ? pillar.stemElement : pillar.stemElementEn} · {pillar.stemPolarity === 'yang' ? (zh ? '陽' : 'Yang') : (zh ? '陰' : 'Yin')}
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-4" />

      {/* Branch */}
      <div className="mb-1">
        <span className="text-3xl md:text-4xl font-bold chinese-char leading-none" style={{ color: EC[pillar.branchElement] || '#c8a96e' }}>
          {pillar.branch}
        </span>
      </div>
      <div className="text-[10px] text-gray-500 mb-3">
        {zh ? pillar.branchElement : pillar.branchElementEn} · {zh ? (ANIMAL_ZH[pillar.animal] || pillar.animalCn) : pillar.animal}
      </div>

      {/* Hidden Stems */}
      <div className="bg-void/50 rounded-lg p-2">
        <div className="text-[9px] text-gray-600 mb-1">藏干</div>
        <div className="flex justify-center gap-1.5">
          {pillar.hiddenStems.map((hs, i) => (
            <div key={i} className="text-center">
              <span className="text-sm chinese-char font-medium" style={{ color: EC[stemToElement(hs)] || '#999' }}>
                {hs}
              </span>
              {pillar.tenGodZhi[i] && (
                <div className="text-[8px] text-gray-600 mt-0.5">{zh ? (TEN_GOD_ZH[pillar.tenGodZhi[i]] || pillar.tenGodZhi[i]) : pillar.tenGodZhi[i]}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Nayin */}
      <div className="mt-2 text-[9px] text-gray-600">
        <span className="chinese-char">{zh ? traditionalizeTerm(pillar.nayin) : pillar.nayin}</span>
      </div>
    </div>
  );
}

function ElementBar({ element, elementEn, percentage, color, emoji, zh }: {
  element: string; elementEn: string; percentage: number; color: string; emoji: string; zh: boolean;
}) {
  return (
    <div className="flex items-center gap-2 md:gap-3">
      <span className="text-base w-6">{emoji}</span>
      <span className="text-xs text-gray-400 w-12 md:w-14">{zh ? element : elementEn}</span>
      <div className="flex-1 bg-white/[0.03] rounded-full h-2.5 overflow-hidden">
        <div
          className="h-full rounded-full element-bar"
          style={{ backgroundColor: color, '--bar-width': `${percentage}%`, opacity: 0.85 } as React.CSSProperties}
        />
      </div>
      <span className="text-xs text-gray-500 w-9 text-right font-mono">{percentage}%</span>
    </div>
  );
}

function DaYunTimeline({ daYun, liuNian }: { daYun: DaYunPillar[]; liuNian: LiuNianInfo[] }) {
  const validDaYun = daYun.filter(d => d.ganZhi);
  if (validDaYun.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* 大运 */}
      <div>
        <h4 className="text-xs text-gray-500 mb-3">大運</h4>
        <div className="flex gap-1 overflow-x-auto pb-2">
          {validDaYun.map((d, i) => (
            <div
              key={i}
              className={`flex-shrink-0 rounded-lg p-2 text-center min-w-[60px] transition-all ${
                d.isCurrent
                  ? 'bg-gold-500/15 border border-gold-500/40 ring-1 ring-gold-500/20'
                  : 'bg-white/[0.02] border border-white/[0.05]'
              }`}
            >
              <div className="flex justify-center gap-0.5 mb-1">
                <span className="text-sm chinese-char font-medium" style={{ color: EC[stemToElement(d.stem)] }}>
                  {d.stem}
                </span>
                <span className="text-sm chinese-char font-medium" style={{ color: EC[stemToElement(d.branch)] || '#999' }}>
                  {d.branch}
                </span>
              </div>
              <div className="text-[9px] text-gray-500">{d.startAge}-{d.endAge}</div>
              <div className="text-[9px] text-gray-600">{d.startYear}</div>
              {d.isCurrent && <div className="text-[8px] text-gold-500 mt-0.5 font-medium">當前</div>}
            </div>
          ))}
        </div>
      </div>

      {/* 流年 */}
      {liuNian.length > 0 && (
        <div>
          <h4 className="text-xs text-gray-500 mb-3">流年</h4>
          <div className="grid grid-cols-5 gap-1.5">
            {liuNian.map((ln) => (
              <div
                key={ln.year}
                className={`rounded-lg p-1.5 text-center transition-all ${
                  ln.isCurrent
                    ? 'bg-gold-500/15 border border-gold-500/40'
                    : 'bg-white/[0.02] border border-white/[0.05]'
                }`}
              >
                <div className="text-xs chinese-char font-medium text-gray-300">{ln.ganZhi}</div>
                <div className="text-[9px] text-gray-500">{ln.year}</div>
                {ln.isCurrent && <div className="text-[8px] text-gold-500 font-medium">今年</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BranchInteractions({ interactions, zh }: { interactions: BaziResult['branchInteractions']; zh: boolean }) {
  if (interactions.length === 0) return null;

  const typeColors = {
    clash: 'text-red-400 bg-red-500/10 border-red-500/20',
    combination: 'text-green-400 bg-green-500/10 border-green-500/20',
    harm: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    punishment: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  };

  return (
    <div className="space-y-2">
      {interactions.map((bi, i) => (
        <div key={i} className={`rounded-lg border p-3 ${typeColors[bi.type]}`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium chinese-char">{bi.branches.join('')}{bi.typeCn}</span>
            <span className="text-[10px] opacity-60">{bi.pillars.join(' – ')}</span>
          </div>
          <p className="text-[11px] opacity-70 leading-relaxed">{zh ? `傳統上視為「${bi.typeCn}」關係，適合觀察相關生活領域中的張力與協作，不代表必然事件。` : bi.description}</p>
        </div>
      ))}
    </div>
  );
}

function ChartPatternCard({ pattern, zh }: { pattern: ChartPattern; zh: boolean }) {
  const qualityColors: Record<string, string> = {
    noble: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    wealth: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    authority: 'text-red-400 bg-red-500/10 border-red-500/20',
    intelligence: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    resource: 'text-green-400 bg-green-500/10 border-green-500/20',
    special: 'text-gold-500 bg-gold-500/10 border-gold-500/20',
  };
  return (
    <div className={`rounded-xl border p-4 ${qualityColors[pattern.quality] || qualityColors.special}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg font-bold chinese-char">{zh ? (PATTERN_ZH[pattern.name] || pattern.name) : pattern.nameEn}</span>
        {!zh && <span className="text-xs opacity-70">{pattern.name}</span>}
      </div>
      <p className="text-[11px] opacity-80 leading-relaxed">{zh ? '依月令得到的流派標籤，不能單獨推出人格、職業或事件；只在校準報告中與其他結構交叉使用。' : 'A school-dependent label derived from the month branch. It cannot independently predict personality, career, or events.'}</p>
    </div>
  );
}

function ShenShaGrid({ stars, zh }: { stars: ShenShaType[]; zh: boolean }) {
  if (stars.length === 0) return null;
  const typeStyles = {
    auspicious: 'bg-green-500/10 border-green-500/20 text-green-400',
    inauspicious: 'bg-red-500/10 border-red-500/20 text-red-400',
    neutral: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
  };
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
      {stars.map((s, i) => (
        <div key={i} className={`rounded-lg border p-3 ${typeStyles[s.type]}`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium chinese-char">{zh ? (SHENSHA_ZH[s.name] || s.name) : s.nameEn}</span>
            {!zh && <span className="text-[10px] opacity-60">{s.name}</span>}
            {s.pillar && <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.05] opacity-50">{zh ? s.pillar.replaceAll('Year', '年柱').replaceAll('Month', '月柱').replaceAll('Day', '日柱').replaceAll('Hour', '時柱').replaceAll(', ', '、') : s.pillar}</span>}
          </div>
          <p className="text-[10px] opacity-70 leading-relaxed line-clamp-2">{zh ? '固定查表標籤，權重低，不用於推斷人格、感情或必然事件。' : 'A low-weight lookup label, not evidence for personality, relationships, or inevitable events.'}</p>
        </div>
      ))}
    </div>
  );
}

function KongWangDisplay({ kongWang }: { kongWang: KongWang }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-gray-500">空亡：</span>
      <div className="flex gap-1.5">
        {kongWang.branches.map((b) => (
          <span key={b} className="text-base chinese-char text-gray-400 px-2 py-0.5 rounded bg-white/[0.03] border border-white/[0.06]">{b}</span>
        ))}
      </div>
      {kongWang.affectedPillars.length > 0 && (
        <span className="text-[10px] text-amber-400/70">
          影響：{kongWang.affectedPillars.join('、')}
        </span>
      )}
    </div>
  );
}

// ==================== Main Component ====================

export default function BaziChart({ bazi, zodiac, locale = 'zh-TW' }: BaziChartProps) {
  const zh = locale === 'zh-TW';
  const strengthColor = { strong: 'text-green-400', weak: 'text-blue-400', balanced: 'text-gold-500' };
  const strengthLabel = zh
    ? { strong: '身旺', weak: '身弱', balanced: '中和' }
    : { strong: 'Strong', weak: 'Weak', balanced: 'Balanced' };
  const favorable = bazi.favorableElements.map((element) => zh ? (ELEMENT_ZH[element] || element) : element);
  const unfavorable = bazi.unfavorableElements.map((element) => zh ? (ELEMENT_ZH[element] || element) : element);
  const strengthSummary = bazi.dayMasterStrength === 'strong'
    ? `依${bazi.hourKnown ? '四柱' : '年月日三柱'}五行權重，Daimon口徑判為身旺，傳統扶抑法會優先觀察${favorable.join('、') || '疏泄與制衡元素'}。這是流派性判讀，不代表現實能力高低。`
    : bazi.dayMasterStrength === 'weak'
      ? `依${bazi.hourKnown ? '四柱' : '年月日三柱'}五行權重，日主能量偏弱。可優先觀察${favorable.join('、') || '支持元素'}帶來的支持方式，不代表現實能力高低。`
      : `依${bazi.hourKnown ? '四柱' : '年月日三柱'}五行權重，日主相對中和。重點是因應具體情境調整，而不是追求單一元素。`;
  const sunZh = ZODIAC_ZH[zodiac.sunSign.name];

  return (
    <div className="space-y-6 fade-in">
      {/* Accuracy Badge */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-0 px-3 py-2 rounded-lg bg-gold-500/[0.04] border border-gold-500/10">
        <svg className="w-4 h-4 text-gold-500/60 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
        <span>規則計算</span>
        <span className="text-gold-500/30">&middot;</span>
        <span>{bazi.hourKnown ? `${bazi.calculation.timeBasis === 'true-solar' ? '真太陽時' : '標準時間'} · ${bazi.calculation.calculatedTime}` : '三柱結果可復現 · 時柱未知'}</span>
        <span className="text-gold-500/30">&middot;</span>
        <span className="text-gold-500/70">可驗證方法論</span>
      </div>

      {/* Header Card */}
      <div className="glass-card rounded-2xl p-5 md:p-7 transition-all duration-300 hover:border-white/[0.12]">
        <div className="flex flex-col sm:flex-row items-start justify-between mb-5 gap-3">
          <div className="flex items-start gap-4">
            <span className="chinese-char text-gradient-gold text-4xl md:text-5xl font-bold leading-none mt-0.5">{bazi.dayMaster.stem}</span>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-100 mb-1">
                {zh ? `${bazi.dayMaster.stem}${bazi.dayMaster.element}` : bazi.dayMaster.elementEn} · {bazi.dayMaster.polarity === 'yang' ? (zh ? '陽' : 'Yang') : (zh ? '陰' : 'Yin')}{zh ? '日主' : ' Day Master'}
              </h2>
              <p className="text-sm text-gray-500">
                {zodiac.sunSign.symbol} {zh ? (sunZh || zodiac.sunSign.name) : zodiac.sunSign.name} · {zh ? (ANIMAL_ZH[bazi.year.animal] || bazi.year.animalCn) : bazi.year.animal}年 · {bazi.birthInfo.lunarCn}
              </p>
            </div>
          </div>
          <div className={`text-sm font-semibold px-3 py-1 rounded-full bg-white/[0.05] ${strengthColor[bazi.dayMasterStrength]}`}>
            {strengthLabel[bazi.dayMasterStrength]}
          </div>
        </div>
        <div className="divider-gold mb-5" />
        <p className="text-sm text-gray-400 leading-relaxed">{zh ? `日主${bazi.dayMaster.stem}${bazi.dayMaster.element}是後續十神映射的計算基準，不等於人格結論。以下旺衰、格局與喜忌採Daimon ${bazi.calculation.methodVersion}口徑，需用你的真實經歷校準。` : `The ${bazi.dayMaster.stem} Day Master is the calculation reference for Ten-God mapping, not a personality verdict. Strength and pattern fields remain school-dependent hypotheses.`}</p>
        {bazi.hourKnown && !bazi.calculation.timeZone && <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[0.06] p-3 text-xs leading-relaxed text-amber-200/80">出生城市未提供，歷史時制、夏令時與真太陽時尚未校驗；時柱及其衍生解讀暫不能視為已鎖定。</p>}
        {bazi.calculation.boundaryWarning && <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[0.06] p-3 text-xs leading-relaxed text-amber-200/80">校正時間距離時辰邊界不超過15分鐘。請先核對出生證明、城市與當年時制，再使用時柱相關解讀。</p>}
      </div>

      {/* Four Pillars */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase" style={{ letterSpacing: '0.12em' }}>{bazi.hourKnown ? '四柱八字' : '三柱排盤'}</h3>
          <span className="text-sm text-gold-500/50 chinese-char">{bazi.hourKnown ? '四柱八字' : '時柱待補'}</span>
        </div>
        <div className="pillars-grid grid grid-cols-4 gap-2 md:gap-3">
          <PillarCard label="年" labelCn="年柱" pillar={bazi.year} zh={zh} />
          <PillarCard label="月" labelCn="月柱" pillar={bazi.month} zh={zh} />
          <PillarCard label="日" labelCn="日柱" pillar={bazi.day} isDayMaster zh={zh} />
          {bazi.hourKnown ? (
            <PillarCard label="時" labelCn="時柱" pillar={bazi.hour} zh={zh} />
          ) : (
            <div className="rounded-xl border border-dashed border-gray-700 bg-white/[0.015] p-3 text-center md:p-4">
              <div className="text-[10px] text-gray-500 mb-1">時</div>
              <div className="text-xs text-gold-500/60 chinese-char mb-5">時柱未知</div>
              <div className="text-3xl text-gray-700 mb-4">？</div>
              <p className="text-[10px] leading-relaxed text-gray-600">未提供出生時辰，不參與五行、地支與AI解讀。</p>
            </div>
          )}
        </div>
      </div>

      {/* Five Elements */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">五行</h3>
          <span className="text-sm text-gold-500/50 chinese-char">五行</span>
        </div>
        <div className="space-y-2.5 mb-5">
          {bazi.fiveElements.map((e) => (
            <ElementBar key={e.element} element={e.element} elementEn={e.elementEn} percentage={e.percentage} color={e.color} emoji={e.emoji} zh={zh} />
          ))}
        </div>

        <div className="border-t border-white/[0.06] pt-4">
          <p className="text-sm text-gray-400 mb-3">{zh ? strengthSummary : bazi.strengthAnalysis}</p>
          <div className="flex flex-wrap gap-2">
            {bazi.favorableElements.map((e) => (
              <span key={e} className="text-xs px-2.5 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                {zh ? '喜' : 'Favorable'} {zh ? (ELEMENT_ZH[e] || e) : e}
              </span>
            ))}
            {bazi.unfavorableElements.map((e) => (
              <span key={e} className="text-xs px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                {zh ? '忌' : 'Challenging'} {zh ? (ELEMENT_ZH[e] || e) : e}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Branch Interactions */}
      {bazi.branchInteractions.length > 0 && (
        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">地支關係</h3>
            <span className="text-sm text-gold-500/50 chinese-char">地支关系</span>
          </div>
          <BranchInteractions interactions={bazi.branchInteractions} zh={zh} />
        </div>
      )}

      {/* Chart Pattern + ShenSha */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">格局</h3>
          <span className="text-sm text-gold-500/50 chinese-char">格局</span>
        </div>
        <ChartPatternCard pattern={bazi.chartPattern} zh={zh} />
      </div>

      {/* Special Stars */}
      {bazi.shenSha.length > 0 && (
        <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">神煞</h3>
              <span className="text-sm text-gold-500/50 chinese-char">神煞</span>
            </div>
            <KongWangDisplay kongWang={bazi.kongWang} />
          </div>
          <ShenShaGrid stars={bazi.shenSha} zh={zh} />
        </div>
      )}

      {/* DaYun + LiuNian */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">大運流年</h3>
          <span className="text-sm text-gold-500/50 chinese-char">大運流年</span>
        </div>
        {bazi.hourKnown && !bazi.calculation.boundaryWarning && Boolean(bazi.calculation.timeZone) ? (
          <DaYunTimeline daYun={bazi.daYun} liuNian={bazi.liuNian} />
        ) : (
          <div className="rounded-xl border border-dashed border-gray-700 bg-white/[0.015] px-4 py-5 text-center">
            <p className="text-sm text-gray-400">出生時間基礎尚未鎖定，暫不把大運與流年作為決策依據。</p>
            <p className="mt-1 text-xs text-gray-600">請補充城市，並核對邊界時間與歷史時制後再查看時間線。</p>
          </div>
        )}
      </div>

      {/* Western Astrology */}
      <div className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-5">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">西方星座語境</h3>
        </div>
        <div className="rounded-xl bg-white/[0.02] p-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{zodiac.sunSign.symbol}</span>
            <span className="text-gold-500 font-semibold">{zh ? '太陽' : 'Sun'} {zh ? (sunZh || zodiac.sunSign.name) : zodiac.sunSign.name}</span>
          </div>
          <p className="mt-2 text-xs text-gray-500 leading-relaxed">{zh ? '目前只保留日期可確定的太陽星座名稱，不用星座人格標籤或近似月亮星座參與主報告。完整西方本命盤需要出生地、精確時間與天文星曆，後續將作為獨立模組。' : 'Only the date-derived Sun-sign label is shown. Personality labels and approximate Moon signs are excluded from the reading; a full natal chart requires location, exact time, and ephemeris data.'}</p>
        </div>
      </div>
    </div>
  );
}
