import type { Metadata } from 'next';
import Link from 'next/link';
import { LILITH_SIGN_GUIDES } from '@/lib/seo-lilith-signs';

export const metadata: Metadata = {
  title: '十二暗月莉莉絲星座×東方八字偏財桃花與野性吸引力全書 · Daimon',
  description:
    '西盤暗月莉莉絲（Black Moon Lilith）揭示你最不可馴服的野性魅力與深層慾望，東盤八字七殺、傷官與桃花星鎖定2027丁未年吸引力與關係翻盤窗。完整拆解白羊至雙魚十二莉莉絲。',
  alternates: {
    canonical: '/almanac/lilith-signs',
  },
  openGraph: {
    title: '十二暗月莉莉絲星座×八字野性吸引力全書 · Daimon',
    description:
      '東西合參看懂十二莉莉絲落座的禁忌張力、高溢價個人魅力與2027丁未關係突破窗。',
    url: '/almanac/lilith-signs',
    type: 'website',
  },
};

export default function LilithSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二暗月莉莉絲星座×東方八字野性吸引力全書 | 12 Black Moon Lilith Signs × BaZi Magnetism',
    description:
      'Bilingual East-West Black Moon Lilith shadow, untamed magnetism, and 2027 Ding-Wei turning-point guide for all 12 Lilith signs.',
    url: '/almanac/lilith-signs',
    hasPart: LILITH_SIGN_GUIDES.map((l) => ({
      '@type': 'Article',
      name: `${l.lilithZh} · ${l.titleZh}`,
      url: `/almanac/lilith-signs/${l.slug}`,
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
          <span>12 Black Moon Lilith Signs × Eastern BaZi Magnetism</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            BLACK MOON LILITH × BAZI MAGNETISM · 暗月莉莉絲與野性吸引力全解
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二暗月莉莉絲星座 × 東方八字偏財桃花與野性吸引力全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            金星決定你喜歡什麼，暗月莉莉絲決定你「越不討好、越讓人上頭」的原始致命張力。對照東方八字七殺、傷官與桃花帶刃格局，看清你的野性底氣與2027丁未年關係翻盤窗。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/bond"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              測測雙人合盤吸引力與十年同頻 →
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              關係與情感深度抉擇
            </Link>
            <Link
              href="/vows"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              心願聖殿免費立願
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LILITH_SIGN_GUIDES.map((l) => (
            <Link
              key={l.slug}
              href={`/almanac/lilith-signs/${l.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{l.lilithEn}</span>
                  <span className="text-[#a1a1aa]">{l.magnetismBadgeZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {l.lilithZh}：{l.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{l.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {l.wildPowerZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>野性魅力與2027轉折詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想精準查出你的暗月莉莉絲落座、八字桃花與2027吸引力高峰？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤，喚醒不被馴服的原始氣場。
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
