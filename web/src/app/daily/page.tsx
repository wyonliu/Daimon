'use client';
import { calculateBazi } from '@/lib/bazi/calculator';
import { calculateDailyDestiny } from '@/lib/bazi/daily';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { isPro, canUseReading, useReading } from '@/lib/subscription';
import { isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';
import InlinePaywall from '@/components/InlinePaywall';
import { DailyDestiny, HourlyQiSlot, SevenDayForecastNode } from '@/lib/bazi/daily';
import { useLocale } from '@/components/LocaleProvider';
import { generateDailyCard, shareOrDownloadCanvas, DailyCardData } from '@/lib/share-image';
import StreakBadge from '@/components/StreakBadge';
import DailyCheckIn from '@/components/DailyCheckIn';
import { getCurrentStreak, getRecentEntries, getStats, RitualStats } from '@/lib/ritual';
import { getAnonymousId, track } from '@/lib/analytics';
import { buildClientSoulMemoryContext } from '@/lib/soul-memory';
import { getPrimaryActiveVow, StoredVow } from '@/lib/vows-store';

const TEN_GOD_ZH: Record<string, string> = { 劫财: '劫財', 伤官: '傷官', 偏财: '偏財', 正财: '正財', 七杀: '七殺' };
const traditionalize = (value: string) => value
  .replaceAll('杨', '楊').replaceAll('钗', '釵').replaceAll('钏', '釧')
  .replaceAll('灯', '燈').replaceAll('头', '頭').replaceAll('蜡', '蠟').replaceAll('长', '長').replaceAll('驿', '驛')
  .replaceAll('财', '財').replaceAll('伤', '傷').replaceAll('杀', '殺').replaceAll('冲', '沖');


function ActiveVowDailyBanner({ zh }: { zh: boolean }) {
  const [vow, setVow] = useState<StoredVow | null>(null);
  useEffect(() => {
    setVow(getPrimaryActiveVow());
  }, []);

  if (!vow) {
    return (
      <Link
        href="/vows"
        className="glass-card rounded-2xl p-5 border border-gold-500/30 hover:border-gold-400/60 transition-all block"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 font-semibold">
            {zh ? '心願聖殿 · 迴響 (首願免費)' : 'VOW SANCTUARY · FUTURE ECHO (FREE)'}
          </span>
          <span className="text-xs font-mono text-gold-300">→</span>
        </div>
        <p className="font-display text-sm sm:text-base font-semibold text-paper-100 mt-1">
          {zh ? '用 60 秒立下近期心願，鎖定本命五音聲場與未來 30 日破局吉時' : 'Cast a 60-second True Solar Vow with 5-Element Soundscape & 30-Day Strike Windows'}
        </p>
      </Link>
    );
  }

  const nextWin = vow.plan.nextStrikeWindows[0];
  return (
    <Link
      href="/vows"
      className="glass-card rounded-2xl p-5 border border-gold-500/35 hover:border-gold-400/65 transition-all block space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 font-semibold">
          {zh ? '今日心願迴響 · ACTIVE VOW ALIGNMENT' : 'ACTIVE VOW ALIGNMENT'}
        </span>
        <span className="text-[11px] font-mono text-gold-300">
          {vow.plan.todayPhase === 'strike'
            ? (zh ? '天時破局日' : 'Strike Day')
            : (zh ? '涵養蓄力期' : 'Gestation Day')}{' '}
          · {nextWin ? `${nextWin.dateISO} ${nextWin.shichenSpan}` : ''}
        </span>
      </div>
      <p className="font-serif text-sm text-gold-200 leading-relaxed">
        “{zh ? vow.plan.threeAffirmationsZh[0] : vow.plan.threeAffirmationsEn[0]}”
      </p>
      <div className="text-xs text-paper-300/70 flex items-center justify-between">
        <span className="truncate max-w-[75%]">{vow.desire}</span>
        <span className="text-gold-300 font-medium">{zh ? '進入五音夜聽 →' : 'Listen 60s →'}</span>
      </div>
    </Link>
  );
}

// ==================== 12-Shichen Intraday Energy Curve ====================

function IntradayShichenCompass({
  curve,
  zh,
}: {
  curve: HourlyQiSlot[];
  zh: boolean;
}) {
  const defaultIdx = Math.max(0, curve.findIndex((p) => p.isCurrent));
  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);

  useEffect(() => {
    const idx = curve.findIndex((p) => p.isCurrent);
    if (idx >= 0) setSelectedIdx(idx);
  }, [curve]);

  if (!curve || curve.length === 0) return null;
  const active = curve[selectedIdx] || curve[0];

  const stateBadge: Record<HourlyQiSlot['state'], { zh: string; en: string; cls: string }> = {
    peak: { zh: '氣機高點 · 宜推進拍板', en: 'Peak Window · Execute & Pitch', cls: 'text-gold-300 bg-gold-500/15 border-gold-500/40' },
    flow: { zh: '順勢流暢 · 宜高效協作', en: 'High Flow · Collaborate', cls: 'text-gold-400 bg-gold-500/10 border-gold-500/25' },
    steady: { zh: '平穩推進 · 宜深耕日常', en: 'Steady Flow · Deep Work', cls: 'text-paper-200 bg-white/[0.04] border-white/10' },
    rest: { zh: '收斂低谷 · 宜留白養神', en: 'Low Tide · Rest & Observe', cls: 'text-sky-300 bg-sky-500/10 border-sky-500/25' },
  };

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/75 block mb-0.5">
            {zh ? '十二時辰能量潮汐' : '12-SHICHEN INTRADAY TIDE'}
          </span>
          <h3 className="font-display text-base font-semibold text-paper-100">
            {zh ? '點選時辰查看當日節律高低點' : 'Tap Any 2-Hour Window to Align Your Day'}
          </h3>
        </div>
        <span className="text-xs font-mono text-gold-400">
          {active.span}
        </span>
      </div>

      <div className="grid grid-cols-12 gap-1 items-end h-28 pt-2 px-0.5">
        {curve.map((pt, idx) => {
          const isSelected = idx === selectedIdx;
          const barCls =
            pt.state === 'peak' || pt.state === 'flow'
              ? 'bg-gradient-to-t from-gold-700 to-gold-400'
              : pt.state === 'steady'
                ? 'bg-gradient-to-t from-paper-300/30 to-paper-200/65'
                : 'bg-gradient-to-t from-slate-800 to-slate-500/60';

          return (
            <button
              key={pt.branch}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="flex flex-col items-center justify-end h-full focus:outline-none group"
            >
              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-full max-w-[16px] rounded-t transition-all duration-300 ${barCls} ${
                    isSelected ? 'ring-1 ring-gold-300 opacity-100 scale-y-105' : 'opacity-65 group-hover:opacity-90'
                  }`}
                  style={{ height: `${Math.max(22, pt.score)}%` }}
                />
              </div>
              <span className={`text-[10px] chinese-char mt-1.5 ${
                isSelected ? 'text-gold-400 font-bold' : pt.isCurrent ? 'text-paper-100' : 'text-paper-300/45'
              }`}>
                {pt.branch}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-void/65 border border-white/[0.06] p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold chinese-char text-paper-100">{active.ganZhi}{zh ? '時' : ''}</span>
            <span className="text-xs text-paper-300/60 font-mono">{active.span}</span>
            {active.isCurrent && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold-500 text-void font-semibold">
                {zh ? '當下時辰' : 'NOW'}
              </span>
            )}
          </div>
          <p className="text-xs text-paper-200/80 mt-1">
            {zh ? active.cueZh : active.cueEn}
          </p>
        </div>
        <span className={`text-[11px] px-2.5 py-1 rounded-full border ${stateBadge[active.state].cls}`}>
          {zh ? stateBadge[active.state].zh : stateBadge[active.state].en} · {active.score}
        </span>
      </div>
    </div>
  );
}

// ==================== 7-Day Rolling Qi Weather Strip ====================

function SevenDayForecastStrip({
  nodes,
  zh,
}: {
  nodes: SevenDayForecastNode[];
  zh: boolean;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  if (!nodes || nodes.length === 0) return null;
  const active = nodes[selectedIdx] || nodes[0];

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/75 block mb-0.5">
            {zh ? '未來七日氣機預報' : '7-DAY TIMING WEATHER'}
          </span>
          <h3 className="font-display text-base font-semibold text-paper-100">
            {zh ? '提前鎖定本週破局吉日與防沖避坑日' : 'Plan Pitches & Rest Around Your Upcoming Peaks'}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {nodes.map((n, idx) => {
          const isSelected = idx === selectedIdx;
          const badgeDot =
            n.tag === 'strike-peak'
              ? 'bg-gold-400'
              : n.tag === 'minefield'
                ? 'bg-amber-400'
                : 'bg-paper-300/40';
          return (
            <button
              key={n.dateISO}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`rounded-xl py-2.5 px-1 text-center border transition-all ${
                isSelected
                  ? 'bg-gold-500/15 border-gold-500/45'
                  : 'bg-white/[0.02] border-white/[0.06] hover:border-white/15'
              }`}
            >
              <div className="text-[10px] text-paper-300/60 truncate">
                {zh ? n.weekdayShortZh : n.weekdayShortEn}
              </div>
              <div className="text-sm font-bold chinese-char text-paper-100 mt-1">{n.ganZhi}</div>
              <div className="text-[10px] font-mono text-gold-400 mt-0.5">{n.score}</div>
              <span className={`inline-block w-1.5 h-1.5 rounded-full mt-1 ${badgeDot}`} />
            </button>
          );
        })}
      </div>

      <div className="rounded-xl bg-void/70 border border-white/[0.06] p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gold-400">{active.dateISO}</span>
            <span className="text-xs chinese-char text-paper-100 font-semibold">{active.ganZhi}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
              active.tag === 'strike-peak'
                ? 'border-gold-500/40 bg-gold-500/15 text-gold-300'
                : active.tag === 'minefield'
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                  : 'border-white/10 text-paper-300/70'
            }`}>
              {zh ? active.tagLabelZh : active.tagLabelEn}
            </span>
          </div>
          <p className="text-xs text-paper-200/85 mt-1 leading-relaxed">
            {zh ? active.cueZh : active.cueEn}
          </p>
        </div>
      </div>
    </div>
  );
}

// ==================== Main Page ====================

export default function DailyPage() {
  const router = useRouter();
  const { t, locale } = useLocale();
  const zh = locale === 'zh-TW';
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [daily, setDaily] = useState<DailyDestiny | null>(null);
  const [aiReading, setAiReading] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [userIsPro, setUserIsPro] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [streak, setStreak] = useState(0);
  const [ritualStats, setRitualStats] = useState<RitualStats | null>(null);
  const [uncutMode, setUncutMode] = useState(false);

  const todayStr = zh
    ? new Date().toLocaleDateString('zh-TW', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const handleShareDaily = async () => {
    if (!daily) return;
    const ganZhi = daily.liuRi.ganZhi;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://daimon.quest';
    const whisper = zh ? daily.editorialOracle.whisperZh : daily.editorialOracle.whisperEn;
    const text = zh
      ? `今日 ${ganZhi} 神諭：「${whisper}」｜前往 Daimon 校準你的今日節律 ${origin}/daily`
      : `Today's ${ganZhi} Oracle: "${whisper}" | Calibrate yours at ${origin}/daily`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
        track('share_created', { share_type: 'daily_link' });
      } catch {
        // cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        track('share_created', { share_type: 'daily_link' });
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2500);
      } catch {
        // ignore
      }
    }
  };

  const handleGenerateCard = async () => {
    if (!daily) return;
    setGeneratingCard(true);
    try {
      const elementCn: Record<string, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };
      const cardData: DailyCardData = {
        date: todayStr,
        ganZhi: daily.liuRi.ganZhi,
        element: zh ? (elementCn[daily.liuRi.elementEn as string] || daily.liuRi.elementEn) : daily.liuRi.elementEn,
        nayin: zh ? traditionalize(daily.liuRi.nayin) : daily.liuRi.nayinEn,
        overall: daily.scores.overall,
        career: daily.scores.career,
        relationships: daily.scores.relationships,
        health: daily.scores.health,
        wealth: daily.scores.wealth,
        luckyColors: daily.luckyColors,
        luckyDirections: daily.luckyDirections,
        tenGod: zh ? (TEN_GOD_ZH[daily.dayMasterRelation.tenGod] || daily.dayMasterRelation.tenGod) : daily.dayMasterRelation.tenGodEn,
        favorability: daily.dayMasterRelation.favorability,
        actionAnchor: zh ? daily.editorialOracle.whisperZh : daily.editorialOracle.whisperEn,
        userName: profile?.name,
        locale: zh ? 'zh-TW' : 'en',
      };
      const canvas = await generateDailyCard(cardData);
      const dateStr = new Date().toISOString().slice(0, 10);
      await shareOrDownloadCanvas(canvas, `daimon-daily-${dateStr}.png`);
      track('share_created', { share_type: 'daily_card' });
    } catch (err) {
      console.error('Failed to generate card:', err);
    }
    setGeneratingCard(false);
  };

  useEffect(() => {
    track('daily_view', { source: 'daily_page' });
    const saved = getProfile();
    setProfile(saved);
    setUserIsPro(isPro() || isSanctuaryMember() || canUseReading());
    void syncServerEntitlements().then(() => {
      if (isPro() || isSanctuaryMember()) setUserIsPro(true);
    });
    setStreak(getCurrentStreak());
    setRitualStats(getStats());
    if (!saved) {
      setShowForm(true);
      setLoading(false);
    }
    setProfileChecked(true);
  }, []);

  const fetchDaily = useCallback(async (prof: UserProfile) => {
    setError('');
    setAiReading('');
    try {
      const localBazi = calculateBazi(prof.year, prof.month, prof.day, prof.hour, prof.gender, {
        minute: prof.minute, longitude: prof.longitude, latitude: prof.latitude,
        tzMeridian: prof.tzMeridian, timeZone: prof.timeZone, timeBasis: prof.timeBasis,
      });
      setDaily(calculateDailyDestiny(localBazi));
      setLoading(false);
    } catch {
      setLoading(true);
      setDaily(null);
    }

    try {
      const recentCheckIns = getRecentEntries(5).map((e) => ({
        date: e.date,
        ganZhi: e.ganZhi,
        accuracy: e.accuracy,
        note: e.note,
      }));

      const response = await fetch('/api/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: prof.year,
          month: prof.month,
          day: prof.day,
          hour: prof.hour,
          minute: prof.minute,
          longitude: prof.longitude,
          tzMeridian: prof.tzMeridian,
          timeZone: prof.timeZone,
          timeBasis: prof.timeBasis,
          gender: prof.gender,
          anonymousId: getAnonymousId(),
          recentCheckIns,
          soulMemory: buildClientSoulMemoryContext(6),
          locale,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch daily destiny');

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream')) {
        const reader = response.body?.getReader();
        if (!reader) throw new Error('No reader');

        const decoder = new TextDecoder();
        let fullText = '';
        let sseBuffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.daily) {
                  setDaily(parsed.daily);
                  if (!isPro()) useReading();
                  setLoading(false);
                }
                if (parsed.text) {
                  fullText += parsed.text;
                  setAiReading(fullText);
                }
              } catch {
                // ignore
              }
            }
          }
        }
      } else {
        const data = await response.json();
        if (data.daily) {
          setDaily(data.daily);
          if (!isPro()) useReading();
        }
      }

      setLoading(false);
    } catch (err) {
      console.error('Error loading daily destiny:', err);
      setError(zh ? '載入今日氣機失敗，請再試一次。' : "Couldn't load today's timing compass. Please try again.");
      setLoading(false);
    }
  }, [locale, zh]);

  useEffect(() => {
    if (profileChecked && profile && !showForm) {
      fetchDaily(profile);
    }
  }, [profileChecked, profile, showForm, fetchDaily]);

  const handleFormSubmit = (data: BirthFormData) => {
    const newProfile: UserProfile = {
      ...data,
      savedAt: new Date().toISOString(),
    };
    saveProfile(newProfile);
    setProfile(newProfile);
    setShowForm(false);
  };

  if (showForm) {
    return (
      <main className="min-h-screen pb-20">
        <header className="border-b border-white/[0.06] px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <button onClick={() => router.push('/')} className="flex items-center gap-1.5 text-paper-300/70 hover:text-gold-400 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm hidden sm:inline">{t('common.home')}</span>
            </button>
            <span className="text-gold-500 font-display font-bold">Daimon</span>
            <div className="w-12" />
          </div>
        </header>

        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="text-center mb-10">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gold-500/15 border border-gold-500/30 flex items-center justify-center">
              <span className="text-3xl chinese-char text-gold-500">辰</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-gradient-gold mb-3">
              {t('daily.formTitle')}
            </h1>
            <p className="text-sm text-paper-300/60">
              {t('daily.formSubtitle')}
            </p>
          </div>
          <BirthForm onSubmit={handleFormSubmit} loading={false} />
          {profile && (
            <button
              onClick={() => setShowForm(false)}
              className="mt-4 w-full text-center text-sm text-paper-300/60 hover:text-gold-400 transition-colors"
            >
              {t('daily.cancelProfile')}
            </button>
          )}
        </div>
      </main>
    );
  }

  if (loading && !daily) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="w-16 h-16 rounded-full bg-gold-500/15 border border-gold-500/30 flex items-center justify-center glow-pulse mb-6">
          <span className="text-2xl chinese-char text-gold-500">辰</span>
        </div>
        <p className="text-paper-200/80 mb-1">{t('daily.loading')}</p>
        <p className="text-xs text-paper-300/50 mb-6">{todayStr}</p>
        <div className="w-48 h-1 rounded-full overflow-hidden bg-white/[0.04]">
          <div className="h-full loading-shimmer rounded-full" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md fade-in">
          <h1 className="text-xl font-bold text-paper-100 mb-2">{t('reading.error.title')}</h1>
          <p className="text-sm text-paper-300/70 mb-6">{error}</p>
          <button
            onClick={() => profile && fetchDaily(profile)}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold"
          >
            {t('reading.error.retry')}
          </button>
        </div>
      </main>
    );
  }

  if (!daily) return null;

  return (
    <main className="min-h-screen pb-28">
      <header className="border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={() => router.push('/')} className="flex items-center gap-1.5 text-paper-300/70 hover:text-gold-400 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm hidden sm:inline">{t('common.home')}</span>
          </button>
          <span className="text-gold-500 font-display font-bold">{t('daily.title')}</span>
          <button
            type="button"
            onClick={() => setUncutMode((v) => !v)}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
              uncutMode ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold' : 'border-white/15 text-paper-300/65'
            }`}
          >
            {uncutMode ? (zh ? '◈ 真話' : '◈ Uncut') : (zh ? '真話切面' : 'Uncut')}
          </button>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
        {/* Editorial Oracle Whisper Hero */}
        <div className="space-y-4 pt-1 slide-up">
          <div className="flex items-center justify-between">
            <p className="text-[11px] tracking-[0.2em] uppercase text-paper-300/55">{todayStr}</p>
            {streak > 0 && <StreakBadge streak={streak} />}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl chinese-char text-gradient-gold font-bold">{daily.liuRi.ganZhi}</span>
            <span className="text-xs text-paper-300/70">
              {zh
                ? `${TEN_GOD_ZH[daily.dayMasterRelation.tenGod] || daily.dayMasterRelation.tenGod}主事 · ${traditionalize(daily.liuRi.nayin)} · 動量 ${daily.scores.overall}`
                : `${daily.dayMasterRelation.archetypeEn} · ${daily.liuRi.nayinEn} · Index ${daily.scores.overall}`}
            </span>
          </div>

          <blockquote className="font-display text-2xl sm:text-3xl font-semibold text-paper-100 leading-[1.34]">
            “{uncutMode
              ? (zh ? daily.editorialOracle.uncutCalloutZh : daily.editorialOracle.uncutCalloutEn)
              : (zh ? daily.editorialOracle.whisperZh : daily.editorialOracle.whisperEn)}”
          </blockquote>
        </div>

        {/* Co-Star × Aesop Stark Editorial DO / DON'T Table */}
        <div className="glass-card rounded-2xl p-5 grid grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <div className="text-[10px] tracking-[0.24em] uppercase text-gold-400 font-semibold">
              {zh ? '今日宜 · DO' : 'DO TODAY'}
            </div>
            <ul className="space-y-2">
              {(zh ? daily.editorialOracle.doListZh : daily.editorialOracle.doListEn).map((item, idx) => (
                <li key={idx} className="text-xs text-paper-100/90 leading-relaxed flex items-start gap-1.5">
                  <span className="text-gold-400 mt-0.5">◈</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 border-l border-white/[0.08] pl-4">
            <div className="text-[10px] tracking-[0.24em] uppercase text-paper-300/55 font-semibold">
              {zh ? '今日忌 · DON’T' : 'AVOID TODAY'}
            </div>
            <ul className="space-y-2">
              {(zh ? daily.editorialOracle.dontListZh : daily.editorialOracle.dontListEn).map((item, idx) => (
                <li key={idx} className="text-xs text-paper-300/75 leading-relaxed flex items-start gap-1.5">
                  <span className="text-paper-300/45 mt-0.5">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 12-Shichen Intraday Curve */}
        <IntradayShichenCompass curve={daily.hourlyCurve} zh={zh} />

        {/* Active Vow Alignment Banner */}
        <ActiveVowDailyBanner zh={zh} />

        {/* Interpersonal Weather + Fast Link to Soul Roster & Momentary Oracle */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="text-[10px] tracking-[0.2em] uppercase text-gold-400 font-semibold">
            {zh ? '今日人際磁場 · INTERPERSONAL WEATHER' : 'INTERPERSONAL WEATHER'}
          </div>
          <p className="text-xs sm:text-sm text-paper-100/90 leading-relaxed">
            {zh ? daily.interpersonalAura.headlineZh : daily.interpersonalAura.headlineEn}
          </p>
          <div className="grid sm:grid-cols-2 gap-2 pt-1 text-xs">
            <div className="rounded-lg bg-white/[0.025] p-2.5 text-paper-200/80">
              {zh ? daily.interpersonalAura.allyCueZh : daily.interpersonalAura.allyCueEn}
            </div>
            <div className="rounded-lg bg-white/[0.025] p-2.5 text-paper-300/70">
              {zh ? daily.interpersonalAura.frictionCueZh : daily.interpersonalAura.frictionCueEn}
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <Link href="/bond" className="flex-1 py-2 rounded-lg border border-gold-500/30 text-center text-xs text-gold-300 hover:bg-gold-500/10">
              {zh ? '查看羈絆星圖今日溫度 →' : 'Check Soul Roster Weather →'}
            </Link>
            <Link href="/oracle" className="flex-1 py-2 rounded-lg border border-white/12 text-center text-xs text-paper-200 hover:border-gold-500/30">
              {zh ? '此刻正糾結一件事？起課 →' : 'Cast Right-Now Oracle →'}
            </Link>
          </div>
        </div>

        {/* 7-Day Rolling Forecast Strip */}
        <SevenDayForecastStrip nodes={daily.sevenDayForecast} zh={zh} />

        {/* AI Synthesis Briefing */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-xs tracking-[0.18em] uppercase text-gold-500/80 mb-3">
            {t('daily.reading')}
          </h3>
          {aiReading ? (
            userIsPro ? (
              <div className="text-sm text-paper-200/90 leading-relaxed space-y-2">
                {aiReading.split('\n').filter((l) => l.trim()).map((line, i) => (
                  <p key={i}>{line.replace(/\*\*/g, '')}</p>
                ))}
              </div>
            ) : (
              <div className="relative">
                <p className="text-sm text-paper-200/85 leading-relaxed mb-2">
                  {aiReading.split('\n').find((l) => l.trim() !== '') || aiReading.slice(0, 140)}
                </p>
                <InlinePaywall onUpgrade={() => router.push('/pricing')} locale={locale} />
              </div>
            )
          ) : (
            <div className="flex items-center gap-2 text-xs text-paper-300/55">
              <span className="w-2 h-2 rounded-full bg-gold-500 animate-ping" />
              {t('daily.generating')}
            </div>
          )}
        </div>

        {/* Personal Longitudinal Cycle Fingerprint (Visible AI Memory Payoff) */}
        {ritualStats && ritualStats.totalCheckIns > 0 && (
          <div className="rounded-2xl border border-gold-500/25 bg-gold-500/[0.05] p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 font-semibold">
                {zh ? '你的專屬應驗週期指紋' : 'YOUR OBSERVED CYCLE FINGERPRINT'}
              </span>
              <span className="text-xs font-mono text-gold-300">
                {ritualStats.totalCheckIns} {zh ? '次印證' : 'logs'}
              </span>
            </div>
            <p className="text-xs text-paper-200/85 leading-relaxed">
              {ritualStats.bestTenGod
                ? (zh
                    ? `根據你累積的打卡檔案，每逢「${ritualStats.bestTenGod.tenGod}」主事之日，你的體感應驗度最高（均分 ${ritualStats.bestTenGod.avgAccuracy}/5）——守護靈已將此規律寫入你的推演記憶。`
                    : `Across your logged history, ${ritualStats.bestTenGod.tenGod} days show your sharpest resonance (${ritualStats.bestTenGod.avgAccuracy}/5) — actively factored into Guardian synthesis.`)
                : (zh
                    ? `已累積 ${ritualStats.totalCheckIns} 天真實體感紀錄（連續 ${ritualStats.currentStreak} 天），滿 5 次後將自動解鎖你的個人高敏十神規律。`
                    : `${ritualStats.totalCheckIns} days logged (${ritualStats.currentStreak}-day streak). Log ${Math.max(1, 5 - ritualStats.totalCheckIns)} more to unlock your peak Ten-God signature.`)}
            </p>
          </div>
        )}

        {/* Export 3:4 Daily Talisman Poster & Share */}
        <div className="flex gap-3">
          <button
            onClick={handleGenerateCard}
            disabled={generatingCard}
            className="flex-1 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void press-effect disabled:opacity-50"
          >
            {generatingCard
              ? (zh ? '鑄造靈籤中…' : 'Forging Talisman…')
              : (zh ? '保存 3:4 今日神諭靈籤卡' : 'Save 3:4 Daily Oracle Card')}
          </button>
          <button
            onClick={handleShareDaily}
            className="px-4 py-3 rounded-xl border border-white/15 text-sm text-paper-200 hover:border-gold-500/45 hover:text-gold-400 transition-colors press-effect"
          >
            {shareCopied ? (zh ? '已複製' : 'Copied') : (zh ? '分享' : 'Share')}
          </button>
        </div>

        {/* Closed-Loop Evening Check-In */}
        <DailyCheckIn
          snapshot={{
            ganZhi: daily.liuRi.ganZhi,
            overall: daily.scores.overall,
            tenGod: daily.dayMasterRelation.tenGod,
            favorability: daily.dayMasterRelation.favorability,
          }}
          onCheckedIn={(s) => {
            setStreak(s);
            setRitualStats(getStats());
          }}
        />

        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            onClick={() => router.push('/journey')}
            className="text-gold-500/80 hover:text-gold-400 transition-colors"
          >
            {t('ritual.viewJourney')}
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="text-paper-300/50 hover:text-gold-400 transition-colors"
          >
            {t('daily.changeBirth')}
          </button>
        </div>
      </div>
    </main>
  );
}
