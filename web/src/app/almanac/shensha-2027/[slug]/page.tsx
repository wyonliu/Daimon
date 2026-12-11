import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SHENSHA_2027_GUIDES, getShenSha2027Guide } from '@/lib/seo-shensha-2027';

export function generateStaticParams() {
  return SHENSHA_2027_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getShenSha2027Guide(slug);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/shensha-2027/${guide.slug}` },
  };
}

export default async function ShenSha2027DetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getShenSha2027Guide(slug);
  if (!guide) notFound();

  const others = SHENSHA_2027_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `2027 丁未年哪些八字日主或命格會直接引動「${guide.starZh}」？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.trigger2027Zh} ${guide.trigger2027En}`,
        },
      },
      {
        '@type': 'Question',
        name: `2027 年如何正確啟用${guide.starZh}並避開反噬或內耗？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `啟用策略：${guide.howToActivateZh} 避坑提示：${guide.pitfallGuardZh} 黃金視窗：${guide.peakWindowZh}。`,
        },
      },
    ],
  };

  return (
    <main className="min-h-screen px-4 py-12 max-w-3xl mx-auto space-y-8 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between text-xs font-mono">
          <Link href="/almanac/shensha-2027" className="text-gold-400 hover:underline">
            ← 2027 八大神煞與貴人星 · Shen Sha Matrix
          </Link>
          <span className="text-gold-300">{guide.westMirrorZh}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200">
          {guide.archetypeZh} · {guide.archetypeEn}
        </div>
        <p className="text-sm text-paper-200/85 leading-relaxed pt-1">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="glass-card rounded-2xl p-6 border border-white/10 space-y-2.5">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
          2027 ACTIVATION TRIGGER · 2027 丁未流年引動條件
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.trigger2027Zh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.trigger2027En}</p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-emerald-400/25 bg-emerald-500/[0.04] space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-300">
            HOW TO ACTIVATE · 順勢啟用與借力策略
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.howToActivateZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.howToActivateEn}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-rose-400/25 bg-rose-500/[0.04] space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-rose-300">
            PITFALL GUARD · 避坑紅線與反噬防護
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.pitfallGuardZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.pitfallGuardEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/30 bg-amber-500/[0.05] space-y-1.5">
        <div className="text-[11px] font-mono text-emerald-300">2027 PEAK TIMING WINDOW · 年度黃金兌現視窗</div>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.peakWindowZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.peakWindowEn}</p>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            想查自己真太陽時四柱裡是否帶「{guide.starZh}」，以及 2027 哪個月準確引動？
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            10 秒排演東西雙盤，告別玄學模糊猜測；使用首發碼 <span className="font-mono text-gold-300">DAIMON20</span> 八折解鎖「2027 流年重大抉擇」（$4.79）或「事業轉折與財富窗口」（$5.59）。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費排東西雙盤查個人神煞 →
          </Link>
          <Link
            href="/decisions?tab=annual"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            2027 流年重大抉擇推演 →
          </Link>
          <Link
            href="/bond"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            雙人合盤與桃花貴人同頻 (/bond) →
          </Link>
          <Link
            href="/vows"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            心願聖殿天時共振 (/vows) →
          </Link>
        </div>
      </section>

      <nav className="pt-2 space-y-2">
        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-paper-300/60">
          ALL 8 CLASSICAL SHEN SHA STARS · 其餘 2027 丁未流年神煞
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/shensha-2027/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              {o.starZh} · {o.starEn}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
