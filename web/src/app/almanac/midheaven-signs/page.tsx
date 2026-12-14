import type { Metadata } from 'next';
import Link from 'next/link';
import { MIDHEAVEN_SIGN_GUIDES } from '@/lib/seo-midheaven-signs';

export const metadata: Metadata = {
  title: '十二中天星座（MC）×東方八字事業天頂與2027丁未躍遷全書 · Daimon',
  description:
    '西盤中天（MC）每4分鐘偏移1度，精準揭示你的天職高度與變現槓桿；結合東方真太陽時八字官殺食傷與2027流年星象，完整拆解白羊至雙魚十二中天星座。',
  alternates: {
    canonical: '/almanac/midheaven-signs',
  },
  openGraph: {
    title: '十二中天星座（MC）×八字事業天頂與2027躍遷全書 · Daimon',
    description:
      '東西合參看懂十二中天星座的事業定位、高槓桿變現模式與2027丁未年躍遷窗口。',
    url: '/almanac/midheaven-signs',
    type: 'website',
  },
};

export default function MidheavenSignsHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '十二中天星座（MC）×東方八字事業天頂全書 | 12 Midheaven Signs × BaZi Career & 2027 Pivot',
    description:
      'Bilingual East-West Midheaven (MC) career archetype, monetization leverage, and 2027 Ding-Wei turning-point guide for all 12 Midheaven signs.',
    url: '/almanac/midheaven-signs',
    hasPart: MIDHEAVEN_SIGN_GUIDES.map((m) => ({
      '@type': 'Article',
      name: `${m.mcZh} · ${m.titleZh}`,
      url: `/almanac/midheaven-signs/${m.slug}`,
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
          <span>12 Midheaven (MC) Signs × Eastern BaZi Career Peak</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            MIDHEAVEN (MC) CALLING × BAZI CAREER PEAK · 中天事業天頂與2027躍遷
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            十二中天星座（MC）× 東方八字事業天頂與2027躍遷全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            中天（Medium Coeli）是星盤最頂端的榮譽座標，每4分鐘就偏移1度，最吃精確真太陽時。對照東方八字月柱官殺與食傷格局，一眼看清你的高槓桿天職與2027年事業翻倍窗口。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=career"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖2027事業與賽道深度抉擇 →
            </Link>
            <Link
              href="/naming"
              className="inline-flex items-center rounded-full border border-[#c9a96e]/60 px-5 py-2.5 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              五行喜用雙語品牌起名工坊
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
          {MIDHEAVEN_SIGN_GUIDES.map((m) => (
            <Link
              key={m.slug}
              href={`/almanac/midheaven-signs/${m.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span>{m.mcEn}</span>
                  <span className="text-[#a1a1aa]">{m.callingBadgeZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {m.mcZh}：{m.titleZh}
                </h2>
                <p className="text-xs text-[#c9a96e]/90 mb-3">{m.baziMirrorZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {m.monetizationEdgeZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span>事業變現與2027躍遷詳解</span>
                <span>查看 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想精準查出你的真太陽時中天星座、八字官殺格局與2027升遷創業窗？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與城市經緯度，10秒免費校準真太陽時東西雙盤，鎖定你的最高槓桿天職。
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
