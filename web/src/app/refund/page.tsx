'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RefundPage() {
  const router = useRouter();
  return (
    <main className="min-h-screen px-4 py-10 flex flex-col items-center">
      <div className="w-full max-w-lg">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gold-500 transition-colors press-effect mb-6"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回
        </button>

        <div className="text-center mb-8 slide-up">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-gold-500/20 to-gold-700/10 border border-gold-500/30 flex items-center justify-center glow-gold-soft">
            <span className="text-2xl chinese-char text-gold-500">{'\u4FE1'}</span>
          </div>
          <h1 className="text-2xl font-bold text-gradient-gold font-display mb-2">付款與退款狀態</h1>
          <p className="text-sm text-gray-500">目前測試版不收款</p>
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-6 slide-up slide-up-delay-1">
          <div>
            <h2 className="text-base font-semibold text-gold-500 mb-2.5">目前沒有可退款訂單</h2>
            <p className="text-sm text-gray-300 leading-relaxed">
              Daimon尚未開放支付，不會要求掃碼、轉帳或預先提交付款資料。方案頁展示的價格只用於需求研究，不構成收款邀請。
            </p>
          </div>

          <div className="divider-gold" />

          <div>
            <h2 className="text-base font-semibold text-gold-500 mb-2.5">正式收款前會完成</h2>
            <ol className="space-y-2.5 text-sm text-gray-300">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-500 text-[11px] font-bold flex items-center justify-center mt-0.5">1</span>
                <span>服務端訂單驗證、權益開通與恢復購買</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-500 text-[11px] font-bold flex items-center justify-center mt-0.5">2</span>
                <span>付款前明示價格、週期、續訂與退款口徑</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-500 text-[11px] font-bold flex items-center justify-center mt-0.5">3</span>
                <span>退款原路返回，並提供可查詢的處理狀態</span>
              </li>
            </ol>
          </div>

          <div className="divider-gold" />

          <div>
            <h2 className="text-base font-semibold text-gold-500 mb-2.5">安全提醒</h2>
            <ul className="space-y-2 text-xs text-gray-400 leading-relaxed">
              <li className="flex gap-2"><span className="text-gold-500/50">·</span><span>不要向任何個人帳戶或二維碼付款</span></li>
              <li className="flex gap-2"><span className="text-gold-500/50">·</span><span>不要通過郵件傳送銀行卡、證件或帳戶密碼</span></li>
              <li className="flex gap-2"><span className="text-gold-500/50">·</span><span>正式條款以未來結帳頁付款前展示的版本為準</span></li>
            </ul>
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6 slide-up slide-up-delay-2">
          有任何疑問，可直接<a href="mailto:support@daimon.app" className="text-gold-500/80 underline-offset-2 hover:underline">聯繫我們</a>。
        </p>

        <div className="mt-10 text-center">
          <Link href="/" className="text-xs text-gray-500 hover:text-gold-500/80 transition-colors">回到首頁</Link>
        </div>
      </div>
    </main>
  );
}
