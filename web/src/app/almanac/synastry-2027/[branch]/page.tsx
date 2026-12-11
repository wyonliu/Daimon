import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SPOUSE_PALACE_2027_GUIDES, getSpousePalace2027Guide } from '@/lib/seo-spouse-2027';

export function generateStaticParams() {
  return SPOUSE_PALACE_2027_GUIDES.map((g) => ({ branch: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ branch: string }>;
}): Promise<Metadata> {
  const { branch } = await params;
  const guide = getSpousePalace2027Guide(branch);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/synastry-2027/${guide.slug}` },
  };
}

export default async function SpousePalace2027DetailPage({
  params,
}: {
  params: Promise<{ branch: string }>;
}) {
  const { branch } = await params;
  const guide = getSpousePalace2027Guide(branch);
  if (!guide) notFound();

  const others = SPOUSE_PALACE_2027_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `2027 丁未年${guide.branchZh}單身與正緣桃花運如何？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.singlesForecastZh} ${guide.singlesForecastEn}`,
        },
      },
      {
        '@type': 'Question',
        name: `2027 丁未年${guide.branchZh}已婚或交往中伴侶需要注意什麼？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.couplesForecastZh} ${guide.decadeSyncTipZh}`,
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
          <Link href="/almanac/synastry-2027" className="text-gold-400 hover:underline">
            ← 2027 夫妻宮十二日支 · Spouse Palace Matrix
          </Link>
          <span className="text-gold-300">{guide.verdictBadgeZh}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200">
          {guide.relation2027Zh} · {guide.relation2027En}
        </div>
        <p className="text-sm text-paper-200/85 leading-relaxed pt-1">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            SINGLES &amp; NEW ROMANCE · 單身與正緣契機
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.singlesForecastZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.singlesForecastEn}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            COUPLES &amp; MARRIAGE · 伴侶磨合與承諾推進
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.couplesForecastZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.couplesForecastEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/30 bg-amber-500/[0.05] space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
          10-YEAR DECADE SYNASTRY · 雙人十年大運同頻法則
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.decadeSyncTipZh}</p>
        <p className="text-xs text-paper-300/80 leading-relaxed">{guide.decadeSyncTipEn}</p>
        <div className="pt-2 border-t border-white/10 space-y-1">
          <div className="text-[11px] font-mono text-emerald-300">2027 KEY ACTION · 破局行動錦囊</div>
          <p className="text-xs text-paper-100 leading-relaxed">{guide.actionMoveZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.actionMoveEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            單看一方日支只見一半真相——把你們兩人的星盤與八字疊在一起看
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            輸入雙方出生資料即可免費排演東西合盤概覽；使用首發優惠碼 <span className="font-mono text-gold-300">DAIMON20</span> 可享八折解鎖「雙人羈絆深度破局報告」（$3.19）或「關係進退決斷專案」（$3.99）。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/bond"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            開啟雙人合盤同頻 (/bond) →
          </Link>
          <Link
            href="/decisions?tab=relationship"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            進入關係進退決斷台 →
          </Link>
          <Link
            href="/"
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            先查我的真太陽時日柱 →
          </Link>
        </div>
      </section>

      <nav className="pt-2 space-y-2">
        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-paper-300/60">
          ALL 12 SPOUSE-PALACE BRANCHES · 其餘日支夫妻宮專卷
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/synastry-2027/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              {o.branchZh.slice(0, 4)} · {o.verdictBadgeZh}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
