'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { track } from '@/lib/analytics';

const PLANS = {
  trial: { label: '年度深度報告', price: 'HK$88', period: '一次性', items: ['八字四柱與年度主題', '太陽／近似月亮星座參照', '可行動的自省問題'] },
  chat: { label: '對話包', price: 'HK$38', period: '30次', items: ['針對當下問題追問', '沿用本次命盤語境', '不承諾必然結果'] },
  deep: { label: '深度解讀組合', price: 'HK$228', period: '5份', items: ['命盤、日運或關係報告', '每份顯示計算依據', '可下載保存'] },
  pro: { label: '月度陪伴', price: 'HK$58', period: '每月', items: ['完整每日解讀', '更多AI自省對話', '歷史記錄與趨勢'] },
  master: { label: '年度陪伴', price: 'HK$388', period: '每年', items: ['月度版全部能力', '90天與年度回顧', '關係深度報告1份'] },
  naming: { label: '八字起名報告', price: 'HK$388', period: '一次性', items: ['候選名字與五行依據', '音義和使用建議', '不保證人生結果'] },
  timing: { label: '出生擇時研究版', price: '未開放', period: '', items: ['醫療安全永遠優先', '目前不接受付費', '完成法律與醫療風險審查後再評估'] },
} as const;

type PlanKey = keyof typeof PLANS;

function PayContent() {
  const searchParams = useSearchParams();
  const planKey = (searchParams.get('plan') as PlanKey) || 'trial';
  const plan = PLANS[planKey] || PLANS.trial;
  const supportHref = `mailto:support@daimon.app?subject=${encodeURIComponent(`Daimon付費候補｜${plan.label}`)}&body=${encodeURIComponent(`我願意加入${plan.label}候補測試。\n\n研究價格：${plan.price}\n方案：${plan.period || '未開放'}`)}`;

  useEffect(() => {
    track('paywall_viewed', { plan: planKey });
  }, [planKey]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-md glass-card rounded-2xl border border-gold-500/20 overflow-hidden">
        <div className="px-6 pt-7 pb-6 text-center">
          <Link href="/pricing" className="text-xs text-gold-500/70 hover:underline">返回方案</Link>
          <div className="w-14 h-14 mx-auto mt-5 rounded-full bg-gold-500/10 border border-gold-500/25 flex items-center justify-center">
            <span className="text-2xl chinese-char text-gold-500">道</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-100 mt-4">{plan.label}</h1>
          <div className="mt-3"><span className="text-3xl font-bold text-gold-500">{plan.price}</span>{plan.period && <span className="text-xs text-gray-500 ml-2">{plan.period}</span>}</div>
          <p className="text-xs text-gray-500 mt-3">候補價格研究，目前不收款</p>
        </div>

        <div className="divider-gold mx-6" />
        <ul className="px-6 py-5 space-y-3">
          {plan.items.map(item => <li key={item} className="flex gap-2 text-sm text-gray-400"><span className="text-gold-500/70">✓</span><span>{item}</span></li>)}
        </ul>

        <div className="mx-6 rounded-xl border border-gold-500/15 bg-gold-500/5 px-4 py-4 text-xs text-gray-400 leading-relaxed">
          正式版只會在服務端確認付款後開通權益，並明示續訂、退款與恢復購買規則。支付機構准入和訂單系統完成前，Daimon不會收取款項。
        </div>

        <div className="px-6 py-6">
          {planKey === 'timing' ? (
            <Link href="/" className="block w-full py-3.5 rounded-xl border border-gold-500/25 text-gold-500 font-bold text-sm text-center">返回免費功能</Link>
          ) : (
            <a href={supportHref} onClick={() => track('checkout_intent', { plan: planKey, price: plan.price })} className="block w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void font-bold text-sm text-center">加入首批付費候補</a>
          )}
          <p className="text-[11px] text-gray-600 text-center mt-3">不自動扣款，不預先收集付款資料</p>
          <div className="mt-4 flex justify-center gap-4 text-xs"><Link className="text-gray-500 hover:text-gold-500" href="/privacy">私隱</Link><Link className="text-gray-500 hover:text-gold-500" href="/terms">條款</Link></div>
        </div>
      </section>
    </main>
  );
}

export default function PayPage() {
  return <Suspense fallback={<main className="min-h-screen flex items-center justify-center text-gold-500">載入中⋯⋯</main>}><PayContent /></Suspense>;
}
