'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import OnboardingFlow from '@/components/OnboardingFlow';
import { saveProfile, hasProfile, getProfile, UserProfile } from '@/lib/user-profile';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { track } from '@/lib/analytics';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const router = useRouter();
  const { t } = useLocale();

  // Check if user is new (no profile saved)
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

  // Quick action: re-run last reading with saved profile
  const handleContinueReading = () => {
    if (!profile) return;
    track('chart_opened', { source: 'returning_home' });
    const params = new URLSearchParams({
      y: String(profile.year),
      m: String(profile.month),
      d: String(profile.day),
      n: profile.name,
      g: profile.gender,
    });
    if (profile.hour !== null) {
      params.set('h', String(profile.hour));
      params.set('min', String(profile.minute));
      if (profile.cityKey) params.set('city', profile.cityKey);
      if (typeof profile.longitude === 'number') params.set('lon', String(profile.longitude));
      if (typeof profile.tzMeridian === 'number') params.set('tzm', String(profile.tzMeridian));
      if (profile.timeZone) params.set('tzid', profile.timeZone);
      params.set('tb', profile.timeBasis);
    }
    router.push(`/reading?${params.toString()}`);
  };

  const handleOpenDaily = () => {
    track('daily_view', { source: 'returning_home' });
    router.push('/daily');
  };

  const handleSubmit = async (data: BirthFormData) => {
    setLoading(true);
    track('profile_completed', { source: 'birth_form', has_hour: data.hour !== null });
    saveProfile({
      name: data.name || '求問者',
      year: data.year,
      month: data.month,
      day: data.day,
      hour: data.hour,
      minute: data.minute,
      cityKey: data.cityKey,
      longitude: data.longitude,
      tzMeridian: data.tzMeridian,
      timeZone: data.timeZone,
      timeBasis: data.timeBasis,
      gender: data.gender,
      savedAt: new Date().toISOString(),
    });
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
      if (typeof data.longitude === 'number') params.set('lon', String(data.longitude));
      if (typeof data.tzMeridian === 'number') params.set('tzm', String(data.tzMeridian));
      if (data.timeZone) params.set('tzid', data.timeZone);
      params.set('tb', data.timeBasis);
    }
    router.push(`/reading?${params.toString()}`);
  };

  const handleOnboardingComplete = (data: {
    year: number; month: number; day: number; hour: number | null; minute: number;
    cityKey?: string; longitude?: number; tzMeridian?: number; timeZone?: string; timeBasis: 'standard' | 'true-solar';
    name: string; gender: 'male' | 'female'; interests: string[];
  }) => {
    track('profile_completed', { source: 'onboarding', has_hour: data.hour !== null, interest_count: data.interests.length });
    // Save profile
    saveProfile({
      name: data.name || '求問者',
      year: data.year,
      month: data.month,
      day: data.day,
      hour: data.hour,
      minute: data.minute,
      cityKey: data.cityKey,
      longitude: data.longitude,
      tzMeridian: data.tzMeridian,
      timeZone: data.timeZone,
      timeBasis: data.timeBasis,
      gender: data.gender,
      savedAt: new Date().toISOString(),
    });

    // Save interests for personalized readings
    if (typeof window !== 'undefined' && data.interests.length > 0) {
      try {
        localStorage.setItem('daimon_interests', JSON.stringify(data.interests));
      } catch {
        // ignore
      }
    }

    // Navigate to reading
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
      if (typeof data.longitude === 'number') params.set('lon', String(data.longitude));
      if (typeof data.tzMeridian === 'number') params.set('tzm', String(data.tzMeridian));
      if (data.timeZone) params.set('tzid', data.timeZone);
      params.set('tb', data.timeBasis);
    }
    router.push(`/reading?${params.toString()}`);
  };

  // Show onboarding for new users
  if (mounted && showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  return (
    <main className="min-h-screen flex flex-col">

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center px-4 pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gold-500/[0.04] blur-[120px]" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-[200px] rounded-full bg-gold-500/[0.06] blur-[80px]" />
        </div>

        <div className="relative z-10 text-center max-w-3xl mx-auto">
          {/* Floating sigil */}
          <div className="inline-block mb-8 slide-up">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-gold-soft animate-float">
              <span className="text-4xl chinese-char text-gold-500">{'\u547d'}</span>
            </div>
          </div>

          {profile ? (
            <>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3 slide-up slide-up-delay-1">
                <span className="text-gradient-gold">歡迎回來，{profile.name}</span>
              </h1>
              <p className="text-sm sm:text-base text-gray-500 mb-10 slide-up slide-up-delay-2">
                你的命盤已保存 · {profile.year}/{String(profile.month).padStart(2, '0')}/{String(profile.day).padStart(2, '0')}
              </p>
            </>
          ) : (
            <>
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6 slide-up slide-up-delay-1">
                <span className="text-gradient-gold">{t('hero.title')}</span>
              </h1>

              <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed mb-4 slide-up slide-up-delay-2">
                {t('hero.subtitle')}
              </p>

              <div className="flex items-center justify-center gap-3 text-xs text-gray-500 mb-10 slide-up slide-up-delay-2">
                <span>{t('hero.trust1')}</span>
                <span className="text-gold-500/30">&middot;</span>
                <span>{t('hero.trust2')}</span>
                <span className="text-gold-500/30">&middot;</span>
                <span>{t('hero.trust3')}</span>
              </div>

              <a
                href="#reading"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold text-lg glow-gold-soft hover:glow-gold press-effect btn-shimmer transition-all duration-300 slide-up slide-up-delay-3"
              >
                {t('hero.cta')}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </a>
            </>
          )}
        </div>
      </section>

      {/* Returning user: quick actions */}
      {profile && (
        <section id="reading" className="px-4 pb-12 sm:pb-20 scroll-mt-8">
          <div className="max-w-lg mx-auto space-y-3">
            {/* Primary: the daily return loop */}
            <button
              onClick={handleOpenDaily}
              className="w-full p-5 rounded-2xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void press-effect btn-shimmer text-left flex items-center justify-between group"
            >
              <div>
                <div className="font-bold text-base">查看今天的指引</div>
                <div className="text-xs opacity-80 mt-0.5">流日重點 · 行動建議 · 晚間驗證</div>
              </div>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Secondary: stable natal chart */}
            <button
              onClick={handleContinueReading}
              className="block w-full p-5 rounded-2xl bg-void-lighter border border-gold-500/20 press-effect hover:border-gold-500/40 transition-all group text-left"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-base text-gold-500">查看我的命盤</div>
                  <div className="text-xs text-gray-500 mt-0.5">八字四柱 · 計算原理 · AI自省對話</div>
                </div>
                <svg className="w-5 h-5 text-gold-500/60 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>

            {/* Tertiary: Match */}
            <Link
              href="/match"
              className="block w-full p-5 rounded-2xl bg-void-lighter border border-gray-800 press-effect hover:border-gold-500/30 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-base text-gray-200">合盤配對</div>
                  <div className="text-xs text-gray-500 mt-0.5">與TA的命運契合度分析</div>
                </div>
                <svg className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            {/* Change birth data */}
            <button
              onClick={() => setShowOnboarding(true)}
              className="w-full text-center pt-3 text-xs text-gray-600 hover:text-gold-500/70 transition-colors"
            >
              重新填寫生辰資料
            </button>
          </div>
        </section>
      )}

      {/* New user: Birth Form */}
      {!profile && (
        <section id="reading" className="px-4 pb-20 sm:pb-28 scroll-mt-8">
          <div className="max-w-lg mx-auto">
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold mb-3">
                {t('home.formTitle')}
              </h2>
              <p className="text-sm text-gray-500">
                {t('home.formSubtitle')}
              </p>
            </div>
            <BirthForm onSubmit={handleSubmit} loading={loading} />
          </div>
        </section>
      )}

      {/* Focused one-time service */}
      <section className="px-4 pb-12 sm:pb-16">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-gradient-gold">命主專屬服務</h2>
            <p className="text-xs text-gray-500 mt-1">以可核對的八字結果提供靈感，重要決定仍由您和專業人士判斷</p>
          </div>
          <div className="space-y-3">
            <Link href="/naming" className="block w-full p-5 rounded-2xl bg-void-lighter border border-gold-500/25 press-effect hover:border-gold-500/45 transition-all group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-xl chinese-char text-gold-500">{'名'}</span>
                  <div>
                    <div className="font-bold text-base text-gold-500">八字起名</div>
                    <div className="text-xs text-gray-500 mt-0.5">依寶寶喜用神甄選好名，每個名字有來歷</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gold-500/60 group-hover:translate-x-1 transition-transform flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Divider */}
      <div className="divider-gold mx-auto w-full max-w-4xl" />

      {/* Features */}
      <section className="px-4 py-20 sm:py-28">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold mb-4">
              {t('home.feature.title')}
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              {t('home.feature.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {/* Card 1 */}
            <div className="glass-card rounded-2xl p-8 card-hover group">
              <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-6 group-hover:glow-gold-soft transition-all duration-300">
                <span className="text-2xl chinese-char text-gold-500">{'\u67f1'}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-gray-100 mb-3">{t('home.feature1.title')}</h3>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">
                {t('home.feature1.desc')}
              </p>
              <ul className="space-y-2 text-sm text-gray-500">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  <span>{'\u795e\u715e'} &mdash; 神煞星曜</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  <span>{'\u683c\u5c40'} &mdash; 命盤格局</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  <span>大運 &mdash; 十年大運</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  <span>{'\u6d41\u5e74'} &mdash; 年度干支參照</span>
                </li>
              </ul>
            </div>

            {/* Card 2 */}
            <div className="glass-card rounded-2xl p-8 card-hover group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.15)] transition-all duration-300">
                <span className="text-xl">&#9798;&#65039;</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-gray-100 mb-3">{t('home.feature2.title')}</h3>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">
                {t('home.feature2.desc')}
              </p>
              <ul className="space-y-2 text-sm text-gray-500">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-indigo-400/60 flex-shrink-0" />
                  八字日主 + 太陽星座對照
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-indigo-400/60 flex-shrink-0" />
                  五行 + 近似月亮星座參照
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-indigo-400/60 flex-shrink-0" />
                  十神 + 太陽／月亮星座參照
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-indigo-400/60 flex-shrink-0" />
                  差異點作為自省問題
                </li>
              </ul>
            </div>

            {/* Card 3 */}
            <div className="glass-card rounded-2xl p-8 card-hover group">
              <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center mb-6 group-hover:glow-gold-soft transition-all duration-300">
                <span className="text-2xl chinese-char text-gold-500">{'\u5e2b'}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-gray-100 mb-3">{t('home.feature3.title')}</h3>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">
                {t('home.feature3.desc')}
              </p>
              <ul className="space-y-2 text-sm text-gray-500">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  深度性格與人格分析
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  事業、財運、感情洞察
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  把模糊感受整理成可行動問題
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-gold-500/60 flex-shrink-0" />
                  後續追問對話諮詢
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Product proof — only claims backed by the current implementation */}
      <section className="px-4 pb-16 sm:pb-20">
        <div className="max-w-3xl mx-auto glass-card rounded-2xl py-6 px-6 sm:px-10">
          <div className="flex flex-wrap justify-center gap-8 sm:gap-16 text-center">
            <div>
              <div className="text-base font-bold text-gradient-gold font-display">計算可復核</div>
              <div className="text-xs text-gray-500 mt-1">四柱、十神、神煞與大運</div>
            </div>
            <div className="hidden sm:block w-px bg-gray-700/50" />
            <div>
              <div className="text-base font-bold text-gradient-gold font-display">每日會更新</div>
              <div className="text-xs text-gray-500 mt-1">本命盤與今日干支交叉分析</div>
            </div>
            <div className="hidden sm:block w-px bg-gray-700/50" />
            <div>
              <div className="text-base font-bold text-gradient-gold font-display">結果可驗證</div>
              <div className="text-xs text-gray-500 mt-1">記錄實際感受，不製造「必然命運」</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="divider-gold mx-auto w-full" />
      <footer className="py-10 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/20 flex items-center justify-center">
              <span className="text-sm chinese-char text-gold-500">{'\u547d'}</span>
            </div>
            <span className="text-sm font-display text-gray-400">Daimon</span>
          </div>
          <div className="flex flex-col items-center sm:items-end gap-2">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <a href="/pricing" className="hover:text-gold-500 transition-colors">{t('home.footer.pricing')}</a>
              <a href="/privacy" className="hover:text-gold-500 transition-colors">私隱</a>
              <a href="/terms" className="hover:text-gold-500 transition-colors">條款</a>
            </div>
            <p className="text-xs text-gray-600 text-center sm:text-right max-w-sm">
              {t('home.footer.disclaimer')}
            </p>
          </div>
        </div>
        <p className="text-xs text-gray-700 text-center mt-6">
          &copy; {new Date().getFullYear()} Daimon &middot; 八字自省引擎
        </p>
      </footer>
    </main>
  );
}
