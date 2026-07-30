'use client';

import Link from 'next/link';

interface PaywallModalProps {
  onDismiss: () => void;
  readingsUsed?: number;
  maxReadings?: number;
  chartPattern?: string;
  branchClashes?: number;
}

export default function PaywallModal({ onDismiss, readingsUsed = 2, maxReadings = 2, chartPattern }: PaywallModalProps) {
  const returnUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname : '/reading');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 fade-in">
      <button className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onDismiss} aria-label="關閉付費提示" />
      <section className="relative max-w-md w-full rounded-2xl border border-gold-500/30 bg-gradient-to-b from-void-lighter to-void p-6 sm:p-8 slide-up">
        <button onClick={onDismiss} className="absolute top-4 right-4 text-gray-500 hover:text-gray-300" aria-label="關閉">×</button>
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-gold-500/10 border border-gold-500/25 flex items-center justify-center mb-4">
            <span className="text-2xl chinese-char text-gold-500">道</span>
          </div>
          <p className="text-xs text-gold-500/70">今日已使用{readingsUsed}／{maxReadings}次免費解讀</p>
          <h2 className="text-xl font-bold text-gray-100 mt-2">付費方案正在候補測試</h2>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">目前不收款，也不會用假訂單解鎖。正式版完成服務端訂單、退款和恢復購買後才會開放。</p>
        </div>

        {chartPattern && <p className="mt-5 rounded-xl border border-gold-500/15 bg-gold-500/5 p-3 text-xs text-gold-500/80 text-center">已計算格局：{chartPattern}</p>}

        <div className="mt-6 space-y-3">
          <Link href={`/pay?plan=master&returnUrl=${returnUrl}`} className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-sm text-center">年度陪伴候補價HK$388</Link>
          <Link href={`/pay?plan=trial&returnUrl=${returnUrl}`} className="block w-full py-3 rounded-xl border border-gold-500/30 text-gold-500 font-medium text-sm text-center">單份年度報告候補價HK$88</Link>
          <button onClick={onDismiss} className="w-full py-2 text-xs text-gray-600 hover:text-gray-400">明日再使用免費額度</button>
        </div>
      </section>
    </div>
  );
}
