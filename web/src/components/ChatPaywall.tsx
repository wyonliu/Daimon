'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getSocialProofCount } from '@/lib/social-proof';

interface ChatPaywallProps {
  /** Topic the user just tried to ask — keeps the unfinished thought visible */
  pendingQuestion?: string;
  /** Number of free turns the user already burned (default 3) */
  turnsSpent?: number;
}

/**
 * Sunk-cost chat paywall. Inserted inline at the bottom of the Chat thread when
 * the free 3-question quota is exhausted. Two SKUs:
 *  · ¥19 chat-pack — 30 follow-up turns (matches FateTell single-book psychology)
 *  · ¥59 命主專業 — unlimited 30 days (recommended target)
 */
export default function ChatPaywall({ pendingQuestion, turnsSpent = 3 }: ChatPaywallProps) {
  const returnUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/reading');
  const chatPayUrl = `/pay?plan=chat&returnUrl=${returnUrl}`;
  const proPayUrl = `/pay?plan=pro&returnUrl=${returnUrl}`;
  const [counter, setCounter] = useState(86);
  useEffect(() => { setCounter(getSocialProofCount(71, 142)); }, []);

  // Lightly fade in
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShown(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`mt-5 transition-opacity duration-500 ${shown ? 'opacity-100' : 'opacity-0'}`}>
      <div className="rounded-2xl border border-gold-500/25 bg-gradient-to-b from-void-lighter to-void p-5 sm:p-6 relative overflow-hidden">
        {/* Subtle ambient glow */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[120px] rounded-full bg-gold-500/[0.04] blur-[80px]" />
        </div>

        <div className="relative">
          {/* Pending question echo — sunk-cost anchor */}
          {pendingQuestion && (
            <div className="mb-4 px-3 py-2.5 rounded-lg bg-gold-500/5 border border-gold-500/15">
              <p className="text-[11px] text-gray-500 mb-1">您正準備詢問：</p>
              <p className="text-sm text-gold-500/90 italic leading-relaxed">「{pendingQuestion.length > 60 ? pendingQuestion.slice(0, 60) + '…' : pendingQuestion}」</p>
            </div>
          )}

          {/* Headline */}
          <div className="text-center mb-4">
            <p className="text-xs text-gold-500/70 mb-1">{`今日 ${turnsSpent} 次免費對話已用完`}</p>
            <h3 className="text-lg sm:text-xl font-bold text-gradient-gold">
              {pendingQuestion ? '解鎖剩下的對話' : '繼續與命理師深度對話'}
            </h3>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              對話越深，命運越清晰。選擇您想要的探索深度。
            </p>
          </div>

          {/* Two-SKU choice */}
          <div className="space-y-2.5 max-w-sm mx-auto">
            {/* TARGET: ¥59 unlimited */}
            <Link
              href={proPayUrl}
              className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-base press-effect btn-shimmer text-center relative"
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                <span className="px-2.5 py-0.5 rounded-full bg-void border border-gold-500/50 text-gold-500 text-[10px] font-bold tracking-wider">命主推薦</span>
              </div>
              <span>命主專業 30 天 — ¥59</span>
              <span className="block text-[10px] font-normal opacity-75 mt-0.5">無限對話 + 無限解讀 + 日運</span>
            </Link>

            {/* Chat-pack: ¥19 */}
            <Link
              href={chatPayUrl}
              className="block w-full py-2.5 rounded-xl border border-gold-500/30 text-gold-500 font-medium text-sm hover:bg-gold-500/5 press-effect text-center"
            >
              <span>對話包 30 次 — ¥19</span>
              <span className="block text-[10px] text-gray-500 mt-0.5">深入單一議題，按次解鎖</span>
            </Link>
          </div>

          {/* Social proof + 功德 framing */}
          <div className="text-center mt-4">
            <p className="text-[11px] text-gray-500 leading-relaxed">
              今日 <span className="text-gold-500/80 font-medium">{counter}</span> 人選擇深入對話。
              <br />明日 0 點重置 3 次免費，或現在繼續。
            </p>
          </div>

          {/* Trust strip — refund link makes the promise actionable */}
          <div className="flex items-center justify-center gap-4 text-[10px] text-gray-600 mt-3">
            <span>安全支付</span>
            <span>·</span>
            <span>即時解鎖</span>
            <span>·</span>
            <Link href="/refund" className="hover:text-gold-500/80 transition-colors underline-offset-2 hover:underline">7 天內可退</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
