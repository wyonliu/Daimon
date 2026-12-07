'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ElementalParticleCanvas from '@/components/ElementalParticleCanvas';
import BirthForm, { BirthFormData } from '@/components/BirthForm';
import { getProfile, saveProfile, UserProfile } from '@/lib/user-profile';
import { useLocale } from '@/components/LocaleProvider';
import { MomentaryOracleCast, OracleQuestionCategory } from '@/lib/bazi/momentary-oracle';
import { generateQuoteCard, shareOrDownloadCanvas } from '@/lib/share-image';
import { track } from '@/lib/analytics';
import { buildClientSoulMemoryContext, recordSoulMemory } from '@/lib/soul-memory';

const CATEGORIES: { id: OracleQuestionCategory; zh: string; en: string; sampleZh: string; sampleEn: string }[] = [
  {
    id: 'relationship',
    zh: '關係／要不要發訊息',
    en: 'Relationship / Reach Out',
    sampleZh: '我今晚該不該主動發訊息打破沉默？',
    sampleEn: 'Should I break the silence and text them tonight?',
  },
  {
    id: 'career',
    zh: '職場／拍板與談判',
    en: 'Career / Pitch & Offer',
    sampleZh: '明天這場談判我該直接亮底牌還是先觀望？',
    sampleEn: 'Should I put my non-negotiable terms on the table tomorrow?',
  },
  {
    id: 'wealth',
    zh: '資金／簽約與投入',
    en: 'Capital / Commitment',
    sampleZh: '這筆投入現在進場是順勢還是接盤？',
    sampleEn: 'Is committing capital to this right now aligned or premature?',
  },
  {
    id: 'confrontation',
    zh: '博弈／硬剛還是退讓',
    en: 'Conflict / Push or Hold',
    sampleZh: '面對對方的越界試探，現在該正面掀桌嗎？',
    sampleEn: 'Should I confront this boundary violation head-on right now?',
  },
];

export default function MomentaryOraclePage() {
  const router = useRouter();
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState<OracleQuestionCategory>('relationship');
  const [question, setQuestion] = useState('');
  const [uncutMode, setUncutMode] = useState(true);

  // Hold-to-cast tactile charging state (0..100)
  const [charge, setCharge] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [casting, setCasting] = useState(false);
  const [result, setResult] = useState<MomentaryOracleCast | null>(null);
  const [bespokeCounsel, setBespokeCounsel] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const holdTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const saved = getProfile();
    setProfile(saved);
    if (!saved) setShowForm(true);
    return () => {
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, []);

  const executeCast = async (prof: UserProfile) => {
    setCasting(true);
    const activeCat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
    const finalQuestion = question.trim() || (zh ? activeCat.sampleZh : activeCat.sampleEn);
    try {
      const res = await fetch('/api/oracle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...prof,
          category,
          question: finalQuestion,
          locale,
          voiceTone: uncutMode ? 'uncut' : 'sanctuary', soulMemory: buildClientSoulMemoryContext(6),
        }),
      });
      if (!res.ok) throw new Error('Oracle cast failed');
      const data = await res.json();
      setResult(data.cast); recordSoulMemory({ kind: 'oracle', summary: finalQuestion, ganZhi: data.cast?.momentPillars?.hour, verdict: data.cast?.verdict });
      setBespokeCounsel(data.bespokeCounsel || null);
      track('momentary_oracle_cast', { category, verdict: data.cast?.verdict });
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.([25, 40, 60]);
      }
    } finally {
      setCasting(false);
      setCharge(0);
      setIsHolding(false);
    }
  };

  const startHold = () => {
    if (!profile || casting) return;
    setIsHolding(true);
    setResult(null);
    setBespokeCounsel(null);
    let current = 0;
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    holdTimerRef.current = setInterval(() => {
      current += 8;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator && current % 24 === 0) {
        navigator.vibrate?.(10);
      }
      if (current >= 100) {
        if (holdTimerRef.current) clearInterval(holdTimerRef.current);
        setCharge(100);
        void executeCast(profile);
      } else {
        setCharge(current);
      }
    }, 85);
  };

  const stopHold = () => {
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    setIsHolding(false);
    if (charge < 100 && !casting) {
      setCharge(0);
    }
  };

  const handleSaveBirth = (data: BirthFormData) => {
    const next: UserProfile = { ...data, savedAt: new Date().toISOString() };
    saveProfile(next);
    setProfile(next);
    setShowForm(false);
  };

  const handleExportSeal = async () => {
    if (!result) return;
    setExporting(true);
    try {
      const quote = uncutMode
        ? (zh ? result.uncutGuidanceZh : result.uncutGuidanceEn)
        : (zh ? result.sanctuaryGuidanceZh : result.sanctuaryGuidanceEn);
      const canvas = await generateQuoteCard({
        quote: `${zh ? result.verdictTitleZh : result.verdictTitleEn} — ${quote}`,
        guardianTitle: `${result.hexagram.symbol} ${zh ? result.hexagram.titleZh : result.hexagram.titleEn} · ${result.momentPillars.hour}`,
        userName: profile?.name,
        dateLabel: result.castAtISO.slice(0, 16).replace('T', ' '),
        locale: zh ? 'zh-TW' : 'en',
      });
      await shareOrDownloadCanvas(canvas, 'daimon-momentary-oracle.png');
    } finally {
      setExporting(false);
    }
  };

  if (showForm) {
    return (
      <main className="min-h-screen pb-20 px-4 pt-8">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400 block mb-2">
              MOMENTARY SPACETIME ORACLE
            </span>
            <h1 className="font-display text-3xl font-bold text-gradient-gold">
              {zh ? '先鎖定你的本命日主座標' : 'Anchor Your Natal Core First'}
            </h1>
          </div>
          <BirthForm onSubmit={handleSaveBirth} loading={false} />
        </div>
      </main>
    );
  }

  const activeCat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];

  const verdictStyle =
    result?.verdict === 'MOVE_NOW'
      ? 'border-gold-400/55 bg-gold-500/[0.09] text-gold-300'
      : result?.verdict === 'HOLD_FOR_WINDOW'
        ? 'border-amber-400/40 bg-amber-500/[0.07] text-amber-200'
        : 'border-sky-400/35 bg-sky-500/[0.07] text-sky-200';

  return (
    <main className="min-h-screen pb-28 relative overflow-hidden">
      <ElementalParticleCanvas element="Water" intensity={isHolding ? 1.6 : 0.75} size={320} className="absolute top-10 left-1/2 -translate-x-1/2 opacity-25 -z-0" />

      <header className="relative z-10 border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => router.push('/')} className="text-xs text-paper-300/70 hover:text-gold-400">
            ← Daimon
          </button>
          <span className="text-[11px] tracking-[0.24em] uppercase text-gold-400 font-medium">
            {zh ? '此刻問事 · 時空起課' : 'MOMENTARY ORACLE'}
          </span>
          <button
            type="button"
            onClick={() => setUncutMode((v) => !v)}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
              uncutMode
                ? 'border-gold-400 bg-gold-500/20 text-gold-200 font-semibold'
                : 'border-white/15 text-paper-300/70'
            }`}
          >
            {uncutMode ? (zh ? '真話手術刀' : 'Uncut Mirror') : (zh ? '溫潤庇護' : 'Sanctuary')}
          </button>
        </div>
      </header>

      <div className="relative z-10 max-w-xl mx-auto px-4 py-7 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-paper-100">
            {zh ? '心念既動，即刻起課' : 'One Burning Dilemma. Exact Timing.'}
          </h1>
          <p className="text-xs sm:text-sm text-paper-300/65 max-w-md mx-auto leading-relaxed">
            {zh
              ? '非隨機搖籤。以當下真太陽流時干支 × 梅花六十四卦動爻 × 你的本命喜用神，裁決此刻該「立即出手」還是「鎖屏等下一個吉時」。'
              : 'Zero random RNG. Casts the live solar-lunar Hour Pillar + classical 64-Hexagram moving line against your Day Master to tell you whether to strike now or hold.'}
          </p>
        </div>

        {/* Category Pills */}
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.id);
                setResult(null);
    setBespokeCounsel(null);
              }}
              className={`p-3 rounded-xl border text-left transition-all ${
                category === c.id
                  ? 'bg-gold-500/15 border-gold-500/45 text-gold-300'
                  : 'bg-white/[0.02] border-white/[0.07] text-paper-300/70 hover:border-white/15'
              }`}
            >
              <div className="text-xs font-semibold">{zh ? c.zh : c.en}</div>
            </button>
          ))}
        </div>

        {/* Dilemma Input */}
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => { navigator.vibrate?.(8); setQuestion(zh ? activeCat.sampleZh : activeCat.sampleEn); }}
              className="text-[11px] px-2.5 py-1.5 rounded-full border border-gold-500/25 bg-gold-500/[0.06] text-gold-300/90 hover:border-gold-400 press-effect text-left"
            >
              ✦ {zh ? activeCat.sampleZh : activeCat.sampleEn}
            </button>
          </div>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={2}
            maxLength={180}
            placeholder={zh ? activeCat.sampleZh : activeCat.sampleEn}
            className="w-full bg-void/70 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-paper-100 placeholder-paper-300/40 focus:border-gold-500 focus:outline-none resize-none"
          />

          {/* Tactile Hold-to-Cast Astrolabe Seal */}
          <div className="py-4 flex flex-col items-center justify-center space-y-3">
            <button
              type="button"
              onMouseDown={startHold}
              onMouseUp={stopHold}
              onMouseLeave={stopHold}
              onTouchStart={startHold}
              onTouchEnd={stopHold}
              onClick={() => {
                // Accessibility / quick-tap fallback if user taps quickly on desktop
                if (!isHolding && charge === 0 && profile && !result) {
                  void executeCast(profile);
                }
              }}
              className="relative w-28 h-28 rounded-full flex items-center justify-center select-none focus:outline-none group"
              aria-label={zh ? '按住起課' : 'Hold to cast'}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 112 112">
                <circle cx="56" cy="56" r="50" fill="none" stroke="rgba(201,169,110,0.18)" strokeWidth="2" />
                <circle
                  cx="56"
                  cy="56"
                  r="50"
                  fill="none"
                  stroke="#E5D2A8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={314}
                  strokeDashoffset={314 - (314 * charge) / 100}
                  className="transition-all duration-75"
                />
              </svg>
              <div className={`w-22 h-22 w-20 h-20 rounded-full border border-gold-500/45 bg-gradient-to-br from-gold-500/20 to-void flex flex-col items-center justify-center transition-transform duration-200 ${isHolding ? 'scale-95 shadow-[0_0_35px_rgba(201,169,110,0.35)]' : 'group-hover:scale-105'}`}>
                <span className="text-2xl font-serif text-gold-300">{casting ? '…' : (zh ? '課' : '◈')}</span>
                <span className="text-[9px] tracking-[0.18em] uppercase text-gold-400/80 mt-0.5">
                  {isHolding ? `${charge}%` : (zh ? '按住成卦' : 'HOLD')}
                </span>
              </div>
            </button>
            <p className="text-[11px] text-paper-300/55">
              {zh ? '長按或點擊羅盤印章，鎖定當下真太陽流時起課' : 'Press & hold (or tap) the seal to lock the current solar hour'}
            </p>
          </div>
        </div>

        {/* Oracle Cast Verdict Reveal */}
        {result && (
          <div className="space-y-4 fade-in">
            <div className="glass-card rounded-2xl p-6 border border-gold-500/35 space-y-5">
              {/* Spacetime Four-Pillar Stamp + Hexagram */}
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <div>
                  <div className="text-[10px] font-mono tracking-[0.18em] uppercase text-gold-400">
                    {result.momentPillars.year} · {result.momentPillars.month} · {result.momentPillars.day} · {result.momentPillars.hour}{zh ? '時' : ' Hr'}
                  </div>
                  <div className="font-display text-lg font-bold text-paper-100 mt-1">
                    {zh ? result.hexagram.titleZh : result.hexagram.titleEn}
                  </div>
                  <div className="text-xs text-paper-300/65 mt-0.5">
                    {zh ? result.hexagram.judgmentZh : result.hexagram.judgmentEn}
                  </div>
                </div>
                <div className="text-4xl text-gold-300 font-serif leading-none pl-3">
                  {result.hexagram.symbol}
                </div>
              </div>

              {/* Verdict Banner */}
              <div className={`rounded-xl border px-4 py-3 text-sm font-display font-bold ${verdictStyle}`}>
                ◈ {zh ? result.verdictTitleZh : result.verdictTitleEn}
              </div>

              {bespokeCounsel && (
                <div className="rounded-xl border border-gold-500/40 bg-gold-500/[0.08] p-4 space-y-1.5">
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-300 block">
                    {zh ? '針對你所問之事 · 專屬裁決' : 'BESPOKE COUNSEL FOR YOUR QUESTION'}
                  </span>
                  <p className="text-sm text-paper-100 leading-relaxed">{bespokeCounsel}</p>
                </div>
              )}
              {/* Guidance (Uncut Mirror vs Sanctuary) */}
              <div className="space-y-3">
                <p className="text-sm text-paper-100 leading-relaxed">
                  {uncutMode
                    ? (zh ? result.uncutGuidanceZh : result.uncutGuidanceEn)
                    : (zh ? result.sanctuaryGuidanceZh : result.sanctuaryGuidanceEn)}
                </p>
                {uncutMode && (
                  <p className="text-xs text-paper-300/70 leading-relaxed pt-1 border-t border-white/[0.05]">
                    {zh ? result.sanctuaryGuidanceZh : result.sanctuaryGuidanceEn}
                  </p>
                )}
              </div>

              {/* Next Golden Shichen Window Countdown */}
              <div className="rounded-xl bg-void/80 border border-gold-500/25 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 block mb-0.5">
                    {zh ? '24小時內最佳出手吉時 · GOLDEN WINDOW' : 'NEXT 24H GOLDEN STRIKE WINDOW'}
                  </span>
                  <div className="text-sm font-semibold text-paper-100">
                    {result.nextGoldenWindow.shichenGanZhi}{zh ? '時' : ''} · <span className="font-mono text-gold-300">{result.nextGoldenWindow.clockSpan}</span>
                  </div>
                  <p className="text-xs text-paper-300/70 mt-0.5">
                    {zh ? result.nextGoldenWindow.reasonZh : result.nextGoldenWindow.reasonEn}
                  </p>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-300">
                  +{result.nextGoldenWindow.hoursUntilOpen}h
                </span>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleExportSeal}
                  disabled={exporting}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void text-xs font-semibold press-effect"
                >
                  {exporting ? (zh ? '鑄造卦籤中…' : 'Forging Seal…') : (zh ? '保存 3:4 此刻卦籤海報' : 'Save 3:4 Oracle Seal Card')}
                </button>
                <Link
                  href="/decisions"
                  className="px-4 py-3 rounded-xl border border-white/15 text-xs text-paper-200 hover:border-gold-500/40"
                >
                  {zh ? '深度專案台' : 'Full Dossier'}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
