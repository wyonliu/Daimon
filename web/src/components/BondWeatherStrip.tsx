'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BaziResult } from '@/lib/bazi/calculator';
import {
  computeDailyBondWeather,
  DailyBondWeather,
  loadBondRoster,
} from '@/lib/bond-roster';

export default function BondWeatherStrip({
  userBazi,
  zh,
}: {
  userBazi: BaziResult;
  zh: boolean;
}) {
  const [weathers, setWeathers] = useState<DailyBondWeather[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const roster = loadBondRoster();
    const list = roster.slice(0, 5).map((p) => computeDailyBondWeather(userBazi, p));
    setWeathers(list);
  }, [userBazi]);

  if (weathers.length === 0) return null;
  const active = weathers[activeIdx] || weathers[0];

  const badgeTone =
    active.weatherState === 'glass-friction'
      ? 'border-amber-400/40 bg-amber-500/10 text-amber-200'
      : active.weatherState === 'magnetic-peak'
        ? 'border-gold-400/50 bg-gold-500/15 text-gold-200'
        : 'border-white/15 bg-white/[0.04] text-paper-200';

  return (
    <section className="pillar-card p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400 block">
            {zh ? '今日雙人避雷氣象台 · BOND RADAR' : 'DAILY RELATIONSHIP FRICTION RADAR'}
          </span>
          <h3 className="font-serif text-base text-paper-100 mt-0.5">
            {zh ? '今天誰在旺你 · 誰正處防禦期' : 'Who Warms You vs. Who Needs Space Today'}
          </h3>
        </div>
        <Link
          href="/bond"
          className="px-3 py-1.5 rounded-full border border-gold-500/35 text-[11px] text-gold-300 hover:bg-gold-500/10 whitespace-nowrap press-effect"
        >
          {zh ? '+ 測新關係' : '+ Add Bond'}
        </Link>
      </div>

      {/* Person Switcher Pills */}
      <div className="flex gap-1.5 tabs-scroll pb-0.5">
        {weathers.map((w, idx) => {
          const isSel = idx === activeIdx;
          return (
            <button
              key={w.person.id}
              type="button"
              onClick={() => {
                navigator.vibrate?.(6);
                setActiveIdx(idx);
              }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full border text-xs transition-all press-effect flex items-center gap-1.5 ${
                isSel
                  ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold'
                  : 'border-white/10 bg-void/60 text-paper-300/70'
              }`}
            >
              <span>{w.person.name}</span>
              <span className="font-mono text-[10px] opacity-80">{w.todayTemperature}°</span>
            </button>
          );
        })}
      </div>

      {/* Active Person Live Friction / Chemistry Script */}
      <div className="rounded-xl bg-void/75 border border-white/[0.07] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-serif font-semibold text-paper-100 truncate">
              {active.person.name}
            </span>
            {active.person.isSampleArchetype && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-paper-300/60">
                {zh ? '示例' : 'Sample'}
              </span>
            )}
          </div>
          <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-medium ${badgeTone}`}>
            {zh ? active.badgeZh : active.badgeEn}
          </span>
        </div>

        <p className="text-xs text-paper-200/90 leading-relaxed">
          {zh ? active.todayScriptZh : active.todayScriptEn}
        </p>

        <div className="pt-1 flex items-center justify-between text-[11px] text-paper-300/55">
          <span>
            {zh
              ? `十年大運同頻率 ${active.decadeSyncScore}%`
              : `${active.decadeSyncScore}% Decade Timing Sync`}
          </span>
          <Link href="/bond" className="text-gold-300 hover:text-gold-200">
            {zh ? '開啟雙盤深解 →' : 'Full Synastry →'}
          </Link>
        </div>
      </div>
    </section>
  );
}
