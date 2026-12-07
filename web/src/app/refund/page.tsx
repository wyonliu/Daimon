'use client';

import Link from 'next/link';
import { useLocale } from '@/components/LocaleProvider';

export default function RefundPage() {
  const { locale } = useLocale();
  const zh = locale === 'zh-TW';
  const sections = zh
    ? [
        ['一、訂閱隨時取消', '聖殿月卡與年卡可隨時於「設置」一鍵取消自動續訂，取消後下一週期絕不再扣款。'],
        ['二、重複扣款或交付異常全額退還', '若因網絡異常導致重複扣款或專卷未能正常解鎖，請於 14 天內聯絡 support@daimon.quest，我們將原路全額退款。'],
        ['三、法定消費者權益', '完全遵循適用司法管轄區（含歐盟／英國／香港／美加）之法定消費者保障條款。'],
      ]
    : [
        ['1. Instant Subscription Cancellation', 'Cancel your Sanctuary Monthly or Annual pass anytime in Settings. You will never be charged again after cancellation.'],
        ['2. Duplicate or Technical Failure Refunds', 'If a payment is charged twice or a technical issue prevents dossier delivery, email support@daimon.quest within 14 days for a full Stripe refund.'],
        ['3. Statutory Consumer Rights', 'Statutory consumer cooling-off rights under applicable local law (EU, UK, US, HK, Canada) are honored in full.'],
      ];

  return (
    <main className="min-h-[100dvh] bg-pattern px-4 pt-6 pb-20 max-w-lg mx-auto">
      <div className="mb-6">
        <Link href="/" className="min-h-[44px] inline-flex items-center gap-1.5 text-xs tracking-wider uppercase text-paper-300/70 hover:text-gold-400">
          ← Daimon
        </Link>
      </div>
      <section className="pillar-card p-6 space-y-5">
        <h1 className="font-serif text-2xl text-paper-100">{zh ? '退款與取消說明' : 'Refund & Cancellation Policy'}</h1>
        {sections.map(([h, b]) => (
          <div key={h} className="space-y-1.5">
            <h2 className="text-xs tracking-[0.16em] uppercase text-gold-300 font-medium">{h}</h2>
            <p className="text-xs text-paper-200/80 leading-relaxed">{b}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
