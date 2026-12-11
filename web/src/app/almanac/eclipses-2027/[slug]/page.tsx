import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ECLIPSE_2027_GUIDES, getEclipse2027Guide } from '@/lib/seo-eclipses-2027';

export function generateStaticParams() {
  return ECLIPSE_2027_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getEclipse2027Guide(slug);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/eclipses-2027/${guide.slug}` },
  };
}

export default async function Eclipse2027DetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getEclipse2027Guide(slug);
  if (!guide) notFound();

  const others = ECLIPSE_2027_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${guide.dateIso} ${guide.eventZh}（${guide.eventEn}）對哪些星座與八字命格影響最大？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.impactedSignsZh} ${guide.eastDingWeiZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `${guide.eventZh}前後最適合做什麼、最該避開什麼決策？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `宜：${guide.doPlaybookZh} 忌：${guide.avoidPlaybookZh}`,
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
          <Link href="/almanac/eclipses-2027" className="text-gold-400 hover:underline">
            ← 2027 日月食與水逆年鑑 · Eclipses &amp; Rx
          </Link>
          <span className="text-gold-300">{guide.dateIso}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200">
          {guide.categoryZh} · {guide.solarTermZh}
        </div>
        <p className="text-sm text-paper-200/85 leading-relaxed pt-1">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            WESTERN TRANSIT · 西盤天文星象解讀
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.westTransitZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.westTransitEn}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            EASTERN SOLAR TERM · 東盤丁未節氣合參
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.eastDingWeiZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.eastDingWeiEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/30 bg-amber-500/[0.05] space-y-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono text-amber-300">MOST IMPACTED CHARTS · 重點感應星座與八字</div>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.impactedSignsZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.impactedSignsEn}</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
          <div className="space-y-1.5">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-300">
              DO · 最佳順勢行動
            </h2>
            <p className="text-xs text-paper-100 leading-relaxed">{guide.doPlaybookZh}</p>
            <p className="text-xs text-paper-300/75 leading-relaxed">{guide.doPlaybookEn}</p>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-rose-300">
              AVOID · 高風險避坑紅線
            </h2>
            <p className="text-xs text-paper-100 leading-relaxed">{guide.avoidPlaybookZh}</p>
            <p className="text-xs text-paper-300/75 leading-relaxed">{guide.avoidPlaybookEn}</p>
          </div>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            想知道「{guide.eventZh}」精準落在你星盤哪一宮、與八字哪一柱相沖相合？
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            10 秒排演真太陽時八字＋西方本命星盤，鎖定個人 2027 關鍵月份；使用首發碼 <span className="font-mono text-gold-300">DAIMON20</span> 八折解鎖「2027 流年重大抉擇」（$4.79）或「感情關係十字路口」（$3.99）。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費排東西雙盤查個人流月 →
          </Link>
          <Link
            href="/decisions?tab=annual"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            2027 流年重大抉擇推演 →
          </Link>
          <Link
            href="/decisions?tab=relationship"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            水逆/食相關係去留專項 →
          </Link>
          <Link
            href="/vows"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            日食新月心願聖殿立願 (/vows) →
          </Link>
        </div>
      </section>

      <nav className="pt-2 space-y-2">
        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-paper-300/60">
          ALL 8 CRITICAL 2027 WINDOWS · 其餘 2027 星象劇震節點
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/eclipses-2027/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              {o.dateIso} · {o.eventZh}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
