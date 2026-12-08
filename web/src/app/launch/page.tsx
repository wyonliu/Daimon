'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { track } from '@/lib/analytics';
import {
  captureUrlAttribution,
  DEFAULT_LAUNCH_PROMO,
  getStoredAttribution,
  setActivePromoCode,
} from '@/lib/attribution';

function LaunchPageContent() {
  const searchParams = useSearchParams();
  const { locale, setLocale } = useLocale();
  const zh = locale === 'zh-TW';
  const [refCode, setRefCode] = useState<string>('');

  useEffect(() => {
    const attr = captureUrlAttribution() || getStoredAttribution();
    setActivePromoCode(DEFAULT_LAUNCH_PROMO);
    const rawRef = (searchParams.get('ref') || attr?.ref || '').trim().toUpperCase();
    const validRef = /^DM[A-Z0-9]{5,10}$/.test(rawRef) ? rawRef : '';
    setRefCode(validRef);
    track('landing_view', {
      source: validRef ? 'referral_launch_lp' : 'paid_launch_lp',
      promo: DEFAULT_LAUNCH_PROMO,
      ...(validRef ? { ref: validRef } : {}),
    });
  }, [searchParams]);

  const accountHref = refCode
    ? `/account?ref=${encodeURIComponent(refCode)}&next=%2F`
    : '/account?next=%2F';

  const scenarios = [
    {
      badge: zh ? '免費核心體驗 · 10 秒出盤' : 'FREE CORE CALIBRATION · 10S',
      title: zh ? '真太陽時本命盤 × 過往三年時光盲測' : 'True Solar Natal Chart & 3-Year Past Blind Test',
      desc: zh
        ? '不問你任何現狀，先盲猜你過去三年哪一年發生過人生劇震；免費解鎖 80 年大運流年滑動時間軸。'
        : 'Audit accuracy against your own memory first: pinpoint past clash years + scrub your 80-year luck curve free.',
      priceTag: zh ? '免費排盤' : 'Free',
      href: '/?promo=DAIMON20',
      primary: true,
    },
    {
      badge: zh ? '雙人高頻爆款 · 首發 8 折或 100✦ 免付' : 'VIRAL SYNASTRY · 20% OFF OR 100✦',
      title: zh ? '雙人合盤 × 十年大運時鐘同頻率' : 'Dual-Chart Bond & 10-Year Timing Sync',
      desc: zh
        ? '揭曉你們是性格不合還是大運時鐘錯位，附凌晨兩點暗礁雷區、冷戰破冰腳本與每日薄冰預警。'
        : 'Discover if your 10-year clocks align, unpack 2 AM faultlines, and get exact stalemate repair scripts.',
      priceTag: '$3.19',
      oldPrice: '$3.99',
      href: '/bond?promo=DAIMON20',
      primary: false,
    },
    {
      badge: zh ? '高籌碼現實決斷 · 首發 8 折或 180✦ 免付' : 'EXECUTIVE DOSSIER · 20% OFF',
      title: zh ? '2026–2027 跳槽 Offer／創業擇時與雙語賜名' : '2026–2027 Career Pivot, Gyro Compass & Naming',
      desc: zh
        ? '排演未來 6 個月流月攻守分數、輸入真實 Offer 分岔口獲取專屬判詞，或定製喜用神高管英文名／品牌名。'
        : 'Score your next 6 solar months, test real competing offers, or generate favorable-element bilingual names.',
      priceTag: '$5.59',
      oldPrice: '$6.99',
      href: '/decisions?promo=DAIMON20',
      primary: false,
    },
  ];

  return (
    <main className="min-h-[100dvh] pb-28 px-4 pt-5 max-w-xl mx-auto">
      <header className="flex items-center justify-between mb-5">
        <Link href="/" className="font-display text-sm tracking-[0.28em] uppercase text-gold-400 font-semibold">
          DAIMON
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/pricing" className="text-xs text-paper-300/70 hover:text-gold-400 px-2 py-1">
            {zh ? '方案總覽' : 'Pricing'}
          </Link>
          <button
            type="button"
            onClick={() => setLocale(zh ? 'en' : 'zh-TW')}
            className="text-[11px] px-2.5 py-1 rounded-full border border-white/15 text-paper-200/85"
          >
            {zh ? 'EN' : '繁中'}
          </button>
        </div>
      </header>

      {/* Personalized Friend Referral Gift (+55✦) OR Welcome Credits (+30✦) */}
      {refCode ? (
        <Link
          href={accountHref}
          className="block rounded-2xl border-2 border-emerald-400/55 bg-gradient-to-r from-emerald-500/18 via-gold-500/12 to-void px-4 py-3.5 mb-4 press-effect"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-emerald-300 font-bold block">
                ✦ FRIEND INVITATION GIFT · 好友專屬邀請禮 ({refCode})
              </span>
              <p className="text-xs sm:text-sm font-semibold text-paper-100 mt-0.5">
                {zh
                  ? '好友送你 +55 ✦ 靈犀積分（30✦迎新 + 25✦受邀加贈）'
                  : 'Your friend gifted you +55 ✦ Daimon Credits (+30 Welcome +25 Referral)'}
              </p>
              <p className="text-[11px] text-paper-200/80 mt-0.5">
                {zh
                  ? '10 秒免郵件註冊立即到帳：免費深度追問 11 輪，或結帳疊加 8 折再減 $1.10 →'
                  : 'Claim in 10s (no email wait): 11 free deep turns or -$1.10 stacked on 20% off →'}
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-400 text-[#09090B] text-xs font-bold whitespace-nowrap">
              {zh ? '立即領取' : 'Claim'}
            </span>
          </div>
        </Link>
      ) : (
        <Link
          href={accountHref}
          className="block rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 mb-4 hover:bg-emerald-500/15 transition-colors"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-emerald-200">
            <span>
              {zh
                ? '✦ 免郵件 10 秒註冊立領 +30 ✦ 靈犀積分（免費深聊 6 輪或結帳直減 $0.60）'
                : '✦ Instant 10s free sign-up grants +30 ✦ Credits (6 deep turns or -$0.60 off)'}
            </span>
            <span className="font-semibold whitespace-nowrap">{zh ? '領取 →' : 'Claim →'}</span>
          </div>
        </Link>
      )}

      {/* Launch Privilege Banner */}
      <div className="rounded-2xl border border-gold-400/45 bg-gold-500/12 px-4 py-3 mb-6 flex items-center justify-between gap-2">
        <div className="text-xs text-gold-200">
          <span className="font-semibold">
            {zh ? '✦ 首發週 8 折特權碼 DAIMON20 已自動綁定本機' : '✦ Launch 20% Privilege (DAIMON20) Activated'}
          </span>
          <p className="text-[11px] text-paper-200/75 mt-0.5">
            {zh
              ? '排盤與 80 年大運永久免費；全站專卷與聖殿年卡結帳自動直減 20% 且可疊加積分抵扣'
              : 'Charts & 80-Year Timeline are free; all dossiers auto-discount 20% + stackable Credits'}
          </p>
        </div>
        <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-void text-gold-300 flex-shrink-0">
          -20%
        </span>
      </div>

      {/* Hero Hook */}
      <section className="space-y-4 mb-8">
        <span className="text-[10px] tracking-[0.24em] uppercase text-gold-400/90 block">
          TRUE SOLAR TIME BAZI × 11-BODY MEEUS EPHEMERIS
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-[1.2]">
          {zh
            ? '西方星盤看清你是誰，東方四柱鎖定何時出擊。'
            : 'Western charts tell you WHO you are. Eastern Pillars tell you WHEN to move.'}
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed">
          {zh
            ? '零江湖黑話、零討好廢話。按出生地經緯度精準校準真太陽時（未知時辰自動切換誠實三柱，絕不瞎編中午12點），在凌晨兩點給你最清醒的進退判準。'
            : 'Zero fortune-teller jargon, zero fake noon birth hours. Astronomical True Solar Time calibration braided with live Western planetary transits.'}
        </p>
      </section>

      {/* 3 High-Intent Fast Lanes */}
      <section className="space-y-3.5 mb-8">
        {scenarios.map((s) => (
          <Link
            key={s.title}
            href={s.href}
            className={`block rounded-2xl p-5 border transition-all press-effect ${
              s.primary
                ? 'border-gold-400/60 bg-gradient-to-br from-gold-500/18 via-gold-500/08 to-transparent glow-gold-soft'
                : 'glass-card border-white/[0.08] hover:border-gold-500/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[10px] tracking-[0.18em] uppercase text-gold-400 font-semibold">
                {s.badge}
              </span>
              <div className="flex items-baseline gap-1.5">
                {s.oldPrice && (
                  <span className="text-[11px] font-mono text-paper-300/45 line-through">{s.oldPrice}</span>
                )}
                <span className="text-sm font-mono font-bold text-gold-300">{s.priceTag}</span>
              </div>
            </div>
            <h2 className="font-display text-lg font-bold text-paper-100">{s.title}</h2>
            <p className="text-xs text-paper-300/75 leading-relaxed mt-1.5">{s.desc}</p>
            <span className="inline-block mt-3 text-xs font-semibold text-gold-300">
              {s.primary
                ? (zh ? '立即免費校準我的命盤 →' : 'Calibrate My Chart Free →')
                : (zh ? '開啟測算 →' : 'Start Now →')}
            </span>
          </Link>
        ))}
      </section>

      {/* Sanctuary Annual Anchor */}
      <section className="pillar-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase text-gold-400 block">
              {zh ? '全站無限通行 · 首發折上折 +300✦' : 'ALL-ACCESS SANCTUARY PASS (+300✦)'}
            </span>
            <h3 className="font-display text-base font-bold text-paper-100 mt-0.5">
              {zh ? 'Daimon 聖殿年卡（含全部專卷、無限對話與 300✦）' : 'Sanctuary Annual (All Dossiers + Unlimited + 300✦)'}
            </h3>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono text-paper-300/45 line-through block">$59.99</span>
            <span className="text-lg font-mono font-bold text-gold-300">$47.99/yr</span>
          </div>
        </div>
        <Link
          href="/pay?sku=sanctuary-year&returnUrl=/reading&promo=DAIMON20"
          className="block w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] via-[#DEC18B] to-[#B89456] text-[#09090B] text-center text-xs font-bold press-effect"
        >
          {zh ? '以首發 8 折開通全年聖殿 ($47.99/年 · 折合 $3.99/月) →' : 'Claim Launch Annual Pass ($47.99/yr · $3.99/mo) →'}
        </Link>
      </section>
    </main>
  );
}

export default function PaidCampaignLaunchPage() {
  return (
    <Suspense fallback={<main className="min-h-[100dvh] bg-pattern" />}>
      <LaunchPageContent />
    </Suspense>
  );
}
