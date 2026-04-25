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
          <h1 className="text-2xl font-bold text-gradient-gold font-display mb-2">滿意保證</h1>
          <p className="text-sm text-gray-500">與命運對話，從信任開始</p>
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-6 slide-up slide-up-delay-1">
          <div>
            <h2 className="text-base font-semibold text-gold-500 mb-2.5">7 天內無理由退款</h2>
            <p className="text-sm text-gray-300 leading-relaxed">
              支付後 7 天內，無論是否已使用解讀次數，皆可申請<span className="text-gold-500">全額退款</span>。我們相信，命理是一份雙向選擇的緣分 — 不滿意，便當未曾相遇。
            </p>
          </div>

          <div className="divider-gold" />

          <div>
            <h2 className="text-base font-semibold text-gold-500 mb-2.5">如何申請</h2>
            <ol className="space-y-2.5 text-sm text-gray-300">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-500 text-[11px] font-bold flex items-center justify-center mt-0.5">1</span>
                <span>發送郵件至 <a href="mailto:support@daimon.app?subject=退款申请" className="text-gold-500 underline-offset-2 hover:underline">support@daimon.app</a></span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-500 text-[11px] font-bold flex items-center justify-center mt-0.5">2</span>
                <span>提供支付寶交易單號或截圖（無需理由）</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-500 text-[11px] font-bold flex items-center justify-center mt-0.5">3</span>
                <span>1–3 個工作日內全額退至原支付帳戶</span>
              </li>
            </ol>
          </div>

          <div className="divider-gold" />

          <div>
            <h2 className="text-base font-semibold text-gold-500 mb-2.5">承諾邊界</h2>
            <ul className="space-y-2 text-xs text-gray-400 leading-relaxed">
              <li className="flex gap-2"><span className="text-gold-500/50">·</span><span>支付後 7 天內：全額退款，無需理由</span></li>
              <li className="flex gap-2"><span className="text-gold-500/50">·</span><span>超過 7 天的訂單：不再支持退款（命主月/季度通行證除外，按未使用天數比例退）</span></li>
              <li className="flex gap-2"><span className="text-gold-500/50">·</span><span>對話包餘額：購買後即視為服務已交付，不單獨退款</span></li>
            </ul>
          </div>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6 slide-up slide-up-delay-2">
          有任何疑問？直接<a href="mailto:support@daimon.app" className="text-gold-500/80 underline-offset-2 hover:underline">聯繫我們</a>，命理師團隊親自回覆。
        </p>

        <div className="mt-10 text-center">
          <Link href="/" className="text-xs text-gray-500 hover:text-gold-500/80 transition-colors">回到首頁</Link>
        </div>
      </div>
    </main>
  );
}
