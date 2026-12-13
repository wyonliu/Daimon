import type { Metadata } from 'next';
import Link from 'next/link';
import { SATURN_SIGN_GUIDES } from '@/lib/seo-saturn-signs';

export const metadata: Metadata = {
  title: '十二土星星座×八字正官七殺與2027土星白羊回歸破局全書 · Daimon',
  description:
    '西盤土星看你的人生核心功課與29–30歲土星回歸大考，東盤八字正官七殺與十年大運交脫鎖定破繭登頂窗口。完整拆解白羊至雙魚十二土星星座。',
  alternates: {
    canonical: '/almanac/saturn-signs',
  },
  openGraph: {
    title: '十二土星星座×八字官殺與2027土星回歸全書 · Daimon',
    description:
      '東西合參看懂十二土星星座的業力考驗、三十而立轉折與2027丁未年登頂守則。',
    url: '/almanac/saturn-signs',
    type: 'website',
  },
};

export default function SaturnSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二土星星座×八字官殺與土星回歸全書 | 12 Saturn Signs × BaZi Karma & 2027 Return Guide',
    description:
      'Bilingual East-West Saturn Return, karma mastery, and 2027 Saturn in Aries timing guide for all 12 Saturn Signs.',
    url: '/almanac/saturn-signs',
    hasPart: SATURN_SIGN_GUIDES.map((s) => ({
      '@type': 'Article',
      name: `${s.signZh} · ${s.titleZh}`,
      url: `/almanac/saturn-signs/${s.slug}`,
    })),
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-[#f4efe6] px-5 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex flex-wrap items-center gap-3 text-xs tracking-wider uppercase text-[#c9a96e]">
          <Link href="/almanac" className="hover:underline">
            ← 返回曆書總覽 / Almanac
          </Link>
          <span className="text-[#52525b]">•</span>
          <span>12 Saturn Signs × Eastern BaZi Karma &amp; Saturn Return</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            SATURN RETURN × BAZI OFFICER &amp; LUCK PILLAR · 土星回歸與三十而立
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二土星星座 × 八字官殺與2027土星回歸破局全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            土星標記你前半生最不敢碰的功課，卻也埋藏著30歲後最穩固的護城河；對照東方八字的正官、七殺與十年大運交脫，看清2026–2028土星白羊週期如何把壓力煉成真正的主權與長期資產。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=annual"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖2027流年關鍵轉折專刊 →
            </Link>
            <Link
              href="/decisions?tab=career"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              事業／創業擇時簡報
            </Link>
            <Link
              href="/almanac/luck-pillars"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              十年大運交脫全解
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SATURN_SIGN_GUIDES.map((s) => (
            <Link
              key={s.slug}
              href={`/almanac/saturn-signs/${s.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{s.signEn}</span>
                  <span className="text-[#a1a1aa]">{s.dignityZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {s.signZh}：{s.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{s.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {s.karmaLessonZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>土星回歸與2027破局詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想確認你是否正處於土星回歸或十年大運換運關口？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤與80年大運時間軸。
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition shrink-0"
          >
            立即免費排盤 →
          </Link>
        </footer>
      </div>
    </main>
  );
}
