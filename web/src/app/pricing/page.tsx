'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';

export default function PricingPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const [memberActive, setMemberActive] = useState(false);
  const [ownedMap, setOwnedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const refresh = () => {
      setMemberActive(isSanctuaryMember());
      setOwnedMap({
        'bond-deep': hasSkuAccess('bond-deep'),
        'chat-pack': hasSkuAccess('chat-pack'),
        'relationship-crossroads': hasSkuAccess('relationship-crossroads'),
        'annual-pivot': hasSkuAccess('annual-pivot'),
        'career-pivot': hasSkuAccess('career-pivot'),
        'naming-atelier': hasSkuAccess('naming-atelier'),
      });
    };
    refresh();
    void syncServerEntitlements().then(refresh);
  }, []);

  const subscriptionTiers = [
    {
      id: 'free',
      badge: zh ? '永久免費底座' : 'COMPLIMENTARY',
      name: zh ? '本命入殿版' : 'Threshold Explorer',
      price: '$0',
      cadence: '',
      desc: zh
        ? '100% 確定性天文曆算排盤與每日基礎氣機校準'
        : '100% deterministic East × West chart precision & daily pulse',
      features: zh
        ? [
            '經緯度真太陽時四柱排盤 & 誠實三柱模式',
            '西洋十星黃道度數與上升宮位本命盤',
            '每日十二時辰能量潮汐與一句話行動錨點',
            '雙人 5 秒免登入合盤懸念與大運同頻率',
            '每日限額免費守護靈深度推演',
          ]
        : [
            'True Solar Time Four Pillars & Honest 3-Pillar Mode',
            '10-Planet Western Ephemeris & House Blueprint',
            'Daily 12-Shichen Tide & 1-Line Action Anchor',
            '5-Second Bond Chemistry & Decade Sync Preview',
            'Complimentary daily AI Guardian turns',
          ],
      href: '/#reading',
      cta: zh ? '立即開啟命盤' : 'Open Your Chart',
      featured: false,
      unlocked: false,
    },
    {
      id: 'sanctuary-month',
      badge: zh ? '靈活月卡' : 'FLEXIBLE MONTHLY',
      name: zh ? 'Daimon 聖殿月卡' : 'Sanctuary Monthly',
      price: '$7.99',
      cadence: zh ? '／月' : '/ month',
      desc: zh
        ? '隨時可一鍵取消，適合密集決策期深度陪伴'
        : 'Cancel anytime in one tap — ideal for active transition seasons',
      features: zh
        ? [
            '無限輪次守護靈東西合參深度對話',
            '解鎖完整 80 年「十年大運 × 流年流月」交互時間軸',
            '每日人際氣場提示與晚間應驗記憶閉環',
            '雙人日常關係氣象與九運實景空間羅盤',
            '跨設備雲端同步命盤、靈魂記憶與全部專卷',
          ]
        : [
            'Unlimited Guardian East × West synthesis turns',
            'Full 80-Year Decade × Annual & Monthly Scrubber',
            'Closed-loop Evening Resonance Memory personalization',
            'Daily Bond Weather & Live Period-9 Spatial Compass',
            'Cross-device cloud vault for chart, memories & passes',
          ],
      href: memberActive ? '/reading' : '/pay?sku=sanctuary-month&returnUrl=/reading',
      cta: memberActive
        ? (zh ? '✦ 已開通聖殿會員 · 進入推演' : '✦ Sanctuary Active · Open Reading')
        : (zh ? '訂閱月度聖殿 ($7.99/月)' : 'Start Monthly ($7.99/mo)'),
      featured: false,
      unlocked: memberActive,
    },
    {
      id: 'sanctuary-year',
      badge: zh ? '最受歡迎 · 立省 37%' : 'MOST CHOSEN · SAVE 37%',
      name: zh ? 'Daimon 聖殿年卡' : 'Sanctuary Annual',
      price: '$59.99',
      cadence: zh ? '／年（折合 $4.99/月）' : '/ year ($4.99/mo)',
      desc: zh
        ? '跨越完整四季流月節氣週期的長期人生擇時顧問'
        : 'Full four-season timing companionship across an entire solar year',
      features: zh
        ? [
            '包含月度聖殿全部無限推演與時間軸權益',
            '免費解鎖全站所有單次專卷（合盤／跳槽／賜名館）',
            '包含全年重大節氣與流月換運關鍵轉折提醒',
            '九運空間勘察羅盤與跨設備靈魂記憶保險箱',
            '支援 Apple Pay／信用卡／優惠碼，隨時一鍵取消',
          ]
        : [
            'Everything in Sanctuary Monthly with unlimited synthesis',
            'Unlocks every single dossier (Bond, Career, Naming) free',
            'Solar-Term & Monthly Pillar Shift inflection briefings',
            'Period-9 Live Compass & persistent Soul Memory Vault',
            'Apple Pay, cards & promo codes supported · Cancel anytime',
          ],
      href: memberActive ? '/reading' : '/pay?sku=sanctuary-year&returnUrl=/reading',
      cta: memberActive
        ? (zh ? '✦ 聖殿全權限已激活 · 立即使用' : '✦ Full Sanctuary Active · Open Now')
        : (zh ? '開啟年度聖殿 ($59.99/年)' : 'Join Sanctuary Annual ($59.99/yr)'),
      featured: true,
      unlocked: memberActive,
    },
  ];

  const microUnlocks = [
    {
      sku: 'bond-deep',
      price: '$3.99',
      dest: '/bond',
      title: zh ? '雙人合盤深度破局報告' : 'Dual Bond Deep Dossier',
      desc: zh
        ? '單次買斷：揭曉兩人隱性暗礁雷區、冷戰破局腳本與十年大運錯位解法'
        : 'One-time unlock: Hidden friction minefields, stalemate repair script & decade sync guide',
    },
    {
      sku: 'chat-pack',
      price: '$4.99',
      dest: '/reading',
      title: zh ? '守護靈 30 輪深度追問暢聊包' : 'Daimon 30-Turn Deep Session Pack',
      desc: zh
        ? '單次買斷：即刻疊加 30 輪深度推演額度，自由切換溫潤與凌晨兩點真話模式'
        : 'One-time unlock: +30 deep East × West synthesis turns across Sanctuary & Uncut modes',
    },
    {
      sku: 'relationship-crossroads',
      price: '$4.99',
      dest: '/decisions?tab=relationship',
      title: zh ? '關係進退決斷專案' : 'Stay-or-Go Crossroads Dossier',
      desc: zh
        ? '單次買斷：日支夫妻宮流年引動診斷 + 14 天三道試金石與攤牌窗口'
        : 'One-time unlock: Spouse-palace transit audit, 3 litmus tests & conversation window',
    },
    {
      sku: 'annual-pivot',
      price: '$5.99',
      dest: '/reading',
      title: zh ? '流年大運關鍵轉折專刊' : 'Annual Turning-Point Dossier',
      desc: zh
        ? '單次買斷：本年度 12 流月攻守節奏表與大運換檔期避坑指南'
        : 'One-time unlock: 12-month strike/conserve calendar & luck-pillar transition map',
    },
    {
      sku: 'career-pivot',
      price: '$6.99',
      dest: '/decisions?tab=career',
      title: zh ? 'Offer／跳槽／創業擇時專案' : 'Career & Venture Timing Dossier',
      desc: zh
        ? '單次買斷：未來 6 個月推進窗口、談判籌碼分析與現金流防守紅線'
        : 'One-time unlock: 6-month execution scorecard, negotiation leverage & capital guardrails',
    },
    {
      sku: 'naming-atelier',
      price: '$8.99',
      dest: '/decisions?tab=naming',
      title: zh ? '喜用神雙語賜名館全案' : 'Bilingual Naming Atelier',
      desc: zh
        ? '單次買斷：依本命喜用神定製 8 組古雅中文名、高管英文名或九運品牌名'
        : 'One-time unlock: 8 favorable-element Chinese, executive English & Period-9 brand names',
    },
  ];

  return (
    <main className="min-h-screen px-4 py-12 sm:py-18 pb-24">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Link href="/" className="text-xs text-gold-400/80 hover:underline">
            ← {zh ? '返回首頁' : 'Back to Daimon'}
          </Link>
          <span className="block text-[10px] tracking-[0.26em] uppercase text-gold-500/80 pt-2">
            TRANSPARENT SANCTUARY & MICRO-UNLOCKS
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-gradient-gold">
            {zh ? '克制透明，只為精準決策付費' : 'Quiet Clarity. Zero Fear-Mongering.'}
          </h1>
          <p className="text-xs sm:text-sm text-paper-200/75 leading-relaxed">
            {zh
              ? '可按需單次解鎖一份現實決策專案（$3.99–$8.99），或開啟全年無限制守護靈陪伴。所有訂閱均明示價格與續期規則，隨時一鍵取消。'
              : 'Unlock a single high-stakes dossier ($3.99–$8.99) when a crossroads appears, or join Sanctuary for year-round timing companionship. Cancel anytime in one tap.'}
          </p>
        </div>

        {/* Core Subscription Tiers */}
        <section className="grid md:grid-cols-3 gap-5">
          {subscriptionTiers.map((tier) => (
            <article
              key={tier.id}
              className={`glass-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between ${
                tier.featured ? 'border-gold-500/50 shadow-[0_0_40px_rgba(201,169,110,0.12)]' : ''
              }`}
            >
              <div>
                <span className={`inline-block text-[10px] tracking-[0.18em] uppercase px-2.5 py-1 rounded-full mb-3 ${
                  tier.featured ? 'bg-gold-500 text-void font-bold' : 'bg-white/[0.05] text-gold-400'
                }`}>
                  {tier.badge}
                </span>
                <h2 className="font-display text-xl font-bold text-paper-100">{tier.name}</h2>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-display font-bold text-gradient-gold">{tier.price}</span>
                  {tier.cadence && <span className="text-xs text-paper-300/60">{tier.cadence}</span>}
                </div>
                <p className="text-xs text-paper-300/65 mt-2 leading-relaxed">{tier.desc}</p>

                <ul className="my-6 space-y-2.5">
                  {tier.features.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-paper-200/85 leading-relaxed">
                      <span className="text-gold-400 mt-0.5">◈</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.href}
                className={`block w-full rounded-xl py-3.5 text-center text-xs font-semibold press-effect ${
                  tier.featured || tier.unlocked
                    ? 'bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void'
                    : 'border border-gold-500/35 text-gold-400 hover:bg-gold-500/10'
                }`}
              >
                {tier.cta}
              </Link>
            </article>
          ))}
        </section>

        {/* Impulse Single Micro-Unlocks ($3.99 - $8.99) */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 block mb-1">
                ONE-TIME IMPULSE MICRO-UNLOCKS · ZERO SUBSCRIPTION REQUIRED
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-paper-100">
                {zh ? '單次微購專案（一次買斷・即刻解鎖）' : 'Single-Unlock Dossiers (Pay Once, Unlock Instantly)'}
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {microUnlocks.map((item) => {
              const isOwned = Boolean(ownedMap[item.sku]) && item.sku !== 'chat-pack';
              const targetHref = isOwned
                ? item.dest
                : `/pay?sku=${item.sku}&returnUrl=${encodeURIComponent(item.dest)}`;
              return (
                <Link
                  key={item.sku}
                  href={targetHref}
                  className={`rounded-xl border p-4 transition-all flex flex-col justify-between group ${
                    isOwned
                      ? 'bg-gold-500/[0.08] border-gold-500/40'
                      : 'bg-white/[0.025] border-white/[0.08] hover:border-gold-500/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-sm font-semibold text-paper-100 group-hover:text-gold-300 transition-colors">
                        {item.title}
                      </span>
                      <span className="text-sm font-mono font-bold text-gold-400">
                        {isOwned ? '✦' : item.price}
                      </span>
                    </div>
                    <p className="text-xs text-paper-300/65 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="text-[11px] text-gold-400 mt-3 inline-block font-medium">
                    {isOwned
                      ? (zh ? '已解鎖 · 立即開啟 →' : 'Unlocked · Open Now →')
                      : (zh ? '單次解鎖 →' : 'Unlock Once →')}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Compliance & Trust Strip */}
        <section className="rounded-2xl border border-white/[0.06] bg-void/60 p-6 text-xs text-paper-300/60 leading-relaxed space-y-2">
          <div className="font-semibold text-paper-200">
            {zh ? '訂閱透明條款、取消路徑與合規聲明' : 'Subscription Terms, Instant Cancellation & Scope Disclosure'}
          </div>
          <p>
            {zh
              ? '1. 自動續期與一鍵取消：月卡（$7.99/月）與年卡（$59.99/年）按週期自動續訂，隨時可在「設定」一鍵取消，絕無隱藏挽留陷阱。購買後綁定郵箱即可在所有設備永久同步已解鎖專卷與靈魂記憶。'
              : '1. Auto-Renewal & 1-Tap Cancellation: Sanctuary Monthly ($7.99/mo) and Annual ($59.99/yr) renew automatically and can be cancelled anytime in one tap. Bind your email after purchase to sync passes and Soul Memory across every device.'}
          </p>
          <p>
            {zh
              ? '2. 理性參照邊界：天文星曆與四柱節氣計算為 100% 可驗證數學模型；傳統命理格局與守護靈推演僅供文化哲學自省與人生節律參照，不構成醫療、心理治療、法律或投資建議。'
              : '2. Philosophical Scope: Astronomical and calendar calculations are deterministic; interpretive synthesis is designed for personal reflection and strategic timing awareness, never replacing licensed medical, psychological, legal, or financial counsel.'}
          </p>
          <div className="flex gap-4 pt-1 text-gold-400/85">
            <Link href="/privacy" className="hover:underline">{zh ? '私隱政策' : 'Privacy Policy'}</Link>
            <Link href="/terms" className="hover:underline">{zh ? '服務條款' : 'Terms of Use'}</Link>
            <Link href="/refund" className="hover:underline">{zh ? '退款與恢復購買' : 'Refunds & Restore'}</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
