'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/components/LocaleProvider';
import {
  getRecentEntries, getStats, type RitualEntry, type RitualStats,
} from '@/lib/ritual';
import { track } from '@/lib/analytics';

const ELEMENT_CN: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

function Stars({ n }: { n: number }) {
  return (
    <span className="text-gold-500/80 text-xs tracking-tight">
      {'★'.repeat(n)}<span className="text-gray-700">{'★'.repeat(5 - n)}</span>
    </span>
  );
}

function StatCell({ value, label, accent = false }: { value: string | number; label: string; accent?: boolean }) {
  return (
    <div className="text-center">
      <div className={`font-display text-2xl font-bold ${accent ? 'text-gradient-gold' : 'text-gray-200'} tabular-nums`}>{value}</div>
      <div className="text-[11px] text-gray-500 mt-0.5">{label}</div>
    </div>
  );
}

export default function JourneyPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const [entries, setEntries] = useState<RitualEntry[]>([]);
  const [stats, setStats] = useState<RitualStats | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    track('journey_view');
    setEntries(getRecentEntries(90));
    setStats(getStats());
    setReady(true);
  }, []);

  const fmtDate = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(locale === 'zh-TW' ? 'zh-TW' : 'en-US', { month: 'short', day: 'numeric' });
  };

  const Header = (
    <header className="border-b border-gray-800/50 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <button
          onClick={() => router.push('/daily')}
          className="flex items-center gap-1.5 text-gray-400 hover:text-gold-500 transition-colors press-effect"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-sm hidden sm:inline">{t('nav.daily')}</span>
        </button>
        <span className="text-gold-500 font-bold">{t('ritual.journey.title')}</span>
        <div className="w-12" />
      </div>
    </header>
  );

  if (!ready) {
    return <main className="min-h-screen">{Header}</main>;
  }

  // Empty state — no records yet
  if (!stats || stats.totalCheckIns === 0) {
    return (
      <main className="min-h-screen">
        {Header}
        <div className="max-w-lg mx-auto px-4 py-20 text-center fade-in">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center">
            <span className="text-3xl chinese-char text-gold-500">{'緣'}</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-gradient-gold mb-3">{t('ritual.journey.emptyTitle')}</h1>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">{t('ritual.journey.emptyDesc')}</p>
          <button
            onClick={() => router.push('/daily')}
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold hover:from-gold-600 hover:via-gold-400 hover:to-gold-600 transition-all press-effect"
          >
            {t('ritual.journey.emptyCta')}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-24">
      {Header}
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">

        {/* Streak hero */}
        <div className="glass-card rounded-2xl p-6 text-center slide-up">
          <div className="flex items-center justify-center gap-2 mb-1">
            <svg className="w-6 h-6 text-gold-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.5c.6 2.6 2.2 3.9 3.5 5.4 1.3 1.5 2.5 3.1 2.5 5.6a6 6 0 11-12 0c0-1.2.4-2.2 1-3 .2 1 .9 1.8 1.8 2.1-.3-1.8.3-3.7 1.4-5C12 11 11.4 8 12 2.5z" />
            </svg>
            <span className="font-display text-5xl font-bold text-gradient-gold tabular-nums">{stats.currentStreak}</span>
          </div>
          <p className="text-sm text-gray-400">
            {locale === 'zh-TW' ? '天連續打卡' : 'day streak'}
          </p>
        </div>

        {/* Stats row */}
        <div className="glass-card rounded-2xl p-5 grid grid-cols-3 gap-2 slide-up slide-up-delay-1">
          <StatCell value={stats.longestStreak} label={t('ritual.journey.longest')} />
          <StatCell value={stats.totalCheckIns} label={t('ritual.journey.totalDays')} accent />
          <StatCell value={stats.avgAccuracy ? stats.avgAccuracy.toFixed(1) : '—'} label={t('ritual.journey.avgAccuracy')} />
        </div>

        {/* Insight — only emerges from accumulated data */}
        {stats.bestTenGod && (
          <div className="rounded-2xl px-4 py-3.5 bg-gold-500/[0.06] border border-gold-500/15 slide-up slide-up-delay-2">
            <div className="flex items-start gap-2.5">
              <span className="text-gold-500 text-base mt-0.5">{'✨'}</span>
              <p className="text-xs text-gray-300 leading-relaxed">
                {locale === 'zh-TW'
                  ? <>個人記錄：<span className="text-gold-500 font-medium">{stats.bestTenGod.tenGod}</span> 日的提示目前最有用（平均{stats.bestTenGod.avgAccuracy}/5，至少5次樣本）。這是相關性，不代表該標籤預測了事件。</>
                  : <>Personal record: prompts on <span className="text-gold-500 font-medium">{stats.bestTenGod.tenGod}</span> days have been most useful ({stats.bestTenGod.avgAccuracy}/5, at least five samples). This is correlation, not prediction.</>}
              </p>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="slide-up slide-up-delay-3">
          <h3 className="text-sm font-medium text-gold-500 mb-3 px-1">{t('ritual.journey.timeline')}</h3>
          <div className="space-y-2">
            {entries.filter(e => e.checkedIn).map((e) => (
              <div key={e.date} className="glass-card rounded-xl px-4 py-3 flex items-start gap-3">
                <div className="text-center flex-shrink-0 w-12">
                  <div className="text-[11px] text-gray-500">{fmtDate(e.date)}</div>
                  {e.ganZhi && <div className="text-sm chinese-char text-gold-500/80 mt-0.5">{e.ganZhi}</div>}
                </div>
                <div className="flex-1 min-w-0 border-l border-gray-800/60 pl-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {typeof e.overall === 'number' && (
                      <span className="text-xs text-gray-400">
                        {e.overall}<span className="text-gray-600">/100</span>
                      </span>
                    )}
                    {e.tenGod && <span className="text-[11px] text-gray-500">{e.tenGod}</span>}
                    {e.accuracy ? <Stars n={e.accuracy} /> : null}
                  </div>
                  {e.note && <p className="text-xs text-gray-400 mt-1 leading-relaxed break-words">{e.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
