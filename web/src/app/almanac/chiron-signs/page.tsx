import type { Metadata } from 'next';
import Link from 'next/link';
import { CHIRON_SIGN_GUIDES } from '@/lib/seo-chiron-signs';

export const metadata: Metadata = {
  title: '十二凱龍星星座×東方八字七殺傷官治癒與2027換座煉金全書 · Daimon',
  description:
    '西盤凱龍星揭示你最隱秘的靈魂痛點與天賦轉化密碼，東盤八字七殺、傷官與2027年4月凱龍正式移入金牛鎖定十年療癒翻盤窗。完整拆解白羊至雙魚十二凱龍星落座。',
  alternates: {
    canonical: '/almanac/chiron-signs',
  },
  openGraph: {
    title: '十二凱龍星星座×八字治癒與2027換座全書 · Daimon',
    description:
      '東西合參看懂十二凱龍星的靈魂痛點、煉金天賦與2027凱龍進金牛的財富與自我價值重塑。',
    url: '/almanac/chiron-signs',
    type: 'website',
  },
};

export default function ChironSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二凱龍星星座×東方八字治癒煉金全書 | 12 Chiron Signs × BaZi Healing & 2027 Ingress',
    description:
      'Bilingual East-West Chiron core wound, wounded-healer gift, and April 2027 Chiron-in-Taurus ingress guide for all 12 Chiron signs.',
    url: '/almanac/chiron-signs',
    hasPart: CHIRON_SIGN_GUIDES.map((c) => ({
      '@type': 'Article',
      name: `${c.chironZh} · ${c.titleZh}`,
      url: `/almanac/chiron-signs/${c.slug}`,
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
          <span>12 Chiron Signs × Eastern BaZi Shadow Alchemy</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            CHIRON WOUNDED HEALER × BAZI ALCHEMY · 凱龍星傷痛煉金與2027換座
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二凱龍星星座 × 東方八字治癒與2027換座煉金全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            凱龍星標記了你最容易自我懷疑、卻也藏著最高天賦回報的靈魂裂縫；結合東方八字七殺化權、傷官配印與2027年4月凱龍正式告別白羊移入金牛，把長期內耗徹底煉成定價權與影響力。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/vows"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              進入心願聖殿 · 寫下療癒翻盤之願 →
            </Link>
            <Link
              href="/decisions?tab=relationship"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              關係與情感深度抉擇
            </Link>
            <Link
              href="/almanac/north-nodes"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              對照十二北交點天命軸
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CHIRON_SIGN_GUIDES.map((c) => (
            <Link
              key={c.slug}
              href={`/almanac/chiron-signs/${c.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{c.chironEn}</span>
                  <span className="text-[#a1a1aa]">{c.archetypeZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {c.chironZh}：{c.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{c.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {c.alchemyGiftZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>傷痛煉金與2027換座詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想精準查出你的本命凱龍星落座、八字喜用神與2027煉金窗口？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，10秒免費校準真太陽時東西雙盤，把暗面阻力變成順風底氣。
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
