import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { INDUSTRY_2027_GUIDES, getIndustry2027Guide } from '@/lib/seo-industries-2027';

export function generateStaticParams() {
  return INDUSTRY_2027_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getIndustry2027Guide(slug);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/industries-2027/${guide.slug}` },
  };
}

export default async function Industry2027DetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getIndustry2027Guide(slug);
  if (!guide) notFound();

  const others = INDUSTRY_2027_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `2027 丁未年「${guide.nameZh}」賽道最適合哪些八字日主或喜用神？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.bestDayMastersZh} ${guide.bestDayMastersEn}`,
        },
      },
      {
        '@type': 'Question',
        name: `2027 年切入${guide.nameZh}最關鍵的發力月份與避坑策略是什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.actionPlaybookZh} 黃金視窗：${guide.peakWindowZh}。避坑提示：${guide.cautionDayMastersZh}`,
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
          <Link href="/almanac/industries-2027" className="text-gold-400 hover:underline">
            ← 2027 九運八大賽道 · Industries Matrix
          </Link>
          <span className="text-gold-300">{guide.elementZh}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200">
          {guide.period9TierZh} · {guide.period9TierEn}
        </div>
        <p className="text-sm text-paper-200/85 leading-relaxed pt-1">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="glass-card rounded-2xl p-6 border border-white/10 space-y-2.5">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
          EAST-WEST 2027 MACRO · 2027 東西雙盤大勢共振
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.macro2027Zh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.macro2027En}</p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-emerald-400/25 bg-emerald-500/[0.04] space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-300">
            BEST FIT DAY MASTERS · 最順風八字命格
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.bestDayMastersZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.bestDayMastersEn}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-rose-400/25 bg-rose-500/[0.04] space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-rose-300">
            CAUTION &amp; RISK GUARD · 需防過熱與避坑族群
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.cautionDayMastersZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.cautionDayMastersEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/30 bg-amber-500/[0.05] space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
            2027 EXECUTION PLAYBOOK · 年度行動與卡位策略
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.actionPlaybookZh}</p>
          <p className="text-xs text-paper-300/80 leading-relaxed">{guide.actionPlaybookEn}</p>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-1">
          <div className="text-[11px] font-mono text-emerald-300">2027 PEAK TIMING WINDOW · 黃金發力視窗</div>
          <p className="text-xs text-paper-100 leading-relaxed">{guide.peakWindowZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.peakWindowEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            不確定自己的真太陽時八字是否匹配「{guide.nameZh}」？
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            西盤看清你的天賦賽道，東盤鎖定你的十年大運與發力月份。10 秒免費排盤，使用首發碼 <span className="font-mono text-gold-300">DAIMON20</span> 八折解鎖「事業轉折與財富窗口」（$5.59）或「2027 流年重大抉擇」（$4.79）。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費排東西雙盤與喜用神 →
          </Link>
          <Link
            href="/decisions?tab=career"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            事業與財富轉折專項推演 →
          </Link>
          <Link
            href="/naming"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            品牌/公司五行起名 (/naming) →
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
          OTHER 2027 PERIOD-9 TRACKS · 其餘 2027 九運核心賽道
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/industries-2027/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              {o.nameZh}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
