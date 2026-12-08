import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EAST_WEST_CROSSOVERS, getCrossoverBySign } from '@/lib/seo-crossovers';
import AlmanacShareBar from '@/components/AlmanacShareBar';

export function generateStaticParams() {
  return EAST_WEST_CROSSOVERS.map((c) => ({ sign: c.sign }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sign: string }>;
}): Promise<Metadata> {
  const { sign } = await params;
  const item = getCrossoverBySign(sign);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: { canonical: `/almanac/crossovers/${item.sign}` },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/crossovers/${item.sign}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function CrossoverDetailPage({
  params,
}: {
  params: Promise<{ sign: string }>;
}) {
  const { sign } = await params;
  const item = getCrossoverBySign(sign);
  if (!item) notFound();

  const others = EAST_WEST_CROSSOVERS.filter((x) => x.sign !== item.sign).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: item.titleEn,
    alternativeHeadline: item.titleZh,
    description: item.seoDescription,
    author: { '@type': 'Organization', name: 'Daimon Astrolabe' },
  };

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/crossovers" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All 12 Signs × BaZi
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.westernElementEn} · {item.rulerEn}
        </span>
      </header>

      <article className="space-y-7">
        <section className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-[11px] text-gold-300">
            <span>{item.nameZh} ({item.dates})</span>
            <span>·</span>
            <span>守護星：{item.rulerZh}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="text-sm text-paper-200/85">{item.titleEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-white/[0.08] space-y-2.5">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-400">
            INNER ARCHITECTURE · 東西盤內在張力
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.tensionZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.tensionEn}</p>
        </section>

        <section className="glass-card rounded-2xl p-5 border border-gold-500/25 space-y-2.5">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-gold-300">
            2026–2027 DOUBLE-FIRE CATALYST · 丙午丁未雙火流年破局點
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{item.firePeak2027Zh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.firePeak2027En}</p>
        </section>

        <section className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] p-5 space-y-2">
          <h2 className="text-xs font-mono tracking-[0.2em] uppercase text-emerald-300">
            ACTIONABLE TIMING MOVE · 關鍵出擊動作
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">✦ {item.strikeMoveZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{item.strikeMoveEn}</p>
        </section>

        <section className="rounded-3xl border border-gold-500/35 bg-gradient-to-br from-gold-500/[0.12] via-[#121216] to-[#09090B] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-paper-100">
            測出你的「{item.nameZh} × 真太陽時八字日主」精準組合
          </h2>
          <p className="text-xs text-paper-200/80 leading-relaxed">
            免費註冊即贈 +30 ✦ 靈犀積分（可免費追問守護靈 6 輪，或在收銀台疊加首發八折碼 <span className="font-mono text-gold-300">DAIMON20</span> 再抵扣現金）。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
            >
              10 秒免費排演我的真太陽時本命盤 →
            </Link>
            <Link
              href="/account"
              className="px-5 py-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-200 text-xs font-semibold"
            >
              免費領取 +30 ✦ 靈犀積分 →
            </Link>
          </div>
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.recommendedSku}&promo=DAIMON20`}
          ctaLabel={`解鎖專屬深解 (${item.promoPrice} · 八折) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {others.map((o) => (
            <Link
              key={o.sign}
              href={`/almanac/crossovers/${o.sign}`}
              className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3 text-center"
            >
              <div className="text-xs font-semibold text-gold-300">{o.nameZh}</div>
              <div className="text-[10px] text-paper-300/65">{o.nameEn} × BaZi</div>
            </Link>
          ))}
        </section>
      </article>
    </main>
  );
}
