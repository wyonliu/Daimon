'use client';

import { useState } from 'react';
import { BaziResult } from '@/lib/bazi/calculator';
import { generateVerification } from '@/lib/bazi/verification';
import { useLocale } from '@/components/LocaleProvider';

interface PrecisionProofProps {
  bazi: BaziResult;
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number;
}

const AUDIT_COMPARISONS_EN = [
  {
    title: 'Equation of Time & True Solar Longitude',
    wrong: 'Generic AI chatbots treat 10:00 AM civil clock time identically whether you were born in San Francisco, London, or Taipei—off by up to 75 minutes.',
    right: 'Daimon computes historical IANA civil UTC offset + geographic longitude offset (4 min/deg) + NOAA Equation of Time orbital correction.',
  },
  {
    title: 'Minute-Exact Solar Term Month Boundaries',
    wrong: 'Standard apps switch pillars on Lunar New Year or the 1st of the Gregorian month, misassigning entire Month & Year Pillars near LiChun (Feb 3–5).',
    right: 'Daimon evaluates exact astronomical solar longitude crossings (315° for LiChun, every 15° thereafter) to the minute.',
  },
  {
    title: 'Historical Daylight Saving Time (DST)',
    wrong: 'Ignoring 1940s–1990s summer clock shifts in the US, Europe, Hong Kong, Taiwan, and Mainland China shifts borderline births into the wrong two-hour pillar.',
    right: 'Historical IANA timezone rules unwind civil DST before computing True Solar Time.',
  },
  {
    title: 'Honest Unknown-Hour Three-Pillar Protocol',
    wrong: 'Defaulting missing birth times to 12:00 Noon silently fabricates 25% of the BaZi chart and invents a false Western Ascendant.',
    right: 'When birth hour is unknown, Daimon locks strictly to 3-Pillar (6-character) truth and flags hour-sensitive claims transparently.',
  },
];

export default function PrecisionProof({ bazi, year, month, day, hour, minute }: PrecisionProofProps) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const verification = generateVerification(bazi, year, month, day, hour, minute);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const Links = zh
    ? [
        { name: 'NOAA 太陽均時差天文公式', url: 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF', note: 'Equation of Time 與真太陽時物理推導' },
        { name: '香港天文台 · 視太陽時與標準時', url: 'https://www.hko.gov.hk/tc/gts/time/item_list.htm', note: '曆法與經度時差權威定義' },
        { name: 'lunar-javascript 曆法開源核驗', url: 'https://github.com/6tail/lunar-javascript', note: '二十四節氣交節與干支萬年曆底層交叉比對' },
      ]
    : [
        { name: 'NOAA Solar Equation of Time', url: 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF', note: 'Astronomical Equation of Time & True Solar Time derivation' },
        { name: 'Jean Meeus · Astronomical Algorithms', url: 'https://www.willbell.com/math/mc1.htm', note: '11-body planetary longitude & Placidus house mathematics' },
        { name: '6tail Lunar Astronomical Calendar', url: 'https://github.com/6tail/lunar-javascript', note: 'Independent 24-Solar-Term & Sexagenary cycle reference' },
      ];

  return (
    <div className="space-y-6 fade-in pb-10">
      {/* Header Seal */}
      <section className="pillar-card p-6 text-center glow-gold-soft">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-gold-500/45 bg-gold-500/10 mb-4 text-gold-300 font-serif text-xl">
          證
        </div>
        <p className="text-[10px] tracking-[0.24em] uppercase text-gold-400/80 mb-1.5">
          {zh ? '零幻覺確定性曆法底座' : 'ZERO-HALLUCINATION ASTRONOMICAL ENGINE'}
        </p>
        <h2 className="font-serif text-2xl text-paper-100 mb-2">
          {zh ? '真太陽時與星曆計算核驗單' : 'True Solar & Ephemeris Audit'}
        </h2>
        <p className="text-xs text-paper-300/70 leading-relaxed max-w-md mx-auto">
          {zh
            ? '所有干支、節氣交節與西盤行星度數均由確定性數學公式在毫秒內算出，絕不由大模型瞎猜排盤。'
            : 'Every stem, solar-term crossing, and planetary degree is computed deterministically by astronomical equations—never guessed by an LLM.'}
        </p>
      </section>

      {/* Exact Calibration Telemetry */}
      <section className="pillar-card p-5">
        <h3 className="text-xs tracking-[0.18em] uppercase text-gold-300 font-medium mb-3">
          {zh ? '本次排盤時間校準參數' : 'Active Calibration Telemetry'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span className="text-paper-300/60">{zh ? '輸入鐘錶時間' : 'Recorded Clock Time'}</span>
            <span className="font-mono text-paper-100">
              {hour === null ? (zh ? '未提供（三柱模式）' : 'Unknown (3-Pillar Mode)') : bazi.calculation.inputClockTime}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span className="text-paper-300/60">{zh ? '實際入盤時間' : 'Calibrated Chart Time'}</span>
            <span className="font-mono text-gold-300">
              {hour === null ? (zh ? '僅年月日時前三柱' : '6-Character Core Only') : bazi.calculation.calculatedTime}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span className="text-paper-300/60">{zh ? '校準模式' : 'Time Convention'}</span>
            <span className="text-paper-100">
              {bazi.calculation.timeBasis === 'true-solar'
                ? (zh ? '經緯度真太陽時 + 均時差' : 'True Solar + Equation of Time')
                : (zh ? '出生地標準時' : 'Local Standard Time')}
            </span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span className="text-paper-300/60">{zh ? '總時差修正' : 'Net Solar Offset'}</span>
            <span className="font-mono text-paper-100">
              {bazi.calculation.totalCorrectionMinutes > 0 ? '+' : ''}
              {bazi.calculation.totalCorrectionMinutes} {zh ? '分鐘' : 'min'}
            </span>
          </div>
          {bazi.calculation.timeZone && (
            <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
              <span className="text-paper-300/60">{zh ? 'IANA 歷史時區' : 'IANA Historical Zone'}</span>
              <span className="font-mono text-paper-100">{bazi.calculation.timeZone}</span>
            </div>
          )}
          <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
            <span className="text-paper-300/60">{zh ? '子時換日規則' : 'Midnight Day-Pillar Rule'}</span>
            <span className="text-paper-100">
              {bazi.calculation.dayBoundarySect === 1
                ? (zh ? '早晚子時（23:00 交日）' : 'Early/Late Zi (23:00 rollover)')
                : (zh ? '子正換日（00:00 交日）' : 'Civil Midnight (00:00 rollover)')}
            </span>
          </div>
        </div>

        {bazi.calculation.boundaryWarning && (
          <div className="mt-3.5 rounded-xl border border-gold-500/35 bg-gold-500/[0.08] p-3 text-xs text-gold-200 leading-relaxed">
            {zh
              ? '時辰交界敏感提示：校準後時間距時辰切換邊界不足 15 分鐘。若出生證明記錄存在幾分鐘誤差，時柱可能相鄰切換，建議結合過往流年盲測交叉印證。'
              : 'Boundary Sensitivity Alert: Your solar-calibrated birth time sits within 15 minutes of a two-hour pillar shift. Use the Past-Year Blind Test to confirm borderline hour resonance.'}
          </div>
        )}
      </section>

      {/* Why LLM Astrology Fails vs Daimon Deterministic Core */}
      <section className="space-y-2.5">
        <h3 className="text-xs tracking-[0.18em] uppercase text-gold-300 font-medium px-1">
          {zh ? '普通 AI 算命幻覺 vs Daimon 確定性引擎' : 'Why Chatbots Hallucinate vs. Daimon Math'}
        </h3>

        {(zh
          ? verification.llmFailPoints.slice(0, 4).map((p) => ({
              title: p.category,
              wrong: p.whatLLMsGetWrong,
              right: `${p.correctMethod}（本盤實算：${p.ourResult}）`,
            }))
          : AUDIT_COMPARISONS_EN
        ).map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.title} className="pillar-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full min-h-[48px] px-4 py-3.5 flex items-center justify-between text-left press-effect"
              >
                <span className="text-sm font-medium text-paper-100 pr-3">{item.title}</span>
                <span className="text-gold-400 text-xs">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 space-y-2.5 text-xs border-t border-white/[0.06] pt-3">
                  <div className="rounded-xl bg-red-950/25 border border-red-400/20 p-3 text-red-200/85 leading-relaxed">
                    <span className="uppercase tracking-wider text-[10px] text-red-300 block mb-1">
                      {zh ? '✕ 普通大模型常見幻覺' : '✕ Generic Chatbot Failure'}
                    </span>
                    {item.wrong}
                  </div>
                  <div className="rounded-xl bg-gold-500/[0.07] border border-gold-500/25 p-3 text-paper-200 leading-relaxed">
                    <span className="uppercase tracking-wider text-[10px] text-gold-300 block mb-1">
                      {zh ? '◆ Daimon 確定性校準' : '◆ Daimon Deterministic Proof'}
                    </span>
                    {item.right}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Independent Astronomical Cross-Check */}
      <section className="pillar-card p-5">
        <h4 className="text-xs tracking-[0.18em] uppercase text-gold-300 font-medium mb-2">
          {zh ? '獨立權威天文來源交叉核驗' : 'Independent Astronomical References'}
        </h4>
        <div className="space-y-2 mt-3">
          {Links.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-gold-500/35 transition-all press-effect"
            >
              <div>
                <span className="text-xs font-medium text-paper-100 block">{link.name}</span>
                <span className="text-[11px] text-paper-300/55">{link.note}</span>
              </div>
              <span className="text-gold-400 text-xs">↗</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
