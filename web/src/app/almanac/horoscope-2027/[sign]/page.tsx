import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HOROSCOPE_2027_GUIDES, getHoroscope2027Guide } from '@/lib/seo-horoscope-2027';

export function generateStaticParams() {
  return HOROSCOPE_2027_GUIDES.map((g) => ({ sign: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sign: string }>;
}): Promise<Metadata> {
  const { sign } = await params;
  const guide = getHoroscope2027Guide(sign);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/horoscope-2027/${guide.slug}` },
  };
}

export default async function Horoscope2027DetailPage({
  params,
}: {
  params: Promise<{ sign: string }>;
}) {
  const { sign } = await params;
  const guide = getHoroscope2027Guide(sign);
  if (!guide) notFound();

  const others = HOROSCOPE_2027_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `2027 年${guide.signZh}（${guide.signEn}）事業與財運最重要的發力視窗是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.careerWealthZh} 主升視窗：${guide.peakWindowZh}。${guide.careerWealthEn}`,
        },
      },
      {
        '@type': 'Question',
        name: `2027 丁未火羊年對${guide.signZh}感情與合盤有什麼影響？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.loveBondZh} ${guide.eastDingWeiZh}`,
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
          <Link href="/almanac/horoscope-2027" className="text-gold-400 hover:underline">
            ← 2027 十二星座東西合參 · 12 Signs Matrix
          </Link>
          <span className="text-gold-300">
            {guide.elementZh} · {guide.dateRange}
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200">
          {guide.themeBadgeZh} · {guide.themeBadgeEn}
        </div>
        <p className="text-sm text-paper-200/85 leading-relaxed pt-1">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            WESTERN TRANSITS · 西盤核心星象
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.westTransitZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.westTransitEn}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            EASTERN DING-WEI · 東盤丁未火羊合參
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.eastDingWeiZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.eastDingWeiEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/30 bg-amber-500/[0.05] space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
            CAREER &amp; WEALTH · 2027 事業與財富策略
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.careerWealthZh}</p>
          <p className="text-xs text-paper-300/80 leading-relaxed">{guide.careerWealthEn}</p>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-rose-300">
            LOVE &amp; SYNASTRY · 感情與合盤動向
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.loveBondZh}</p>
          <p className="text-xs text-paper-300/80 leading-relaxed">{guide.loveBondEn}</p>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-1">
          <div className="text-[11px] font-mono text-emerald-300">2027 PEAK TIMING WINDOW · 年度主升發力視窗</div>
          <p className="text-xs text-paper-100 leading-relaxed">{guide.peakWindowZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.peakWindowEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            同是{guide.signZh}，為何有人 2027 翻倍、有人原地內耗？差別在真太陽時八字與大運
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            西盤看清你的天賦與行運宮位，東盤鎖定你該幾月出擊。10 秒免費排盤，並可用首發碼 <span className="font-mono text-gold-300">DAIMON20</span> 八折解鎖「2027 流年重大抉擇專項」（$4.79）或「事業轉折與財富窗口」（$5.59）。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費排東西雙盤與 2027 大運 →
          </Link>
          <Link
            href="/decisions?tab=career"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            事業與財富轉折推演 →
          </Link>
          <Link
            href="/bond"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            雙人合盤十年同頻 (/bond) →
          </Link>
          <Link
            href="/vows"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            心願聖殿擇吉共振 (/vows) →
          </Link>
        </div>
      </section>

      <nav className="pt-2 space-y-2">
        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-paper-300/60">
          ALL 12 ZODIAC 2027 FORECASTS · 其餘星座 2027 東西合參專卷
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/horoscope-2027/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              {o.signZh} · {o.signEn}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
