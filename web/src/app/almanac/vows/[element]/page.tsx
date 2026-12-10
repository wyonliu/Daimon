import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ELEMENT_VOW_GUIDES } from '@/lib/seo-vows';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return ELEMENT_VOW_GUIDES.map((g) => ({ element: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ element: string }> }): Promise<Metadata> {
  const { element } = await params;
  const item = ELEMENT_VOW_GUIDES.find((g) => g.slug === element);
  if (!item) return {};
  return {
    title: `${item.titleZh} | ${item.titleEn} · Daimon`,
    description: `${item.summaryZh} ${item.summaryEn}`,
    alternates: { canonical: `https://daimon.quest/almanac/vows/${item.slug}` },
  };
}

export default async function ElementVowDetailPage({ params }: { params: Promise<{ element: string }> }) {
  const { element } = await params;
  const item = ELEMENT_VOW_GUIDES.find((g) => g.slug === element);
  if (!item) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${item.titleZh} · ${item.titleEn}`,
    description: item.summaryZh,
    author: { '@type': 'Organization', name: 'Daimon' },
    mainEntityOfPage: `https://daimon.quest/almanac/vows/${item.slug}`,
  };

  return (
    <main className="min-h-screen px-4 py-12 max-w-3xl mx-auto space-y-6 pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link href="/almanac/vows" className="text-xs font-mono text-gold-400 hover:underline">
        ← 五行心願年鑑 · Five-Element Vow Hub
      </Link>

      <header className="space-y-2">
        <div className="text-xs font-mono text-gold-400">
          {item.soundscapeZh} · {item.soundscapeEn}
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100">{item.titleZh}</h1>
        <p className="text-sm text-gold-200/80 font-serif">{item.titleEn}</p>
      </header>

      <section className="glass-card rounded-2xl p-6 space-y-4">
        <p className="text-sm text-paper-100/90 leading-relaxed">{item.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{item.summaryEn}</p>
      </section>

      <div className="grid sm:grid-cols-2 gap-4">
        <section className="glass-card rounded-2xl p-5 space-y-2 border border-rose-500/20">
          <div className="text-[11px] font-mono text-rose-300">2 AM WOOP SHADOW TRAP · 深夜暗面卡點</div>
          <p className="text-sm text-paper-100">{item.shadowTrapZh}</p>
          <p className="text-xs text-paper-300/70">{item.shadowTrapEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 space-y-2 border border-gold-500/30">
          <div className="text-[11px] font-mono text-gold-300">TRUE SOLAR STRIKE WINDOW · 破局吉時</div>
          <p className="text-sm text-paper-100">{item.strikeCueZh}</p>
          <p className="text-xs text-paper-300/70">{item.strikeCueEn}</p>
        </section>
      </div>

      <AlmanacShareBar title={`${item.titleZh} · Daimon`} ctaHref="/vows" ctaLabel="免費鑄刻真太陽時心願靈符與五音夜聽 (/vows) →" />

      <section className="glass-card rounded-2xl p-6 border border-gold-500/35 space-y-3">
        <h2 className="font-display text-lg font-semibold text-paper-100">
          試聽你的 {item.soundscapeZh} 並鎖定未來 30 日破局吉時
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/vows"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-void font-semibold text-xs sm:text-sm"
          >
            免費開啟心願聖殿 (/vows) →
          </Link>
          <Link
            href="/almanac/compass"
            className="px-4 py-2.5 rounded-xl border border-gold-500/35 text-xs sm:text-sm text-gold-200"
          >
            查看九紫離火運八方空間指南 →
          </Link>
        </div>
      </section>
    </main>
  );
}
