'use client';

import { useState, useMemo } from 'react';
import { BaziResult, DaYunPillar, LiuNianInfo } from '@/lib/bazi/calculator';
import { ShenSha as ShenShaType, KongWang, ChartPattern } from '@/lib/bazi/shensha';
import { ZodiacResult } from '@/lib/astro/zodiac';
import { EvidenceGraph } from '@/lib/synthesis/evidence-graph';
import PastBlindTestDeck, { StoredBlindVerdict } from './PastBlindTestDeck';
import { generateEditorialWhisper } from '@/lib/bazi/oracle-whispers';

interface BaziChartProps {
  bazi: BaziResult;
  zodiac: ZodiacResult;
  evidenceGraph?: EvidenceGraph | null;
  locale?: string;
  uncutMode?: boolean;
  onBlindVerdictsChanged?: (verdicts: StoredBlindVerdict[]) => void;
  onInspectYear?: (prompt: string) => void;
}

const EC: Record<string, string> = {
  '木': '#6E9E75', '火': '#C96A5B', '土': '#B9935A', '金': '#D4C5A9', '水': '#5B84B1',
  Wood: '#6E9E75', Fire: '#C96A5B', Earth: '#B9935A', Metal: '#D4C5A9', Water: '#5B84B1',
};

const ELEMENT_ZH: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水', Air: '風' };
const TEN_GOD_NAME_ZH: Record<string, string> = {
  比肩: '比肩', 劫财: '劫財', 食神: '食神', 伤官: '傷官', 正财: '正財', 偏财: '偏財',
  正官: '正官', 七杀: '七殺', 正印: '正印', 偏印: '偏印', 日主: '日主',
};
const ANIMAL_ZH: Record<string, string> = {
  Rat: '鼠', Ox: '牛', Tiger: '虎', Rabbit: '兔', Dragon: '龍', Snake: '蛇',
  Horse: '馬', Goat: '羊', Monkey: '猴', Rooster: '雞', Dog: '狗', Pig: '豬',
};
const JIE_EN: Record<string, string> = {
  '立春': 'Lichun', '惊蛰': 'Jingzhe', '驚蟄': 'Jingzhe', '清明': 'Qingming',
  '立夏': 'Lixia', '芒种': 'Mangzhong', '芒種': 'Mangzhong', '小暑': 'Xiaoshu',
  '立秋': 'Liqiu', '白露': 'Bailu', '寒露': 'Hanlu',
  '立冬': 'Lidong', '大雪': 'Daxue', '小寒': 'Xiaohan',
};
const ZODIAC_ZH: Record<string, string> = {
  Aries: '牡羊座', Taurus: '金牛座', Gemini: '雙子座', Cancer: '巨蟹座', Leo: '獅子座', Virgo: '處女座',
  Libra: '天秤座', Scorpio: '天蠍座', Sagittarius: '射手座', Capricorn: '摩羯座', Aquarius: '水瓶座', Pisces: '雙魚座',
};

const stemToElement = (s: string): string => {
  const m: Record<string, string> = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
    '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
  };
  return m[s] || '';
};

const traditionalize = (v: string) => v
  .replaceAll('杨', '楊').replaceAll('钗', '釵').replaceAll('钏', '釧')
  .replaceAll('灯', '燈').replaceAll('头', '頭').replaceAll('蜡', '蠟')
  .replaceAll('长', '長').replaceAll('驿', '驛').replaceAll('贵', '貴')
  .replaceAll('马', '馬').replaceAll('华', '華').replaceAll('运', '運')
  .replaceAll('财', '財').replaceAll('伤', '傷').replaceAll('杀', '殺')
  .replaceAll('冲', '沖');

const PHASE_BADGE: Record<string, { zh: string; en: string; cls: string }> = {
  surge: { zh: '主升出擊期', en: 'Strike Window', cls: 'bg-gold-500/15 text-gold-400 border-gold-500/35' },
  build: { zh: '複利築底期', en: 'Build Window', cls: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25' },
  pivot: { zh: '結構換道期', en: 'Pivot Window', cls: 'bg-amber-500/10 text-amber-300 border-amber-500/25' },
  conserve: { zh: '蟄伏蓄能期', en: 'Conserve Window', cls: 'bg-sky-500/10 text-sky-300 border-sky-500/25' },
};

// ==================== Interactive 10-Year Luck × Annual Scrubber ====================

function InteractiveCycleTimeline({
  daYun,
  annualTimeline,
  zh,
  onInspectYear,
}: {
  daYun: DaYunPillar[];
  annualTimeline: LiuNianInfo[];
  zh: boolean;
  onInspectYear?: (prompt: string) => void;
}) {
  const validDecades = useMemo(() => daYun.filter((d) => d.ganZhi), [daYun]);
  const currentYear = new Date().getFullYear();

  const defaultYearIdx = useMemo(() => {
    const idx = annualTimeline.findIndex((y) => y.year === currentYear);
    return idx >= 0 ? idx : Math.min(20, Math.max(0, annualTimeline.length - 1));
  }, [annualTimeline, currentYear]);

  const [selectedYearIdx, setSelectedYearIdx] = useState<number>(defaultYearIdx);
  const selectedYear = annualTimeline[selectedYearIdx] || null;

  if (validDecades.length === 0 || annualTimeline.length === 0) return null;

  const activeDecade = validDecades.find(
    (d) => selectedYear && selectedYear.year >= d.startYear && selectedYear.year <= d.endYear,
  ) || validDecades.find((d) => d.isCurrent) || validDecades[0];

  const decadeYears = annualTimeline.filter(
    (y) => y.year >= activeDecade.startYear && y.year <= activeDecade.endYear,
  );

  const isPastYear = selectedYear ? selectedYear.year < currentYear : false;
  const isThisYear = selectedYear ? selectedYear.year === currentYear : false;
  const badge = selectedYear ? PHASE_BADGE[selectedYear.momentum] || PHASE_BADGE.build : PHASE_BADGE.build;

  return (
    <div className="glass-card rounded-2xl p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/70 block mb-1">
            {zh ? '十年大運 × 流年驗證時間軸' : '10-YEAR DECADE × ANNUAL TIMING SCRUBBER'}
          </span>
          <h3 className="font-display text-lg font-semibold text-paper-100">
            {zh ? '滑動回看過往應驗 · 鎖定未來進退窗口' : 'Verify Past Turning Points · Lock Future Windows'}
          </h3>
        </div>
        {selectedYear && (
          <span className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${badge.cls}`}>
            {zh ? badge.zh : badge.en} · {selectedYear.score}
          </span>
        )}
      </div>

      {/* Decade Selector Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 tabs-scroll">
        {validDecades.map((d) => {
          const isSelected = d.ganZhi === activeDecade.ganZhi && d.startYear === activeDecade.startYear;
          return (
            <button
              key={`${d.ganZhi}-${d.startYear}`}
              type="button"
              onClick={() => {
                const targetIdx = annualTimeline.findIndex((y) => y.year === (d.isCurrent ? currentYear : d.startYear));
                if (targetIdx >= 0) setSelectedYearIdx(targetIdx);
              }}
              className={`flex-shrink-0 rounded-xl px-3.5 py-2.5 text-left border transition-all press-effect min-w-[104px] ${
                isSelected
                  ? 'bg-gold-500/14 border-gold-500/45 shadow-[0_0_20px_rgba(201,169,110,0.12)]'
                  : 'bg-white/[0.02] border-white/[0.06] hover:border-gold-500/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-base font-bold chinese-char text-paper-100">{d.ganZhi}</span>
                {d.isCurrent && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-400">
                    {zh ? '當下' : 'NOW'}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-gold-500/80 truncate">
                {zh ? d.themeZh : d.themeEn}
              </div>
              <div className="text-[10px] text-paper-300/50 font-mono mt-0.5">
                {d.startYear}–{d.endYear} ({d.startAge}–{d.endAge}{zh ? '歲' : 'y'})
              </div>
            </button>
          );
        })}
      </div>

      {/* Annual Bar Sparkline within Active Decade */}
      <div className="rounded-xl bg-void/60 border border-white/[0.05] p-4">
        <div className="flex items-center justify-between text-[11px] text-paper-300/60 mb-3">
          <span>
            {zh
              ? `${activeDecade.ganZhi}大運（${activeDecade.startYear}–${activeDecade.endYear}）· 十二長生「${traditionalize(activeDecade.changSheng)}」`
              : `${activeDecade.ganZhi} Decade (${activeDecade.startYear}–${activeDecade.endYear}) · ${activeDecade.themeEn}`}
          </span>
          <span className="font-mono text-gold-500/80">{zh ? '大運底盤' : 'Decade Base'} {activeDecade.score}</span>
        </div>

        <div className="grid grid-cols-10 gap-1.5 items-end h-28 pt-2">
          {decadeYears.map((ln) => {
            const active = selectedYear?.year === ln.year;
            const barColor =
              ln.momentum === 'surge'
                ? 'bg-gradient-to-t from-gold-700 to-gold-400'
                : ln.momentum === 'build'
                  ? 'bg-gradient-to-t from-emerald-800/80 to-emerald-400/80'
                  : ln.momentum === 'pivot'
                    ? 'bg-gradient-to-t from-amber-800/80 to-amber-400/80'
                    : 'bg-gradient-to-t from-slate-700 to-slate-400/70';

            return (
              <button
                key={ln.year}
                type="button"
                onClick={() => {
                  const idx = annualTimeline.findIndex((y) => y.year === ln.year);
                  if (idx >= 0) setSelectedYearIdx(idx);
                }}
                className="group flex flex-col items-center justify-end h-full focus:outline-none"
              >
                <div className="w-full flex items-end justify-center flex-1">
                  <div
                    className={`w-full max-w-[20px] rounded-t-md transition-all duration-300 ${barColor} ${
                      active ? 'ring-2 ring-gold-300 opacity-100 scale-y-105' : 'opacity-65 group-hover:opacity-90'
                    }`}
                    style={{ height: `${Math.max(20, ln.score)}%` }}
                  />
                </div>
                <span className={`text-[9px] font-mono mt-1.5 ${
                  active ? 'text-gold-400 font-bold' : ln.year === currentYear ? 'text-paper-100' : 'text-paper-300/45'
                }`}>
                  {String(ln.year).slice(2)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Continuous Scrubber Slider across entire 80-year span */}
        <div className="mt-4 pt-3 border-t border-white/[0.05]">
          <div className="flex items-center justify-between text-[10px] text-paper-300/50 mb-1.5">
            <span>{annualTimeline[0]?.year}</span>
            <span className="text-gold-500/80">
              {zh ? '左右拖拽滑塊檢驗任意年份' : 'Drag slider across your 80-year arc'}
            </span>
            <span>{annualTimeline[annualTimeline.length - 1]?.year}</span>
          </div>
          <input
            type="range"
            min={0}
            max={annualTimeline.length - 1}
            value={selectedYearIdx}
            onChange={(e) => setSelectedYearIdx(Number(e.target.value))}
            aria-label={zh ? '流年時間軸滑塊' : 'Annual timeline slider'}
            className="w-full accent-[#C9A96E] cursor-pointer h-1.5 bg-white/10 rounded-lg"
          />
        </div>
      </div>

      {/* Selected Year Insight & Verification Card */}
      {selectedYear && (
        <div className="rounded-xl border border-gold-500/25 bg-gold-500/[0.04] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-bold font-mono text-gold-400">{selectedYear.year}</span>
              <span className="text-lg chinese-char text-paper-100">{selectedYear.ganZhi}</span>
              <span className="text-xs text-paper-300/60">
                ({selectedYear.age}{zh ? '歲 · ' : ' yrs · '}
                {zh ? (TEN_GOD_NAME_ZH[selectedYear.tenGod] || selectedYear.tenGod) : selectedYear.tenGodEn})
              </span>
              {isThisYear && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-500 text-void font-semibold">
                  {zh ? '今年座標' : 'CURRENT YEAR'}
                </span>
              )}
            </div>
            <span className="text-xs font-mono text-gold-500/80">
              {zh ? '流年勢能' : 'Momentum'} {selectedYear.score}/100
            </span>
          </div>

          <p className="text-sm font-medium text-paper-100">
            {zh ? selectedYear.headlineZh : selectedYear.headlineEn}
          </p>
          <p className="text-xs text-paper-200/80 leading-relaxed">
            {zh ? selectedYear.actionWindowZh : selectedYear.actionWindowEn}
          </p>

          {isPastYear && (
            <div className="mt-2 pt-2.5 border-t border-gold-500/15 flex items-start gap-2 text-xs text-gold-300/90">
              <span className="text-gold-500 font-serif mt-0.5">◈</span>
              <span>{zh ? selectedYear.verificationCueZh : selectedYear.verificationCueEn}</span>
            </div>
          )}
          {onInspectYear && (
            <button
              type="button"
              onClick={() => {
                navigator.vibrate?.(10);
                const q = zh
                  ? `請針對我 ${selectedYear.year} 年（${selectedYear.ganZhi}流年，${selectedYear.age}歲，勢能 ${selectedYear.score}/100）深扒：這一年我最核心的機會窗口、暗藏雷區與具體進退劇本是什麼？`
                  : `Deep-dive my ${selectedYear.year} annual window (age ${selectedYear.age}, momentum ${selectedYear.score}/100, ${selectedYear.tenGodEn}): what is my highest-leverage move and the exact trap to avoid in ${selectedYear.year}?`;
                onInspectYear(q);
              }}
              className="mt-3 w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-gold-500/40 bg-gold-500/[0.10] hover:bg-gold-500/[0.18] text-xs font-medium text-gold-200 flex items-center justify-between press-effect"
            >
              <span>{zh ? `✦ 讓守護靈深扒 ${selectedYear.year} 流年攻守劇本` : `✦ Ask Daimon to Unpack ${selectedYear.year} in Depth`}</span>
              <span>→</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==================== Honest 3-Pillar 12-Shichen Calibrator ====================

function UnknownHourCalibrator({
  analysis,
  zh,
}: {
  analysis: NonNullable<BaziResult['unknownHourAnalysis']>;
  zh: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const matchedBranches = useMemo(() => {
    const scores: Record<string, number> = {};
    for (const q of analysis.calibrationQuestions) {
      const choiceIdx = answers[q.id];
      if (choiceIdx === undefined) continue;
      const opt = q.options[choiceIdx];
      if (!opt) continue;
      for (const b of opt.favoredBranches) {
        scores[b] = (scores[b] || 0) + 1;
      }
    }
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0) return [];
    const topScore = entries[0][1];
    return entries.filter(([, s]) => s === topScore).map(([b]) => b).slice(0, 3);
  }, [answers, analysis.calibrationQuestions]);

  return (
    <div className="glass-card rounded-2xl p-5 md:p-6 border border-gold-500/25 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 block mb-1">
            {zh ? '誠實三柱六字模式 · 拒絕偽造正午時柱' : 'HONEST 3-PILLAR MODE · ZERO FABRICATED NOON'}
          </span>
          <h3 className="font-display text-lg font-semibold text-paper-100">
            {zh ? '時辰未知敏感度審計與行為反推' : 'Birth-Hour Sensitivity & Behavioral Calibration'}
          </h3>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-gold-500/12 border border-gold-500/30 text-gold-400 font-mono">
          {zh ? `全天穩定度 ${analysis.stabilityScore}%` : `${analysis.stabilityScore}% 12-Hour Stability`}
        </span>
      </div>

      {/* Invariant vs Sensitive */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3.5 space-y-2">
          <div className="text-xs font-semibold text-emerald-300">
            {zh ? '100% 鎖定不變的命盤底座' : '100% Locked Across All 12 Hours'}
          </div>
          <ul className="space-y-1.5">
            {(zh ? analysis.invariantTruthsZh : analysis.invariantTruthsEn).map((line, idx) => (
              <li key={idx} className="text-xs text-paper-200/80 leading-relaxed flex gap-2">
                <span className="text-emerald-400 flex-shrink-0">◈</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3.5 space-y-2">
          <div className="text-xs font-semibold text-amber-300">
            {zh ? '受出生時辰影響的變動軸' : 'Sensitive to Exact Birth Hour'}
          </div>
          <ul className="space-y-1.5">
            {(zh ? analysis.sensitiveAxesZh : analysis.sensitiveAxesEn).map((line, idx) => (
              <li key={idx} className="text-xs text-paper-200/80 leading-relaxed flex gap-2">
                <span className="text-amber-400 flex-shrink-0">△</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3 Behavioral Questions to Narrow Candidate Shichens */}
      <div className="space-y-3 pt-1">
        <div className="text-xs text-gold-500/85 font-medium">
          {zh ? '三道真實反應題（輔助縮小候選時辰範圍）：' : '3 Behavioral Cues to Narrow Your Candidate Birth Window:'}
        </div>
        {analysis.calibrationQuestions.map((q) => (
          <div key={q.id} className="rounded-xl bg-void/60 border border-white/[0.05] p-3.5 space-y-2">
            <p className="text-xs text-paper-100 font-medium">{zh ? q.questionZh : q.questionEn}</p>
            <div className="grid gap-1.5">
              {q.options.map((opt, idx) => {
                const chosen = answers[q.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                    className={`text-left text-xs px-3 py-2 rounded-lg border transition-all ${
                      chosen
                        ? 'bg-gold-500/15 border-gold-500/45 text-gold-300'
                        : 'bg-white/[0.02] border-white/[0.06] text-paper-300/75 hover:border-white/15'
                    }`}
                  >
                    {zh ? opt.labelZh : opt.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {matchedBranches.length > 0 && (
        <div className="rounded-xl bg-gold-500/10 border border-gold-500/30 p-4 space-y-2">
          <div className="text-xs font-semibold text-gold-400">
            {zh ? '高吻合候選時辰（可向家人核實出生記憶）：' : 'Top Resonance Birth-Hour Candidates:'}
          </div>
          <div className="grid sm:grid-cols-3 gap-2">
            {analysis.shichenCandidates
              .filter((c) => matchedBranches.includes(c.branch))
              .map((c) => (
                <div key={c.branch} className="rounded-lg bg-void/70 border border-gold-500/20 p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold chinese-char text-gold-300">{c.hourGanZhi} ({c.nameZh})</span>
                    <span className="text-[10px] font-mono text-paper-300/60">{c.spanLabel}</span>
                  </div>
                  <p className="text-[11px] text-paper-200/75 mt-1 leading-snug">
                    {zh ? c.traitHintZh : c.traitHintEn}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== Master Draft Subcomponents ====================

function PillarCard({ label, labelCn, pillar, isDayMaster, zh }: {
  label: string; labelCn: string; pillar: BaziResult['year']; isDayMaster?: boolean; zh: boolean;
}) {
  return (
    <div className={`relative min-w-0 overflow-hidden rounded-xl p-2.5 md:p-4 text-center transition-all duration-300 ${
      isDayMaster
        ? 'bg-gradient-to-b from-gold-500/12 to-transparent border border-gold-500/35'
        : 'bg-white/[0.025] border border-white/[0.07]'
    }`}>
      {isDayMaster && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void text-[9px] px-2.5 py-0.5 rounded-full font-semibold tracking-[0.14em] uppercase">
          {zh ? '日主' : 'CORE'}
        </div>
      )}

      <div className="text-[10px] text-paper-300/50 mb-0.5">{label}</div>
      <div className="text-xs text-gold-500/75 chinese-char mb-2">{labelCn}</div>

      <div className="text-[9px] text-paper-200/85 mb-2.5 min-h-[24px] flex items-center justify-center">
        {pillar.tenGodEn !== 'Day Master' ? (
          <span className="px-1.5 py-0.5 rounded bg-white/[0.05] leading-tight line-clamp-2 max-w-full">
            {zh ? (TEN_GOD_NAME_ZH[pillar.tenGod] || traditionalize(pillar.tenGod)) : pillar.tenGodEn}
          </span>
        ) : (
          <span className="text-[9px] text-gold-400/80">{zh ? '本命' : 'Day Core'}</span>
        )}
      </div>

      <div className="mb-1">
        <span className="text-3xl md:text-4xl font-bold chinese-char leading-none" style={{ color: EC[pillar.stemElement] || '#C9A96E' }}>
          {pillar.stem}
        </span>
      </div>
      <div className="text-[10px] text-paper-300/55 mb-3">
        {zh ? pillar.stemElement : pillar.stemElementEn} · {pillar.stemPolarity === 'yang' ? (zh ? '陽' : 'Yang') : (zh ? '陰' : 'Yin')}
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-3" />

      <div className="mb-1">
        <span className="text-3xl md:text-4xl font-bold chinese-char leading-none" style={{ color: EC[pillar.branchElement] || '#C9A96E' }}>
          {pillar.branch}
        </span>
      </div>
      <div className="text-[10px] text-paper-300/55 mb-2.5">
        {zh ? pillar.branchElement : pillar.branchElementEn} · {zh ? (ANIMAL_ZH[pillar.animal] || pillar.animalCn) : pillar.animal}
      </div>

      {/* Hidden Stems + Weights */}
      <div className="bg-void/60 rounded-lg p-2 mb-2">
        <div className="text-[9px] text-paper-300/45 mb-1">{zh ? '藏干權重' : 'Hidden Roots'}</div>
        <div className="flex justify-center gap-1.5">
          {pillar.hiddenStems.map((hs, i) => (
            <div key={i} className="text-center">
              <span className="text-xs chinese-char font-semibold" style={{ color: EC[stemToElement(hs)] || '#999' }}>
                {hs}
              </span>
              <div className="text-[8px] text-paper-300/45 font-mono">
                {Math.round((pillar.hiddenStemWeights?.[i] ?? 0.3) * 100)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 12 Life Stage + Nayin */}
      <div className="flex flex-col items-center gap-0.5 text-[9px] text-paper-300/60 leading-tight px-0.5">
        <span className="text-gold-400/80 truncate max-w-full">{zh ? traditionalize(pillar.changSheng) : pillar.changShengEn}</span>
        <span className="w-full truncate block">{zh ? traditionalize(pillar.nayin) : pillar.nayinEn}</span>
      </div>
    </div>
  );
}

// ==================== Main Component ====================

export default function BaziChart({ bazi, zodiac, evidenceGraph, locale = 'zh-TW', uncutMode = false, onBlindVerdictsChanged, onInspectYear }: BaziChartProps) {
  const zh = locale === 'zh-TW';
  const [showMasterDraft, setShowMasterDraft] = useState(false);
  const editorial = useMemo(() => generateEditorialWhisper(bazi, bazi.month.tenGod), [bazi]);

  const sunZh = ZODIAC_ZH[zodiac.sunSign.name] || zodiac.sunSign.name;
  const moonZh = zodiac.moonSign ? (ZODIAC_ZH[zodiac.moonSign.name] || zodiac.moonSign.name) : '';
  const ascZh = zodiac.ascendant ? (ZODIAC_ZH[zodiac.ascendant.sign] || zodiac.ascendant.sign) : '';

  const postureLabel: Record<string, { zh: string; en: string }> = {
    'strike': { zh: '破局出擊窗口', en: 'Strike & Expand' },
    'compound': { zh: '深耕複利窗口', en: 'Compound & Build' },
    'build-depth': { zh: '深耕複利窗口', en: 'Compound & Build' },
    'restructure': { zh: '結構換道窗口', en: 'Restructure & Pivot' },
    'renegotiate': { zh: '結構重談窗口', en: 'Renegotiate Terms' },
    'conserve': { zh: '收斂護城河窗口', en: 'Conserve & Fortify' },
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Precision Provenance Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-paper-300/65 px-3.5 py-2.5 rounded-xl bg-gold-500/[0.04] border border-gold-500/15">
        <div className="flex items-center gap-2">
          <span className="text-gold-500">◈</span>
          <span>
            {bazi.hourKnown
              ? `${bazi.calculation.timeBasis === 'true-solar' ? (zh ? '真太陽時精密校準' : 'True Solar Calibrated') : (zh ? '標準鐘錶時' : 'Standard Clock')} · ${bazi.calculation.calculatedTime}`
              : (zh ? '誠實三柱六字模式（時辰未知）' : 'Honest 3-Pillar Mode (Birth Hour Open)')}
          </span>
        </div>
        <span className="font-mono text-[10px] text-gold-500/80">
          {zh ? `交節：${bazi.solarTermAudit.prevJieName}後` : `Solar Term: ${JIE_EN[bazi.solarTermAudit.prevJieName] || bazi.solarTermAudit.prevJieName}`} · {zodiac.ephemeris.precisionMode === 'full-ephemeris' ? (zh ? 'Meeus 精密星曆' : 'Meeus Full Ephemeris') : (zh ? '正午黃道星曆' : 'Noon Ecliptic')}
        </span>
      </div>

      {/* LAYER 1: Soul Prism Hero (Jargon-Free Identity + East × West Trinity) */}
      <div className="glass-card rounded-2xl p-6 md:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center flex-shrink-0">
              <span className="chinese-char text-gradient-gold text-3xl font-bold">{bazi.dayMaster.stem}</span>
            </div>
            <div>
              <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 block mb-1">
                {zh ? bazi.soulPrism.guardianTitleZh : bazi.soulPrism.guardianTitleEn}
              </span>
              <h2 className="font-display text-xl md:text-2xl font-bold text-paper-100">
                {zh
                  ? `${bazi.dayMaster.stem}${bazi.dayMaster.element}本命 × 太陽${sunZh}${moonZh ? ` · 月亮${moonZh}` : ''}${ascZh ? ` · 上升${ascZh}` : ''}`
                  : `${bazi.dayMaster.elementEn} Core × ${zodiac.sunSign.name} Sun${zodiac.moonSign ? ` · ${zodiac.moonSign.name} Moon` : ''}${zodiac.ascendant ? ` · ${zodiac.ascendant.sign} Rising` : ''}`}
              </h2>
              <p className="text-xs text-paper-300/65 mt-1">
                {zh ? bazi.dayMaster.description : bazi.dayMaster.descriptionEn}
              </p>
            </div>
          </div>

          {evidenceGraph && (
            <div className="self-start px-3 py-1.5 rounded-full bg-gold-500/12 border border-gold-500/30 text-xs text-gold-400 font-medium whitespace-nowrap">
              {zh
                ? postureLabel[evidenceGraph.timing.posture]?.zh || '當下氣機'
                : postureLabel[evidenceGraph.timing.posture]?.en || 'Current Posture'}
              {' · '}
              <span className="font-mono">{evidenceGraph.timing.momentumScore}</span>
            </div>
          )}
        </div>

        {/* Daylight Aura vs 2 AM Inner Truth */}
        <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-4">
            <div className="text-[10px] tracking-[0.18em] uppercase text-gold-500/75 mb-1.5">
              {zh ? '白晝外顯氣場 · DAYLIGHT PERSONA' : 'DAYLIGHT AURA · HOW THE WORLD READS YOU'}
            </div>
            <p className="text-xs sm:text-sm text-paper-100/90 leading-relaxed">
              {zh ? bazi.soulPrism.daylightAuraZh : bazi.soulPrism.daylightAuraEn}
            </p>
          </div>

          <div className="rounded-xl bg-void/70 border border-gold-500/20 p-4">
            <div className="text-[10px] tracking-[0.18em] uppercase text-gold-400 mb-1.5">
              {zh ? '凌晨兩點暗面稜鏡 · 2 AM INNER TRUTH' : '2 AM SHADOW · BEHIND CLOSED DOORS'}
            </div>
            <p className="text-xs sm:text-sm text-paper-100/90 leading-relaxed">
              {zh ? bazi.soulPrism.midnightShadowZh : bazi.soulPrism.midnightShadowEn}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-gold-500/[0.05] border border-gold-500/15 px-4 py-3 flex items-start gap-2.5">
          <span className="text-gold-400 mt-0.5">◈</span>
          <div className="text-xs text-paper-200/90 leading-relaxed">
            <strong className="text-gold-400 font-medium">
              {zh ? '非對稱天賦槓桿：' : 'Asymmetric Leverage: '}
            </strong>
            {zh ? bazi.soulPrism.asymmetricGiftZh : bazi.soulPrism.asymmetricGiftEn}
          </div>
        </div>

        {uncutMode && (
          <div className="rounded-xl border border-gold-400/40 bg-gradient-to-r from-gold-500/[0.11] to-transparent px-4 py-3.5 text-xs text-paper-100 leading-relaxed fade-in">
            <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 font-semibold block mb-1">
              {zh ? '真話手術刀 · 你最擅長自欺的防禦迴路' : 'UNCUT MIRROR · YOUR SELF-SABOTAGE LOOP'}
            </span>
            “{zh ? editorial.uncutCalloutZh : editorial.uncutCalloutEn}”
          </div>
        )}
      </div>

      {/* LAYER 1.5: 3-Card Past-Life Blind Verification Deck (Instant Goosebumps Hook) */}
      <PastBlindTestDeck
        bazi={bazi}
        locale={locale}
        uncutMode={uncutMode}
        onVerdictsChanged={onBlindVerdictsChanged}
      />

      {/* LAYER 2: Stage-1 Deterministic East × West Jargon-Free Insight Cards */}
      {evidenceGraph && evidenceGraph.jargonFreeCards.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] tracking-[0.2em] uppercase text-gold-500/75">
              {zh ? '東西合參 · 去黑話當下洞察' : 'EAST × WEST SYNTHESIS · PLAIN-LANGUAGE CYCLES'}
            </span>
            <span className="text-[11px] text-paper-300/50">
              {zh ? '零幻覺確定性證據圖譜驅動' : 'Deterministic Evidence Graph'}
            </span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3.5">
            {evidenceGraph.jargonFreeCards.map((card) => (
              <div key={card.id} className="glass-card rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] tracking-[0.16em] uppercase text-gold-500/70 block mb-1.5">
                    {zh ? card.tagZh : card.tagEn}
                  </span>
                  <h4 className="font-display text-sm font-semibold text-paper-100 mb-2 leading-snug">
                    {zh ? card.headlineZh : card.headlineEn}
                  </h4>
                  <p className="text-xs text-paper-200/75 leading-relaxed">
                    {zh ? card.bodyZh : card.bodyEn}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-white/[0.05] text-[10px] text-paper-300/45 font-mono truncate">
                  {card.technicalFootnote}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LAYER 3: Five-Element Energetic Tension & Balance */}
      <div className="glass-card rounded-2xl p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/70 block mb-0.5">
              {zh ? '五行氣機分佈' : 'ELEMENTAL DISTRIBUTION'}
            </span>
            <h3 className="font-display text-base font-semibold text-paper-100">
              {zh ? '先天能量張力與喜忌用神' : 'Elemental Balance & Favorable Channels'}
            </h3>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-gold-400">
            {bazi.isFollow
              ? (zh ? '棄命從勢格' : 'Follow Momentum')
              : bazi.dayMasterStrength === 'strong'
                ? (zh ? '身強宜洩制' : 'High-Capacity Core')
                : bazi.dayMasterStrength === 'weak'
                  ? (zh ? '身斂宜生扶' : 'Receptive Core')
                  : (zh ? '中和流暢' : 'Equilibrated Core')}
          </span>
        </div>

        <div className="space-y-2.5 mb-4">
          {bazi.fiveElements.map((e) => (
            <div key={e.element} className="flex items-center gap-3">
              <span className="text-xs text-gold-500/80 w-4 text-center">{e.emoji}</span>
              <span className="text-xs text-paper-200/80 w-14">{zh ? e.element : e.elementEn}</span>
              <div className="flex-1 bg-white/[0.04] rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ backgroundColor: e.color, width: `${e.percentage}%` }}
                />
              </div>
              <span className="text-xs text-paper-300/60 w-9 text-right font-mono">{e.percentage}%</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-paper-200/75 leading-relaxed mb-3">
          {zh ? bazi.strengthAnalysisZh : bazi.strengthAnalysis}
        </p>

        <div className="flex flex-wrap gap-2">
          {bazi.favorableElements.map((e) => (
            <span key={e} className="text-xs px-2.5 py-1 rounded-full bg-gold-500/12 text-gold-400 border border-gold-500/30">
              {zh ? `喜用 · ${ELEMENT_ZH[e] || e}` : `Favorable · ${e}`}
            </span>
          ))}
          {bazi.unfavorableElements.map((e) => (
            <span key={e} className="text-xs px-2.5 py-1 rounded-full bg-white/[0.03] text-paper-300/65 border border-white/[0.08]">
              {zh ? `忌耗 · ${ELEMENT_ZH[e] || e}` : `Drain Risk · ${e}`}
            </span>
          ))}
        </div>
      </div>

      {/* LAYER 4: Interactive 10-Year Luck × Annual Scrubber OR Honest 3-Pillar Calibrator */}
      {bazi.hourKnown && bazi.annualTimeline.length > 0 ? (
        <InteractiveCycleTimeline
          daYun={bazi.daYun}
          annualTimeline={bazi.annualTimeline}
          zh={zh}
          onInspectYear={onInspectYear}
        />
      ) : bazi.unknownHourAnalysis ? (
        <UnknownHourCalibrator analysis={bazi.unknownHourAnalysis} zh={zh} />
      ) : null}

      {/* LAYER 5: Expandable Master Astrolabe & Four Pillars Technical Draft */}
      <div className="rounded-2xl border border-gold-500/20 bg-white/[0.015] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowMasterDraft((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors"
        >
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/75 block">
              {zh ? '專業驗盤層 · MASTER TECHNICAL DRAFT' : 'MASTER ASTROLABE & FOUR PILLARS DRAFT'}
            </span>
            <span className="text-sm font-medium text-paper-100">
              {zh
                ? '展開四柱細盤（十二長生／藏干權重／合化刑沖）與西洋十星度數星曆表'
                : 'Inspect Full Four Pillars (12 Stages, Hidden Weights, Clashes) & 10-Planet Ephemeris'}
            </span>
          </div>
          <span className="text-gold-500 text-xs font-mono px-2.5 py-1 rounded-lg border border-gold-500/25">
            {showMasterDraft ? (zh ? '收起' : 'Hide') : (zh ? '展開底稿' : 'Inspect')}
          </span>
        </button>

        {showMasterDraft && (
          <div className="px-5 pb-6 pt-2 space-y-6 border-t border-white/[0.06] fade-in">
            {/* Four Pillars Grid */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gold-500/80 mb-3">
                {zh ? (bazi.hourKnown ? '四柱八字細盤' : '年月日三柱細盤') : 'Natal Pillars & Hidden Roots'}
              </h4>
              <div className="grid grid-cols-4 gap-2 md:gap-3">
                <PillarCard label={zh ? '年' : 'Year'} labelCn="年柱" pillar={bazi.year} zh={zh} />
                <PillarCard label={zh ? '月' : 'Month'} labelCn="月柱" pillar={bazi.month} zh={zh} />
                <PillarCard label={zh ? '日' : 'Day'} labelCn="日柱" pillar={bazi.day} isDayMaster zh={zh} />
                {bazi.hourKnown ? (
                  <PillarCard label={zh ? '時' : 'Hour'} labelCn="時柱" pillar={bazi.hour} zh={zh} />
                ) : (
                  <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.01] p-3 text-center flex flex-col items-center justify-center">
                    <div className="text-xs text-gold-500/60 chinese-char mb-2">時柱留白</div>
                    <div className="text-2xl text-paper-300/30 mb-2">○</div>
                    <p className="text-[10px] text-paper-300/50 leading-relaxed">
                      {zh ? '嚴守誠實三柱口徑，不偽造正午時柱' : 'Excluded honestly until birth hour is verified'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Stem & Branch Transformations / Clashes */}
            {(bazi.stemInteractions.length > 0 || bazi.branchInteractions.length > 0) && (
              <div className="grid sm:grid-cols-2 gap-3">
                {bazi.stemInteractions.map((si, i) => (
                  <div key={`s-${i}`} className="rounded-xl border border-gold-500/20 bg-gold-500/[0.03] p-3">
                    <div className="text-xs font-semibold text-gold-400 mb-1">
                      {traditionalize(si.typeCn)} · {si.pillars.join(' × ')}
                    </div>
                    <p className="text-[11px] text-paper-200/75 leading-relaxed">
                      {zh ? si.descriptionZh : si.descriptionEn}
                    </p>
                  </div>
                ))}
                {bazi.branchInteractions.map((bi, i) => (
                  <div key={`b-${i}`} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="text-xs font-semibold text-paper-100 mb-1">
                      {bi.branches.join('')}{traditionalize(bi.typeCn)} · {bi.pillars.join(' × ')}
                    </div>
                    <p className="text-[11px] text-paper-200/75 leading-relaxed">
                      {zh ? bi.descriptionZh : bi.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Pattern + Void + ShenSha */}
            <div className="rounded-xl bg-void/60 border border-white/[0.06] p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-paper-100 font-medium">
                  {zh ? `格局：${traditionalize(bazi.chartPattern.name)}（${bazi.chartPattern.status || '中和'}）` : `Pattern: ${bazi.chartPattern.nameEn} (${bazi.chartPattern.status || 'neutral'})`}
                </span>
                <span className="text-paper-300/60 font-mono">
                  {zh ? `空亡：${bazi.kongWang.branches.join('、')}` : `Void: ${bazi.kongWang.branches.join(', ')}`}
                </span>
              </div>
              {bazi.shenSha.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {bazi.shenSha.map((s, idx) => (
                    <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.07] text-paper-200/80">
                      {zh ? traditionalize(s.name) : s.nameEn} ({s.pillar})
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Western Ephemeris Planetary Table & Live Transits */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gold-500/80">
                  {zh ? '西洋本命星曆度數與實時行運（Transits）' : 'Western Natal Ephemeris & Live Planetary Transits'}
                </h4>
                <span className="text-[10px] font-mono text-paper-300/50">
                  {zodiac.ephemeris.houseSystem.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {zodiac.ephemeris.planets.map((p) => (
                  <div key={p.body} className="rounded-lg bg-white/[0.025] border border-white/[0.06] px-3 py-2 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-paper-100 font-medium">
                        {p.symbol} {zh ? p.bodyZh : p.body} {p.retrograde ? 'Rx' : ''}
                      </div>
                      <div className="text-[10px] text-paper-300/60">
                        {zh ? (ZODIAC_ZH[p.sign] || p.sign) : p.sign} {p.degreeWhole}°{String(p.minuteInSign).padStart(2, '0')}′
                      </div>
                    </div>
                    {p.houseWholeSign && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gold-500/10 text-gold-400">
                        H{p.housePlacidus || p.houseWholeSign}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {zodiac.liveTransits.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] text-gold-500/75 font-medium">
                    {zh ? '當下正在觸發的行運相位：' : 'Active Sky-to-Natal Transits Right Now:'}
                  </div>
                  {zodiac.liveTransits.slice(0, 4).map((tr, i) => (
                    <div key={i} className="rounded-lg bg-void/60 border border-white/[0.05] px-3 py-2 text-xs text-paper-200/85 flex items-start justify-between gap-2">
                      <span>{zh ? tr.themeZh : tr.themeEn}</span>
                      <span className="text-[10px] font-mono text-gold-500/80 whitespace-nowrap">{tr.orb}°</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
