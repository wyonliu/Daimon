import Link from 'next/link';

const plans = [
  {
    name: '探索版',
    price: '免費',
    note: '先驗證產品是否真的有用',
    items: ['基礎八字命盤', '每日一條自省提示', '有限AI追問', '本機保存個人檔案'],
    href: '/#reading',
    cta: '免費開始',
  },
  {
    name: '月度陪伴',
    price: 'HK$58／月',
    note: '價格研究中，目前不收款',
    items: ['完整每日解讀', '長期記錄與趨勢', '更多AI追問', '關係與年度專題折扣'],
    href: '/pay?plan=pro',
    cta: '加入付費候補',
  },
  {
    name: '年度陪伴',
    price: 'HK$388／年',
    note: '首輪主測方案',
    items: ['包含月度版全部能力', '90天與年度回顧', '關係深度報告1份', '恢復購買與透明退款'],
    href: '/pay?plan=master',
    cta: '加入年度候補',
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen px-4 py-12 sm:py-20">
      <section className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Link href="/" className="text-xs text-gold-500/70 hover:underline">返回首頁</Link>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-gradient-gold mt-5 mb-4">透明方案，不賣焦慮</h1>
          <p className="text-sm text-gray-400 leading-relaxed">目前是付費意向測試：不收款、不自動續訂、不用假折扣和假購買人數。正式支付、退款和恢復購買完成前，所有付費按鈕只收集候補意向。</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan, index) => (
            <article key={plan.name} className={`glass-card rounded-2xl p-7 border ${index === 2 ? 'border-gold-500/35' : 'border-white/[0.08]'}`}>
              <h2 className="font-display text-xl font-bold text-gray-100">{plan.name}</h2>
              <p className="text-3xl font-bold text-gold-500 mt-4">{plan.price}</p>
              <p className="text-xs text-gray-500 mt-2 min-h-5">{plan.note}</p>
              <ul className="my-7 space-y-3">
                {plan.items.map(item => (
                  <li key={item} className="flex gap-2 text-sm text-gray-400">
                    <span className="text-gold-500/70">✓</span><span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href={plan.href} className={`block w-full rounded-xl py-3 text-center text-sm font-bold ${index === 2 ? 'bg-gradient-to-r from-gold-700 via-gold-500 to-gold-700 text-void' : 'border border-gold-500/25 text-gold-500'}`}>
                {plan.cta}
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-10 glass-card rounded-2xl p-7 sm:p-9 border border-white/[0.08]">
          <h2 className="font-display text-xl font-bold text-gray-100 mb-5">一次性產品價格實驗</h2>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4"><p className="text-gray-200">關係深度報告</p><p className="text-gold-500 mt-1">HK$68／份</p></div>
            <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4"><p className="text-gray-200">年度深度報告</p><p className="text-gold-500 mt-1">HK$88／份</p></div>
            <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4"><p className="text-gray-200">八字起名</p><p className="text-gold-500 mt-1">HK$388／份</p></div>
          </div>
        </section>

        <section className="mt-10 text-sm text-gray-500 leading-7 max-w-3xl mx-auto">
          <h2 className="text-lg font-bold text-gray-200 mb-3">能力與支付邊界</h2>
          <p>八字計算結果可以與可信萬年曆交叉核對；西方部分目前只有太陽和近似月亮星座參照。命理解讀不是科學預測，也不替代醫療、法律、投資或心理健康專業意見。正式付費只會在服務端確認訂單後開通。</p>
          <div className="mt-4 flex gap-4"><Link className="text-gold-500 hover:underline" href="/privacy">私隱政策</Link><Link className="text-gold-500 hover:underline" href="/terms">使用條款</Link></div>
        </section>
      </section>
    </main>
  );
}
