'use client';

import Link from 'next/link';

interface ChatPaywallProps {
  pendingQuestion?: string;
  turnsSpent?: number;
}

export default function ChatPaywall({ pendingQuestion, turnsSpent = 3 }: ChatPaywallProps) {
  const returnUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading');

  return (
    <section className="mt-5 rounded-2xl border border-gold-500/25 bg-gradient-to-b from-void-lighter to-void p-5 sm:p-6">
      {pendingQuestion && (
        <div className="mb-4 px-3 py-2.5 rounded-lg bg-gold-500/5 border border-gold-500/15">
          <p className="text-[11px] text-gray-500 mb-1">您正準備詢問：</p>
          <p className="text-sm text-gold-500/90 italic leading-relaxed">「{pendingQuestion.length > 60 ? `${pendingQuestion.slice(0, 60)}…` : pendingQuestion}」</p>
        </div>
      )}

      <div className="text-center mb-5">
        <p className="text-xs text-gold-500/70 mb-1">今日{turnsSpent}次免費對話已用完</p>
        <h3 className="text-lg font-bold text-gradient-gold">付費對話正在候補測試</h3>
        <p className="text-xs text-gray-500 mt-2">目前不收款。您可以留下購買意向，或明日繼續免費對話。</p>
      </div>

      <div className="space-y-2.5 max-w-sm mx-auto">
        <Link href={`/pay?plan=pro&returnUrl=${returnUrl}`} className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-sm text-center">
          月度陪伴候補價HK$58
        </Link>
        <Link href={`/pay?plan=chat&returnUrl=${returnUrl}`} className="block w-full py-3 rounded-xl border border-gold-500/30 text-gold-500 font-medium text-sm text-center">
          30次對話候補價HK$38
        </Link>
      </div>

      <p className="text-[11px] text-gray-600 text-center mt-4">正式版只會在服務端核驗付款後開通，並明示退款與續訂規則。</p>
    </section>
  );
}
