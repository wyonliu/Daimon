'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import OnboardingFlow from '@/components/OnboardingFlow';
import ElementalParticleCanvas from '@/components/ElementalParticleCanvas';
import { saveProfile, getProfile, UserProfile } from '@/lib/user-profile';
import { calculateBazi } from '@/lib/bazi/calculator';
import { calculateDailyDestiny } from '@/lib/bazi/daily';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { track } from '@/lib/analytics';
import BondWeatherStrip from '@/components/BondWeatherStrip';
import { getDiurnalAtmosphere } from '@/lib/soul-memory';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const diurnal = useMemo(() => getDiurnalAtmosphere(), []);
  const [uncutHero, setUncutHero] = useState(() => getDiurnalAtmosphere().isLateNight);
  const router = useRouter();
  const { t, locale, setLocale } = useLocale();
  const zh = locale === 'zh-TW';

  useEffect(() => {
    setMounted(true);
    const p = getProfile();
    if (!p) {
      setShowOnboarding(true);
    } else {
      setProfileState(p);
    }
    track('landing_view', { has_profile: Boolean(p) });
  }, []);

  // Instant client-side zero-latency Oracle Whisper for returning users
  const liveSnapshot = useMemo(() => {
    if (!profile) return null;
    try {
      const bazi = calculateBazi(profile.year, profile.month, profile.day, profile.hour, profile.gender, {
        minute: profile.minute,
        longitude: profile.longitude,
        tzMeridian: profile.tzMeridian,
        timeZone: profile.timeZone,
        timeBasis: profile.timeBasis,
      });
      const daily = calculateDailyDestiny(bazi);
      return { bazi, daily };
    } catch {
      return null;
    }
  }, [profile]);

  const buildReadingQuery = (data: {
    year: number; month: number; day: number; hour: number | null; minute: number;
    cityKey?: string; latitude?: number; longitude?: number; tzMeridian?: number; timeZone?: string;
    timeBasis: 'standard' | 'true-solar'; name: string; gender: 'male' | 'female';
  }) => {
    const params = new URLSearchParams({
      y: String(data.year),
      m: String(data.month),
      d: String(data.day),
      n: data.name,
      g: data.gender,
    });
    if (data.hour !== null) {
      params.set('h', String(data.hour));
      params.set('min', String(data.minute));
      if (data.cityKey) params.set('city', data.cityKey);
      if (typeof data.latitude === 'number') params.set('lat', String(data.latitude));
      if (typeof data.longitude === 'number') params.set('lon', String(data.longitude));
      if (typeof data.tzMeridian === 'number') params.set('tzm', String(data.tzMeridian));
      if (data.timeZone) params.set('tzid', data.timeZone);
      params.set('tb', data.timeBasis);
    }
    return params.toString();
  };

  const handleContinueReading = () => {
    if (!profile) return;
    track('chart_opened', { source: 'returning_home' });
    router.push(`/reading?${buildReadingQuery(profile)}`);
  };

  const handleSubmit = async (data: BirthFormData) => {
    setLoading(true);
    track('profile_completed', { source: 'birth_form', has_hour: data.hour !== null });
    const nextProfile: UserProfile = {
      name: data.name || (zh ? '求問者' : 'Seeker'),
      year: data.year,
      month: data.month,
      day: data.day,
      hour: data.hour,
      minute: data.minute,
      cityKey: data.cityKey,
      latitude: (data as { latitude?: number }).latitude,
      longitude: data.longitude,
      tzMeridian: data.tzMeridian,
      timeZone: data.timeZone,
      timeBasis: data.timeBasis,
      gender: data.gender,
      savedAt: new Date().toISOString(),
    };
    saveProfile(nextProfile);
    router.push(`/reading?${buildReadingQuery(nextProfile)}`);
  };

  const handleOnboardingComplete = (data: {
    year: number; month: number; day: number; hour: number | null; minute: number;
    cityKey?: string; latitude?: number; longitude?: number; tzMeridian?: number; timeZone?: string; timeBasis: 'standard' | 'true-solar';
    name: string; gender: 'male' | 'female'; interests: string[];
  }) => {
    track('profile_completed', { source: 'onboarding', has_hour: data.hour !== null, interest_count: data.interests.length });
    const nextProfile: UserProfile = {
      name: data.name || (zh ? '求問者' : 'Seeker'),
      year: data.year,
      month: data.month,
      day: data.day,
      hour: data.hour,
      minute: data.minute,
      cityKey: data.cityKey,
      latitude: (data as { latitude?: number }).latitude,
      longitude: data.longitude,
      tzMeridian: data.tzMeridian,
      timeZone: data.timeZone,
      timeBasis: data.timeBasis,
      gender: data.gender,
      savedAt: new Date().toISOString(),
    };
    saveProfile(nextProfile);
    if (typeof window !== 'undefined' && data.interests.length > 0) {
      try {
        localStorage.setItem('daimon_interests', JSON.stringify(data.interests));
      } catch {
        // ignore
      }
    }
    router.push(`/reading?${buildReadingQuery(nextProfile)}`);
  };

  if (mounted && showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  const activeElement = (liveSnapshot?.bazi.dayMaster.elementEn as 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water') || 'Metal';

  return (
    <main className="min-h-screen flex flex-col pb-24 relative">
      {/* Minimal Museum Header */}
      <header className="relative z-20 max-w-4xl w-full mx-auto px-5 pt-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="font-display text-sm tracking-[0.28em] uppercase text-gold-400 font-semibold">DAIMON</span>
          {liveSnapshot && (
            <span className="text-[10px] font-mono text-paper-300/45 hidden sm:inline">
              · {liveSnapshot.daily.liuRi.ganZhi}{zh ? '日' : ''}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/settings" className="text-xs text-paper-300/60 hover:text-gold-400 transition-colors px-2 py-1">
            {zh ? '設定' : 'Account'}
          </Link>
          <Link href="/pricing" className="text-xs text-gold-400/90 hover:text-gold-300 transition-colors px-2 py-1">
            {zh ? '聖殿' : 'Sanctuary'}
          </Link>
          <button
            type="button"
            onClick={() => setLocale(zh ? 'en' : 'zh-TW')}
            className="text-[11px] px-2.5 py-1 rounded-full border border-white/12 text-paper-200/85 hover:border-gold-500/45 transition-colors"
          >
            {zh ? 'EN' : '繁中'}
          </button>
        </div>
      </header>

      {/* Returning User: Editorial Oracle Whisper Hero + Addictive Ritual Hub */}
      {profile && liveSnapshot ? (
        <section className="relative z-10 max-w-2xl w-full mx-auto px-5 pt-10 pb-8 space-y-7">
          <ElementalParticleCanvas element={activeElement} intensity={0.75} size={300} className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-25 -z-10" />

          <div className="rounded-2xl border border-gold-500/20 bg-white/[0.02] px-4 py-2.5">
            <span className="text-[10px] tracking-[0.22em] uppercase text-gold-300 font-medium block">{zh ? diurnal.greetingZh : diurnal.greetingEn}</span>
            <p className="text-[11px] text-paper-300/70 mt-0.5 leading-relaxed">{zh ? diurnal.sublineZh : diurnal.sublineEn}</p>
          </div>
          <div className="relative space-y-5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/90 font-medium truncate">
                {zh
                  ? `${profile.name} · ${liveSnapshot.bazi.soulPrism.guardianTitleZh}`
                  : `${profile.name.toUpperCase()} · ${liveSnapshot.bazi.soulPrism.guardianTitleEn}`}
              </span>
              <button
                type="button"
                onClick={() => setUncutHero((v) => !v)}
                className={`flex-shrink-0 whitespace-nowrap text-[10px] tracking-[0.12em] uppercase px-3 py-1 rounded-full border transition-all ${
                  uncutHero
                    ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold'
                    : 'border-white/15 text-paper-300/75 hover:border-gold-500/40'
                }`}
              >
                {uncutHero ? (zh ? '◈ 真話已開' : '◈ Uncut Mirror') : (zh ? '真話切面' : 'Uncut Truth')}
              </button>
            </div>

            {/* Huge Museum Serif Aphorism */}
            <blockquote className="font-display text-2xl sm:text-4xl font-semibold text-paper-100 leading-[1.32] tracking-tight">
              “{uncutHero
                ? (zh ? liveSnapshot.daily.editorialOracle.uncutCalloutZh : liveSnapshot.daily.editorialOracle.uncutCalloutEn)
                : (zh ? liveSnapshot.daily.editorialOracle.whisperZh : liveSnapshot.daily.editorialOracle.whisperEn)}”
            </blockquote>

            {/* Stark DO / DON'T Editorial Micro-Strip */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-xs">
              <div className="space-y-1.5">
                <div className="text-[10px] tracking-[0.22em] uppercase text-gold-400 font-semibold">
                  {zh ? '今日宜 · DO' : 'TODAY · DO'}
                </div>
                <p className="text-paper-100/90 leading-relaxed">
                  {zh ? liveSnapshot.daily.editorialOracle.doListZh[0] : liveSnapshot.daily.editorialOracle.doListEn[0]}
                </p>
              </div>
              <div className="space-y-1.5 border-l border-white/[0.08] pl-4">
                <div className="text-[10px] tracking-[0.22em] uppercase text-paper-300/55 font-semibold">
                  {zh ? '今日忌 · DON’T' : 'TODAY · DON’T'}
                </div>
                <p className="text-paper-300/75 leading-relaxed">
                  {zh ? liveSnapshot.daily.editorialOracle.dontListZh[0] : liveSnapshot.daily.editorialOracle.dontListEn[0]}
                </p>
              </div>
            </div>
          </div>

          <BondWeatherStrip userBazi={liveSnapshot.bazi} zh={zh} />

          {/* High-Addiction Action Grid */}
          <div className="space-y-3 pt-2">
            {/* Primary 1: Past-Life Blind Verification + 80-Year Timeline */}
            <button
              onClick={handleContinueReading}
              className="w-full p-5 rounded-2xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void press-effect text-left flex items-center justify-between group"
            >
              <div>
                <div className="text-[10px] tracking-[0.22em] uppercase font-semibold opacity-80">
                  {zh ? '時光盲測三連擊 × 80年大運時間軸' : '3-HIT PAST BLIND TEST & 80-YEAR TIMELINE'}
                </div>
                <div className="font-display font-bold text-lg mt-0.5">
                  {zh ? '核驗過往三年劇震 · 對話本命守護靈' : 'Verify Past Turning Points & Consult Guardian'}
                </div>
              </div>
              <span className="text-lg group-hover:translate-x-1 transition-transform">→</span>
            </button>

            {/* Primary 2: 2x2 High-Frequency Daily & Impulse Hooks */}
            <div className="grid sm:grid-cols-2 gap-3">
              <Link
                href="/oracle"
                className="p-4 rounded-2xl glass-card border border-gold-500/25 hover:border-gold-400/55 transition-all block group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400">
                    {zh ? '此刻問事 · 梅花起課' : 'RIGHT-NOW ORACLE'}
                  </span>
                  <span className="text-sm text-gold-300 font-serif">䷀</span>
                </div>
                <div className="font-display font-semibold text-base text-paper-100 group-hover:text-gold-300 transition-colors">
                  {zh ? '正糾結一件事？按住成卦' : 'Torn on a Move? Hold to Cast'}
                </div>
                <p className="text-xs text-paper-300/60 mt-1">
                  {zh ? '裁決現在出手還是等下一個吉時' : 'Exact verdict + next 24h golden hour'}
                </p>
              </Link>

              <Link
                href="/bond"
                className="p-4 rounded-2xl glass-card hover:border-gold-500/45 transition-all block group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400">
                    {zh ? '羈絆星圖 · 實時氣象' : 'SOUL ROSTER WEATHER'}
                  </span>
                  <span className="text-xs font-mono text-gold-300">LIVE</span>
                </div>
                <div className="font-display font-semibold text-base text-paper-100 group-hover:text-gold-300 transition-colors">
                  {zh ? '今天誰在旺你 · 誰易擦火' : 'Who Warms or Drains You Today'}
                </div>
                <p className="text-xs text-paper-300/60 mt-1">
                  {zh ? '伴侶／合夥人每日溫度與大運同頻率' : 'Daily chemistry radar & decade sync'}
                </p>
              </Link>

              <Link
                href="/daily"
                className="p-4 rounded-2xl glass-card hover:border-gold-500/45 transition-all block group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80">
                    {zh ? '十二時辰 × 七日預報' : '12-SHICHEN & 7-DAY TIDE'}
                  </span>
                  <span className="text-xs font-mono text-gold-400">{liveSnapshot.daily.scores.overall}</span>
                </div>
                <div className="font-display font-semibold text-base text-paper-100 group-hover:text-gold-300 transition-colors">
                  {zh ? '今日時辰高低點與未來七日吉凶' : 'Intraday Peaks & 7-Day Forecast'}
                </div>
                <p className="text-xs text-paper-300/60 mt-1">
                  {zh ? '提前鎖定本週破局日與防沖避坑日' : 'Spot this week’s strike peak & guardrails'}
                </p>
              </Link>

              <Link
                href="/decisions"
                className="p-4 rounded-2xl glass-card hover:border-gold-500/45 transition-all block group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80">
                    {zh ? '現實重大抉擇台' : 'DECISION STUDIO'}
                  </span>
                  <span className="text-xs text-gold-400">◈</span>
                </div>
                <div className="font-display font-semibold text-base text-paper-100 group-hover:text-gold-300 transition-colors">
                  {zh ? '跳槽擇時 · 九運羅盤 · 雙語賜名' : 'Career Pivot · Gyro Compass · Naming'}
                </div>
                <p className="text-xs text-paper-300/60 mt-1">
                  {zh ? '高籌碼現實決策的結構化專案交付' : 'Structured dossiers for high-stakes calls'}
                </p>
              </Link>
            </div>

            <div className="pt-3 text-center">
              <button
                onClick={() => setShowOnboarding(true)}
                className="text-xs text-paper-300/45 hover:text-gold-400 transition-colors"
              >
                {zh ? '切換命盤／重新開啟真太陽時入殿儀式' : 'Switch Chart or Recalibrate Birth Coordinates'}
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* First-Time Visitor Fallback (if Onboarding dismissed) */
        <section className="relative z-10 px-4 pt-12 pb-16">
          <ElementalParticleCanvas element="Metal" intensity={0.8} size={300} className="absolute top-0 left-1/2 -translate-x-1/2 opacity-25 -z-10" />
          <div className="relative z-10 text-center max-w-2xl mx-auto mb-10 space-y-4">
            <span className="text-[11px] tracking-[0.26em] uppercase text-gold-400 block">
              EASTERN FOUR PILLARS × WESTERN ASTROLABE
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-gradient-gold leading-[1.15]">
              {zh ? '西盤解構你是誰，東盤鎖定何時進退' : 'Western charts tell you WHO you are. Eastern Pillars tell you WHEN to move.'}
            </h1>
            <p className="text-sm sm:text-base text-paper-200/75 max-w-xl mx-auto leading-relaxed">
              {t('hero.subtitle')}
            </p>
          </div>
          <div className="relative z-10 max-w-lg mx-auto">
            <BirthForm onSubmit={handleSubmit} loading={loading} />
          </div>
        </section>
      )}

      <footer className="mt-auto pt-8 px-4 border-t border-white/[0.06] text-center text-xs text-paper-300/45 space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-5">
          <Link href="/almanac" className="hover:text-gold-400">{zh ? '擇時年鑑' : '2026–2027 Almanac'}</Link>
          <Link href="/vows" className="hover:text-gold-400 text-gold-300">{zh ? '心願聖殿' : 'Vow Sanctuary'}</Link>
          <Link href="/oracle" className="hover:text-gold-400">{zh ? '此刻問事' : 'Momentary Oracle'}</Link>
          <Link href="/bond" className="hover:text-gold-400">{zh ? '羈絆星圖' : 'Soul Roster'}</Link>
          <Link href="/decisions" className="hover:text-gold-400">{zh ? '重大抉擇' : 'Decisions'}</Link>
          <Link href="/pricing" className="hover:text-gold-400">{zh ? '聖殿方案' : 'Pricing'}</Link>
          <Link href="/privacy" className="hover:text-gold-400">{zh ? '私隱' : 'Privacy'}</Link>
          <Link href="/terms" className="hover:text-gold-400">{zh ? '條款' : 'Terms'}</Link>
        </div>
        <p>Daimon v0.9.0 · daimon.quest · {t('home.footer.disclaimer')}</p>
      </footer>
    </main>
  );
}
