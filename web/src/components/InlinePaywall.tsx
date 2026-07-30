'use client';

import Link from 'next/link';

interface InlinePaywallProps {
  chartPattern?: string;
  currentDaYun?: string;
  nextDaYunYear?: number;
  branchClashes?: number;
  onUpgrade?: () => void;
}

export default function InlinePaywall({
  chartPattern,
  currentDaYun,
  branchClashes,
}: InlinePaywallProps) {
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/reading';
  const returnUrl = encodeURIComponent(currentPath);
  const evidence = [
    chartPattern ? `格局：${chartPattern}` : null,
    currentDaYun ? `當前大運：${currentDaYun}` : null,
    typeof branchClashes === 'number' ? `已檢出${branchClashes}組地支沖合關係` : null,
  ].filter(Boolean) as string[];

  return (
    <div className="relative mt-0">
      <div className="reading-fade h-32 -mt-32 relative z-10" />
      <section className="relative z-20 rounded-2xl border border-gold-500/20 bg-gradient-to-b from-void-lighter/95 to-void p-6 sm:p-8">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-gold-500/10 border border-gold-500/25 flex items-center justify-center mb-4">
            <span className="text-2xl chinese-char text-gold-500">答</span>
          </div>
          <h3 className="text-lg font-bold text-gray-100">深度解讀付費意向測試</h3>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">
            我們先展示已計算的依據，再邀請您選擇願意購買的方案。目前不收款，也不會僅憑網址或按鈕開通權益。
          </p>
        </div>

        {evidence.length > 0 && (
          <ul className="mt-5 space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            {evidence.map(item => (
              <li key={item} className="text-xs text-gray-400 flex gap-2">
                <span className="text-gold-500/70">✓</span><span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 grid gap-3">
          <Link
            href={`/pay?plan=pro&returnUrl=${returnUrl}`}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-sm text-center press-effect btn-shimmer"
          >
            年度陪伴候補價HK$388
          </Link>
          <Link
            href={`/pay?plan=trial&returnUrl=${returnUrl}`}
            className="w-full py-3 rounded-xl border border-gold-500/25 text-gold-500 text-sm text-center press-effect"
          >
            單份深度報告候補價HK$88
          </Link>
        </div>

        <p className="text-[11px] text-gray-600 text-center mt-4 leading-relaxed">
          正式版會明示續訂、退款與資料處理方式；命理解讀只用於自省，不是專業建議。
        </p>
      </section>
    </div>
  );
}
