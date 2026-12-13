import type { Metadata } from 'next';
import Link from 'next/link';
import { JUPITER_SIGN_GUIDES } from '@/lib/seo-jupiter-signs';

export const metadata: Metadata = {
  title: '十二木星星座×八字偏財貴人與2027木星獅子轉處女擴張全書 · Daimon',
  description:
    '西盤木星看你的財富放大器、貴人圈與十二年木星回歸大年，東盤八字財庫與天乙貴人鎖定2027木星獅子→處女換座爆發窗口。完整拆解白羊至雙魚十二木星星座。',
  alternates: {
    canonical: '/almanac/jupiter-signs',
  },
  openGraph: {
    title: '十二木星星座×八字貴人與2027財富擴張全書 · Daimon',
    description:
      '東西合參看懂十二木星星座的生財引擎、貴人來源與2027木星換座紅利窗口。',
    url: '/almanac/jupiter-signs',
    type: 'website',
  },
};

export default function JupiterSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二木星星座×八字財庫貴人與2027擴張全書 | 12 Jupiter Signs × BaZi Wealth & 2027 Return Guide',
    description:
      'Bilingual East-West abundance engine, nobleman leverage, and 2027 Leo-to-Virgo Jupiter expansion guide for all 12 Jupiter Signs.',
    url: '/almanac/jupiter-signs',
    hasPart: JUPITER_SIGN_GUIDES.map((j) => ({
      '@type': 'Article',
      name: `${j.signZh} · ${j.titleZh}`,
      url: `/almanac/jupiter-signs/${j.slug}`,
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
          <span>12 Jupiter Signs × Eastern BaZi Wealth &amp; Nobleman</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            JUPITER ABUNDANCE × BAZI WEALTH VAULT · 木星幸運與天乙貴人
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二木星星座 × 八字偏財貴人與2027擴張全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            木星標記你「哪條賽道最容易事半功倍、哪類貴人最能拉你一把」；2027年木星上半年坐鎮獅子、7月26日跨入處女，疊加東方八字財庫與天乙貴人，幫你鎖定十二年一遇的財富與事業擴張主場。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖事業／創業擇時簡報 →
            </Link>
            <Link
              href="/decisions?tab=annual"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              2027流年關鍵轉折專刊
            </Link>
            <Link
              href="/almanac/industries-2027"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              2027九運八大行業擇時
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {JUPITER_SIGN_GUIDES.map((j) => (
            <Link
              key={j.slug}
              href={`/almanac/jupiter-signs/${j.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{j.signEn}</span>
                  <span className="text-[#a1a1aa]">{j.dignityZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {j.signZh}：{j.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{j.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {j.abundanceEngineZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>2027木星換座與貴人詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想知道你的木星落宮與八字財庫在2027年哪幾個月徹底打開？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤，搶先鎖定2027財富擴張窗。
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
