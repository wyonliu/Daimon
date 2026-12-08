'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import BaziChart from '@/components/BaziChart';
import ChatInterface from '@/components/ChatInterface';
import ShareCard from '@/components/ShareCard';
import PrecisionProof from '@/components/PrecisionProof';
import PaywallModal from '@/components/PaywallModal';
import InlinePaywall from '@/components/InlinePaywall';
import { getStoredBlindVerdicts, StoredBlindVerdict } from '@/components/PastBlindTestDeck';
import { BaziResult } from '@/lib/bazi/calculator';
import { ZodiacResult } from '@/lib/astro/zodiac';
import { EvidenceGraph } from '@/lib/synthesis/evidence-graph';
import { canUseReading, useReading, getUserPlan, getReadingsRemaining, isPro } from '@/lib/subscription';
import { useLocale } from '@/components/LocaleProvider';
import { findCity } from '@/lib/bazi/cities';
import { getAnonymousId } from '@/lib/analytics';
import { getRecentEntries } from '@/lib/ritual';
import { buildClientSoulMemoryContext } from '@/lib/soul-memory';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';
import { fetchCreditsState } from '@/lib/credits-client';

function ReadingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t, locale } = useLocale();
  const zh = locale === 'zh-TW';

  const year = searchParams.get('y');
  const month = searchParams.get('m');
  const day = searchParams.get('d');
  const hour = searchParams.get('h');
  const minute = searchParams.get('min') || '0';
  const city = searchParams.get('city');
  const cityObj = findCity(city);
  const cityLabel = cityObj ? (zh ? cityObj.zh : cityObj.en) : city;
  const longitude = searchParams.get('lon');
  const latitude = searchParams.get('lat') || (cityObj ? String(cityObj.lat) : undefined);
  const tzMeridian = searchParams.get('tzm');
  const timeZone = searchParams.get('tzid');
  const timeBasis = searchParams.get('tb') === 'true-solar' ? 'true-solar' : 'standard';
  const name = searchParams.get('n') || (zh ? '求問者' : 'Seeker');
  const gender = searchParams.get('g') || 'male';

  const [bazi, setBazi] = useState<BaziResult | null>(null);
  const [zodiac, setZodiac] = useState<ZodiacResult | null>(null);
  const [evidenceGraph, setEvidenceGraph] = useState<EvidenceGraph | null>(null);
  const [baziText, setBaziText] = useState('');
  const [zodiacText, setZodiacText] = useState('');
  const [initialReading, setInitialReading] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'chart' | 'reading' | 'share' | 'verify'>('chart');
  const [uncutMode, setUncutMode] = useState(false);
  const [blindVerdicts, setBlindVerdicts] = useState<StoredBlindVerdict[]>([]);
  const [showPaywall, setShowPaywall] = useState(false);
  const [readingsRemaining, setReadingsRemaining] = useState(3);
  const [userIsPro, setUserIsPro] = useState(false);
  const [readingCounted, setReadingCounted] = useState(false);
  const [subscriptionChecked, setSubscriptionChecked] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const [showInlinePaywall, setShowInlinePaywall] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [pendingYearPrompt, setPendingYearPrompt] = useState<string | null>(null);

  const handleShareReading = async () => {
    if (!bazi) return;
    const pillars = [bazi.year, bazi.month, bazi.day, ...(bazi.hourKnown ? [bazi.hour] : [])]
      .filter(Boolean)
      .map((p) => `${p.stem}${p.branch}`)
      .join(' ');
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://daimon.quest';
    const text = zh
      ? `我的 Daimon 本命稜鏡：${bazi.soulPrism.guardianTitleZh}（${pillars}）｜解讀你的時空座標 ${origin}`
      : `My Daimon Natal Prism: ${bazi.soulPrism.guardianTitleEn} (${pillars}) | Decode your timing at ${origin}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2500);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    const check = (proFlag: boolean) => {
      setUserIsPro(proFlag);
      setReadingsRemaining(getReadingsRemaining());
      if (proFlag) {
        setShowPaywall(false);
        setIsTruncated(false);
        setShowInlinePaywall(false);
      } else if (!canUseReading()) {
        setShowPaywall(true);
        setLoading(false);
      } else {
        const plan = getUserPlan();
        if (plan.freeReadingsUsed > 0) setIsTruncated(true);
      }
      setSubscriptionChecked(true);
    };
    check(isPro() || isSanctuaryMember() || hasSkuAccess('annual-pivot'));
    void Promise.all([syncServerEntitlements(), fetchCreditsState()]).then(([, cred]) => {
      if (isSanctuaryMember() || hasSkuAccess('annual-pivot') || (cred?.wallet?.balance ?? 0) >= 5) {
        check(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!year || !month || !day) {
      router.push('/');
      return;
    }
    if (!subscriptionChecked || showPaywall) return;

    async function loadData() {
      try {
        const recentCheckIns = getRecentEntries(7).map((e) => ({
          date: e.date,
          ganZhi: e.ganZhi,
          tenGod: e.tenGod,
          accuracy: e.accuracy,
          mood: e.mood,
          note: e.note,
        }));

        const calcResponse = await fetch('/api/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            year, month, day, hour, minute, gender,
            longitude, latitude, tzMeridian, timeZone, timeBasis,
            recentCheckIns,
          }),
        });

        if (!calcResponse.ok) throw new Error('Calculation failed');
        const calcData = await calcResponse.json();

        setBazi(calcData.bazi);
        setZodiac(calcData.zodiac);
        setEvidenceGraph(calcData.evidenceGraph || null);
        setBaziText(calcData.baziText);
        setZodiacText(calcData.zodiacText);

        const storedBlind = calcData.bazi?.birthInfo?.solar
          ? getStoredBlindVerdicts(calcData.bazi.birthInfo.solar)
          : [];
        setBlindVerdicts(storedBlind);
        setLoading(false);
        setInitialReading('');

        const chatResponse = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            baziText: calcData.baziText,
            zodiacText: calcData.zodiacText,
            evidenceGraph: calcData.evidenceGraph,
            anonymousId: getAnonymousId(),
            recentCheckIns,
            soulMemory: buildClientSoulMemoryContext(8),
            blindTestVerdicts: storedBlind,
            voiceTone: uncutMode ? 'uncut' : 'sanctuary',
            isInitial: true,
            truncated: isTruncated,
            locale,
          }),
        });

        if (!chatResponse.ok) throw new Error('AI reading failed');

        const reader = chatResponse.body?.getReader();
        if (!reader) throw new Error('No reader');

        const decoder = new TextDecoder();
        let fullText = '';
        let sseBuf = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          sseBuf += decoder.decode(value, { stream: true });
          const lines = sseBuf.split('\n');
          sseBuf = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.paywall) {
                  setShowInlinePaywall(true);
                } else if (parsed.text) {
                  fullText += parsed.text;
                  setInitialReading(fullText);
                }
              } catch {
                // ignore partial chunk
              }
            }
          }
        }

        if (!readingCounted && fullText.length > 100) {
          useReading();
          setReadingCounted(true);
          setReadingsRemaining(getReadingsRemaining());
        }

        setLoading(false);
      } catch (err) {
        console.error('Error loading reading:', err);
        setError(zh ? '生成解讀失敗，請稍後再試。' : 'Unable to synthesize your chart right now. Please try again.');
        setLoading(false);
      }
    }

    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month, day, hour, minute, longitude, latitude, tzMeridian, timeZone, timeBasis, router, showPaywall, subscriptionChecked, isTruncated, locale, uncutMode]);

  if (showPaywall) {
    const plan = getUserPlan();
    return (
      <main className="min-h-screen">
        <PaywallModal
          onDismiss={() => router.push('/')}
          readingsUsed={plan.freeReadingsUsed}
          maxReadings={plan.maxFreeReadings}
          chartPattern={bazi?.chartPattern ? `${bazi.chartPattern.name} (${bazi.chartPattern.nameEn})` : undefined}
          branchClashes={bazi?.branchInteractions?.filter((bi: { type: string }) => bi.type === 'clash').length}
        />
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md fade-in">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <span className="text-red-400 text-xl">!</span>
          </div>
          <h1 className="text-xl font-bold text-paper-100 mb-2">{t('reading.error.title')}</h1>
          <p className="text-sm text-paper-300/70 mb-6 leading-relaxed">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold press-effect"
          >
            {t('reading.error.retry')}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-20">
      <header className="border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-paper-300/70 hover:text-gold-400 transition-colors press-effect"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm hidden sm:inline">{t('reading.back')}</span>
          </button>

          <div className="text-center min-w-0">
            <span className="text-gold-500 font-display font-bold tracking-wide">Daimon</span>
            <span className="text-paper-300/50 text-xs ml-2 hidden sm:inline">
              {`${name} · ${year}/${month}/${day}${hour ? ` ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}` : ''}${cityLabel ? ` · ${cityLabel}` : ''}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { navigator.vibrate?.(12); setUncutMode((v) => !v); }}
              className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
                uncutMode
                  ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold'
                  : 'border-white/15 text-paper-300/65 hover:border-gold-500/35'
              }`}
            >
              {uncutMode ? (zh ? '◈ 真話手術刀' : '◈ Uncut Mirror') : (zh ? '溫潤庇護' : 'Sanctuary')}
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-white/[0.06] px-4">
        <div className="max-w-6xl mx-auto flex gap-1 tabs-scroll">
          <button
            onClick={() => setActiveTab('chart')}
            className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 ${
              activeTab === 'chart' ? 'border-gold-500 text-gold-400' : 'border-transparent text-paper-300/55 hover:text-paper-100'
            }`}
          >
            {t('reading.tab.chart')}
          </button>
          <button
            onClick={() => setActiveTab('reading')}
            className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'reading' ? 'border-gold-500 text-gold-400' : 'border-transparent text-paper-300/55 hover:text-paper-100'
            }`}
          >
            {t('reading.tab.reading')}
            {loading && initialReading === '' && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-500" />
              </span>
            )}
            {initialReading && !loading && (
              <span className="w-2 h-2 bg-emerald-400 rounded-full inline-block" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('share')}
            className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 ${
              activeTab === 'share' ? 'border-gold-500 text-gold-400' : 'border-transparent text-paper-300/55 hover:text-paper-100'
            }`}
          >
            {t('reading.tab.share')}
          </button>
          <button
            onClick={() => setActiveTab('verify')}
            className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-all duration-200 ${
              activeTab === 'verify' ? 'border-gold-500 text-gold-400' : 'border-transparent text-paper-300/55 hover:text-paper-100'
            }`}
          >
            {t('reading.tab.verify')}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {loading && !bazi ? (
          <div className="flex flex-col items-center justify-center py-20 fade-in">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-pulse mb-6">
              <span className="text-2xl chinese-char text-gold-500">命</span>
            </div>
            <p className="text-paper-200/80 mb-2">{t('reading.loading')}</p>
            <p className="text-xs text-paper-300/50 mb-6">{t('reading.loading.sub')}</p>
            <div className="w-48 h-1 rounded-full overflow-hidden bg-white/[0.04]">
              <div className="h-full loading-shimmer rounded-full" />
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'chart' && bazi && zodiac && (
              <div className="max-w-3xl mx-auto tab-content">
                <BaziChart
                  bazi={bazi}
                  zodiac={zodiac}
                  evidenceGraph={evidenceGraph}
                  locale={locale}
                  uncutMode={uncutMode}
                  onBlindVerdictsChanged={setBlindVerdicts}
                  onInspectYear={(q) => { setPendingYearPrompt(q); setActiveTab('reading'); }}
                />
                <div className="sticky bottom-[4.6rem] z-30 mt-4">
                  <button
                    type="button"
                    onClick={() => { navigator.vibrate?.(10); setActiveTab('reading'); }}
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border border-gold-400/50 bg-[#121217]/95 backdrop-blur-xl shadow-2xl flex items-center justify-between text-xs font-medium text-gold-200 press-effect"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse flex-shrink-0" />
                      <span className="truncate">
                        {initialReading
                          ? (zh ? '守護靈深度合參已就緒 · 點此隨時開啟對話' : 'Daimon Live Synthesis Ready · Tap to Converse')
                          : (zh ? `正在交叉校準：${bazi.dayMaster.stem}${bazi.dayMaster.element} × ${zodiac.sunSign.name}…` : `Calibrating ${bazi.dayMaster.elementEn} Core × ${zodiac.sunSign.name} Transits…`)}
                      </span>
                    </span>
                    <span className="text-gold-300 ml-2 flex-shrink-0">→</span>
                  </button>
                </div>
                {loading && (
                  <div className="mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-500/5 border border-gold-500/15">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-500" />
                    </span>
                    <span className="text-xs text-gold-400/80">{t('reading.synthesis')}</span>
                  </div>
                )}
                {!loading && initialReading && (
                  <button
                    onClick={() => setActiveTab('reading')}
                    className="mt-4 w-full py-3.5 rounded-xl bg-gold-500/12 border border-gold-500/30 text-gold-400 text-sm font-medium hover:bg-gold-500/18 transition-colors press-effect flex items-center justify-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-gold-400" />
                    {t('reading.ready')}
                  </button>
                )}
                {!loading && bazi && (
                  <button
                    onClick={handleShareReading}
                    className="mt-3 w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 text-void press-effect"
                  >
                    {shareCopied ? t('share.copied') : t('share.reading')}
                  </button>
                )}
              </div>
            )}

            {activeTab === 'reading' && (
              <div className="max-w-3xl mx-auto tab-content" style={{ height: showInlinePaywall ? 'auto' : 'calc(100dvh - 196px - env(safe-area-inset-bottom))' }}>
                {initialReading ? (
                  <>
                    <ChatInterface
                      key={`${uncutMode ? 'uncut' : 'sanctuary'}-${locale}`}
                      baziText={baziText}
                      zodiacText={zodiacText}
                      evidencePromptBlock={evidenceGraph?.promptBlock}
                      blindTestVerdicts={blindVerdicts}
                      voiceTone={uncutMode ? 'uncut' : 'sanctuary'}
                      guardianName={zh ? bazi?.soulPrism.guardianTitleZh : bazi?.soulPrism.guardianTitleEn}
                      userName={name}
                      initialReading={initialReading}
                      locale={locale}
                      disableChat={showInlinePaywall}
                      pendingYearPrompt={pendingYearPrompt}
                      onClearPendingPrompt={() => setPendingYearPrompt(null)}
                    />
                    {showInlinePaywall && (
                      <InlinePaywall
                        chartPattern={bazi?.chartPattern ? `${bazi.chartPattern.name} (${bazi.chartPattern.nameEn})` : undefined}
                        currentDaYun={bazi?.currentDaYun?.ganZhi}
                        nextDaYunYear={bazi?.currentDaYun ? bazi.currentDaYun.endYear + 1 : undefined}
                        branchClashes={bazi?.branchInteractions?.filter((bi: { type: string }) => bi.type === 'clash').length}
                        locale={locale}
                        onUpgrade={() => router.push('/pricing')}
                      />
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-12 h-12 rounded-full bg-gold-500/15 border border-gold-500/30 flex items-center justify-center glow-pulse mb-4">
                      <span className="text-lg font-serif text-gold-400">{zh ? '命' : '◈'}</span>
                    </div>
                    <p className="text-paper-200/80 mt-2 mb-1">{t('reading.synthesizing')}</p>
                    <p className="text-xs text-paper-300/50">{t('reading.synthesizingSub')}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'share' && bazi && zodiac && (
              <div className="max-w-md mx-auto tab-content overflow-y-auto">
                <ShareCard bazi={bazi} zodiac={zodiac} name={name} locale={locale} />
              </div>
            )}

            {activeTab === 'verify' && bazi && (
              <div className="max-w-3xl mx-auto tab-content">
                <PrecisionProof
                  bazi={bazi}
                  year={Number(year)}
                  month={Number(month)}
                  day={Number(day)}
                  hour={hour ? Number(hour) : null}
                  minute={Number(minute)}
                />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function ReadingPage() {
  const { t } = useLocale();
  return (
    <Suspense fallback={
      <main className="min-h-screen flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-full bg-gold-500/15 border border-gold-500/30 flex items-center justify-center glow-pulse mb-4">
          <span className="text-xl chinese-char text-gold-500">命</span>
        </div>
        <p className="text-sm text-paper-300/60">{t('reading.preparing')}</p>
      </main>
    }>
      <ReadingContent />
    </Suspense>
  );
}
