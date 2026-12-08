import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  DECISION_CROSSROADS,
  getDecisionCrossroadsBySlug,
} from '@/lib/seo-decisions';
import AlmanacShareBar from '@/components/AlmanacShareBar';

const SITE_BASE = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');

export function generateStaticParams() {
  return DECISION_CROSSROADS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getDecisionCrossroadsBySlug(slug);
  if (!item) return {};
  return {
    title: item.titleEn,
    description: item.seoDescription,
    alternates: {
      canonical: `/almanac/decisions/${item.slug}`,
    },
    openGraph: {
      title: `${item.titleZh} | Daimon`,
      description: item.seoDescription,
      type: 'article',
      url: `/almanac/decisions/${item.slug}`,
      images: [{ url: '/og-card.png', width: 1200, height: 630 }],
    },
  };
}

export default async function DecisionCrossroadsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getDecisionCrossroadsBySlug(slug);
  if (!item) notFound();

  const related = DECISION_CROSSROADS.filter((x) => x.slug !== item.slug).slice(0, 3);
  const canonicalUrl = SITE_BASE
    ? `${SITE_BASE}/almanac/decisions/${item.slug}`
    : `/almanac/decisions/${item.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: item.titleEn,
        alternativeHeadline: item.titleZh,
        description: item.seoDescription,
        author: { '@type': 'Organization', name: 'Daimon Astrolabe' },
        publisher: { '@type': 'Organization', name: 'Daimon' },
        mainEntityOfPage: canonicalUrl,
      },
      {
        '@type': 'FAQPage',
        mainEntity: item.faq.map((f) => ({
          '@type': 'Question',
          name: `${f.qEn} (${f.qZh})`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: `${f.aEn} ${f.aZh}`,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-3xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/almanac/decisions" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← All Decision Playbooks
        </Link>
        <span className="text-[10px] tracking-[0.22em] uppercase text-gold-400/85">
          {item.categoryEn}
        </span>
      </header>

      <article className="space-y-8">
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-[11px] text-gold-300">
            <span>{item.categoryZh}</span>
            <span className="text-white/30">·</span>
            <span>DAIMON20 限時八折 {item.promoPriceUsd}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gradient-gold leading-tight">
            {item.titleZh}
          </h1>
          <p className="font-display text-base text-paper-200/90 leading-snug">
            {item.titleEn}
          </p>
          <div className="rounded-2xl border border-gold-500/25 bg-gold-500/[0.05] p-4 space-y-1.5">
            <p className="text-sm text-paper-100 font-medium leading-relaxed">
              「{item.hookZh}」
            </p>
            <p className="text-xs text-paper-300/80 italic leading-relaxed">
              {item.hookEn}
            </p>
          </div>
        </section>

        <section className="grid sm:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-5 border border-white/[0.08] space-y-2.5">
            <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-gold-400">
              WESTERN NATAL · 西盤看清你是誰
            </p>
            <p className="text-sm text-paper-100/90 leading-relaxed">{item.westernWhoZh}</p>
            <p className="text-xs text-paper-300/75 leading-relaxed">{item.westernWhoEn}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 border border-white/[0.08] space-y-2.5">
            <p className="text-[10px] font-mono tracking-[0.22em] uppercase text-gold-400">
              EASTERN FOUR PILLARS · 東盤鎖定何時出擊
            </p>
            <p className="text-sm text-paper-100/90 leading-relaxed">{item.easternWhenZh}</p>
            <p className="text-xs text-paper-300/75 leading-relaxed">{item.easternWhenEn}</p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs tracking-[0.22em] uppercase text-gold-400 font-semibold">
            GREEN LIGHT TIMING SIGNALS · 順勢出擊信號
          </h2>
          <div className="space-y-3">
            {item.greenSignals.map((sig, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.05] p-4 space-y-1"
              >
                <p className="text-sm text-paper-100 leading-relaxed">✦ {sig.zh}</p>
                <p className="text-xs text-paper-300/75 leading-relaxed">{sig.en}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs tracking-[0.22em] uppercase text-amber-300 font-semibold">
            HIGH-COST RED FLAGS · 必須避開的時機陷阱
          </h2>
          <div className="space-y-3">
            {item.redFlags.map((flag, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.05] p-4 space-y-1"
              >
                <p className="text-sm text-paper-100 leading-relaxed">▲ {flag.zh}</p>
                <p className="text-xs text-paper-300/75 leading-relaxed">{flag.en}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-gold-500/35 bg-gradient-to-br from-gold-500/[0.12] via-[#121216] to-[#09090B] p-6 space-y-4">
          <div className="space-y-1.5">
            <p className="text-[10px] font-mono tracking-[0.24em] uppercase text-gold-300">
              PERSONALIZED TRUE SOLAR CALIBRATION · 真太陽時專屬推演
            </p>
            <h2 className="font-display text-xl font-bold text-paper-100">
              用你的真太陽時命盤，直接算出這件事的最佳出擊月份
            </h2>
            <p className="text-xs text-paper-200/80 leading-relaxed">
              Run your free True Solar Time natal blind test in 10 seconds, or unlock the full interactive dossier directly with launch code <span className="font-mono text-gold-300">DAIMON20</span> ({item.promoPriceUsd}, originally {item.priceUsd}).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/pay?sku=${item.sku}&promo=DAIMON20&returnUrl=${encodeURIComponent(item.appHref)}`}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs tracking-wide"
            >
              解鎖專屬決斷全案 ({item.promoPriceUsd} · 八折) →
            </Link>
            <Link
              href={item.appHref}
              className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs font-medium hover:bg-gold-500/10"
            >
              先免費排演本命盤與盲測 →
            </Link>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xs tracking-[0.22em] uppercase text-gold-400 font-semibold">
            FREQUENTLY ASKED QUESTIONS · 常見問題
          </h2>
          {item.faq.map((f, idx) => (
            <div key={idx} className="glass-card rounded-2xl p-4 border border-white/[0.07] space-y-1.5">
              <p className="text-sm font-medium text-paper-100">{f.qZh}</p>
              <p className="text-xs text-gold-300/80">{f.qEn}</p>
              <p className="text-xs text-paper-200/85 leading-relaxed pt-1">{f.aZh}</p>
              <p className="text-xs text-paper-300/70 leading-relaxed">{f.aEn}</p>
            </div>
          ))}
        </section>

        <AlmanacShareBar
          title={`${item.titleZh} · Daimon`}
          ctaHref={`/pay?sku=${item.sku}&promo=DAIMON20&returnUrl=${encodeURIComponent(item.appHref)}`}
          ctaLabel={`領取八折並解鎖 (${item.promoPriceUsd}) →`}
        />

        <section className="pt-4 border-t border-white/[0.07] space-y-3">
          <p className="text-[11px] tracking-[0.2em] uppercase text-paper-300/70">
            MORE 2026–2027 CROSSROADS · 更多關鍵抉擇專卷
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/almanac/decisions/${r.slug}`}
                className="rounded-xl border border-white/[0.08] bg-white/[0.02] hover:border-gold-500/40 p-3.5 space-y-1.5"
              >
                <p className="text-[10px] font-mono text-gold-400 uppercase">{r.categoryZh}</p>
                <p className="text-xs text-paper-100 leading-snug line-clamp-2">{r.titleZh}</p>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}
