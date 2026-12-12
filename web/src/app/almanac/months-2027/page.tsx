import type { Metadata } from 'next';
import Link from 'next/link';
import { MONTHS_2027_GUIDES } from '@/lib/seo-months-2027';

export const metadata: Metadata = {
  title: '2027丁未火羊年十二流月節氣運勢月曆 | 東西合參擇時 · Daimon',
  description:
    '2027丁未年（火羊年）全年十二流月節氣擇時全書：從寅月立春到丑月小寒，結合八字干支生克與西方行星行運，一覽每月事業財運、感情合盤、避坑提醒與關鍵行動。',
  alternates: {
    canonical: '/almanac/months-2027',
  },
  openGraph: {
    title: '2027丁未火羊年十二流月節氣運勢月曆 · Daimon',
    description:
      '從立春壬寅到小寒癸丑，東西合參拆解2027全年十二流月節奏、財運窗口與避坑指南。',
    url: '/almanac/months-2027',
    type: 'website',
  },
};

export default function Months2027HubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '2027丁未火羊年十二流月節氣運勢月曆 | 2027 Ding-Wei 12 Solar Months Timing Almanac',
    description:
      'Bilingual East-West timing calendar for all 12 solar months of 2027 Ding-Wei Fire Goat year.',
    url: '/almanac/months-2027',
    hasPart: MONTHS_2027_GUIDES.map((m) => ({
      '@type': 'Article',
      name: `${m.pillarZh} · ${m.titleZh}`,
      url: `/almanac/months-2027/${m.slug}`,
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
          <span>2027 Ding-Wei Fire Goat · 12 Solar Months</span>
        </div>

        <header className="mb-12 border-b border-[#27272a] pb-8">
          <p className="text-xs tracking-[0.22em] uppercase text-[#c9a96e] mb-3">
            EAST-WEST SOLAR TIMING CALENDAR · 東西合參流月曆
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#faf6ef] mb-4">
            2027丁未火羊年十二流月節氣擇時全書
          </h1>
          <p className="text-base text-[#a1a1aa] leading-relaxed max-w-3xl">
            2027年為丁未火羊年，天干丁火、地支未土（燥土藏木火之庫）。我們以傳統節氣交節為界，將全年拆為十二流月（壬寅至癸丑），同步對照西方占星行運，標出每個月的事業財富窗口、感情合盤節奏與必避暗礁。
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decisions?tab=annual"
              className="inline-flex items-center rounded-full bg-[#c9a96e] px-5 py-2.5 text-sm font-medium text-[#09090b] hover:bg-[#d7ba84] transition"
            >
              解鎖我的2027流年轉折點報告 →
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-full border border-[#3f3f46] px-5 py-2.5 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              免費真太陽時排盤
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MONTHS_2027_GUIDES.map((m) => (
            <Link
              key={m.slug}
              href={`/almanac/months-2027/${m.slug}`}
              className="group rounded-2xl border border-[#27272a] bg-[#111114] p-5 hover:border-[#c9a96e]/70 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#c9a96e] mb-2">
                  <span className="font-mono">MONTH {String(m.monthIndex).padStart(2, '0')}</span>
                  <span>{m.pillarZh}</span>
                </div>
                <h2 className="text-lg font-medium text-[#faf6ef] group-hover:text-[#e6c98e] transition mb-1.5">
                  {m.titleZh}
                </h2>
                <p className="text-xs text-[#71717a] mb-3">{m.solarTermWindowZh}</p>
                <p className="text-sm text-[#a1a1aa] leading-relaxed line-clamp-3">
                  {m.summaryZh}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#27272a]/80 flex items-center justify-between text-xs text-[#c9a96e]">
                <span className="truncate pr-2">{m.westTransitZh}</span>
                <span className="shrink-0">詳解 →</span>
              </div>
            </Link>
          ))}
        </section>

        <footer className="mt-14 rounded-2xl border border-[#27272a] bg-[#111114] p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div>
            <h3 className="text-lg font-medium text-[#faf6ef] mb-1">
              想看這十二流月落在你本命盤的哪一宮？
            </h3>
            <p className="text-sm text-[#a1a1aa]">
              輸入出生時間與地點，即時校準真太陽時八字與星盤宮位，並把本月關鍵意圖封存進心願聖殿。
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/vows"
              className="rounded-full border border-[#c9a96e] px-4 py-2 text-sm text-[#e6c98e] hover:bg-[#c9a96e]/10 transition"
            >
              心願聖殿封存意圖
            </Link>
            <Link
              href="/bond"
              className="rounded-full border border-[#3f3f46] px-4 py-2 text-sm text-[#e4e4e7] hover:border-[#c9a96e] transition"
            >
              雙人合盤測算
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
