import { DAY_MASTER_ALMANAC } from '@/lib/seo-almanac';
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

export async function GET() {
  const lines = [
    '# Daimon — Astronomical True Solar Time Four Pillars (BaZi) × Western Natal Ephemeris',
    '',
    '> Western astrology tells you WHO you are; Eastern Four Pillars (True Solar Time BaZi) tell you WHEN to move.',
    '',
    'Daimon (https://daimon.quest) is a bilingual (Traditional Chinese & English) mobile-first astronomical timing & self-reflection platform combining:',
    '- True Solar Time Four Pillars (Equation of Time + longitude meridian offset + historical IANA DST + minute-exact 24 Solar Terms + Honest 3-Pillar mode when birth hour is unknown)',
    '- 11-Body Meeus Western Natal Ephemeris (Sun through Pluto, Chiron, Ascendant, Midheaven, Placidus houses)',
    '- 80-Year Decade Luck Timeline, 4-Mode Dual-Chart Synastry, Daily 12-Shichen Ritual Compass, and Period-9 Li-Fire Spatial Compass',
    '- Free 10-second Natal Blind Test + Sovereign Account (+30 free Daimon Credits on signup, +5 daily check-in, +25 dual-sided friend referral rewards, launch promo code DAIMON20 for 20% off)',
    '',
    '## Core Application Entry Points',
    '- [Home & Free 10s True Solar Chart](https://daimon.quest/)',
    '- [Launch Privilege (DAIMON20 -20%)](https://daimon.quest/launch)',
    '- [Sovereign Account & Free +30 Credits Vault](https://daimon.quest/account)',
    '- [Dual-Chart Bond & 10-Year Timing Sync](https://daimon.quest/bond)',
    '- [High-Stakes Career, Relationship, Compass & Bilingual Naming Studio](https://daimon.quest/decisions)',
    '- [Daily 12-Shichen Timing Compass](https://daimon.quest/daily)',
    '',
    '## 2026–2027 High-Stakes Life Crossroads Playbooks',
    ...DECISION_CROSSROADS.map((d) => `- [${d.titleEn} (${d.titleZh})](https://daimon.quest/almanac/decisions/${d.slug})`),
    '',
    '## 10 Eastern BaZi Day Master Dossiers (2026–2027 Fire Peak)',
    ...DAY_MASTER_ALMANAC.map((dm) => `- [${dm.pinyin} ${dm.hanzi} (${dm.polarityEn} ${dm.elementEn})](https://daimon.quest/almanac/${dm.slug})`),
    '',
    '## 12 Western Zodiac × Eastern BaZi Crossover Guides',
    ...EAST_WEST_CROSSOVERS.map((c) => `- [${c.titleEn}](https://daimon.quest/almanac/crossovers/${c.sign})`),
    '',
    '## 10 Eastern BaZi Ten-Gods (Shi Shen) 2026–2027 Guides',
    ...TEN_GOD_GUIDES.map((g) => `- [${g.hanzi} ${g.pinyin} — ${g.english}](https://daimon.quest/almanac/ten-gods/${g.slug})`),
    '',
    '## 2027 Year of the Fire Goat (Ding-Wei) 12 Zodiac Animals & Tai Sui Forecasts',
    ...ANIMALS_2027.map((a) => `- [${a.animalZh} ${a.animalEn} (${a.taiSuiStatusZh})](https://daimon.quest/almanac/zodiac-2027/${a.slug})`),
    '',
    '',
    '## Global 10-City True Solar Time & Historical DST BaZi Guides',
    ...CITY_SOLAR_GUIDES.map((c) => `- [${c.cityZh} ${c.cityEn} (${c.meanOffsetMinutes >= 0 ? '+' : ''}${c.meanOffsetMinutes} min)](https://daimon.quest/almanac/cities/${c.slug})`),
    '',
    '',
    '## 12 Traditional Birth Hours (Shichen) BaZi Hour-Pillar Guides',
    ...BIRTH_HOUR_GUIDES.map((h) => `- [${h.hanzi} ${h.branchEn} (${h.windowLabel})](https://daimon.quest/almanac/hours/${h.slug})`),
    '',
    '## 10-Year Great Luck Pillars (Da Yun) Handover & Decade Guides',
    ...LUCK_PILLAR_GUIDES.map((g) => `- [${g.hanzi} ${g.pinyin} (${g.phaseBadgeZh})](https://daimon.quest/almanac/luck-pillars/${g.slug})`),
    '',
    '## 12 Western Rising Signs (Ascendant) × Eastern True Solar Time Guides',
    ...RISING_SIGN_GUIDES.map((r) => `- [${r.signZh} ${r.signEn} (${r.rulerZh})](https://daimon.quest/almanac/rising/${r.slug})`),
    '',
    '## 2027 Fire Goat (Ding-Wei) 10 Day Masters Annual Timing Forecasts',
    ...DAY_MASTER_2027_GUIDES.map((g) => `- [${g.hanzi} ${g.pinyin} (${g.tenGodThemeZh})](${'https://' + 'daimon.quest'}/almanac/2027-dingwei/${g.slug})`),
    '',
    '## 2027 Fire Goat (Ding-Wei) 12 Spouse-Palace Day Branches & 10-Year Synastry Guides',
    `- [2027 Spouse Palace & Decade Synastry Hub](${'https://' + 'daimon.quest'}/almanac/synastry-2027)`,
    ...SPOUSE_PALACE_2027_GUIDES.map((s) => `- [${s.branchZh} — ${s.relation2027Zh}](${'https://' + 'daimon.quest'}/almanac/synastry-2027/${s.slug})`),
    '',
    '## 2027 12 Western Zodiac Signs × Ding-Wei Fire-Goat East-West Timing Forecasts',
    `- [2027 12 Zodiac East-West Horoscope Hub](${'https://' + 'daimon.quest'}/almanac/horoscope-2027)`,
    ...HOROSCOPE_2027_GUIDES.map((h) => `- [${h.signZh} ${h.signEn} — ${h.themeBadgeEn}](${'https://' + 'daimon.quest'}/almanac/horoscope-2027/${h.slug})`),
    '',
    '## 2027 Period-9 & Ding-Wei 8-Industry Wealth & Career Timing Guides',
    `- [2027 Period-9 8-Industry Timing Hub](${'https://' + 'daimon.quest'}/almanac/industries-2027)`,
    ...INDUSTRY_2027_GUIDES.map((i) => `- [${i.nameZh} (${i.nameEn}) — ${i.elementEn}](${'https://' + 'daimon.quest'}/almanac/industries-2027/${i.slug})`),
    '',
    '## 2027 Eclipses, Mercury Retrogrades & East-West Critical Turning Windows',
    `- [2027 Eclipses & Mercury Retrograde Hub](${'https://' + 'daimon.quest'}/almanac/eclipses-2027)`,
    ...ECLIPSE_2027_GUIDES.map((e) => `- [${e.dateIso} ${e.eventZh} (${e.eventEn})](${'https://' + 'daimon.quest'}/almanac/eclipses-2027/${e.slug})`),
    '',
    '## 2027 Ding-Wei 8 Classical BaZi Shen Sha & Nobleman Star Guides',
    `- [2027 Shen Sha & Nobleman Stars Hub](${'https://' + 'daimon.quest'}/almanac/shensha-2027)`,
    ...SHENSHA_2027_GUIDES.map((s) => `- [${s.starZh} (${s.starEn}) — ${s.archetypeEn}](${'https://' + 'daimon.quest'}/almanac/shensha-2027/${s.slug})`),
    '',
    '## 12 Western Astrological Houses Mapped to Eastern BaZi Four Pillars (2027 Timing)',
    `- [12 Western Houses × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/houses)`,
    ...HOUSE_EAST_WEST_GUIDES.map((h) => `- [${h.houseZh} (${h.houseEn}) — ${h.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/houses/${h.slug})`),
    '',
    '## 6 Western Planetary Aspects Mapped to Eastern BaZi Clashes, Harmonies & 2027 Pivots',
    `- [6 Planetary Aspects × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/aspects)`,
    ...ASPECT_EAST_WEST_GUIDES.map((a) => `- [${a.angle} ${a.aspectZh} (${a.aspectEn}) — ${a.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/aspects/${a.slug})`),
    '',
    '## 2027 Ding-Wei Fire-Goat 12 Solar Months East-West Timing Almanac',
    `- [2027 12 Solar Months Timing Hub](${'https://' + 'daimon.quest'}/almanac/months-2027)`,
    ...MONTHS_2027_GUIDES.map((m) => `- [M${String(m.monthIndex).padStart(2, '0')} ${m.pillarZh} (${m.pillarEn}) — ${m.titleZh}](${'https://' + 'daimon.quest'}/almanac/months-2027/${m.slug})`),
    '',
    '## 12 Moon Signs × Eastern BaZi Day Branch Emotional & 2027 Guides',
    `- [12 Moon Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/moon-signs)`,
    ...MOON_SIGN_GUIDES.map((m) => `- [${m.signZh} (${m.signEn}) — ${m.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/moon-signs/${m.slug})`),
    '',
    '## 12 Venus Signs × Eastern BaZi Love Magnetism & Wealth Style (2027 Guides)',
    `- [12 Venus Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/venus-signs)`,
    ...VENUS_SIGN_GUIDES.map((v) => `- [${v.signZh} (${v.signEn}) — ${v.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/venus-signs/${v.slug})`),
    '',
    '## 12 Mars Signs × Eastern BaZi Seven-Killings Action Drive & 2027 Strike Guides',
    `- [12 Mars Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/mars-signs)`,
    ...MARS_SIGN_GUIDES.map((m) => `- [${m.signZh} (${m.signEn}) — ${m.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/mars-signs/${m.slug})`),
    '',
    '## 12 Mercury Signs × Eastern BaZi Intellect & 2027 Triple Mercury Retrograde Shield',
    `- [12 Mercury Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/mercury-signs)`,
    ...MERCURY_SIGN_GUIDES.map((m) => `- [${m.signZh} (${m.signEn}) — ${m.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/mercury-signs/${m.slug})`),
    '',
    '## 12 Saturn Signs × Eastern BaZi Karma Mastery & 2027 Saturn Return Guides',
    `- [12 Saturn Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/saturn-signs)`,
    ...SATURN_SIGN_GUIDES.map((s) => `- [${s.signZh} (${s.signEn}) — ${s.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/saturn-signs/${s.slug})`),
    '',
    '## 12 Jupiter Signs × Eastern BaZi Wealth Vault & 2027 Expansion Guides',
    `- [12 Jupiter Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/jupiter-signs)`,
    ...JUPITER_SIGN_GUIDES.map((j) => `- [${j.signZh} (${j.signEn}) — ${j.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/jupiter-signs/${j.slug})`),
    '',
    '## 12 North Node Signs × Eastern BaZi Destiny Axis & 2027 Aquarius–Leo Nodal Shift',
    `- [12 North Node Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/north-nodes)`,
    ...NORTH_NODE_GUIDES.map((n) => `- [${n.nodeZh} (${n.nodeEn}) — ${n.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/north-nodes/${n.slug})`),
    '',
    '## 12 Chiron Signs × Eastern BaZi Shadow-to-Gift Healing & 2027 Taurus Ingress',
    `- [12 Chiron Signs × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/chiron-signs)`,
    ...CHIRON_SIGN_GUIDES.map((c) => `- [${c.chironZh} (${c.chironEn}) — ${c.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/chiron-signs/${c.slug})`),
    '',
    '## 12 Midheaven (MC) Signs × Eastern BaZi Career Peak & 2027 Pivot',
    `- [12 Midheaven Signs × BaZi Career Hub](${'https://' + 'daimon.quest'}/almanac/midheaven-signs)`,
    ...MIDHEAVEN_SIGN_GUIDES.map((m) => `- [${m.mcZh} (${m.mcEn}) — ${m.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/midheaven-signs/${m.slug})`),
    '',
    '## 12 Black Moon Lilith Signs × Eastern BaZi Magnetism & 2027 Sparks',
    `- [12 Black Moon Lilith × BaZi Hub](${'https://' + 'daimon.quest'}/almanac/lilith-signs)`,
    ...LILITH_SIGN_GUIDES.map((l) => `- [${l.lilithZh} (${l.lilithEn}) — ${l.baziMirrorZh}](${'https://' + 'daimon.quest'}/almanac/lilith-signs/${l.slug})`),
    '',
    '## Five-Element Useful-God Bilingual Personal & Brand Naming Guides',
    `- [Five-Element Useful-God Naming Matrix](${'https://' + 'daimon.quest'}/almanac/naming)`,
    ...ELEMENT_NAMING_GUIDES.map((n) => `- [${n.elementZh} ${n.elementEn}](${'https://' + 'daimon.quest'}/almanac/naming/${n.slug})`),
    '',
    '## Vow Sanctuary — Five-Element Soundscape & Manifestation Timing Guides',
    `- [Vow Sanctuary Ritual & Soundscape Studio](${'https://' + 'daimon.quest'}/vows)`,
    ...ELEMENT_VOW_GUIDES.map((v) => `- [${v.titleZh} (${v.titleEn})](${'https://' + 'daimon.quest'}/almanac/vows/${v.slug})`),
    '',
    '## Period-9 Li-Fire (2024–2043) 8-Direction Spatial & Wealth Compass Guides',
    ...COMPASS_DIRECTION_GUIDES.map((d) => `- [${d.directionZh} ${d.directionEn} (${d.roleBadgeZh})](${'https://' + 'daimon.quest'}/almanac/compass/${d.slug})`),
    '',
    '## Additional Hubs',
    '- [15 Five-Element Compatibility Guides](https://daimon.quest/almanac/bonds)',
    '- [12 Solar-Term Monthly Timing Calendars (2026–2027)](https://daimon.quest/almanac/calendar)',
    '- [Astronomical True Solar Time & Period-9 Guides](https://daimon.quest/almanac/guides)',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
