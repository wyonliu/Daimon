import type { MetadataRoute } from 'next';
import { DAY_MASTER_ALMANAC } from '@/lib/seo-almanac';
import { BOND_ELEMENT_PAIRS } from '@/lib/seo-bonds';
import { TIMING_GUIDES } from '@/lib/seo-guides';
import { SOLAR_MONTH_CALENDAR } from '@/lib/seo-calendar';
import { DECISION_CROSSROADS } from '@/lib/seo-decisions';
import { EAST_WEST_CROSSOVERS } from '@/lib/seo-crossovers';
import { TEN_GOD_GUIDES } from '@/lib/seo-ten-gods';
import { ANIMALS_2027 } from '@/lib/seo-animals';
import { CITY_SOLAR_GUIDES } from '@/lib/seo-cities';
import { BIRTH_HOUR_GUIDES } from '@/lib/seo-hours';
import { LUCK_PILLAR_GUIDES } from '@/lib/seo-luck-pillars';
import { RISING_SIGN_GUIDES } from '@/lib/seo-rising';
import { COMPASS_DIRECTION_GUIDES } from '@/lib/seo-compass';
import { ELEMENT_VOW_GUIDES } from '@/lib/seo-vows';
import { DAY_MASTER_2027_GUIDES } from '@/lib/seo-2027-daymasters';
import { ELEMENT_NAMING_GUIDES } from '@/lib/seo-naming';
import { SPOUSE_PALACE_2027_GUIDES } from '@/lib/seo-spouse-2027';
import { HOROSCOPE_2027_GUIDES } from '@/lib/seo-horoscope-2027';
import { INDUSTRY_2027_GUIDES } from '@/lib/seo-industries-2027';
import { ECLIPSE_2027_GUIDES } from '@/lib/seo-eclipses-2027';
import { SHENSHA_2027_GUIDES } from '@/lib/seo-shensha-2027';
import { HOUSE_EAST_WEST_GUIDES } from '@/lib/seo-houses';
import { ASPECT_EAST_WEST_GUIDES } from '@/lib/seo-aspects';
import { MONTHS_2027_GUIDES } from '@/lib/seo-months-2027';
import { MOON_SIGN_GUIDES } from '@/lib/seo-moon-signs';
import { VENUS_SIGN_GUIDES } from '@/lib/seo-venus-signs';
import { MARS_SIGN_GUIDES } from '@/lib/seo-mars-signs';
import { MERCURY_SIGN_GUIDES } from '@/lib/seo-mercury-signs';
import { SATURN_SIGN_GUIDES } from '@/lib/seo-saturn-signs';
import { JUPITER_SIGN_GUIDES } from '@/lib/seo-jupiter-signs';
import { NORTH_NODE_GUIDES } from '@/lib/seo-north-nodes';
import { CHIRON_SIGN_GUIDES } from '@/lib/seo-chiron-signs';
import { MIDHEAVEN_SIGN_GUIDES } from '@/lib/seo-midheaven-signs';
import { LILITH_SIGN_GUIDES } from '@/lib/seo-lilith-signs';

const ZODIAC_SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://daimon.quest').replace(/\/$/, '');
  const now = new Date();

  const corePages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/launch`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/almanac/bonds`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/calendar`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/decisions`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/almanac/crossovers`, lastModified: now, changeFrequency: 'weekly', priority: 0.93 },
    { url: `${base}/almanac/ten-gods`, lastModified: now, changeFrequency: 'weekly', priority: 0.93 },
    { url: `${base}/almanac/zodiac-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/almanac/cities`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/hours`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/luck-pillars`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/almanac/rising`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/compass`, lastModified: now, changeFrequency: 'weekly', priority: 0.94 },
    { url: `${base}/almanac/vows`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/almanac/2027-dingwei`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/naming`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/almanac/synastry-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/horoscope-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/industries-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/eclipses-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/shensha-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/houses`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/aspects`, lastModified: now, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/almanac/months-2027`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/moon-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/venus-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/mars-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/mercury-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/saturn-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/jupiter-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/north-nodes`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/chiron-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/midheaven-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/almanac/lilith-signs`, lastModified: now, changeFrequency: 'weekly', priority: 0.97 },
    { url: `${base}/vows`, lastModified: now, changeFrequency: 'daily', priority: 0.96 },
    { url: `${base}/llms.txt`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/daily`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${base}/oracle`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/bond`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/decisions`, lastModified: now, changeFrequency: 'weekly', priority: 0.88 },
    { url: `${base}/naming`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/timing`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${base}/account`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/refund`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
  ];

  const dayMasterPages: MetadataRoute.Sitemap = DAY_MASTER_ALMANAC.map((dm) => ({
    url: `${base}/almanac/${dm.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.88,
  }));

  const bondPages: MetadataRoute.Sitemap = BOND_ELEMENT_PAIRS.map((pair) => ({
    url: `${base}/almanac/bonds/${pair.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.88,
  }));

  const guidePages: MetadataRoute.Sitemap = TIMING_GUIDES.map((g) => ({
    url: `${base}/almanac/guides/${g.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const calendarPages: MetadataRoute.Sitemap = SOLAR_MONTH_CALENDAR.map((m) => ({
    url: `${base}/almanac/calendar/${m.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.89,
  }));

  const decisionPages: MetadataRoute.Sitemap = DECISION_CROSSROADS.map((d) => ({
    url: `${base}/almanac/decisions/${d.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.91,
  }));

  const crossoverPages: MetadataRoute.Sitemap = EAST_WEST_CROSSOVERS.map((c) => ({
    url: `${base}/almanac/crossovers/${c.sign}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.89,
  }));

  const tenGodPages: MetadataRoute.Sitemap = TEN_GOD_GUIDES.map((g) => ({
    url: `${base}/almanac/ten-gods/${g.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const animalPages2027: MetadataRoute.Sitemap = ANIMALS_2027.map((a) => ({
    url: `${base}/almanac/zodiac-2027/${a.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.91,
  }));

  const citySolarPages: MetadataRoute.Sitemap = CITY_SOLAR_GUIDES.map((c) => ({
    url: `${base}/almanac/cities/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const birthHourPages: MetadataRoute.Sitemap = BIRTH_HOUR_GUIDES.map((h) => ({
    url: `${base}/almanac/hours/${h.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const luckPillarPages: MetadataRoute.Sitemap = LUCK_PILLAR_GUIDES.map((g) => ({
    url: `${base}/almanac/luck-pillars/${g.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.91,
  }));

  const risingSignPages: MetadataRoute.Sitemap = RISING_SIGN_GUIDES.map((r) => ({
    url: `${base}/almanac/rising/${r.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const compassPages: MetadataRoute.Sitemap = COMPASS_DIRECTION_GUIDES.map((d) => ({
    url: `${base}/almanac/compass/${d.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const vowPages: MetadataRoute.Sitemap = ELEMENT_VOW_GUIDES.map((v) => ({
    url: `${base}/almanac/vows/${v.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.91,
  }));

  const dayMaster2027Pages: MetadataRoute.Sitemap = DAY_MASTER_2027_GUIDES.map((g) => ({
    url: `${base}/almanac/2027-dingwei/${g.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const namingPages: MetadataRoute.Sitemap = ELEMENT_NAMING_GUIDES.map((n) => ({
    url: `${base}/almanac/naming/${n.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.91,
  }));

  const spouse2027Pages: MetadataRoute.Sitemap = SPOUSE_PALACE_2027_GUIDES.map((s) => ({
    url: `${base}/almanac/synastry-2027/${s.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const horoscope2027Pages: MetadataRoute.Sitemap = HOROSCOPE_2027_GUIDES.map((h) => ({
    url: `${base}/almanac/horoscope-2027/${h.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const industry2027Pages: MetadataRoute.Sitemap = INDUSTRY_2027_GUIDES.map((i) => ({
    url: `${base}/almanac/industries-2027/${i.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const eclipse2027Pages: MetadataRoute.Sitemap = ECLIPSE_2027_GUIDES.map((e) => ({
    url: `${base}/almanac/eclipses-2027/${e.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const shensha2027Pages: MetadataRoute.Sitemap = SHENSHA_2027_GUIDES.map((s) => ({
    url: `${base}/almanac/shensha-2027/${s.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const housePages: MetadataRoute.Sitemap = HOUSE_EAST_WEST_GUIDES.map((h) => ({
    url: `${base}/almanac/houses/${h.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const aspectPages: MetadataRoute.Sitemap = ASPECT_EAST_WEST_GUIDES.map((a) => ({
    url: `${base}/almanac/aspects/${a.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.92,
  }));

  const month2027Pages: MetadataRoute.Sitemap = MONTHS_2027_GUIDES.map((m) => ({
    url: `${base}/almanac/months-2027/${m.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const moonSignPages: MetadataRoute.Sitemap = MOON_SIGN_GUIDES.map((m) => ({
    url: `${base}/almanac/moon-signs/${m.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const venusSignPages: MetadataRoute.Sitemap = VENUS_SIGN_GUIDES.map((v) => ({
    url: `${base}/almanac/venus-signs/${v.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const marsSignPages: MetadataRoute.Sitemap = MARS_SIGN_GUIDES.map((m) => ({
    url: `${base}/almanac/mars-signs/${m.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const mercurySignPages: MetadataRoute.Sitemap = MERCURY_SIGN_GUIDES.map((m) => ({
    url: `${base}/almanac/mercury-signs/${m.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const saturnSignPages: MetadataRoute.Sitemap = SATURN_SIGN_GUIDES.map((s) => ({
    url: `${base}/almanac/saturn-signs/${s.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const jupiterSignPages: MetadataRoute.Sitemap = JUPITER_SIGN_GUIDES.map((j) => ({
    url: `${base}/almanac/jupiter-signs/${j.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const northNodePages: MetadataRoute.Sitemap = NORTH_NODE_GUIDES.map((n) => ({
    url: `${base}/almanac/north-nodes/${n.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const chironSignPages: MetadataRoute.Sitemap = CHIRON_SIGN_GUIDES.map((c) => ({
    url: `${base}/almanac/chiron-signs/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const midheavenSignPages: MetadataRoute.Sitemap = MIDHEAVEN_SIGN_GUIDES.map((m) => ({
    url: `${base}/almanac/midheaven-signs/${m.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const lilithSignPages: MetadataRoute.Sitemap = LILITH_SIGN_GUIDES.map((l) => ({
    url: `${base}/almanac/lilith-signs/${l.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.93,
  }));

  const zodiacPages: MetadataRoute.Sitemap = ZODIAC_SIGNS.map((sign) => ({
    url: `${base}/zodiac/${sign}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.82,
  }));

  const fortunePages: MetadataRoute.Sitemap = [];
  for (let offset = -3; offset <= 14; offset++) {
    const d = new Date(now.getTime() + offset * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    fortunePages.push({
      url: `${base}/fortune/${iso}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.78,
    });
  }

  return [
    ...corePages,
    ...dayMasterPages,
    ...bondPages,
    ...guidePages,
    ...calendarPages,
    ...decisionPages,
    ...crossoverPages,
    ...tenGodPages,
    ...animalPages2027,
    ...citySolarPages,
    ...birthHourPages,
    ...luckPillarPages,
    ...risingSignPages,
    ...compassPages,
    ...vowPages,
    ...dayMaster2027Pages,
    ...namingPages,
    ...spouse2027Pages,
    ...horoscope2027Pages,
    ...industry2027Pages,
    ...eclipse2027Pages,
    ...shensha2027Pages,
    ...housePages,
    ...aspectPages,
    ...month2027Pages,
    ...moonSignPages,
    ...venusSignPages,
    ...marsSignPages,
    ...mercurySignPages,
    ...saturnSignPages,
    ...jupiterSignPages,
    ...northNodePages,
    ...chironSignPages,
    ...midheavenSignPages,
    ...lilithSignPages,
    ...zodiacPages,
    ...fortunePages,
  ];
}
