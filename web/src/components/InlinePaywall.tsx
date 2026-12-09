'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchCreditsState } from '@/lib/credits-client';
import { track } from '@/lib/analytics';

interface InlinePaywallProps {
  chartPattern?: string;
  currentDaYun?: string;
  nextDaYunYear?: number;
  branchClashes?: number;
  sku?: string;
  locale?: string;
  onUpgrade?: () => void;
}

const PROMO_PRICE_MAP: Record<string, string> = {
  'bond-deep': '$3.19',
  'chat-pack': '$3.99',
  'relationship-crossroads': '$3.99',
  'annual-pivot': '$4.79',
  'career-pivot': '$5.59',
  'naming-atelier': '$7.19',
};

export default function InlinePaywall({
  chartPattern,
  currentDaYun,
  branchClashes,
  sku = 'annual-pivot',
  locale = 'zh-TW',
}: InlinePaywallProps) {
  const zh = locale === 'zh-TW';
  const currentPath =
    typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading';
  const returnUrl = encodeURIComponent(currentPath);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [creditBalance, setCreditBalance] = useState<number>(0);

  useEffect(() => {
    track('paywall_viewed', { surface: 'inline_paywall', sku });
    void fetchCreditsState().then((s) => {
      setSignedIn(Boolean(s?.signedIn));
      setCreditBalance(s?.wallet?.balance ?? 0);
    });
  }, [sku]);

  const evidence = [
    chartPattern ? (zh ? `已鎖定本命格局：${chartPattern}` : `Natal Pattern Locked: ${chartPattern}`) : null,
    currentDaYun ? (zh ? `當前十年大運：${currentDaYun}` : `Active 10-Year Decade: ${currentDaYun}`) : null,
    typeof branchClashes === 'number' && branchClashes > 0
      ? (zh ? `檢出 ${branchClashes} 組關鍵宮位沖合引動` : `${branchClashes} Structural Palace Triggers Detected`)
      : null,
  ].filter(Boolean) as string[];

  const promoPrice = PROMO_PRICE_MAP[sku] ?? '$4.79';

  return (
    <div className="relative mt-2">
      <div className="reading-fade h-24 -mt-24 relative z-10 pointer-events-none" />
      <section className="relative z-20 rounded-2xl border border-gold-500/35 bg-gradient-to-b from-void-lighter/95 to-void p-6 sm:p-7 space-y-4">
        <div className="text-center space-y-1.5">
          <span className="text-[10px] tracking-[0.22em] uppercase text-gold-500/80 block">
            {zh ? '解鎖完整東西合參推演' : 'UNLOCK FULL SYNTHESIS'}
          </span>
          <h3 className="font-display text-lg font-bold text-paper-100">
            {zh ? '揭曉後續關鍵轉折窗口與具體破局錨點' : 'Reveal Your Exact Inflection Windows & Action Plan'}
          </h3>
        </div>

        {evidence.length > 0 && (
          <ul className="space-y-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            {evidence.map((item) => (
              <li key={item} className="text-xs text-paper-200/85 flex gap-2">
                <span className="text-gold-400">◈</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {signedIn === false && (
          <Link
            href={`/account?next=${returnUrl}`}
            onClick={() => track('checkout_intent', { surface: 'inline_paywall', sku: 'free_signup_credits' })}
            className="block w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 via-gold-300 to-gold-400 text-[#09090B] font-bold text-xs text-center press-effect"
          >
            {zh
              ? '✦ 免費註冊立領 +30 ✦ 積分（即刻解鎖完整首讀 + 6 輪追問）→'
              : '✦ Free Sign-Up: Claim +30 ✦ Credits & Unlock Full Reading →'}
          </Link>
        )}

        {signedIn === true && creditBalance > 0 && (
          <p className="text-[11px] text-emerald-300/90 text-center font-mono">
            {zh
              ? `✦ 帳號目前有 ${creditBalance} ✦ 靈犀積分，進入收銀台可自動抵扣或 0 元直兌`
              : `✦ You have ${creditBalance} ✦ Credits ready to offset or redeem at checkout`}
          </p>
        )}

        <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
          <Link
            href={`/pay?sku=${sku}&promo=DAIMON20&returnUrl=${returnUrl}`}
            onClick={() => track('checkout_intent', { surface: 'inline_paywall', sku })}
            className="w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-semibold text-xs text-center hover:bg-gold-500/10 transition-colors press-effect"
          >
            {zh ? `單次買斷本卷 (${promoPrice} · 八折或積分兌)` : `Single Dossier (${promoPrice} · 20% Off)`}
          </Link>
          <Link
            href={`/pay?sku=sanctuary-year&promo=DAIMON20&returnUrl=${returnUrl}`}
            onClick={() => track('checkout_intent', { surface: 'inline_paywall', sku: 'sanctuary-year' })}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold text-xs text-center press-effect"
          >
            {zh ? '聖殿年卡 ($47.99/年 · 首發8折)' : 'Sanctuary Annual ($47.99/yr)'}
          </Link>
        </div>
      </section>
    </div>
  );
}
