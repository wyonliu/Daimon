import type { Metadata } from 'next';
import Link from 'next/link';
import { MERCURY_SIGN_GUIDES } from '@/lib/seo-mercury-signs';

export const metadata: Metadata = {
  title: '十二水星星座×八字印星食傷思維決策與2027三次水逆避坑全書 · Daimon',
  description:
    '西盤水星看你的思維速度、溝通說服力與談判天賦，東盤八字印星食傷文昌與2027三次水象水逆鎖定簽約與品牌起名窗口。完整拆解白羊至雙魚十二水星星座。',
  alternates: {
    canonical: '/almanac/mercury-signs',
  },
  openGraph: {
    title: '十二水星星座×八字印星食傷與2027水逆避坑 · Daimon',
    description:
      '東西合參看懂十二水星星座的決策天賦、溝通壁壘與2027丁未年三次水逆避坑守則。',
    url: '/almanac/mercury-signs',
    type: 'website',
  },
};

export default function MercurySignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二水星星座×八字思維決策全書 | 12 Mercury Signs × BaZi Intellect & 2027 Rx Shield',
    description:
      'Bilingual East-West cognition, negotiation edge, and 2027 triple water Mercury retrograde shield for all 12 Mercury Signs.',
    url: '/almanac/mercury-signs',
    hasPart: MERCURY_SIGN_GUIDES.map((m) => ({
      '@type': 'Article',
      name: `${m.signZh} · ${m.titleZh}`,
      url: `/almanac/mercury-signs/${m.slug}`,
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
          <span>12 Mercury Signs × Eastern BaZi Intellect &amp; 2027 Rx Shield</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            MERCURY INTELLECT × BAZI OUTPUT &amp; RESOURCE · 水星思維與印星食傷
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二水星星座 × 八字思維決策與2027水逆避坑全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            水星決定你「怎麼拆解問題、靠什麼說服世界、在談判與簽約裡怎麼贏」；對照東方八字的印星、食傷與文昌星，就能精準放大你的表達與知識變現壁壘，並在2027年三次水象水逆（雙魚、巨蟹、天蠍）穩穩避坑。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖我的事業／簽約擇時簡報 →
            </Link>
            <Link
              href="/naming"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              五行喜用神雙語起名工坊
            </Link>
            <Link
              href="/almanac/eclipses-2027"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              2027日月食與三次水逆日曆
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MERCURY_SIGN_GUIDES.map((m) => (
            <Link
              key={m.slug}
              href={`/almanac/mercury-signs/${m.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{m.signEn}</span>
                  <span className="text-[#a1a1aa]">{m.dignityZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {m.signZh}：{m.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{m.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {m.thinkStyleZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>2027水逆避坑與談判詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想看你的水星落宮與八字文昌／印星食傷在2027年如何放大變現？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤，避開2027三次水逆簽約地雷。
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
