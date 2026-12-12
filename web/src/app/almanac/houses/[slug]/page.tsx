import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HOUSE_EAST_WEST_GUIDES, getHouseEastWestGuide } from '@/lib/seo-houses';

export function generateStaticParams() {
  return HOUSE_EAST_WEST_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getHouseEastWestGuide(slug);
  if (!guide) return { title: 'Not Found' };
  return {
    title: `${guide.titleZh} | Daimon`,
    description: `${guide.summaryZh} ${guide.summaryEn}`,
    alternates: { canonical: `/almanac/houses/${guide.slug}` },
  };
}

export default async function HouseEastWestDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getHouseEastWestGuide(slug);
  if (!guide) notFound();

  const others = HOUSE_EAST_WEST_GUIDES.filter((g) => g.slug !== guide.slug);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `占星${guide.houseZh}對應東方八字四柱的哪個核心維度？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${guide.houseZh}對應東方八字的「${guide.baziMirrorZh}」。${guide.westRoleZh}`,
        },
      },
      {
        '@type': 'Question',
        name: `2027 丁未火羊年如何把握${guide.houseZh}的黃金出擊視窗並避坑？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `行動策略：${guide.actionPlaybookZh} 避坑提醒：${guide.pitfallGuardZh} 黃金視窗：${guide.peakWindowZh}。`,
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
          <Link href="/almanac/houses" className="text-gold-400 hover:underline">
            ← 西方十二宮位 × 八字四柱 · 12 Houses Matrix
          </Link>
          <span className="text-gold-300">HOUSE {guide.houseNum} / 12</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-paper-100 leading-snug">
          {guide.titleZh}
        </h1>
        <p className="text-xs sm:text-sm text-gold-300/90">{guide.titleEn}</p>
        <div className="inline-block text-xs font-mono px-3 py-1 rounded-full bg-gold-500/15 border border-gold-500/35 text-gold-200">
          {guide.baziMirrorZh} · {guide.baziMirrorEn}
        </div>
        <p className="text-sm text-paper-200/85 leading-relaxed pt-1">{guide.summaryZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.summaryEn}</p>
      </header>

      <section className="glass-card rounded-2xl p-6 border border-white/10 space-y-2.5">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400">
          WESTERN HOUSE ARCHETYPE · 西盤宮位看清你是誰
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.westRoleZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.westRoleEn}</p>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-amber-400/25 bg-amber-500/[0.04] space-y-2.5">
        <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
          EASTERN BAZI × 2027 TIMING · 東盤四柱與 2027 丁未發動節點
        </h2>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.eastTiming2027Zh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.eastTiming2027En}</p>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-emerald-400/25 bg-emerald-500/[0.04] space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-emerald-300">
            ACTION PLAYBOOK · 2027 破局執行策略
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.actionPlaybookZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.actionPlaybookEn}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-rose-400/25 bg-rose-500/[0.04] space-y-2.5">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-rose-300">
            PITFALL GUARD · 避坑紅線與止損提醒
          </h2>
          <p className="text-sm text-paper-100 leading-relaxed">{guide.pitfallGuardZh}</p>
          <p className="text-xs text-paper-300/75 leading-relaxed">{guide.pitfallGuardEn}</p>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/30 bg-gold-500/[0.05] space-y-1.5">
        <div className="text-[11px] font-mono text-emerald-300">2027 PEAK TIMING WINDOW · 年度黃金兌現視窗</div>
        <p className="text-sm text-paper-100 leading-relaxed">{guide.peakWindowZh}</p>
        <p className="text-xs text-paper-300/75 leading-relaxed">{guide.peakWindowEn}</p>
      </section>

      <section className="glass-card rounded-2xl p-6 border border-gold-500/40 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-paper-100">
            想看自己真實星盤的{guide.houseZh}落座，以及 2027 哪個月最值得出手？
          </h3>
          <p className="text-xs text-paper-300/80 leading-relaxed">
            10 秒排演真太陽時東西雙盤，自動精算普拉西德分宮與八字四柱；使用首發碼 <span className="font-mono text-gold-300">DAIMON20</span> 八折解鎖「2027 流年重大抉擇」（$4.79）或「事業轉折與財富窗口」（$5.59）。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs"
          >
            免費排東西雙盤校準十二宮 →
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
            雙人合盤十年同頻 (/bond) →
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
          ALL 12 WESTERN HOUSES · 其餘西方十二宮位東西合參
        </div>
        <div className="flex flex-wrap gap-2">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/almanac/houses/${o.slug}`}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/[0.02] text-xs text-paper-200 hover:border-gold-400/40 hover:text-gold-300"
            >
              House {o.houseNum} · {o.houseZh.split('·')[1]?.trim() || o.houseZh}
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
