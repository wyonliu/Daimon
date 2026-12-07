'use client';

import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';

export default function PricingPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';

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
            '專屬 iOS 桌面與鎖屏靈籤小組件同步',
          ]
        : [
            'Unlimited Guardian East × West synthesis turns',
            'Full 80-Year Decade × Annual & Monthly Scrubber',
            'Closed-loop Evening Resonance Memory personalization',
            'Daily Bond Weather & Live Period-9 Spatial Compass',
            'iOS Lock Screen & Home Screen Talisman Widgets',
          ],
      href: '/pay?sku=sanctuary-month&returnUrl=/pricing',
      cta: zh ? '訂閱月度聖殿 ($7.99/月)' : 'Start Monthly ($7.99/mo)',
      featured: false,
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
            '免費解鎖全部雙人合盤「暗面雷區與冷戰破冰錦囊」',
            '包含全年重大節氣與流月換運關鍵轉折提醒',
            '九運空間勘察羅盤與個人應驗檔案跨端保存',
            '雙端通用（iOS App Store 原生恢復購買 & Web）',
          ]
        : [
            'Everything in Sanctuary Monthly with unlimited synthesis',
            'Full access to all Bond Minefield & Repair Dossiers',
            'Solar-Term & Monthly Pillar Shift inflection briefings',
            'Period-9 Live Compass & persistent Resonance Archive',
            'Cross-platform entitlement sync (iOS StoreKit 2 & Web)',
          ],
      href: '/pay?sku=sanctuary-year&returnUrl=/pricing',
      cta: zh ? '開啟年度聖殿 ($59.99/年)' : 'Join Sanctuary Annual ($59.99/yr)',
      featured: true,
    },
  ];

  const microUnlocks = [
    {
      sku: 'bond-deep',
      price: '$3.99',
      title: zh ? '雙人合盤深度破局報告' : 'Dual Bond Deep Dossier',
      desc: zh
        ? '單次買斷：揭曉兩人隱性暗礁雷區、冷戰破局腳本與十年大運錯位解法'
        : 'One-time unlock: Hidden friction minefields, stalemate repair script & decade sync guide',
    },
    {
      sku: 'relationship-crossroads',
      price: '$4.99',
      title: zh ? '關係進退決斷專案' : 'Stay-or-Go Crossroads Dossier',
      desc: zh
        ? '單次買斷：日支夫妻宮流年引動診斷 + 14 天三道試金石與攤牌窗口'
        : 'One-time unlock: Spouse-palace transit audit, 3 litmus tests & conversation window',
    },
    {
      sku: 'annual-pivot',
      price: '$5.99',
      title: zh ? '流年大運關鍵轉折專刊' : 'Annual Turning-Point Dossier',
      desc: zh
        ? '單次買斷：本年度 12 流月攻守節奏表與大運換檔期避坑指南'
        : 'One-time unlock: 12-month strike/conserve calendar & luck-pillar transition map',
    },
    {
      sku: 'career-pivot',
      price: '$6.99',
      title: zh ? 'Offer／跳槽／創業擇時專案' : 'Career & Venture Timing Dossier',
      desc: zh
        ? '單次買斷：未來 6 個月推進窗口、談判籌碼分析與現金流防守紅線'
        : 'One-time unlock: 6-month execution scorecard, negotiation leverage & capital guardrails',
    },
    {
      sku: 'naming-atelier',
      price: '$8.99',
      title: zh ? '喜用神雙語賜名館全案' : 'Bilingual Naming Atelier',
      desc: zh
        ? '單次買斷：依本命喜用神定製古雅中文名、高管英文名或九運品牌名'
        : 'One-time unlock: Favorable-element Chinese names, executive English names & Period-9 brand names',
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
              ? '可按需單次解鎖一份現實決策專案（$3.99–$8.99），或開啟全年無限制守護靈陪伴。所有訂閱均明示價格與續期規則，隨時可在 App Store 或帳戶設定中一鍵取消。'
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
                  tier.featured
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
                {zh ? '單次微購專案（一次買斷・永久回看）' : 'Single-Unlock Dossiers (Pay Once, Keep Forever)'}
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {microUnlocks.map((item) => (
              <Link
                key={item.sku}
                href={`/pay?sku=${item.sku}&returnUrl=/pricing`}
                className="rounded-xl bg-white/[0.025] border border-white/[0.08] hover:border-gold-500/40 p-4 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-paper-100 group-hover:text-gold-300 transition-colors">
                      {item.title}
                    </span>
                    <span className="text-sm font-mono font-bold text-gold-400">{item.price}</span>
                  </div>
                  <p className="text-xs text-paper-300/65 leading-relaxed">{item.desc}</p>
                </div>
                <span className="text-[11px] text-gold-500/80 mt-3 inline-block">
                  {zh ? '單次解鎖 →' : 'Unlock Once →'}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* App Store & FTC ROSCA Compliance Terms */}
        <section className="rounded-2xl border border-white/[0.06] bg-void/60 p-6 text-xs text-paper-300/60 leading-relaxed space-y-2">
          <div className="font-semibold text-paper-200">
            {zh ? '訂閱透明條款、取消路徑與合規聲明' : 'Subscription Terms, Instant Cancellation & Scope Disclosure'}
          </div>
          <p>
            {zh
              ? '1. 自動續期與一鍵取消：月卡（$7.99/月）與年卡（$59.99/年）按週期自動續訂，除非在當前計費週期結束至少 24 小時前關閉自動續訂。iOS 用戶可隨時前往「設定 → Apple ID → 訂閱項目 → Daimon」一鍵取消；Web 用戶可在「設定 → 帳單管理」即時取消，絕無隱藏挽留陷阱。'
              : '1. Auto-Renewal & 1-Tap Cancellation: Sanctuary Monthly ($7.99/mo) and Annual ($59.99/yr) renew automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel anytime in one tap via iOS Settings → Apple ID → Subscriptions or Web Account Billing.'}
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
