'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { hasSkuAccess, isSanctuaryMember, syncServerEntitlements } from '@/lib/entitlements-client';
import { fetchCreditsState } from '@/lib/credits-client';

export default function PricingPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const [memberActive, setMemberActive] = useState(false);
  const [ownedMap, setOwnedMap] = useState<Record<string, boolean>>({});
  const [signedIn, setSignedIn] = useState(false);
  const [creditBalance, setCreditBalance] = useState(0);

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
        'vow-atelier': hasSkuAccess('vow-atelier'),
      });
    };
    refresh();
    void Promise.all([syncServerEntitlements(), fetchCreditsState()]).then(([, cred]) => {
      if (cred) {
        setSignedIn(cred.signedIn);
        setCreditBalance(cred.wallet?.balance ?? 0);
      }
      refresh();
    });
  }, []);

  const subscriptionTiers = [
    {
      id: 'free',
      badge: zh ? '永久免費底座' : 'COMPLIMENTARY',
      name: zh ? '本命入殿版' : 'Threshold Explorer',
      price: '$0',
      origPrice: '',
      cadence: '',
      desc: zh
        ? '100% 確定性天文曆算排盤 + 註冊即贈 +30 ✦ 靈犀積分'
        : '100% deterministic East × West precision + +30 ✦ Welcome Credits',
      features: zh
        ? [
            '經緯度真太陽時四柱排盤 & 誠實三柱模式',
            '西洋十一星體黃道度數與上升宮位本命盤',
            '每日十二時辰能量潮汐與一句話行動錨點',
            '註冊免費領 +30 ✦（多聊 6 輪）· 每日簽到 +5 ✦',
            '邀 3 位好友雙方各得 +25 ✦，可 0 元直兌合盤報告',
          ]
        : [
            'True Solar Time Four Pillars & Honest 3-Pillar Mode',
            '11-Body Meeus Western Ephemeris & House Blueprint',
            'Daily 12-Shichen Tide & 1-Line Action Anchor',
            'Free Sign-Up: +30 ✦ Welcome Credits & +5 ✦ Daily Check-In',
            'Invite 3 friends (+25 ✦ each) to unlock Bond Dossier for $0',
          ],
      href: signedIn ? '/account' : '/account?next=%2Fpricing',
      cta: signedIn
        ? (zh ? `✦ 我的積分金庫 (${creditBalance} ✦) →` : `✦ Open Credit Vault (${creditBalance} ✦) →`)
        : (zh ? '免費註冊立領 +30 ✦ 積分 →' : 'Sign Up Free · Claim +30 ✦ →'),
      featured: false,
      unlocked: false,
    },
    {
      id: 'sanctuary-month',
      badge: zh ? '首發八折 · 贈 +100✦' : '20% OFF · +100✦ BONUS',
      name: zh ? 'Daimon 聖殿月卡' : 'Sanctuary Monthly',
      price: '$6.39',
      origPrice: '$7.99',
      cadence: zh ? '／月（碼 DAIMON20）' : '/ mo (DAIMON20)',
      desc: zh
        ? '隨時可一鍵取消，適合密集決策期深度陪伴並加贈 100 ✦ 積分'
        : 'Cancel anytime in one tap — ideal for active transition seasons (+100 ✦ included)',
      features: zh
        ? [
            '無限輪次守護靈東西合參深度對話（含真話手術刀模式）',
            '解鎖完整 80 年「十年大運 × 流年流月」交互時間軸',
            '開通即自動向帳戶金庫加贈 +100 ✦ 靈犀積分',
            '雙人日常關係氣象與九運實景陀螺儀方位羅盤',
            '跨設備雲端同步命盤、靈魂記憶與全部專卷',
          ]
        : [
            'Unlimited Guardian East × West synthesis (Sanctuary & Uncut)',
            'Full 80-Year Decade × Annual & Monthly Scrubber',
            'Includes +100 ✦ Daimon Credits credited immediately',
            'Daily Bond Weather & Live Period-9 Spatial Compass',
            'Cross-device cloud vault for chart, memories & passes',
          ],
      href: memberActive ? '/reading' : '/pay?sku=sanctuary-month&promo=DAIMON20&returnUrl=/reading',
      cta: memberActive
        ? (zh ? '✦ 已開通聖殿會員 · 進入推演' : '✦ Sanctuary Active · Open Reading')
        : (zh ? '首發八折開通月卡 ($6.39/月)' : 'Start Monthly ($6.39/mo · 20% Off)'),
      featured: false,
      unlocked: memberActive,
    },
    {
      id: 'sanctuary-year',
      badge: zh ? '最受歡迎 · 首發八折 +300✦' : 'MOST CHOSEN · 20% OFF +300✦',
      name: zh ? 'Daimon 聖殿年卡' : 'Sanctuary Annual',
      price: '$47.99',
      origPrice: '$59.99',
      cadence: zh ? '／年（折合 $3.99/月）' : '/ yr ($3.99/mo)',
      desc: zh
        ? '跨越完整四季流月節氣週期的長期人生擇時顧問，含全站專卷與 300 ✦'
        : 'Full four-season timing companionship across a full solar year (+300 ✦ included)',
      features: zh
        ? [
            '包含月度聖殿全部無限推演與時間軸權益',
            '免費解鎖全站所有單次專卷（合盤／跳槽／賜名館）',
            '開通即自動加贈 +300 ✦ 靈犀積分並享跨端主權金庫',
            '九運空間勘察羅盤與全年重大節氣換運關鍵轉折提醒',
            '支援 Apple Pay／信用卡／首發八折碼，隨時一鍵取消',
          ]
        : [
            'Everything in Sanctuary Monthly with unlimited synthesis',
            'Unlocks every single dossier (Bond, Career, Naming) free',
            'Includes +300 ✦ Daimon Credits & Sovereign Cloud Vault',
            'Period-9 Live Compass & Solar-Term inflection briefings',
            'Apple Pay & cards via Stripe · Cancel anytime in 1 tap',
          ],
      href: memberActive ? '/reading' : '/pay?sku=sanctuary-year&promo=DAIMON20&returnUrl=/reading',
      cta: memberActive
        ? (zh ? '✦ 聖殿全權限已激活 · 立即使用' : '✦ Full Sanctuary Active · Open Now')
        : (zh ? '首發八折開啟年卡 ($47.99/年)' : 'Join Sanctuary Annual ($47.99/yr)'),
      featured: true,
      unlocked: memberActive,
    },
  ];

  const microUnlocks = [
    {
      sku: 'bond-deep',
      price: '$3.19',
      origPrice: '$3.99',
      creditCost: 100,
      dest: '/bond',
      title: zh ? '雙人合盤深度破局報告' : 'Dual Bond Deep Dossier',
      desc: zh
        ? '單次買斷：揭曉兩人隱性暗礁雷區、冷戰破局腳本與十年大運錯位解法'
        : 'One-time unlock: Hidden friction minefields, stalemate repair script & decade sync guide',
    },
    {
      sku: 'chat-pack',
      price: '$3.99',
      origPrice: '$4.99',
      creditCost: 150,
      dest: '/reading',
      title: zh ? '守護靈 30 輪暢聊包 (+150✦)' : '30-Turn Deep Pack (+150✦)',
      desc: zh
        ? '單次買斷：即刻疊加 30 輪深度推演額度與 150 ✦ 積分，自由切換雙語氣模式'
        : 'One-time unlock: +30 deep East × West synthesis turns + 150 ✦ Credits',
    },
    {
      sku: 'relationship-crossroads',
      price: '$3.99',
      origPrice: '$4.99',
      creditCost: 120,
      dest: '/decisions?tab=relationship',
      title: zh ? '關係進退決斷專案' : 'Stay-or-Go Crossroads Dossier',
      desc: zh
        ? '單次買斷：日支夫妻宮流年引動診斷 + 14 天三道試金石與攤牌窗口'
        : 'One-time unlock: Spouse-palace transit audit, 3 litmus tests & conversation window',
    },
    {
      sku: 'annual-pivot',
      price: '$4.79',
      origPrice: '$5.99',
      creditCost: 150,
      dest: '/reading',
      title: zh ? '流年大運關鍵轉折專刊' : 'Annual Turning-Point Dossier',
      desc: zh
        ? '單次買斷：本年度 12 流月攻守節奏表與大運換檔期避坑指南'
        : 'One-time unlock: 12-month strike/conserve calendar & luck-pillar transition map',
    },
    {
      sku: 'career-pivot',
      price: '$5.59',
      origPrice: '$6.99',
      creditCost: 180,
      dest: '/decisions?tab=career',
      title: zh ? 'Offer／跳槽／創業擇時專案' : 'Career & Venture Timing Dossier',
      desc: zh
        ? '單次買斷：未來 6 個月推進窗口、談判籌碼分析與現金流防守紅線'
        : 'One-time unlock: 6-month execution scorecard, negotiation leverage & capital guardrails',
    },
    {
      sku: 'naming-atelier',
      price: '$7.19',
      origPrice: '$8.99',
      creditCost: 220,
      dest: '/decisions?tab=naming',
      title: zh ? '喜用神雙語賜名館全案' : 'Bilingual Naming Atelier',
      desc: zh
        ? '單次買斷：依本命喜用神定製 8 組古雅中文名、高管英文名或九運品牌名'
        : 'One-time unlock: 8 favorable-element Chinese, executive English & Period-9 brand names',
    },
    {
      sku: 'vow-atelier',
      price: '$3.19',
      origPrice: '$3.99',
      creditCost: 60,
      dest: '/vows',
      title: zh ? '心願聖殿 · 無限鑄符與本我聲景金庫' : 'Vow Sanctuary · Unlimited Echo Vault',
      desc: zh
        ? '單次買斷：無限立願鑄符、未來 30 天天時吉日吉時精算、五行聲場與自錄本我言靈永久保存'
        : 'One-time unlock: Unlimited WOOP vows, 30-day True Solar windows, 5-element soundscapes & own-voice echo vault',
    },
  ];

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16 pb-24">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Link href="/" className="text-xs text-gold-400/80 hover:underline">
            ← {zh ? '返回首頁' : 'Back to Daimon'}
          </Link>
          <span className="block text-[10px] tracking-[0.26em] uppercase text-gold-500/80 pt-2">
            TRANSPARENT SANCTUARY · CREDITS · MICRO-UNLOCKS
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-gradient-gold">
            {zh ? '克制透明，可 0 元賺積分亦可八折直購' : 'Quiet Clarity. Earn Free Credits or Save 20%.'}
          </h1>
          <p className="text-xs sm:text-sm text-paper-200/75 leading-relaxed">
            {zh
              ? '全站結帳已自動套用首發八折碼 DAIMON20，且支援靈犀積分全額免費兌換或疊加抵扣現金（50✦=$1.00）。'
              : 'Launch code DAIMON20 (-20%) applies automatically at checkout. Stack your Daimon Credits (50✦=$1.00) or redeem dossiers for $0.'}
          </p>
        </div>

        {/* Sovereign Zero-Cost Credits Banner */}
        <section className="rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-emerald-500/12 via-gold-500/10 to-void p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-emerald-300 font-semibold block">
              ✦ ZERO-COST CREDITS FLYWHEEL · 靈犀積分免費賺
            </span>
            <p className="text-xs sm:text-sm text-paper-100">
              {signedIn
                ? (zh
                    ? `你的帳戶當前擁有 ${creditBalance} ✦ 靈犀積分（結帳可直抵 $${((creditBalance * 2) / 100).toFixed(2)}，或邀好友各賺 +25 ✦ 湊滿 100 ✦ 零元換合盤）。`
                    : `You currently hold ${creditBalance} ✦ Credits (worth $${((creditBalance * 2) / 100).toFixed(2)} at checkout or redeemable for $0 unlocks).`)
                : (zh
                    ? '免郵件 10 秒註冊即贈 +30 ✦ 迎新積分（免費續聊 6 輪或立減 $0.60），每日簽到再領 +5 ✦，邀好友雙方各得 +25 ✦。'
                    : 'Free 10-second sign-up grants +30 ✦ Credits (6 deep turns or -$0.60 off), +5 ✦ daily check-in, and +25 ✦ per referred friend.')}
            </p>
          </div>
          <Link
            href="/account?next=%2Fpricing"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] text-xs font-semibold whitespace-nowrap press-effect"
          >
            {signedIn ? (zh ? '進入積分金庫 →' : 'Open Vault →') : (zh ? '免費領 +30 ✦ 積分 →' : 'Claim +30 ✦ Free →')}
          </Link>
        </section>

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
                <div className="mt-3 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-display font-bold text-gradient-gold">{tier.price}</span>
                  {tier.origPrice && (
                    <span className="text-sm font-mono text-paper-300/45 line-through">{tier.origPrice}</span>
                  )}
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

        {/* Impulse Single Micro-Unlocks */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 block mb-1">
              ONE-TIME MICRO-UNLOCKS · PAY WITH DAIMON20 OR REDEEM WITH CREDITS
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-paper-100">
              {zh ? '單次微購專案（八折直購・或用靈犀積分 0 元兌換）' : 'Single-Unlock Dossiers (20% Off or $0 Credit Redeem)'}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {microUnlocks.map((item) => {
              const isOwned = Boolean(ownedMap[item.sku]) && item.sku !== 'chat-pack';
              const targetHref = isOwned
                ? item.dest
                : `/pay?sku=${item.sku}&promo=DAIMON20&returnUrl=${encodeURIComponent(item.dest)}`;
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
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-paper-100 group-hover:text-gold-300 transition-colors">
                        {item.title}
                      </span>
                      <div className="text-right whitespace-nowrap">
                        <span className="text-sm font-mono font-bold text-gold-400">
                          {isOwned ? '✦' : item.price}
                        </span>
                        {!isOwned && (
                          <span className="text-[10px] font-mono text-paper-300/40 line-through ml-1">
                            {item.origPrice}
                          </span>
                        )}
                      </div>
                    </div>
                    {!isOwned && (
                      <div className="text-[10px] font-mono text-emerald-300/90 mb-1.5">
                        {zh ? `或 ${item.creditCost} ✦ 積分全額免付` : `or ${item.creditCost} ✦ free redeem`}
                      </div>
                    )}
                    <p className="text-xs text-paper-300/65 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="text-[11px] text-gold-400 mt-3 inline-block font-medium">
                    {isOwned
                      ? (zh ? '已解鎖 · 立即開啟 →' : 'Unlocked · Open Now →')
                      : (zh ? '八折或用積分抵扣解鎖 →' : 'Unlock with 20% Off / Credits →')}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Non-Subscription Sovereign Credits Top-Up Packs */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
          <div>
            <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 block mb-1">
              NEVER-EXPIRING CREDITS VAULT · ZERO AUTO-RENEWAL
            </span>
            <h2 className="font-display text-xl font-bold text-paper-100">
              {zh ? '不愛訂閱？一次性靈犀積分儲值包（永久有效）' : 'Prefer No Subscription? Never-Expiring Credits Packs'}
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Link
              href="/pay?sku=credits-300&promo=DAIMON20&returnUrl=%2Faccount"
              className="rounded-xl border border-white/10 bg-white/[0.03] hover:border-gold-500/45 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-sm font-semibold text-paper-100">✦ 300 靈犀積分儲值包</div>
                <p className="text-xs text-paper-300/65 mt-1">
                  {zh ? '支持 60 輪深度對話，或直兌 2–3 份核心專卷，永久不過期' : '60 deep turns or 2–3 full dossiers · Never expires'}
                </p>
              </div>
              <div className="text-right whitespace-nowrap">
                <div className="text-xl font-serif text-gold-300 font-bold">$6.39</div>
                <div className="text-[11px] font-mono text-paper-300/45 line-through">$7.99</div>
              </div>
            </Link>
            <Link
              href="/pay?sku=credits-800&promo=DAIMON20&returnUrl=%2Faccount"
              className="rounded-xl border border-gold-500/45 bg-gold-500/[0.07] hover:border-gold-400 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-sm font-semibold text-gold-200">✦ 800 宗師靈犀積分金庫（加贈 25%）</div>
                <p className="text-xs text-paper-200/75 mt-1">
                  {zh ? '足以全額免付全站 5 大核心專卷，或支持 160 輪深度對話' : 'Unlock all 5 core dossiers or 160 deep turns · Never expires'}
                </p>
              </div>
              <div className="text-right whitespace-nowrap">
                <div className="text-xl font-serif text-gold-300 font-bold">$13.59</div>
                <div className="text-[11px] font-mono text-paper-300/45 line-through">$16.99</div>
              </div>
            </Link>
          </div>
        </section>

        {/* Compliance & Trust Strip */}
        <section className="rounded-2xl border border-white/[0.06] bg-void/60 p-6 text-xs text-paper-300/60 leading-relaxed space-y-2">
          <div className="font-semibold text-paper-200">
            {zh ? '訂閱透明條款、取消路徑與合規聲明' : 'Subscription Terms, Instant Cancellation & Scope Disclosure'}
          </div>
          <p>
            {zh
              ? '1. 自動續期與一鍵取消：月卡與年卡按週期自動續訂，隨時可在「設定」一鍵取消，絕無隱藏挽留陷阱；單次專卷與靈犀積分儲值包均為一次性買斷、永久有效。'
              : '1. Auto-Renewal & 1-Tap Cancellation: Monthly & Annual passes can be cancelled anytime in one tap; single dossiers and Credits packs are one-time purchases that never expire.'}
          </p>
          <p>
            {zh
              ? '2. 理性參照邊界：天文星曆與四柱節氣計算為 100% 可驗證數學模型；傳統命理格局與守護靈推演僅供文化哲學自省與人生節律參照，不構成醫療、心理治療、法律或投資建議。'
              : '2. Philosophical Scope: Astronomical and calendar calculations are deterministic; interpretive synthesis is designed for personal reflection and strategic timing awareness.'}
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
