import type { Metadata } from 'next';
import Link from 'next/link';
import { DAY_MASTER_ALMANAC } from '@/lib/seo-almanac';

export const metadata: Metadata = {
  title: '2026–2027 East × West Timing Almanac — All 10 BaZi Day Masters',
  description:
    'Explore how the 2026–2027 Fire-Horse and Fire-Goat solar pillars interact with all 10 Eastern BaZi Day Masters (Jia Wood to Gui Water) alongside Western natal transits.',
  alternates: {
    canonical: '/almanac',
  },
};

const ZODIAC_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];

export default function AlmanacHubPage() {
  return (
    <main className="min-h-screen pb-28 px-4 pt-8 max-w-4xl mx-auto">
      <header className="flex items-center justify-between border-b border-white/[0.07] pb-4 mb-8">
        <Link href="/" className="text-xs text-paper-300/70 hover:text-gold-400">
          ← Daimon Astrolabe
        </Link>
        <span className="text-[10px] tracking-[0.26em] uppercase text-gold-400/80">
          2026–2027 TIMING ALMANAC · 丙午丁未擇時年鑑
        </span>
      </header>

      <section className="space-y-4 mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-gradient-gold leading-tight">
          Western Astrology Tells You Who You Are.
          <span className="block text-paper-100 mt-1">
            Eastern Four Pillars Tell You When to Move.
          </span>
        </h1>
        <p className="text-sm text-paper-200/80 leading-relaxed max-w-2xl">
          2026 (Bing-Wu Fire Horse · 丙午) and 2027 (Ding-Wei Fire Goat · 丁未) form the fiercest consecutive double-Fire peak in a 60-year sexagenary cycle. Read your Day Master’s structural dossier below, or calibrate your exact True Solar Time chart in 10 seconds.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#C9A96E] to-[#B89456] text-[#09090B] font-semibold text-xs tracking-wide"
          >
            Calibrate My True Solar Chart Free · 免費排演真太陽時本命盤 →
          </Link>
          <Link
            href="/bond"
            className="px-5 py-3 rounded-xl border border-gold-500/35 text-gold-300 text-xs font-medium hover:bg-gold-500/10"
          >
            Dual-Chart Timing Sync · 雙人合盤同頻 →
          </Link>
          <Link
            href="/almanac/bonds"
            className="px-5 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs font-medium hover:border-gold-500/40 hover:text-gold-300"
          >
            15 Element Compatibility Guide · 五行合盤大全 →
          </Link>
          <Link
            href="/almanac/guides"
            className="px-5 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs font-medium hover:border-gold-500/40 hover:text-gold-300"
          >
            Decision & Period-9 Guides · 深度擇時指南 →
          </Link>
          <Link
            href="/almanac/calendar"
            className="px-5 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs font-medium hover:border-gold-500/40 hover:text-gold-300"
          >
            12 Solar Months · 2026–2027 節氣流月曆 →
          </Link>
          <Link
            href="/almanac/decisions"
            className="px-5 py-3 rounded-xl border border-gold-500/35 bg-gold-500/[0.08] text-gold-300 text-xs font-medium hover:bg-gold-500/15"
          >
            8 Life Crossroads Playbooks · 人生重大抉擇全案 →
          </Link>
          <Link
            href="/almanac/crossovers"
            className="px-5 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs font-medium hover:border-gold-500/40 hover:text-gold-300"
          >
            12 Signs × BaZi · 星座×八字雙盤專卷 →
          </Link>
          <Link
            href="/almanac/ten-gods"
            className="px-5 py-3 rounded-xl border border-white/15 text-paper-200/85 text-xs font-medium hover:border-gold-500/40 hover:text-gold-300"
          >
            10 Ten-Gods Timing · 十神流年大運全解 →
          </Link>
          <Link
            href="/almanac/zodiac-2027"
            className="px-5 py-3 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] text-amber-200 text-xs font-medium hover:bg-amber-500/15"
          >
            2027 Fire-Goat Tai Sui · 2027 十二生肖犯太歲 →
          </Link>
          <Link
            href="/almanac/cities"
            className="px-5 py-3 rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-200 text-xs font-medium hover:bg-emerald-500/15"
          >
            10-City True Solar Time · 全球 10 城真太陽時 →
          </Link>
          <Link
            href="/almanac/hours"
            className="px-5 py-3 rounded-xl border border-gold-500/35 bg-gold-500/[0.08] text-gold-200 text-xs font-medium hover:bg-gold-500/15"
          >
            12 Birth Hours (Shichen) · 十二時辰時柱全解 →
          </Link>
          <Link
            href="/almanac/luck-pillars"
            className="px-5 py-3 rounded-xl border border-amber-400/40 bg-amber-500/[0.09] text-amber-200 text-xs font-medium hover:bg-amber-500/15"
          >
            10-Year Luck Pillars (DaYun) · 十年大運換運全解 →
          </Link>
          <Link
            href="/almanac/rising"
            className="px-5 py-3 rounded-xl border border-gold-500/35 bg-gold-500/[0.08] text-gold-200 text-xs font-medium hover:bg-gold-500/15"
          >
            12 Rising Signs × BaZi · 十二上升星座×東盤 →
          </Link>
          <Link
            href="/almanac/vows"
            className="px-5 py-3 rounded-xl border border-gold-500/40 bg-gold-500/[0.1] text-gold-200 text-xs font-medium hover:bg-gold-500/20"
          >
            Vow Sanctuary · 五音天時立願 →
          </Link>
          <Link
            href="/almanac/2027-dingwei"
            className="px-5 py-3 rounded-xl border border-amber-400/45 bg-amber-500/[0.12] text-amber-200 text-xs font-medium hover:bg-amber-500/20"
          >
            2027 Ding-Wei 10 Day Masters · 2027 丁未十日主轉折 →
          </Link>
          <Link
            href="/almanac/naming"
            className="px-5 py-3 rounded-xl border border-gold-500/45 bg-gold-500/[0.12] text-gold-200 text-xs font-medium hover:bg-gold-500/20"
          >
            5-Element Bilingual Naming · 五行喜用雙語起名 →
          </Link>
          <Link
            href="/almanac/synastry-2027"
            className="px-5 py-3 rounded-xl border border-rose-400/40 bg-rose-500/[0.10] text-rose-200 text-xs font-medium hover:bg-rose-500/20"
          >
            2027 Spouse Palace Synastry · 2027 夫妻宮十二日支合盤 →
          </Link>
          <Link
            href="/almanac/horoscope-2027"
            className="px-5 py-3 rounded-xl border border-gold-400/45 bg-gold-500/[0.12] text-gold-200 text-xs font-medium hover:bg-gold-500/20"
          >
            2027 12 Zodiac × Ding-Wei · 2027 十二星座東西合參 →
          </Link>
          <Link
            href="/almanac/industries-2027"
            className="px-5 py-3 rounded-xl border border-amber-400/45 bg-amber-500/[0.12] text-amber-200 text-xs font-medium hover:bg-amber-500/20"
          >
            2027 Period-9 Industries · 2027 九運八大行業擇時 →
          </Link>
          <Link
            href="/almanac/eclipses-2027"
            className="px-5 py-3 rounded-xl border border-gold-400/45 bg-gold-500/[0.12] text-gold-200 text-xs font-medium hover:bg-gold-500/20"
          >
            2027 Eclipses &amp; Mercury Rx · 2027 日月食與水逆 →
          </Link>
          <Link
            href="/almanac/shensha-2027"
            className="px-5 py-3 rounded-xl border border-amber-400/45 bg-amber-500/[0.12] text-amber-200 text-xs font-medium hover:bg-amber-500/20"
          >
            2027 Shen Sha &amp; Nobleman · 2027 八大神煞貴人星 →
          </Link>
          <Link
            href="/almanac/houses"
            className="px-5 py-3 rounded-xl border border-gold-400/45 bg-gold-500/[0.12] text-gold-200 text-xs font-medium hover:bg-gold-500/20"
          >
            12 Western Houses × BaZi · 十二宮位東西合參 →
          </Link>
          <Link
            href="/almanac/aspects"
            className="px-5 py-3 rounded-xl border border-rose-400/45 bg-rose-500/[0.12] text-rose-200 text-xs font-medium hover:bg-rose-500/20"
          >
            6 Aspects × BaZi Clashes · 占星相位與刑沖合害 →
          </Link>
          <Link
            href="/almanac/months-2027"
            className="px-5 py-3 rounded-xl border border-amber-400/50 bg-amber-500/[0.14] text-amber-200 text-xs font-medium hover:bg-amber-500/20"
          >
            2027 12 Solar Months · 2027丁未十二流月節氣曆 →
          </Link>
          <Link
            href="/almanac/moon-signs"
            className="px-5 py-3 rounded-xl border border-indigo-400/45 bg-indigo-500/[0.12] text-indigo-200 text-xs font-medium hover:bg-indigo-500/20"
          >
            12 Moon Signs × BaZi · 十二月亮星座×日支情緒 →
          </Link>
          <Link
            href="/almanac/venus-signs"
            className="px-5 py-3 rounded-xl border border-rose-400/45 bg-rose-500/[0.12] text-rose-200 text-xs font-medium hover:bg-rose-500/20"
          >
            12 Venus Signs × Wealth &amp; Love · 十二金星桃花與財運 →
          </Link>
          <Link
            href="/almanac/mars-signs"
            className="px-5 py-3 rounded-xl border border-orange-400/45 bg-orange-500/[0.12] text-orange-200 text-xs font-medium hover:bg-orange-500/20"
          >
            12 Mars Signs × Action Drive · 十二火星七殺行動力 →
          </Link>
          <Link
            href="/almanac/mercury-signs"
            className="px-5 py-3 rounded-xl border border-cyan-400/45 bg-cyan-500/[0.12] text-cyan-200 text-xs font-medium hover:bg-cyan-500/20"
          >
            12 Mercury Signs × 2027 Rx · 十二水星思維與水逆避坑 →
          </Link>
          <Link
            href="/almanac/saturn-signs"
            className="px-5 py-3 rounded-xl border border-stone-400/45 bg-stone-500/[0.14] text-stone-200 text-xs font-medium hover:bg-stone-500/20"
          >
            12 Saturn Signs × Return · 十二土星回歸與三十而立 →
          </Link>
          <Link
            href="/almanac/jupiter-signs"
            className="px-5 py-3 rounded-xl border border-yellow-400/45 bg-yellow-500/[0.12] text-yellow-200 text-xs font-medium hover:bg-yellow-500/20"
          >
            12 Jupiter Signs × Wealth · 十二木星貴人與2027擴張 →
          </Link>
          <Link
            href="/almanac/north-nodes"
            className="px-5 py-3 rounded-xl border border-violet-400/45 bg-violet-500/[0.12] text-violet-200 text-xs font-medium hover:bg-violet-500/20"
          >
            12 North Nodes × Destiny · 十二北交點天命與交點軸 →
          </Link>
          <Link
            href="/almanac/chiron-signs"
            className="px-5 py-3 rounded-xl border border-teal-400/45 bg-teal-500/[0.12] text-teal-200 text-xs font-medium hover:bg-teal-500/20"
          >
            12 Chiron Signs × Healing · 十二凱龍星治癒與2027換座 →
          </Link>
          <Link
            href="/almanac/midheaven-signs"
            className="px-5 py-3 rounded-xl border border-amber-300/45 bg-amber-400/[0.12] text-amber-100 text-xs font-medium hover:bg-amber-400/20"
          >
            12 Midheaven (MC) × Career · 十二中天事業天頂與躍遷 →
          </Link>
          <Link
            href="/almanac/lilith-signs"
            className="px-5 py-3 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/[0.12] text-fuchsia-200 text-xs font-medium hover:bg-fuchsia-500/20"
          >
            12 Black Moon Lilith × Magnetism · 十二暗月莉莉絲吸引力 →
          </Link>
          <Link
            href="/almanac/compass"
            className="px-5 py-3 rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-200 text-xs font-medium hover:bg-emerald-500/15"
          >
            Period-9 Spatial Compass · 九運八方財位羅盤 →
          </Link>
        </div>
      </section>

      <section className="space-y-4 mb-12">
        <h2 className="text-xs tracking-[0.22em] uppercase text-gold-400 font-semibold">
          THE 10 EASTERN DAY MASTERS · 十天干日主流年專卷
        </h2>
        <div className="grid sm:grid-cols-2 gap-3.5">
          {DAY_MASTER_ALMANAC.map((dm) => (
            <Link
              key={dm.slug}
              href={`/almanac/${dm.slug}`}
              className="glass-card rounded-2xl p-5 border border-white/[0.07] hover:border-gold-500/45 transition-all block space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl chinese-char font-bold text-gold-300">{dm.hanzi}</span>
                  <span className="font-display text-base font-semibold text-paper-100">{dm.pinyin}</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-gold-500/30 text-gold-300">
                  {dm.polarityEn} {dm.elementEn}
                </span>
              </div>
              <p className="text-xs text-gold-400/90">{dm.archetypeZh} · {dm.archetypeEn}</p>
              <p className="text-xs text-paper-300/75 line-clamp-2 leading-relaxed">
                {dm.fireCycle2026Zh}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs tracking-[0.22em] uppercase text-gold-400 font-semibold">
          12 WESTERN SOLAR ARCHETYPES · 十二星座本命星盤入口
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {ZODIAC_SIGNS.map((sign) => (
            <Link
              key={sign}
              href={`/zodiac/${sign}`}
              className="rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-gold-500/40 py-2.5 px-3 text-center text-xs capitalize text-paper-200/85 hover:text-gold-300"
            >
              {sign}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
