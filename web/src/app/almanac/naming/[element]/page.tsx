import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ELEMENT_NAMING_GUIDES, getElementNamingGuide } from '@/lib/seo-naming';

export function generateStaticParams() {
  return ELEMENT_NAMING_GUIDES.map((g) => ({ element: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ element: string }>;
}): Promise<Metadata> {
  const { element } = await params;
  const guide = getElementNamingGuide(element);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/naming/${guide.slug}` },
  };
}

export default async function ElementNamingDetailPage({
  params,
}: {
  params: Promise<{ element: string }>;
}) {
  const { element } = await params;
  const guide = getElementNamingGuide(element);
  if (!guide) notFound();

  const others = ELEMENT_NAMING_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faq.map((item) => ({
      '@type': 'Question',
      name: `${item.qZh} / ${item.qEn}`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${item.aZh} ${item.aEn}`,
      },
    })),
  };

  return (
    <main className="min-h-screen px-4 py-12 max-w-3xl mx-auto space-y-8 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="space-y-3 border-b border-white/[0.07] pb-6">
        <div className="flex items-center justify-between text-xs font-mono">
          <Link href="/almanac/naming" className="text-gold-400 hover:underline">
            ← 五行命名年鑑 · Naming Matrix
          </Link>
          <span className="text-paper-300/70">
            {guide.elementZh} · {guide.toneZh}
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <p className="text-sm text-paper-200/85 leading-relaxed">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="glass-card rounded-2xl p-6 border border-white/10 space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
          WHO TRULY NEEDS {guide.elementEn.toUpperCase()} · 誰真正適合補{guide.hanzi}
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.whoNeedsZh}</p>
        <p className="text-xs text-paper-300/80 leading-relaxed">{guide.whoNeedsEn}</p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            RADICALS &amp; CURATED HANZI · 精選部首與雋永用字
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {guide.radicalsZh.map((r) => (
              <span
                key={r}
                className="text-xs px-2.5 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200"
              >
                {r}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {guide.sampleCharsZh.map((ch) => (
              <span
                key={ch}
                className="text-base chinese-char px-3 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-paper-100"
              >
                {ch}
              </span>
            ))}
          </div>
          <p className="text-xs text-paper-300/75 leading-relaxed pt-1">{guide.brandDomainsZh}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
            BILINGUAL ENGLISH ARCHETYPES · 雙語英文名對照
          </h2>
          <div className="flex flex-wrap gap-2">
            {guide.englishArchetypes.map((name) => (
              <span
                key={name}
                className="text-xs font-mono px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-paper-100"
              >
                {name}
              </span>
            ))}
          </div>
          <p className="text-xs text-paper-300/75 leading-relaxed pt-1">
            英文名不僅是翻譯標籤，更是跨境職涯與品牌傳播的日常聲場。結合{guide.toneZh}，可與中文名形成內外共振。
          </p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/30 bg-amber-500/[0.05] space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
          2026–2027 PERIOD-9 FIRE CALIBRATION · 九運與雙火峰調候鐵律
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.period9FireRuleZh}</p>
        <p className="text-xs text-paper-300/80 leading-relaxed">{guide.period9FireRuleEn}</p>
        <div className="pt-2 border-t border-white/10 space-y-1">
          <div className="text-[11px] font-mono text-rose-300">AVOID TRAPS · 取名避坑</div>
          <p className="text-xs text-paper-200/85 leading-relaxed">{guide.avoidTrapsZh}</p>
          <p className="text-xs text-paper-300/70 leading-relaxed">{guide.avoidTrapsEn}</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
          FREQUENTLY ASKED QUESTIONS · 常見問答
        </h2>
        <div className="space-y-3">
          {guide.faq.map((item) => (
            <div key={item.qEn} className="glass-card rounded-2xl p-5 border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-paper-100">{item.qZh}</h3>
              <p className="text-[11px] text-gold-300/80">{item.qEn}</p>
              <p className="text-xs text-paper-200/85 leading-relaxed">{item.aZh}</p>
              <p className="text-xs text-paper-300/70 leading-relaxed">{item.aEn}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            先確認你的真太陽時喜用神，再生成專屬雙語方案
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            免費 10 秒排出真太陽時本命盤，或直接進入起名工作室（優惠碼 <span className="font-mono text-gold-300">DAIMON20</span> 八折 $7.19 / 120 ✦），亦可前往心願聖殿收聽同源{guide.toneZh}聲場。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/naming"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            開啟起名工作室 (/naming) →
          </Link>
          <Link
            href="/"
            className="px-4 py-3 rounded-xl border border-gold-500/35 text-gold-200 text-xs hover:bg-gold-500/10"
          >
            免費校準真太陽時喜用神 →
          </Link>
          <Link
            href={`/almanac/vows/${guide.slug}`}
            className="px-4 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs hover:border-gold-400/40"
          >
            搭配「{guide.hanzi}」五音心願靈符 →
          </Link>
        </div>
      </section>

      <nav className="pt-2 space-y-2">
        <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-paper-300/60">
          OTHER ELEMENTS · 其餘五行喜用命名
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/naming/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              {o.elementZh} ({o.hanzi}) · {o.elementEn}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
