'use client';

import { useState, useEffect, useMemo } from 'react';
import { BaziResult } from '@/lib/bazi/calculator';
import {
  generatePastLifeBlindTest,
  BlindHitVerdict,
  BlindPastCard,
} from '@/lib/bazi/blind-test';
import { track } from '@/lib/analytics';
import { recordSoulMemory } from '@/lib/soul-memory';

export interface StoredBlindVerdict {
  year: number;
  ganZhi: string;
  verdict: BlindHitVerdict;
  trigger: string;
}

const BLIND_STORAGE_PREFIX = 'daimon_blind_verdicts_';

export function getStoredBlindVerdicts(solarBirth: string): StoredBlindVerdict[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${BLIND_STORAGE_PREFIX}${solarBirth}`);
    return raw ? (JSON.parse(raw) as StoredBlindVerdict[]) : [];
  } catch {
    return [];
  }
}

interface PastBlindTestDeckProps {
  bazi: BaziResult;
  locale?: string;
  uncutMode?: boolean;
  onVerdictsChanged?: (verdicts: StoredBlindVerdict[]) => void;
}

export default function PastBlindTestDeck({
  bazi,
  locale = 'zh-TW',
  uncutMode = false,
  onVerdictsChanged,
}: PastBlindTestDeckProps) {
  const zh = locale === 'zh-TW';
  const suite = useMemo(() => generatePastLifeBlindTest(bazi), [bazi]);
  const [verdicts, setVerdicts] = useState<Record<number, BlindHitVerdict>>({});
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const saved = getStoredBlindVerdicts(bazi.birthInfo.solar);
    if (saved.length > 0) {
      const map: Record<number, BlindHitVerdict> = {};
      for (const s of saved) map[s.year] = s.verdict;
      setVerdicts(map);
      if (saved.length >= suite.cards.length) {
        setActiveIndex(suite.cards.length);
      }
    }
  }, [bazi.birthInfo.solar, suite.cards.length]);

  const handleRateCard = (card: BlindPastCard, verdict: BlindHitVerdict) => {
    const next = { ...verdicts, [card.year]: verdict };
    setVerdicts(next);
    navigator.vibrate?.([8, 20]);
    track('blind_test_rated', { year: card.year, axis: card.axis, verdict });
    recordSoulMemory({
      kind: 'blind_hit',
      summary: `Year ${card.year} (${card.ganZhi}): seeker rated "${verdict}" on ${card.triggerBadgeEn}`,
      ganZhi: card.ganZhi,
      verdict,
    });

    const serialized: StoredBlindVerdict[] = suite.cards
      .filter((c) => next[c.year])
      .map((c) => ({
        year: c.year,
        ganZhi: c.ganZhi,
        verdict: next[c.year],
        trigger: c.triggerBadgeEn,
      }));

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${BLIND_STORAGE_PREFIX}${bazi.birthInfo.solar}`, JSON.stringify(serialized));
      } catch {
        // ignore
      }
    }
    onVerdictsChanged?.(serialized);

    if (activeIndex < suite.cards.length) {
      setTimeout(() => setActiveIndex((idx) => Math.min(suite.cards.length, idx + 1)), 220);
    }
  };

  const completedCount = Object.keys(verdicts).length;
  const hitCount = Object.values(verdicts).filter((v) => v === 'spot-on' || v === 'partial').length;
  const allCompleted = completedCount >= suite.cards.length;
  const currentCard = suite.cards[activeIndex] || null;

  return (
    <section className="glass-card rounded-2xl p-5 md:p-6 border border-gold-500/30 space-y-4 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400 block mb-0.5">
            {zh ? '先驗過往 · 時光盲測三連擊' : 'PAST-LIFE BLIND VERIFICATION · 3 HITS'}
          </span>
          <h3 className="font-display text-lg font-bold text-paper-100">
            {allCompleted
              ? (zh ? `過往週期共振鎖定（${hitCount}/${suite.cards.length} 應驗）` : `Cycle Signature Locked (${hitCount}/${suite.cards.length} Confirmed)`)
              : (zh ? '在看未來之前，先核驗你過去最劇烈的三個年份' : 'Before trusting the future, test three turning points from your past')}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {suite.cards.map((c, idx) => {
            const rated = Boolean(verdicts[c.year]);
            const isCurrent = idx === activeIndex && !allCompleted;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  isCurrent ? 'w-6 bg-gold-400' : rated ? 'w-2.5 bg-gold-500/70' : 'w-2 bg-white/15'
                }`}
                aria-label={`Year ${c.year}`}
              />
            );
          })}
          {allCompleted && (
            <button
              type="button"
              onClick={() => setActiveIndex(suite.cards.length)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                activeIndex === suite.cards.length ? 'bg-gold-500 text-void font-bold' : 'bg-gold-500/15 text-gold-300'
              }`}
            >
              {zh ? '未來奇點' : 'NEXT'}
            </button>
          )}
        </div>
      </div>

      {currentCard ? (
        <div className="rounded-xl bg-void/75 border border-gold-500/20 p-4 md:p-5 space-y-3.5 fade-in" key={currentCard.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-mono font-bold text-gradient-gold">{currentCard.year}</span>
              <span className="text-base chinese-char text-paper-100">{currentCard.ganZhi}年</span>
              <span className="text-xs text-paper-300/60">
                ({currentCard.age}{zh ? '歲' : ' yrs'})
              </span>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-gold-500/12 border border-gold-500/30 text-gold-300">
              {zh ? currentCard.triggerBadgeZh : currentCard.triggerBadgeEn}
            </span>
          </div>

          <p className="text-sm text-paper-100 leading-relaxed">
            {zh ? currentCard.coldReadZh : currentCard.coldReadEn}
          </p>

          {uncutMode && (
            <p className="text-xs text-gold-300/90 italic border-l-2 border-gold-500/50 pl-3 leading-relaxed">
              {zh ? currentCard.uncutTruthZh : currentCard.uncutTruthEn}
            </p>
          )}

          <div className="grid grid-cols-3 gap-2 pt-1">
            {([
              { id: 'spot-on', zh: '準得離譜', en: 'Spot On', cls: 'border-gold-500/45 bg-gold-500/15 text-gold-300 font-semibold' },
              { id: 'partial', zh: '有類似震盪', en: 'Close Signal', cls: 'border-white/15 bg-white/[0.03] text-paper-200' },
              { id: 'miss', zh: '沒明顯感覺', en: 'Quiet Year', cls: 'border-white/10 bg-transparent text-paper-300/60' },
            ] as const).map((btn) => {
              const selected = verdicts[currentCard.year] === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleRateCard(currentCard, btn.id)}
                  className={`py-2.5 px-2 rounded-xl border text-xs transition-all press-effect ${
                    selected ? 'ring-1 ring-gold-300 bg-gold-500/25 border-gold-400 text-gold-200 font-semibold' : btn.cls
                  }`}
                >
                  {zh ? btn.zh : btn.en}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-gradient-to-br from-gold-500/[0.12] via-void to-void border border-gold-500/40 p-5 space-y-3.5 fade-in">
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400 font-semibold">
              {zh ? '時鐘已校準 · 下一輪破局奇點倒計時' : 'CLOCK CALIBRATED · NEXT SINGULARITY'}
            </span>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-gold-500 text-void font-bold">
              T−{suite.futureSingularity.monthsUntilPeak}{zh ? '個月' : 'm'}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-sm sm:text-base font-display font-semibold text-paper-100 leading-relaxed">
              {zh ? suite.futureSingularity.peakHeadlineZh : suite.futureSingularity.peakHeadlineEn}
            </p>
            <p className="text-xs text-paper-200/80 leading-relaxed">
              {zh ? suite.futureSingularity.pivotHeadlineZh : suite.futureSingularity.pivotHeadlineEn}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {suite.cards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveIndex(suite.cards.indexOf(c))}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-paper-300/80 hover:border-gold-500/35"
              >
                {c.year} · {verdicts[c.year] === 'spot-on' ? (zh ? '已印證' : 'Hit') : verdicts[c.year] === 'partial' ? (zh ? '半應驗' : 'Partial') : (zh ? '平穩' : 'Quiet')}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
