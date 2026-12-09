'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { useLocale } from '@/components/LocaleProvider';
import { buildClientSoulMemoryContext, recordSoulMemory } from '@/lib/soul-memory';
import {
  CareerDecisionDossier,
  RelationshipDecisionDossier,
  Period9CompassDossier,
  BilingualNameCandidate,
} from '@/lib/bazi/decisions';
import { isPro } from '@/lib/subscription';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';

type StudioTab = 'career' | 'relationship' | 'compass' | 'naming';

export default function DecisionsStudioPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState<StudioTab>('career');
  const [loading, setLoading] = useState(false);
  const [hasCareerAccess, setHasCareerAccess] = useState(false);
  const [hasRelAccess, setHasRelAccess] = useState(false);
  const [hasNamingAccess, setHasNamingAccess] = useState(false);

  const [careerDossier, setCareerDossier] = useState<CareerDecisionDossier | null>(null);
  const [relDossier, setRelDossier] = useState<RelationshipDecisionDossier | null>(null);
  const [compassDossier, setCompassDossier] = useState<Period9CompassDossier | null>(null);
  const [bilingualNames, setBilingualNames] = useState<BilingualNameCandidate[]>([]);
  const [chineseNames, setChineseNames] = useState<any[]>([]);

  const [heading, setHeading] = useState<number>(180);
  const [sensorActive, setSensorActive] = useState(false);

  const [namingScenario, setNamingScenario] = useState<'baby-zh' | 'executive-en' | 'brand'>('executive-en');
  const [surname, setSurname] = useState('林');
  const [dilemma, setDilemma] = useState('');
  const [bespokeVerdict, setBespokeVerdict] = useState<string | null>(null);
  const [askingAi, setAskingAi] = useState(false);

  useEffect(() => {
    const saved = getProfile();
    setProfile(saved);
    if (typeof window !== 'undefined') {
      const qTab = new URLSearchParams(window.location.search).get('tab');
      if (qTab === 'career' || qTab === 'relationship' || qTab === 'compass' || qTab === 'naming') {
        setTab(qTab);
      }
    }
    const checkUnlock = () => {
      const member = isPro() || isSanctuaryMember();
      setHasCareerAccess(member || hasSkuAccess('career-pivot'));
      setHasRelAccess(member || hasSkuAccess('relationship-crossroads'));
      setHasNamingAccess(member || hasSkuAccess('naming-atelier'));
    };
    checkUnlock();
    void syncServerEntitlements().then(checkUnlock);
    if (!saved) setShowForm(true);
  }, []);

  const fetchDossier = useCallback(async (targetTab: StudioTab, prof: UserProfile, currentHeading = heading, scen = namingScenario, sur = surname) => {
    setLoading(true);
    try {
      const res = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: targetTab,
          year: prof.year,
          month: prof.month,
          day: prof.day,
          hour: prof.hour,
          minute: prof.minute,
          gender: prof.gender,
          longitude: prof.longitude,
          tzMeridian: prof.tzMeridian,
          timeZone: prof.timeZone,
          timeBasis: prof.timeBasis,
          headingDegrees: currentHeading,
          namingScenario: scen,
          surname: sur,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (targetTab === 'career' && data.dossier) setCareerDossier(data.dossier);
      if (targetTab === 'relationship' && data.dossier) setRelDossier(data.dossier);
      if (targetTab === 'compass' && data.dossier) setCompassDossier(data.dossier);
      if (targetTab === 'naming') {
        if (data.candidates) setBilingualNames(data.candidates);
        if (data.chineseCandidates) setChineseNames(data.chineseCandidates);
      }
    } finally {
      setLoading(false);
    }
  }, [heading, namingScenario, surname]);

  useEffect(() => {
    if (profile && !showForm) {
      void fetchDossier(tab, profile);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, profile, showForm]);

  const enableDeviceCompass = async () => {
    if (typeof window === 'undefined') return;
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (DOE && typeof DOE.requestPermission === 'function') {
      try {
        const perm = await DOE.requestPermission();
        if (perm !== 'granted') return;
      } catch {
        return;
      }
    }
    const handler = (ev: DeviceOrientationEvent) => {
      const webkitHeading = (ev as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      const deg = typeof webkitHeading === 'number'
        ? Math.round(webkitHeading)
        : ev.alpha !== null
          ? Math.round((360 - ev.alpha) % 360)
          : null;
      if (deg !== null) {
        setHeading(deg);
        setSensorActive(true);
      }
    };
    window.addEventListener('deviceorientation', handler, true);
  };

  const askBespokeDilemma = async (targetTab: 'career' | 'relationship', qText?: string) => {
    const q = (qText ?? dilemma).trim();
    if (!profile || q.length < 4) return;
    setAskingAi(true);
    setBespokeVerdict(null);
    try {
      navigator.vibrate?.(10);
      const res = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: targetTab, year: profile.year, month: profile.month, day: profile.day,
          hour: profile.hour, minute: profile.minute, gender: profile.gender,
          longitude: profile.longitude, latitude: profile.latitude,
          tzMeridian: profile.tzMeridian, timeZone: profile.timeZone,
          timeBasis: profile.timeBasis, question: q, locale, soulMemory: buildClientSoulMemoryContext(6),
        }),
      });
      const data = await res.json();
      if (data.bespokeVerdict) { setBespokeVerdict(data.bespokeVerdict); recordSoulMemory({ kind: 'decision', summary: q }); }
    } finally { setAskingAi(false); }
  };

  const handleSaveBirth = (data: BirthFormData) => {
    const next: UserProfile = { ...data, savedAt: new Date().toISOString() };
    saveProfile(next);
    setProfile(next);
    setShowForm(false);
  };

  if (showForm) {
    return (
      <main className="min-h-screen pb-20 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <span className="text-[10px] tracking-[0.24em] uppercase text-gold-500/80 block mb-2">
              DECISION DOSSIER STUDIO
            </span>
            <h1 className="font-display text-3xl font-bold text-gradient-gold">
              {zh ? '先校準你的生辰座標' : 'Calibrate Your Coordinates First'}
            </h1>
          </div>
          <BirthForm onSubmit={handleSaveBirth} loading={false} />
        </div>
      </main>
    );
  }

  const TABS: { id: StudioTab; zh: string; en: string; price: string }[] = [
    { id: 'career', zh: '跳槽／創業擇時', en: 'Career & Venture', price: hasCareerAccess ? '✦' : '$5.59' },
    { id: 'relationship', zh: '關係進退決斷', en: 'Stay or Go', price: hasRelAccess ? '✦' : '$3.99' },
    { id: 'compass', zh: '九運空間羅盤', en: 'Period-9 Compass', price: 'Free' },
    { id: 'naming', zh: '喜用神雙語賜名', en: 'Naming Atelier', price: hasNamingAccess ? '✦' : '$7.19' },
  ];

  return (
    <main className="min-h-screen pb-24">
      <header className="border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button onClick={() => router.push('/')} className="text-xs text-paper-300/70 hover:text-gold-400">
            ← {zh ? '返回' : 'Home'}
          </button>
          <span className="font-display font-bold text-gradient-gold">
            {zh ? '現實重大抉擇專案台' : 'Reality Decision Studio'}
          </span>
          <button onClick={() => setShowForm(true)} className="text-xs text-paper-300/60 hover:text-gold-400">
            {zh ? '切換命盤' : 'Edit Chart'}
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => { navigator.vibrate?.(8); setTab(item.id); setBespokeVerdict(null); }}
              className={`rounded-xl p-3 text-left border transition-all press-effect ${
                tab === item.id
                  ? 'bg-gold-500/15 border-gold-500/45 text-gold-300'
                  : 'bg-white/[0.02] border-white/[0.07] text-paper-300/70 hover:border-white/15'
              }`}
            >
              <div className="text-xs font-semibold">{zh ? item.zh : item.en}</div>
              <div className="text-[10px] font-mono text-gold-500/75 mt-0.5">{item.price}</div>
            </button>
          ))}
        </div>

        {loading && (
          <div className="py-12 text-center text-xs text-paper-300/60">
            {zh ? '正在排演本命用神與流月氣機…' : 'Computing deterministic timing dossier…'}
          </div>
        )}

        {!loading && tab === 'career' && careerDossier && (
          <div className="space-y-5 fade-in">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80 block mb-1">
                    {zh ? 'OFFER 談判・跳槽換道・創業立項' : 'OFFER · PIVOT · VENTURE LAUNCH'}
                  </span>
                  <h2 className="font-display text-xl font-bold text-paper-100">
                    {zh ? careerDossier.verdictZh : careerDossier.verdictEn}
                  </h2>
                </div>
                <div className="px-3.5 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/35 text-sm font-mono text-gold-300">
                  {careerDossier.readinessScore}/100
                </div>
              </div>

              <p className="text-sm text-paper-200/85 leading-relaxed">
                {zh ? careerDossier.rationaleZh : careerDossier.rationaleEn}
              </p>

              <div className="rounded-xl bg-white/[0.025] border border-gold-500/25 p-4 space-y-2.5">
                <span className="text-[10px] tracking-[0.18em] uppercase text-gold-300 block">
                  {zh ? '輸入你的真實分岔口 · 生成專屬決斷' : 'YOUR SPECIFIC DILEMMA · BESPOKE VERDICT'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(zh
                    ? ['獵頭給了新 Offer 該不該接？', '現在適合辭職創業嗎？', '該主動談加薪還是先蓄力？']
                    : ['Take the new offer or stay?', 'Leave corporate to launch now?', 'Push for promotion or hold?']
                  ).map((chip) => (
                    <button key={chip} type="button" onClick={() => { setDilemma(chip); void askBespokeDilemma('career', chip); }} className="text-[11px] px-2.5 py-1 rounded-full border border-white/12 bg-void/60 text-paper-200/85 hover:border-gold-400 press-effect">✦ {chip}</button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={dilemma} onChange={(e) => setDilemma(e.target.value)} placeholder={zh ? '例：大廠留守 vs 新創合夥人 Offer…' : 'e.g. Safe BigTech role vs. Series-A lead…'} className="flex-1 min-w-0 bg-void/80 border border-white/10 rounded-xl px-3 py-2 text-xs text-paper-100 focus:border-gold-500 focus:outline-none" />
                  <button type="button" disabled={askingAi || dilemma.trim().length < 4} onClick={() => void askBespokeDilemma('career')} className="px-3.5 min-h-[42px] rounded-xl bg-gold-500/20 border border-gold-500/45 text-gold-200 text-xs font-medium disabled:opacity-45 press-effect">{askingAi ? '…' : (zh ? '推演' : 'Judge')}</button>
                </div>
                {bespokeVerdict && <div className="mt-2 pt-2.5 border-t border-gold-500/20 text-xs text-paper-100 leading-relaxed">{bespokeVerdict}</div>}
              </div>

              <div className="rounded-xl bg-void/70 border border-gold-500/20 p-4 text-xs text-paper-100/90 leading-relaxed">
                <strong className="text-gold-400 block mb-1">
                  {zh ? '談判籌碼與出牌策略：' : 'Negotiation Leverage:'}
                </strong>
                {zh ? careerDossier.negotiationLeverageZh : careerDossier.negotiationLeverageEn}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-500/80 mb-3">
                  {zh ? '未來 6 個月流月推進節奏表' : '6-Month Rolling Execution Windows'}
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(hasCareerAccess ? careerDossier.monthlyWindows : careerDossier.monthlyWindows.slice(0, 2)).map((mw) => (
                    <div key={mw.yearMonth} className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-3.5 flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-gold-400">{mw.yearMonth}</span>
                          <span className="text-xs chinese-char text-paper-100">{mw.ganZhi}</span>
                          <span className="text-[10px] text-paper-300/55">({mw.tenGod})</span>
                        </div>
                        <p className="text-xs text-paper-200/80 mt-1">{zh ? mw.focusZh : mw.focusEn}</p>
                      </div>
                      <span className="text-xs font-mono text-gold-400">{mw.score}</span>
                    </div>
                  ))}
                </div>
              </div>

              {!hasCareerAccess && (
                <div className="pt-2 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => router.push('/pay?sku=career-pivot&promo=DAIMON20&returnUrl=' + encodeURIComponent('/decisions?tab=career'))}
                    className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void text-xs font-semibold press-effect"
                  >
                    {zh ? '8 折解鎖完整 6 個月推進曆與 Offer 深度對比 ($5.59 · 原價 $6.99)' : 'Unlock Full 6-Month Windows & Offer Strategy ($5.59 · 20% Off)'}
                  </button>
                  <p className="text-[11px] text-paper-300/60 text-center">
                    {zh ? '已自動套用首發碼 DAIMON20，可再疊加 +30✦ 註冊積分折抵' : 'Launch code DAIMON20 auto-applied · Stackable with +30✦ free credits'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {!loading && tab === 'relationship' && relDossier && (
          <div className="glass-card rounded-2xl p-6 space-y-5 fade-in">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80 block mb-1">
                  {zh ? '日支夫妻宮 × 流年引動審計' : 'SPOUSE PALACE × ANNUAL TRIGGER AUDIT'}
                </span>
                <h2 className="font-display text-xl font-bold text-paper-100">
                  {zh ? relDossier.verdictZh : relDossier.verdictEn}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-gold-500/12 border border-gold-500/30 text-xs font-mono text-gold-300">
                {relDossier.clarityScore}/100
              </span>
            </div>

            <div className="rounded-xl bg-void/70 border border-white/[0.07] p-4 space-y-2">
              <div className="text-xs font-semibold text-gold-400">
                {zh ? '結構性根因診斷' : 'Core Structural Dynamic'}
              </div>
              <p className="text-xs sm:text-sm text-paper-200/85 leading-relaxed">
                {zh ? relDossier.corePatternZh : relDossier.corePatternEn}
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-gold-400">
                {zh ? '進退試金石（未來 14 天觀察指標）：' : 'Litmus Tests Over the Next 14 Days:'}
              </div>
              {(zh ? relDossier.litmusQuestionsZh : relDossier.litmusQuestionsEn)
                .slice(0, hasRelAccess ? 10 : 1)
                .map((q, idx) => (
                  <div key={idx} className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3 text-xs text-paper-100/90 flex gap-2.5">
                    <span className="text-gold-500 font-mono">0{idx + 1}</span>
                    <span>{q}</span>
                  </div>
                ))}
            </div>

            {hasRelAccess ? (
              <div className="rounded-xl bg-gold-500/[0.06] border border-gold-500/25 p-4 text-xs text-paper-100 leading-relaxed">
                <strong className="text-gold-400">{zh ? '最佳攤牌／定錨時機：' : 'Timing Window: '}</strong>
                {zh ? relDossier.timingAdviceZh : relDossier.timingAdviceEn}
              </div>
            ) : (
              <div className="pt-1 space-y-1.5">
                <button
                  type="button"
                  onClick={() => router.push('/pay?sku=relationship-crossroads&promo=DAIMON20&returnUrl=' + encodeURIComponent('/decisions?tab=relationship'))}
                  className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void text-xs font-semibold press-effect"
                >
                  {zh ? '8 折解鎖全部 3 項進退試金石與攤牌時機全卷 ($3.99 · 原價 $4.99)' : 'Unlock Full Stay-or-Go Litmus Tests & Timing Window ($3.99 · 20% Off)'}
                </button>
                <p className="text-[11px] text-paper-300/60 text-center">
                  {zh ? '已自動套用首發碼 DAIMON20，可再疊加 +30✦ 註冊積分折抵' : 'Launch code DAIMON20 auto-applied · Stackable with +30✦ free credits'}
                </p>
              </div>
            )}
          </div>
        )}

        {!loading && tab === 'compass' && compassDossier && (
          <div className="glass-card rounded-2xl p-6 space-y-5 fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80 block mb-1">
                  {zh ? '三元九運（2024–2043 離火九運）× 喜用神方位' : 'PERIOD-9 LI FIRE ERA (2024–2043) × FAVORABLE SECTORS'}
                </span>
                <h2 className="font-display text-xl font-bold text-paper-100">
                  {zh ? '實景傳感器空間勘察羅盤' : 'Live Sensor Spatial Orientation Compass'}
                </h2>
              </div>
              <button
                type="button"
                onClick={enableDeviceCompass}
                className="px-3.5 py-2 rounded-xl bg-gold-500/15 border border-gold-500/35 text-xs text-gold-300 font-medium press-effect"
              >
                {sensorActive
                  ? (zh ? `陀螺儀實時朝向 ${heading}°` : `Live Gyro ${heading}°`)
                  : (zh ? '開啟手機實景陀螺儀朝向' : 'Enable Phone Gyro Compass')}
              </button>
            </div>

            <div className="rounded-2xl bg-void/80 border border-gold-500/25 p-5 text-center space-y-3">
              <div className="text-4xl font-mono font-bold text-gradient-gold">{heading}°</div>
              <div className="text-sm text-paper-100 font-medium">
                {compassDossier.facingSector
                  ? (zh
                      ? `當前正對：${compassDossier.facingSector.directionZh}（${compassDossier.facingSector.trigram} · 九運${compassDossier.facingSector.period9StarZh}）`
                      : `Currently Facing: ${compassDossier.facingSector.directionEn} — ${compassDossier.facingSector.period9StarEn}`)
                  : ''}
              </div>
              {compassDossier.facingSector && (
                <p className="text-xs text-paper-200/80 max-w-md mx-auto">
                  {zh ? compassDossier.facingSector.useCaseZh : compassDossier.facingSector.useCaseEn}
                </p>
              )}
              <div className="pt-2 max-w-sm mx-auto">
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={heading}
                  onChange={(e) => {
                    const nextDeg = Number(e.target.value);
                    setHeading(nextDeg);
                    if (profile) void fetchDossier('compass', profile, nextDeg);
                  }}
                  aria-label="Compass degrees"
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-paper-300/45 mt-1">
                  <span>0° N</span>
                  <span>90° E</span>
                  <span>180° S {zh ? '(九紫旺位)' : '(Star-9 Peak)'}</span>
                  <span>270° W</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-gold-500/[0.06] border border-gold-500/25 p-4 text-xs text-paper-100 leading-relaxed">
                <div className="text-gold-400 font-semibold mb-1">{zh ? '書桌／辦公朝向建議' : 'Desk & Deep-Work Facing'}</div>
                {zh ? compassDossier.deskRecommendationZh : compassDossier.deskRecommendationEn}
              </div>
              <div className="rounded-xl bg-white/[0.025] border border-white/[0.08] p-4 text-xs text-paper-100 leading-relaxed">
                <div className="text-gold-400 font-semibold mb-1">{zh ? '床頭安神朝向建議' : 'Sleep & Recovery Headboard'}</div>
                {zh ? compassDossier.bedHeadRecommendationZh : compassDossier.bedHeadRecommendationEn}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {compassDossier.sectors.map((sec) => (
                <div
                  key={sec.directionEn}
                  className={`rounded-xl p-3 border text-xs ${
                    sec.favorability === 'prime'
                      ? 'border-gold-500/40 bg-gold-500/10'
                      : sec.favorability === 'supportive'
                        ? 'border-white/15 bg-white/[0.03]'
                        : 'border-white/[0.05] bg-void/50 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold text-paper-100">
                    <span>{zh ? sec.directionZh : sec.directionEn}</span>
                    <span className="text-[10px] font-mono text-gold-400">{sec.score}</span>
                  </div>
                  <div className="text-[10px] text-gold-500/80 mt-0.5">
                    {zh ? sec.period9StarZh : sec.period9StarEn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && tab === 'naming' && (
          <div className="glass-card rounded-2xl p-6 space-y-5 fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] tracking-[0.2em] uppercase text-gold-500/80 block mb-1">
                  {zh ? '本命喜用神 × 音律字義雙語定製' : 'FAVORABLE ELEMENT × PHONETIC NAMING ATELIER'}
                </span>
                <h2 className="font-display text-xl font-bold text-paper-100">
                  {zh ? '喜用神雙語賜名館' : 'Auspicious Bilingual Naming Atelier'}
                </h2>
              </div>

              <div className="flex gap-1.5">
                {([
                  { id: 'executive-en', zh: '職場英文名', en: 'Executive English' },
                  { id: 'brand', zh: '九運品牌名', en: 'Venture / Brand' },
                  { id: 'baby-zh', zh: '古雅中文名', en: 'Classical Chinese' },
                ] as const).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setNamingScenario(sc.id);
                      if (profile) void fetchDossier('naming', profile, heading, sc.id, surname);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs border ${
                      namingScenario === sc.id
                        ? 'bg-gold-500/15 border-gold-500/45 text-gold-300'
                        : 'border-white/10 text-paper-300/65'
                    }`}
                  >
                    {zh ? sc.zh : sc.en}
                  </button>
                ))}
              </div>
            </div>

            {namingScenario === 'baby-zh' && (
              <div className="flex items-center gap-2 max-w-xs">
                <input
                  type="text"
                  maxLength={2}
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder={zh ? '輸入姓氏' : 'Surname'}
                  className="bg-void-lighter border border-white/15 rounded-lg px-3 py-1.5 text-sm text-paper-100 w-28"
                />
                <button
                  type="button"
                  onClick={() => profile && fetchDossier('naming', profile, heading, 'baby-zh', surname)}
                  className="px-3.5 py-1.5 rounded-lg bg-gold-500 text-void text-xs font-semibold"
                >
                  {zh ? '重新甄選' : 'Generate'}
                </button>
              </div>
            )}

            {namingScenario !== 'baby-zh' ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {(hasNamingAccess ? bilingualNames : bilingualNames.slice(0, 2)).map((cand) => (
                  <div key={cand.name} className="rounded-xl bg-white/[0.025] border border-gold-500/20 p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-bold text-gold-300">{cand.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-gold-500/10 text-gold-400 font-mono">
                        {cand.primaryElement} · {cand.vibeTag}
                      </span>
                    </div>
                    <div className="text-[11px] text-paper-300/60">{cand.phonetic}</div>
                    <p className="text-xs text-paper-100/90 leading-relaxed">
                      {zh ? cand.meaningZh : cand.meaningEn}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {(hasNamingAccess ? chineseNames.slice(0, 8) : chineseNames.slice(0, 2)).map((item, idx) => (
                  <div key={idx} className="rounded-xl bg-white/[0.025] border border-gold-500/20 p-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xl chinese-char font-bold text-gold-300">{item.fullName}</span>
                      <span className="text-xs font-mono text-gold-400">{item.score}</span>
                    </div>
                    <div className="text-[11px] text-paper-300/60">{item.pinyin} · {item.elements?.join(' + ')}</div>
                    <p className="text-xs text-paper-200/85 leading-relaxed">{item.meaning}</p>
                  </div>
                ))}
              </div>
            )}

            {!hasNamingAccess && (
              <div className="pt-2 space-y-2">
                <p className="text-xs text-paper-300/65 text-center">
                  {zh
                    ? '已免費預覽前 2 組喜用神定製方案，解鎖全卷獲取完整 8 組典藏方案與字義平仄解析（已自動套用 DAIMON20 八折）'
                    : 'Previewing top 2 favorable-element candidates. Unlock the full 8-name curated dossier (DAIMON20 -20% auto-applied):'}
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/pay?sku=naming-atelier&promo=DAIMON20&returnUrl=' + encodeURIComponent('/decisions?tab=naming'))}
                  className="w-full min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void text-xs font-semibold press-effect"
                >
                  {zh ? '8 折解鎖喜用神雙語賜名館全案 8 組典藏 ($7.19 · 原價 $8.99)' : 'Unlock Full 8-Name Bilingual Naming Atelier ($7.19 · 20% Off)'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
