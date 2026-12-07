'use client';

import Link from 'next/link';

interface ChatPaywallProps {
  pendingQuestion?: string;
  turnsSpent?: number;
  locale?: string;
}

export default function ChatPaywall({ pendingQuestion, turnsSpent = 3, locale = 'zh-TW' }: ChatPaywallProps) {
  const zh = locale === 'zh-TW';
  const returnUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading');

  return (
    <section className="mt-4 rounded-2xl border border-gold-500/30 bg-gradient-to-b from-void-lighter to-void p-5 space-y-4">
      {pendingQuestion && (
        <div className="px-3.5 py-2.5 rounded-xl bg-gold-500/[0.06] border border-gold-500/20">
          <p className="text-[10px] text-paper-300/55 mb-0.5">
            {zh ? '已為你保留剛才的追問：' : 'Your pending question is saved:'}
          </p>
          <p className="text-xs text-gold-300 italic leading-relaxed">
            “{pendingQuestion.length > 72 ? `${pendingQuestion.slice(0, 72)}…` : pendingQuestion}”
          </p>
        </div>
      )}

      <div className="text-center space-y-1">
        <p className="text-[11px] font-mono text-gold-400/80">
          {zh ? `今日 ${turnsSpent} 輪免費守護靈推演已圓滿` : `${turnsSpent} Daily Complimentary Turns Completed`}
        </p>
        <h3 className="font-display text-base font-bold text-paper-100">
          {zh ? '繼續深挖這張命盤的時機細節' : 'Continue Your Synthesis Session'}
        </h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        <Link
          href={`/pay?sku=career-pivot&returnUrl=${returnUrl}`}
          className="block w-full py-3 rounded-xl border border-gold-500/35 text-gold-300 font-medium text-xs text-center hover:bg-gold-500/10"
        >
          {zh ? '單次微購對話包 ($4.99)' : 'Single Session Pack ($4.99)'}
        </Link>
        <Link
          href={`/pay?sku=sanctuary-month&returnUrl=${returnUrl}`}
          className="block w-full py-3 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-xs text-center"
        >
          {zh ? '無限推演月卡 ($7.99/月)' : 'Unlimited Monthly ($7.99/mo)'}
        </Link>
      </div>

      <p className="text-[10px] text-paper-300/50 text-center">
        {zh ? '隨時可在設定中一鍵取消續訂，或明日繼續使用免費額度。' : 'Cancel anytime in one tap, or return tomorrow with fresh complimentary turns.'}
      </p>
    </section>
  );
}
