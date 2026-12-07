'use client';

import { useState, useMemo } from 'react';
import { MONTHS_EN, SHICHEN_WATCHES } from '@/lib/shichen-watches';

interface TactileBirthPickerProps {
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number;
  zh: boolean;
  onChangeDate: (y: number, m: number, d: number) => void;
  onChangeTime: (h: number | null, min: number) => void;
}

export default function TactileBirthPicker({
  year,
  month,
  day,
  hour,
  minute,
  zh,
  onChangeDate,
  onChangeTime,
}: TactileBirthPickerProps) {
  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = currentYear; y >= 1935; y--) arr.push(y);
    return arr;
  }, [currentYear]);

  const maxDays = useMemo(() => new Date(year, month, 0).getDate(), [year, month]);
  const days = useMemo(() => Array.from({ length: maxDays }, (_, i) => i + 1), [maxDays]);

  const activeWatch = useMemo(() => {
    if (hour === null) return null;
    return SHICHEN_WATCHES.find((w) => w.hours[0] === hour || w.hours[1] === hour) || SHICHEN_WATCHES[0];
  }, [hour]);

  const setSafeDate = (ny: number, nm: number, nd: number) => {
    const cap = new Date(ny, nm, 0).getDate();
    navigator.vibrate?.(5);
    onChangeDate(ny, nm, Math.min(nd, cap));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-[11px] tracking-[0.18em] uppercase text-gold-400/85 mb-1.5">
          {zh ? '出生公曆年月日 · SOLAR DATE' : 'SOLAR BIRTH DATE'}
        </label>
        <button
          type="button"
          onClick={() => {
            navigator.vibrate?.(8);
            setDateSheetOpen((v) => !v);
          }}
          className="w-full min-h-[52px] px-4 py-3 rounded-2xl border border-gold-500/35 bg-void/85 flex items-center justify-between press-effect hover:border-gold-400"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-lg font-semibold text-paper-100">{year}</span>
            <span className="text-gold-400/60">·</span>
            <span className="font-mono text-base text-gold-300">
              {zh ? `${String(month).padStart(2, '0')}月` : MONTHS_EN[month - 1]}
            </span>
            <span className="text-gold-400/60">·</span>
            <span className="font-mono text-lg font-semibold text-paper-100">
              {zh ? `${String(day).padStart(2, '0')}日` : String(day).padStart(2, '0')}
            </span>
          </div>
          <span className="text-[11px] tracking-wider uppercase text-gold-400">
            {dateSheetOpen ? (zh ? '收起刻度 ▲' : 'Lock ▲') : (zh ? '撥動校準 ▼' : 'Dial ▼')}
          </span>
        </button>

        {dateSheetOpen && (
          <div className="mt-2.5 rounded-2xl border border-gold-500/30 bg-[#0D0D11] p-3.5 space-y-3 fade-in">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="text-[10px] tracking-widest uppercase text-paper-300/50 text-center mb-1">
                  {zh ? '年份' : 'YEAR'}
                </div>
                <div className="h-40 overflow-y-auto snap-y snap-mandatory rounded-xl bg-void border border-white/[0.06] px-1 py-1 space-y-1">
                  {years.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setSafeDate(y, month, day)}
                      className={`w-full min-h-[34px] snap-center rounded-lg font-mono text-xs transition-all ${
                        y === year ? 'bg-gold-500/25 border border-gold-400/50 text-gold-200 font-bold' : 'text-paper-300/65'
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] tracking-widest uppercase text-paper-300/50 text-center mb-1">
                  {zh ? '月份' : 'MONTH'}
                </div>
                <div className="h-40 overflow-y-auto snap-y snap-mandatory rounded-xl bg-void border border-white/[0.06] px-1 py-1 space-y-1">
                  {MONTHS_EN.map((mLabel, idx) => {
                    const mVal = idx + 1;
                    return (
                      <button
                        key={mVal}
                        type="button"
                        onClick={() => setSafeDate(year, mVal, day)}
                        className={`w-full min-h-[34px] snap-center rounded-lg font-mono text-xs transition-all ${
                          mVal === month ? 'bg-gold-500/25 border border-gold-400/50 text-gold-200 font-bold' : 'text-paper-300/65'
                        }`}
                      >
                        {zh ? `${mVal}月` : mLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[10px] tracking-widest uppercase text-paper-300/50 text-center mb-1">
                  {zh ? '日期' : 'DAY'}
                </div>
                <div className="h-40 overflow-y-auto snap-y snap-mandatory rounded-xl bg-void border border-white/[0.06] px-1 py-1 space-y-1">
                  {days.map((dVal) => (
                    <button
                      key={dVal}
                      type="button"
                      onClick={() => setSafeDate(year, month, dVal)}
                      className={`w-full min-h-[34px] snap-center rounded-lg font-mono text-xs transition-all ${
                        dVal === day ? 'bg-gold-500/25 border border-gold-400/50 text-gold-200 font-bold' : 'text-paper-300/65'
                      }`}
                    >
                      {String(dVal).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDateSheetOpen(false)}
              className="w-full min-h-[38px] rounded-xl bg-gold-500/15 border border-gold-500/35 text-xs font-medium text-gold-200 press-effect"
            >
              {zh ? `鎖定日期：${year}年${month}月${day}日` : `Lock Date · ${MONTHS_EN[month - 1]} ${day}, ${year}`}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] tracking-[0.18em] uppercase text-gold-400/85">
            {zh ? '出生時辰校準' : 'SOLAR BIRTH HOUR'}
          </label>
          <div className="inline-flex rounded-full border border-white/12 bg-void/80 p-0.5">
            <button
              type="button"
              onClick={() => {
                navigator.vibrate?.(8);
                if (hour === null) onChangeTime(10, 0);
              }}
              className={`px-3 py-1 rounded-full text-[11px] transition-all ${
                hour !== null ? 'bg-gold-500/25 text-gold-200 font-semibold' : 'text-paper-300/60'
              }`}
            >
              {zh ? '已知時辰' : 'Known'}
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.vibrate?.(8);
                onChangeTime(null, 0);
              }}
              className={`px-3 py-1 rounded-full text-[11px] transition-all ${
                hour === null ? 'bg-gold-500/25 text-gold-200 font-semibold' : 'text-paper-300/60'
              }`}
            >
              {zh ? '不知時辰（三柱）' : 'Unknown (3-Pillar)'}
            </button>
          </div>
        </div>

        {hour === null ? (
          <div className="rounded-2xl border border-gold-500/25 bg-gold-500/[0.05] p-3.5 text-xs text-paper-200/85 leading-relaxed">
            <span className="text-gold-300 font-medium block mb-0.5">
              {zh ? '◈ 已啟用誠實六字三柱定錨' : '◈ Honest Six-Character Core Active'}
            </span>
            {zh
              ? '絕不默認中午 12:00 偽造時柱或上升星座，僅以確定無誤的年、月、日三柱推演。'
              : 'Daimon never fabricates a 12:00 Noon Hour Pillar or fake Ascendant—anchoring strictly in your verified Year, Month, and Day pillars.'}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-void/75 p-3 space-y-3">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              {SHICHEN_WATCHES.map((w) => {
                const selected = activeWatch?.id === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      navigator.vibrate?.(6);
                      onChangeTime(w.repHour, minute);
                    }}
                    className={`min-h-[46px] px-2 py-1.5 rounded-xl border text-left transition-all press-effect ${
                      selected ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-white/[0.07] bg-white/[0.02] text-paper-300/70'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{zh ? w.zh : w.en}</div>
                    <div className="text-[10px] font-mono opacity-65">{w.span}</div>
                  </button>
                );
              })}
            </div>

            {activeWatch && (
              <div className="pt-2 border-t border-white/[0.07] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-paper-300/60">{zh ? '鐘點：' : 'Hour:'}</span>
                    {activeWatch.hours.map((hOpt) => (
                      <button
                        key={hOpt}
                        type="button"
                        onClick={() => onChangeTime(hOpt, minute)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-xs border ${
                          hour === hOpt ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold' : 'border-white/10 text-paper-300/65'
                        }`}
                      >
                        {String(hOpt).padStart(2, '0')}h
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    {[0, 15, 30, 45].map((mOpt) => (
                      <button
                        key={mOpt}
                        type="button"
                        onClick={() => onChangeTime(hour, mOpt)}
                        className={`px-2 py-1 rounded-lg font-mono text-[11px] border ${
                          minute === mOpt ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold' : 'border-white/10 text-paper-300/60'
                        }`}
                      >
                        :{String(mOpt).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-gold-300/85 font-serif leading-relaxed">
                  ✦ {zh ? activeWatch.auraZh : activeWatch.auraEn}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
