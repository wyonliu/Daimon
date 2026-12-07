'use client';

import { useState } from 'react';
import { CompatibilityResult } from '@/lib/bazi/compatibility';

interface MatchShareCardProps {
  compatibility: CompatibilityResult;
  nameA: string;
  nameB: string;
  locale?: string;
}

const EC: Record<string, string> = {
  Wood: '#6E9E75', Fire: '#C96A5B', Earth: '#B9935A', Metal: '#D4C5A9', Water: '#5B84B1',
};

export default function MatchShareCard({ compatibility, nameA, nameB, locale = 'zh-TW' }: MatchShareCardProps) {
  const zh = locale === 'zh-TW';
  const [copied, setCopied] = useState(false);

  const handleCopyText = async () => {
    const text = zh
      ? `${nameA} × ${nameB}｜Daimon 雙人羈絆與大運同頻\n共振指數：${compatibility.overallScore}/100 · 十年大運同步率：${compatibility.timingSync.score}%\n${compatibility.bondDynamics.sparkZh}\n測試你們的大運同步率 → https://daimon.quest/bond`
      : `${nameA} × ${nameB} | Daimon Dual Bond\nResonance: ${compatibility.overallScore}/100 · 10-Year Timing Sync: ${compatibility.timingSync.score}%\n${compatibility.bondDynamics.sparkEn}\nCheck yours → https://daimon.quest/bond`;

    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const { dayMasterRelation, overallScore, timingSync } = compatibility;

  return (
    <div className="space-y-3">
      <div
        className="relative overflow-hidden rounded-2xl p-6 space-y-4"
        style={{
          background: 'linear-gradient(160deg, #09090B 0%, #121217 55%, #09090B 100%)',
          border: '1px solid rgba(201, 169, 110, 0.32)',
        }}
      >
        <div className="text-center">
          <div className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 mb-1">
            DAIMON BOND · SYNASTRY & TIMING
          </div>
          <div className="font-display text-lg font-bold text-paper-100">
            {nameA} × {nameB}
          </div>
        </div>

        <div className="flex items-center justify-around py-2">
          <div className="text-center">
            <div className="text-3xl chinese-char font-bold" style={{ color: EC[dayMasterRelation.elementA] || '#C9A96E' }}>
              {dayMasterRelation.stemA}
            </div>
            <div className="text-[10px] text-paper-300/60">{dayMasterRelation.elementA}</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-display font-bold text-gradient-gold">{overallScore}</div>
            <div className="text-[10px] text-gold-400 font-mono">
              {zh ? `大運同步 ${timingSync.score}%` : `Sync ${timingSync.score}%`}
            </div>
          </div>

          <div className="text-center">
            <div className="text-3xl chinese-char font-bold" style={{ color: EC[dayMasterRelation.elementB] || '#C9A96E' }}>
              {dayMasterRelation.stemB}
            </div>
            <div className="text-[10px] text-paper-300/60">{dayMasterRelation.elementB}</div>
          </div>
        </div>

        <p className="text-xs text-paper-200/85 text-center leading-relaxed">
          {zh ? compatibility.bondDynamics.sparkZh : compatibility.bondDynamics.sparkEn}
        </p>

        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] text-paper-300/50">
          <span>{zh ? '掃碼測雙人十年大運同頻率' : 'Check your 10-year timing sync'}</span>
          <span className="font-mono tracking-[0.18em] text-gold-400">DAIMON.QUEST/BOND</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopyText}
        className="w-full py-2.5 rounded-xl border border-white/15 text-xs text-paper-200 hover:border-gold-500/40"
      >
        {copied ? (zh ? '已複製合盤摘要' : 'Summary Copied') : (zh ? '複製合盤分享文案' : 'Copy Bond Caption')}
      </button>
    </div>
  );
}
