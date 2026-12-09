'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';
import { fetchCreditsState } from '@/lib/credits-client';
import { track } from '@/lib/analytics';

interface PaywallModalProps {
  onDismiss: () => void;
  readingsUsed?: number;
  maxReadings?: number;
  chartPattern?: string;
  branchClashes?: number;
}

export default function PaywallModal({
  onDismiss,
  readingsUsed = 2,
  maxReadings = 2,
  chartPattern,
}: PaywallModalProps) {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const rawPath =
    typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading';
  const returnUrl = encodeURIComponent(rawPath);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    track('paywall_viewed', { surface: 'paywall_modal', readings_used: readingsUsed });
    void fetchCreditsState().then((s) => setSignedIn(Boolean(s?.signedIn)));
  }, [readingsUsed]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 fade-in">
      <button className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onDismiss} aria-label="Close" />
      <section className="relative max-w-md w-full rounded-2xl border border-gold-500/35 bg-gradient-to-b from-void-lighter to-void p-6 sm:p-8 slide-up space-y-5">
        <button onClick={onDismiss} className="absolute top-4 right-4 text-paper-300/50 hover:text-paper-100" aria-label="Close">×</button>
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-gold-500/12 border border-gold-500/30 flex items-center justify-center">
            <span className="text-xl chinese-char text-gold-400">聖</span>
          </div>
          <p className="text-[11px] font-mono text-gold-400/80">
            {zh ? `本機免費額度已用 ${readingsUsed}/${maxReadings}` : `${readingsUsed}/${maxReadings} Complimentary Readings Used`}
          </p>
          <h2 className="font-display text-xl font-bold text-paper-100">
            {zh ? '領取免費靈犀積分或升級聖殿會員' : 'Claim Free Credits or Enter Sanctuary'}
          </h2>
          <p className="text-xs text-paper-300/65 leading-relaxed">
            {zh
              ? '排盤真值永久免費；註冊主權帳號即送 +30 ✦ 靈犀積分（免郵件秒通），或用首發 8 折碼 DAIMON20 解鎖全年無限推演。'
              : 'Charts remain free forever. Create a free Sovereign Account for +30 ✦ Credits, or use DAIMON20 for 20% off Sanctuary.'}
          </p>
        </div>

        {chartPattern && (
          <p className="rounded-xl border border-gold-500/20 bg-gold-500/[0.06] p-3 text-xs text-gold-300 text-center">
            {zh ? `本命格局：${chartPattern}` : `Natal Pattern: ${chartPattern}`}
          </p>
        )}

        <div className="space-y-2.5">
          {signedIn === false ? (
            <Link
              href={`/account?next=${returnUrl}`}
              className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 via-gold-300 to-gold-400 text-[#09090B] font-bold text-xs text-center press-effect"
            >
              {zh ? '✦ 免費註冊帳號 · 立領 +30 ✦ 積分繼續解讀 →' : '✦ Free Sign-Up · Claim +30 ✦ & Continue →'}
            </Link>
          ) : (
            <Link
              href="/account"
              className="block w-full py-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 font-semibold text-xs text-center"
            >
              {zh ? '✦ 邀好友排盤雙方各得 +25 ✦ 免費積分 →' : '✦ Invite Friends for +25 ✦ Free Credits →'}
            </Link>
          )}
          <Link
            href={`/pay?sku=sanctuary-year&promo=DAIMON20&returnUrl=${returnUrl}`}
            onClick={() => track('checkout_intent', { surface: 'paywall_modal', sku: 'sanctuary-year' })}
            className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-xs text-center press-effect"
          >
            {zh ? '聖殿年卡 $47.99／年（首發8折 · 加贈 +300✦）' : 'Sanctuary Annual · $47.99/yr (20% Off +300✦)'}
          </Link>
          <Link
            href={`/pay?sku=sanctuary-month&promo=DAIMON20&returnUrl=${returnUrl}`}
            onClick={() => track('checkout_intent', { surface: 'paywall_modal', sku: 'sanctuary-month' })}
            className="block w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-medium text-xs text-center hover:bg-gold-500/10"
          >
            {zh ? '靈活月卡 $6.39／月（首發8折 · 隨時取消）' : 'Flexible Monthly · $6.39/mo (20% Off)'}
          </Link>
          <button onClick={onDismiss} className="w-full py-2 text-xs text-paper-300/50 hover:text-paper-200">
            {zh ? '返回首頁' : 'Return Home'}
          </button>
        </div>
      </section>
    </div>
  );
}
