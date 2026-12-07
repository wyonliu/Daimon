'use client';

import Link from 'next/link';

interface InlinePaywallProps {
  chartPattern?: string;
  currentDaYun?: string;
  nextDaYunYear?: number;
  branchClashes?: number;
  sku?: string;
  locale?: string;
  onUpgrade?: () => void;
}

export default function InlinePaywall({
  chartPattern,
  currentDaYun,
  branchClashes,
  sku = 'annual-pivot',
  locale = 'zh-TW',
}: InlinePaywallProps) {
  const zh = locale === 'zh-TW';
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/reading';
  const returnUrl = encodeURIComponent(currentPath);

  const evidence = [
    chartPattern ? (zh ? `已鎖定本命格局：${chartPattern}` : `Natal Pattern Locked: ${chartPattern}`) : null,
    currentDaYun ? (zh ? `當前十年大運：${currentDaYun}` : `Active 10-Year Decade: ${currentDaYun}`) : null,
    typeof branchClashes === 'number' && branchClashes > 0
      ? (zh ? `檢出 ${branchClashes} 組關鍵宮位沖合引動` : `${branchClashes} Structural Palace Triggers Detected`)
      : null,
  ].filter(Boolean) as string[];

  const microPrice = sku === 'bond-deep' ? '$3.99' : sku === 'career-pivot' ? '$6.99' : '$5.99';

  return (
    <div className="relative mt-2">
      <div className="reading-fade h-24 -mt-24 relative z-10 pointer-events-none" />
      <section className="relative z-20 rounded-2xl border border-gold-500/30 bg-gradient-to-b from-void-lighter/95 to-void p-6 sm:p-7 space-y-4">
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

        <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
          <Link
            href={`/pay?sku=${sku}&returnUrl=${returnUrl}`}
            className="w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-semibold text-xs text-center hover:bg-gold-500/10 transition-colors press-effect"
          >
            {zh ? `單次買斷本報告 (${microPrice})` : `Single Dossier Unlock (${microPrice})`}
          </Link>
          <Link
            href={`/pay?sku=sanctuary-year&returnUrl=${returnUrl}`}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-semibold text-xs text-center press-effect"
          >
            {zh ? '開啟聖殿年卡 ($59.99/年 · 隨時取消)' : 'Sanctuary Annual ($59.99/yr)'}
          </Link>
        </div>

        <p className="text-[10px] text-paper-300/50 text-center leading-relaxed">
          {zh
            ? '支持 Apple App Store 恢復購買 · 年卡折合 $4.99/月，隨時可一鍵取消續訂。'
            : 'Instant restore via App Store · Cancel auto-renewal anytime in one tap.'}
        </p>
      </section>
    </div>
  );
}
