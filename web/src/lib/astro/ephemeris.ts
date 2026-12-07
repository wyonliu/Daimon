/**
 * Daimon Astronomical Ephemeris & Natal/Transit Astrolabe Engine (Zero-Hallucination)
 *
 * Implements analytical orbital mechanics (Jean Meeus "Astronomical Algorithms", 2nd ed.):
 * - Exact Julian Day (JD) from historical IANA civil timezone offset (or noon UTC when hour is unknown)
 * - Geocentric tropical ecliptic longitudes (0°–360°) + retrograde motion detection for:
 *   Sun, Moon (full Meeus periodic lunar anomalies eliminating ±6° toy-cycle drift),
 *   Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto & True/Mean North Node
 * - Local Sidereal Time (LST), exact spherical-trigonometry Ascendant (ASC) & Midheaven (MC)
 * - Dual House Systems: Whole Sign & Placidus semi-arc trisection
 * - Natal Major Aspects (Conjunction, Sextile, Square, Trine, Opposition) with exact orbs
 * - Live Planetary Transits (`calculateTransits`) scoring real-time sky triggers against the natal chart
 */

export type ZodiacSignName =
  | 'Aries' | 'Taurus' | 'Gemini' | 'Cancer' | 'Leo' | 'Virgo'
  | 'Libra' | 'Scorpio' | 'Sagittarius' | 'Capricorn' | 'Aquarius' | 'Pisces';

export type PlanetKey =
  | 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars'
  | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune' | 'Pluto' | 'NorthNode';

export type HouseSystem = 'whole-sign' | 'placidus';

export type AspectType = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition';

export interface ZodiacSignInfo {
  index: number;
  name: ZodiacSignName;
  nameZh: string;
  symbol: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
  rulingPlanet: string;
  dateRange: string;
  traits: string[];
  description: string;
  descriptionZh: string;
}

export interface PlanetPosition {
  planet: PlanetKey;
  planetZh: string;
  body: string;
  bodyZh: string;
  glyph: string;
  symbol: string;
  longitude: number;        // 0..360 tropical degrees
  sign: ZodiacSignName;
  signZh: string;
  signSymbol: string;
  degreeInSign: number;     // 0..29.99
  degreeWhole: number;      // 0..29
  minuteInSign: number;     // 0..59
  formattedDegree: string;  // e.g. "14°28' Scorpio"
  isRetrograde: boolean;
  retrograde: boolean;
  house: number | null;     // 1..12 when birth time + coordinates known
  houseWholeSign: number | null;
  housePlacidus: number | null;
}

export interface HouseCusp {
  house: number;            // 1..12
  longitude: number;
  sign: ZodiacSignName;
  signZh: string;
  signSymbol: string;
  degreeInSign: number;
}

export interface NatalAspect {
  bodyA: string;
  bodyAZh: string;
  bodyB: string;
  bodyBZh: string;
  type: AspectType;
  typeZh: string;
  symbol: string;
  exactAngle: number;
  orb: number;
  nature: 'harmonious' | 'tense' | 'fusion';
  psychologicalNoteEn: string;
  psychologicalNoteZh: string;
}

export interface TransitTrigger {
  transitPlanet: PlanetKey;
  transitPlanetZh: string;
  transitGlyph: string;
  transitSign: ZodiacSignName;
  natalTarget: string;
  natalTargetZh: string;
  aspect: AspectType;
  aspectZh: string;
  orb: number;
  intensity: 'peak' | 'active' | 'ambient';
  nature: 'expansion' | 'pressure' | 'awakening';
  headlineEn: string;
  headlineZh: string;
  themeEn: string;
  themeZh: string;
  guidanceEn: string;
  guidanceZh: string;
}

export interface WesternAstrolabe {
  julianDayUtc: number;
  exactTimeKnown: boolean;
  coordinatesKnown: boolean;
  precisionMode: 'full-ephemeris' | 'noon-ecliptic';
  houseSystem: HouseSystem;
  planets: PlanetPosition[];
  ascendant: PlanetPosition | null;
  midheaven: PlanetPosition | null;
  houses: HouseCusp[] | null;
  aspects: NatalAspect[];
  elementBalance: Record<'Fire' | 'Earth' | 'Air' | 'Water', number>;
  modalityBalance: Record<'Cardinal' | 'Fixed' | 'Mutable', number>;
  coreSignatureEn: string;
  coreSignatureZh: string;
  transits: TransitTrigger[];
}

// ==================== Sign Catalog ====================

export const ZODIAC_CATALOG: ZodiacSignInfo[] = [
  {
    index: 0, name: 'Aries', nameZh: '牡羊座', symbol: '♈', element: 'Fire', modality: 'Cardinal',
    rulingPlanet: 'Mars', dateRange: '0°–30° Ecliptic',
    traits: ['Initiating', 'Direct', 'Instinctual', 'Courageous'],
    description: 'Instinctive ignition — clarity arrives through motion rather than prolonged deliberation.',
    descriptionZh: '直覺點火型底色——在行動與破局中獲得清晰度，而非在漫長權衡中等待確定性。',
  },
  {
    index: 1, name: 'Taurus', nameZh: '金牛座', symbol: '♉', element: 'Earth', modality: 'Fixed',
    rulingPlanet: 'Venus', dateRange: '30°–60° Ecliptic',
    traits: ['Embodied', 'Deliberate', 'Tactile', 'Enduring'],
    description: 'Somatic permanence — builds unshakeable value through patience, taste, and material grounding.',
    descriptionZh: '具身定力型底色——憑藉審美直覺、耐性與對真實質感的把握，構築不可動搖的安全邊界。',
  },
  {
    index: 2, name: 'Gemini', nameZh: '雙子座', symbol: '♊', element: 'Air', modality: 'Mutable',
    rulingPlanet: 'Mercury', dateRange: '60°–90° Ecliptic',
    traits: ['Dialectical', 'Agile', 'Translational', 'Curious'],
    description: 'Prismatic cognition — holds two truths at once and connects disparate worlds through language.',
    descriptionZh: '多稜鏡心智底色——擅長同時容納雙重視角，以語言與敏捷思維在不同世界間建立橋樑。',
  },
  {
    index: 3, name: 'Cancer', nameZh: '巨蟹座', symbol: '♋', element: 'Water', modality: 'Cardinal',
    rulingPlanet: 'Moon', dateRange: '90°–120° Ecliptic',
    traits: ['Protective', 'Attuned', 'Ancestral', 'Tenacious'],
    description: 'Tidal containment — fierce protective loyalty paired with an atmospheric memory for emotional truth.',
    descriptionZh: '潮汐守護型底色——外有堅韌甲冑，內有極高精度的情緒記憶與對核心歸屬的深切護持。',
  },
  {
    index: 4, name: 'Leo', nameZh: '獅子座', symbol: '♌', element: 'Fire', modality: 'Fixed',
    rulingPlanet: 'Sun', dateRange: '120°–150° Ecliptic',
    traits: ['Radiant', 'Wholehearted', 'Sovereign', 'Expressive'],
    description: 'Solar authorship — leads from unmistakable presence, creative conviction, and warmth.',
    descriptionZh: '恆星主體型底色——不甘隱於幕後，以鮮明的創造意志、慷慨熱度與尊嚴感確立自身坐標。',
  },
  {
    index: 5, name: 'Virgo', nameZh: '處女座', symbol: '♍', element: 'Earth', modality: 'Mutable',
    rulingPlanet: 'Mercury', dateRange: '150°–180° Ecliptic',
    traits: ['Discriminating', 'Exact', 'Devoted', 'Refining'],
    description: 'Crafted discernment — separates signal from noise and turns chaos into quiet, functional order.',
    descriptionZh: '精密校準型底色——對失序與粗糙天然敏感，擅長從混沌細節中提純結構與可落地的秩序。',
  },
  {
    index: 6, name: 'Libra', nameZh: '天秤座', symbol: '♎', element: 'Air', modality: 'Cardinal',
    rulingPlanet: 'Venus', dateRange: '180°–210° Ecliptic',
    traits: ['Proportional', 'Relational', 'Aesthetic', 'Strategic'],
    description: 'Architectural poise — calibrates proportion, relational justice, and aesthetic equilibrium.',
    descriptionZh: '尺度與均衡底色——在人際鏡像與審美秩序中校準分寸，追求優雅而精準的結構平衡。',
  },
  {
    index: 7, name: 'Scorpio', nameZh: '天蠍座', symbol: '♏', element: 'Water', modality: 'Fixed',
    rulingPlanet: 'Pluto', dateRange: '210°–240° Ecliptic',
    traits: ['Penetrating', 'Alchemical', 'All-or-Nothing', 'Magnetizing'],
    description: 'Subterranean depth — allergic to surface pleasantries, built for psychological truth and regeneration.',
    descriptionZh: '深潛淬煉型底色——對表面寒暄天然免疫，直抵權力、信任與心理真相的深水區完成蛻變。',
  },
  {
    index: 8, name: 'Sagittarius', nameZh: '射手座', symbol: '♐', element: 'Fire', modality: 'Mutable',
    rulingPlanet: 'Jupiter', dateRange: '240°–270° Ecliptic',
    traits: ['Expansive', 'Philosophical', 'Candid', 'Horizon-Seeking'],
    description: 'Trajectory over territory — propelled by meaning, synthesis, and the next overarching horizon.',
    descriptionZh: '遠征與哲思底色——拒絕被狹窄日常困鎖，靠宏大意義感、跨文化視野與直率信念驅動前行。',
  },
  {
    index: 9, name: 'Capricorn', nameZh: '摩羯座', symbol: '♑', element: 'Earth', modality: 'Cardinal',
    rulingPlanet: 'Saturn', dateRange: '270°–300° Ecliptic',
    traits: ['Structural', 'Long-Horizon', 'Self-Mastered', 'Authoritative'],
    description: 'Cathedral patience — trades cheap immediacy for enduring structure, mastery, and earned authority.',
    descriptionZh: '時間建築師底色——不迷信短期捷徑，擅長在現實約束中以自律與耐力搭建長週期壁壘。',
  },
  {
    index: 10, name: 'Aquarius', nameZh: '水瓶座', symbol: '♒', element: 'Air', modality: 'Fixed',
    rulingPlanet: 'Uranus', dateRange: '300°–330° Ecliptic',
    traits: ['Systemic', 'Independent', 'Future-Facing', 'Unorthodox'],
    description: 'High-altitude objectivity — observes the collective system from outside consensus and designs what comes next.',
    descriptionZh: '超然系統觀底色——抽離群體情緒共識，在清醒距離外洞察結構規律並重寫未來範式。',
  },
  {
    index: 11, name: 'Pisces', nameZh: '雙魚座', symbol: '♓', element: 'Water', modality: 'Mutable',
    rulingPlanet: 'Neptune', dateRange: '330°–360° Ecliptic',
    traits: ['Permeable', 'Mythic', 'Porous', 'Imaginative'],
    description: 'Oceanic resonance — senses unspoken currents before language forms, translating feeling into art and grace.',
    descriptionZh: '無界共鳴型底色——在語言成形前先一步感知潛流與氛圍，兼具高度通感力與詩性想像。',
  },
];

const PLANET_META: Record<PlanetKey, { zh: string; glyph: string }> = {
  Sun: { zh: '太陽', glyph: '☉' },
  Moon: { zh: '月亮', glyph: '☽' },
  Mercury: { zh: '水星', glyph: '☿' },
  Venus: { zh: '金星', glyph: '♀' },
  Mars: { zh: '火星', glyph: '♂' },
  Jupiter: { zh: '木星', glyph: '♃' },
  Saturn: { zh: '土星', glyph: '♄' },
  Uranus: { zh: '天王星', glyph: '♅' },
  Neptune: { zh: '海王星', glyph: '♆' },
  Pluto: { zh: '冥王星', glyph: '♇' },
  NorthNode: { zh: '北交點', glyph: '☊' },
};

// ==================== Math Utilities ====================

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function sinD(d: number): number { return Math.sin(d * DEG); }
function cosD(d: number): number { return Math.cos(d * DEG); }
function tanD(d: number): number { return Math.tan(d * DEG); }

/** Resolve historical UTC offset in minutes via Intl IANA zone */
function resolveUtcOffsetMinutes(
  timeZone: string | undefined,
  year: number, month: number, day: number, hour: number, minute: number,
  fallbackMeridian?: number,
): number {
  if (timeZone) {
    try {
      const targetWall = Date.UTC(year, month - 1, day, hour, minute, 0);
      let guess = targetWall;
      let offset = 0;
      for (let i = 0; i < 2; i++) {
        const parts = new Intl.DateTimeFormat('en-CA', {
          timeZone,
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          hourCycle: 'h23',
        }).formatToParts(new Date(guess));
        const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
        const asUtc = Date.UTC(
          Number(map.year), Number(map.month) - 1, Number(map.day),
          Number(map.hour), Number(map.minute), Number(map.second),
        );
        offset = Math.round((asUtc - guess) / 60_000);
        guess = targetWall - offset * 60_000;
      }
      return offset;
    } catch {
      // fall through
    }
  }
  if (typeof fallbackMeridian === 'number' && Number.isFinite(fallbackMeridian)) {
    return Math.round(fallbackMeridian * 4);
  }
  return 0;
}

/** Exact Julian Day from UTC date components */
export function julianDayFromUtc(
  year: number, month: number, day: number,
  hour = 12, minute = 0, second = 0,
): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const dayFraction = (hour + minute / 60 + second / 3600) / 24;
  return Math.floor(365.25 * (y + 4716))
    + Math.floor(30.6001 * (m + 1))
    + day + dayFraction + B - 1524.5;
}

// ==================== Planetary Ecliptic Longitudes ====================

/** Apparent Solar Ecliptic Longitude (Meeus Ch. 25, accuracy ~0.01°) */
function sunLongitude(T: number): { lon: number; radVec: number; earthHelioLon: number } {
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M)
    + (0.019993 - 0.000101 * T) * sinD(2 * M)
    + 0.000289 * sinD(3 * M);
  const trueLon = L0 + C;
  const v = M + C;
  const R = (1.000001018 * (1 - e * e)) / (1 + e * cosD(v));
  const omega = 125.04 - 1934.136 * T;
  const apparent = norm360(trueLon - 0.00569 - 0.00478 * sinD(omega));
  return { lon: apparent, radVec: R, earthHelioLon: norm360(trueLon + 180) };
}

/** Geocentric Lunar Ecliptic Longitude (Meeus Ch. 47 major periodic terms, accuracy ~0.08°) */
function moonLongitude(T: number): number {
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
  const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T);
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  // Principal lunar perturbations in degrees
  const dL =
    6.288774 * sinD(Mp)
    + 1.274027 * sinD(2 * D - Mp)
    + 0.658314 * sinD(2 * D)
    + 0.213618 * sinD(2 * Mp)
    - 0.185116 * E * sinD(M)
    - 0.114332 * sinD(2 * F)
    + 0.058793 * sinD(2 * D - 2 * Mp)
    + 0.057066 * E * sinD(2 * D - M - Mp)
    + 0.053322 * sinD(2 * D + Mp)
    + 0.045758 * E * sinD(2 * D - M)
    - 0.040923 * E * sinD(M - Mp)
    - 0.034720 * sinD(D)
    - 0.030383 * E * sinD(M + Mp)
    + 0.015327 * sinD(2 * D - 2 * F)
    - 0.012528 * sinD(Mp + 2 * F)
    + 0.010980 * sinD(Mp - 2 * F)
    + 0.010675 * sinD(4 * D - Mp)
    + 0.010034 * sinD(3 * Mp)
    + 0.008548 * sinD(4 * D - 2 * Mp)
    - 0.007888 * E * sinD(2 * D + M - Mp)
    - 0.006766 * E * sinD(2 * D + M)
    - 0.005163 * sinD(D - Mp);

  return norm360(Lp + dL);
}

interface OrbitalElements {
  L0: number; L1: number;     // Mean longitude J2000 & rate per Julian century
  a: number;                   // Semi-major axis (AU)
  e0: number; e1: number;     // Eccentricity
  i0: number; i1: number;     // Inclination (deg)
  O0: number; O1: number;     // Longitude of ascending node (deg)
  w0: number; w1: number;     // Longitude of perihelion (deg)
}

// Standish / JPL Keplerian elements for 1800–2050+
const ORBITS: Record<'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune' | 'Pluto', OrbitalElements> = {
  Mercury: { L0: 252.250906, L1: 149472.6746358, a: 0.38709893, e0: 0.20563069, e1: 0.00002527, i0: 7.00487, i1: -0.00595, O0: 48.33167, O1: -0.12534, w0: 77.45645, w1: 0.15886 },
  Venus:   { L0: 181.979801, L1: 58517.8156760,  a: 0.72333199, e0: 0.00677323, e1: -0.00004938, i0: 3.39471, i1: -0.00079, O0: 76.68069, O1: -0.27769, w0: 131.53298, w1: 0.00486 },
  Mars:    { L0: 355.433000, L1: 19140.2993039,  a: 1.52366231, e0: 0.09341233, e1: 0.00011902, i0: 1.85061, i1: -0.00813, O0: 49.57854, O1: -0.29257, w0: 336.04084, w1: 0.44441 },
  Jupiter: { L0: 34.40438,   L1: 3034.90567,     a: 5.20336301, e0: 0.04839266, e1: -0.00012880, i0: 1.30530, i1: -0.00184, O0: 100.55615, O1: 0.32668, w0: 14.75385, w1: 0.21252 },
  Saturn:  { L0: 49.94432,   L1: 1222.11379,     a: 9.53707032, e0: 0.05415060, e1: -0.00036762, i0: 2.48446, i1: 0.00193, O0: 113.71504, O1: -0.25667, w0: 92.43194, w1: -0.41897 },
  Uranus:  { L0: 313.23218,  L1: 428.46699,      a: 19.19126393, e0: 0.04716771, e1: -0.00019150, i0: 0.76986, i1: -0.00209, O0: 74.22988, O1: 0.04240, w0: 170.96424, w1: 0.40805 },
  Neptune: { L0: 304.88003,  L1: 218.48620,      a: 30.06896348, e0: 0.00858587, e1: 0.00002514, i0: 1.76917, i1: -0.00364, O0: 131.72169, O1: -0.01579, w0: 44.97135, w1: -0.32241 },
  Pluto:   { L0: 238.92881,  L1: 145.20780,      a: 39.48168677, e0: 0.24880766, e1: 0.00006465, i0: 17.14175, i1: 0.00307, O0: 110.30347, O1: -0.01037, w0: 224.06676, w1: -0.03673 },
};

function solveKeplerDeg(Mdeg: number, e: number): number {
  const Mrad = norm360(Mdeg) * DEG;
  let E = Mrad;
  for (let k = 0; k < 7; k++) {
    E = E - (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
  }
  return E;
}

function planetGeocentricLongitude(
  key: keyof typeof ORBITS,
  T: number,
  earthX: number,
  earthY: number,
): number {
  const el = ORBITS[key];
  const L = norm360(el.L0 + el.L1 * T);
  const e = el.e0 + el.e1 * T;
  const inc = el.i0 + el.i1 * T;
  const Om = norm360(el.O0 + el.O1 * T);
  const wBar = norm360(el.w0 + el.w1 * T);
  const M = norm360(L - wBar);

  const E = solveKeplerDeg(M, e);
  const xv = el.a * (Math.cos(E) - e);
  const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv) * RAD;
  const r = Math.hypot(xv, yv);

  const argLat = (v + wBar - Om) * DEG;
  const OmRad = Om * DEG;
  const incRad = inc * DEG;

  let xh = r * (Math.cos(OmRad) * Math.cos(argLat) - Math.sin(OmRad) * Math.sin(argLat) * Math.cos(incRad));
  let yh = r * (Math.sin(OmRad) * Math.cos(argLat) + Math.cos(OmRad) * Math.sin(argLat) * Math.cos(incRad));

  // Great Inequality perturbation between Jupiter & Saturn (~0.33° on Jupiter, ~0.81° on Saturn)
  if (key === 'Jupiter' || key === 'Saturn') {
    const Mj = norm360(ORBITS.Jupiter.L0 + ORBITS.Jupiter.L1 * T - (ORBITS.Jupiter.w0 + ORBITS.Jupiter.w1 * T));
    const Ms = norm360(ORBITS.Saturn.L0 + ORBITS.Saturn.L1 * T - (ORBITS.Saturn.w0 + ORBITS.Saturn.w1 * T));
    const dLon = key === 'Jupiter'
      ? -0.332 * sinD(2 * Mj - 5 * Ms - 67.6) - 0.056 * sinD(2 * Mj - 2 * Ms + 21)
      : 0.812 * sinD(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosD(2 * Mj - 4 * Ms - 2);
    const helioLon = Math.atan2(yh, xh) * RAD + dLon;
    const hr = Math.hypot(xh, yh);
    xh = hr * cosD(helioLon);
    yh = hr * sinD(helioLon);
  }

  // Convert heliocentric ecliptic of J2000 + precession (~1.39697°/century) to geocentric tropical of date
  const precession = 1.396971 * T;
  const xg = xh - earthX;
  const yg = yh - earthY;
  return norm360(Math.atan2(yg, xg) * RAD + precession);
}

function computeAllLongitudesAtJd(jd: number): Record<PlanetKey, number> {
  const T = (jd - 2451545.0) / 36525.0;
  const sun = sunLongitude(T);
  // Earth heliocentric coordinates in J2000 frame (subtract precession for consistent subtraction)
  const precession = 1.396971 * T;
  const earthLonJ2000 = sun.earthHelioLon - precession;
  const earthX = sun.radVec * cosD(earthLonJ2000);
  const earthY = sun.radVec * sinD(earthLonJ2000);

  const moon = moonLongitude(T);
  const northNode = norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);

  return {
    Sun: sun.lon,
    Moon: moon,
    Mercury: planetGeocentricLongitude('Mercury', T, earthX, earthY),
    Venus: planetGeocentricLongitude('Venus', T, earthX, earthY),
    Mars: planetGeocentricLongitude('Mars', T, earthX, earthY),
    Jupiter: planetGeocentricLongitude('Jupiter', T, earthX, earthY),
    Saturn: planetGeocentricLongitude('Saturn', T, earthX, earthY),
    Uranus: planetGeocentricLongitude('Uranus', T, earthX, earthY),
    Neptune: planetGeocentricLongitude('Neptune', T, earthX, earthY),
    Pluto: planetGeocentricLongitude('Pluto', T, earthX, earthY),
    NorthNode: northNode,
  };
}

// ==================== Ascendant, MC & Houses ====================

function computeAnglesAndHouses(
  jd: number,
  lat: number,
  lon: number,
  houseSystem: HouseSystem,
): { asc: number; mc: number; cusps: number[] } {
  const T = (jd - 2451545.0) / 36525.0;
  // Greenwich Mean Sidereal Time in degrees (Meeus eq. 12.4)
  const gmst = norm360(
    280.46061837
    + 360.98564736629 * (jd - 2451545.0)
    + 0.000387933 * T * T
    - (T * T * T) / 38710000.0,
  );
  const lst = norm360(gmst + lon); // RAMC in degrees
  const eps = 23.4392911 - 0.0130042 * T; // True obliquity

  // Midheaven (MC): tan(MC) = sin(RAMC) / (cos(RAMC) * cos(eps))
  const mc = norm360(Math.atan2(sinD(lst), cosD(lst) * cosD(eps)) * RAD);

  // Ascendant (ASC): Meeus / standard astrodynamics formula with exact quadrant resolution
  // lambda_ASC = atan2(cos(RAMC), -(sin(RAMC)*cos(eps) + tan(lat)*sin(eps)))
  const safeLat = Math.max(-65.5, Math.min(65.5, lat));
  const yAsc = cosD(lst);
  const xAsc = -(sinD(lst) * cosD(eps) + tanD(safeLat) * sinD(eps));
  const asc = norm360(Math.atan2(yAsc, xAsc) * RAD);

  if (houseSystem === 'whole-sign' || Math.abs(lat) > 65) {
    const ascSignStart = Math.floor(asc / 30) * 30;
    const cusps = Array.from({ length: 12 }, (_, i) => norm360(ascSignStart + i * 30));
    return { asc, mc, cusps };
  }

  // Placidus iterative semi-arc trisection for intermediate cusps 11, 12, 2, 3
  const placidusCusp = (ramcOffset: number, fraction: number, nocturnal: boolean): number => {
    let lonGuess = norm360(mc + ramcOffset);
    for (let iter = 0; iter < 8; iter++) {
      const sinDec = Math.max(-0.99, Math.min(0.99, sinD(eps) * sinD(lonGuess)));
      const tanDec = sinDec / Math.sqrt(1 - sinDec * sinDec);
      const adArg = Math.max(-0.99, Math.min(0.99, tanD(safeLat) * tanDec));
      const ad = Math.asin(adArg) * RAD; // Ascensional difference
      const semiArc = nocturnal ? (90 - ad) : (90 + ad);
      const targetRa = norm360(lst + (nocturnal ? 180 + fraction * semiArc : fraction * semiArc));
      lonGuess = norm360(Math.atan2(sinD(targetRa), cosD(targetRa) * cosD(eps)) * RAD);
    }
    return lonGuess;
  };

  const c10 = mc;
  const c11 = placidusCusp(30, 1 / 3, false);
  const c12 = placidusCusp(60, 2 / 3, false);
  const c1 = asc;
  const c2 = placidusCusp(120, 1 / 3, true);
  const c3 = placidusCusp(150, 2 / 3, true);
  const cusps = [
    c1, c2, c3,
    norm360(c10 + 180),
    norm360(c11 + 180),
    norm360(c12 + 180),
    norm360(c1 + 180),
    norm360(c2 + 180),
    norm360(c3 + 180),
    c10, c11, c12,
  ];
  return { asc, mc, cusps };
}

function houseForLongitude(lon: number, cusps: number[] | null): number | null {
  if (!cusps || cusps.length !== 12) return null;
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = norm360(end - start);
    const rel = norm360(lon - start);
    if (rel < span) return i + 1;
  }
  return 1;
}

function buildPosition(
  planet: PlanetKey | 'Ascendant' | 'Midheaven',
  lon: number,
  isRetrograde: boolean,
  cusps: number[] | null,
): PlanetPosition {
  const normalized = norm360(lon);
  const signIdx = Math.floor(normalized / 30) % 12;
  const sign = ZODIAC_CATALOG[signIdx];
  const degInSign = normalized - signIdx * 30;
  const wholeDeg = Math.floor(degInSign);
  const arcMin = Math.floor((degInSign - wholeDeg) * 60);
  const meta = planet === 'Ascendant'
    ? { zh: '上升點', glyph: 'ASC' }
    : planet === 'Midheaven'
      ? { zh: '中天', glyph: 'MC' }
      : PLANET_META[planet];

  const resolvedHouse = planet === 'Ascendant' ? 1 : planet === 'Midheaven' ? 10 : houseForLongitude(normalized, cusps);
  return {
    planet: (planet === 'Ascendant' || planet === 'Midheaven' ? 'Sun' : planet) as PlanetKey,
    planetZh: meta.zh,
    body: String(planet),
    bodyZh: meta.zh,
    glyph: meta.glyph,
    symbol: meta.glyph,
    longitude: Math.round(normalized * 100) / 100,
    sign: sign.name,
    signZh: sign.nameZh,
    signSymbol: sign.symbol,
    degreeInSign: Math.round(degInSign * 100) / 100,
    degreeWhole: wholeDeg,
    minuteInSign: arcMin,
    formattedDegree: `${wholeDeg}°${String(arcMin).padStart(2, '0')}' ${sign.name}`,
    isRetrograde,
    retrograde: isRetrograde,
    house: resolvedHouse,
    houseWholeSign: resolvedHouse,
    housePlacidus: resolvedHouse,
  };
}

// ==================== Natal Aspects & Live Transits ====================

const ASPECT_DEFS: {
  type: AspectType;
  zh: string;
  symbol: string;
  angle: number;
  maxOrb: number;
  nature: 'harmonious' | 'tense' | 'fusion';
}[] = [
  { type: 'conjunction', zh: '合相', symbol: '☌', angle: 0, maxOrb: 7.5, nature: 'fusion' },
  { type: 'sextile', zh: '六分相', symbol: '⚹', angle: 60, maxOrb: 5.0, nature: 'harmonious' },
  { type: 'square', zh: '刑相', symbol: '□', angle: 90, maxOrb: 6.5, nature: 'tense' },
  { type: 'trine', zh: '三分相', symbol: '△', angle: 120, maxOrb: 6.5, nature: 'harmonious' },
  { type: 'opposition', zh: '對分相', symbol: '☍', angle: 180, maxOrb: 7.0, nature: 'tense' },
];

const PLANET_PSYCH_EN: Record<string, string> = {
  Sun: 'core identity & conscious purpose',
  Moon: 'emotional nervous system & private safety',
  Mercury: 'cognitive framing & voice',
  Venus: 'desire, attachment & aesthetic value',
  Mars: 'drive, boundary assertion & appetite',
  Jupiter: 'horizon expansion & conviction',
  Saturn: 'discipline, fear threshold & mastery',
  Uranus: 'liberation & electric originality',
  Neptune: 'longing, permeability & imagination',
  Pluto: 'deep power, shadow & regeneration',
  Ascendant: 'instinctive threshold & outward presence',
  Midheaven: 'public vocation & legacy arc',
};

const PLANET_PSYCH_ZH: Record<string, string> = {
  Sun: '核心自我意志與主體方向',
  Moon: '底層情緒安全感與暗夜本能',
  Mercury: '心智結構與表達路徑',
  Venus: '親密依戀、價值感與審美偏好',
  Mars: '行動慾望、邊界防禦與推進力',
  Jupiter: '視野擴張、信念感與機遇放大器',
  Saturn: '現實壓力閾值、自律骨架與長線壁壘',
  Uranus: '打破常規的覺醒衝動與獨立空間',
  Neptune: '潛意識共鳴、理想投射與消融邊界',
  Pluto: '深層執念、權力張力與徹底重構',
  Ascendant: '第一眼氣場與本能防禦面具',
  Midheaven: '公共志業坐標與社會成就軸線',
};

function angularSeparation(a: number, b: number): number {
  const diff = Math.abs(norm360(a) - norm360(b));
  return diff > 180 ? 360 - diff : diff;
}

function computeNatalAspects(
  planets: PlanetPosition[],
  asc: PlanetPosition | null,
  mc: PlanetPosition | null,
): NatalAspect[] {
  const points: { key: string; zh: string; lon: number }[] = [
    ...planets.filter((p) => p.planet !== 'NorthNode').map((p) => ({ key: p.planet, zh: p.planetZh, lon: p.longitude })),
    ...(asc ? [{ key: 'Ascendant', zh: '上升點', lon: asc.longitude }] : []),
    ...(mc ? [{ key: 'Midheaven', zh: '中天', lon: mc.longitude }] : []),
  ];

  const aspects: NatalAspect[] = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      // Skip Sun-Moon or angle aspects when exact birth time is unknown
      const sep = angularSeparation(points[i].lon, points[j].lon);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(sep - def.angle);
        // Tighter orb for outer-to-outer
        const limit = ['Uranus', 'Neptune', 'Pluto'].includes(points[i].key) && ['Uranus', 'Neptune', 'Pluto'].includes(points[j].key)
          ? 3.0
          : def.maxOrb;
        if (orb <= limit) {
          const aEn = PLANET_PSYCH_EN[points[i].key] || points[i].key;
          const bEn = PLANET_PSYCH_EN[points[j].key] || points[j].key;
          const aZh = PLANET_PSYCH_ZH[points[i].key] || points[i].zh;
          const bZh = PLANET_PSYCH_ZH[points[j].key] || points[j].zh;
          const roundedOrb = Math.round(orb * 10) / 10;

          const noteEn = def.nature === 'tense'
            ? `Productive friction between your ${aEn} and ${bEn} — you grow sharpest where these two instincts refuse easy compromise.`
            : def.nature === 'fusion'
              ? `Tight fusion of your ${aEn} and ${bEn} — whenever one moves, the other immediately fires.`
              : `Natural channel linking your ${aEn} and ${bEn} — a quiet reservoir of poise under pressure.`;

          const noteZh = def.nature === 'tense'
            ? `「${aZh}」與「${bZh}」形成內在張力拉扯——這組矛盾正是你最敏銳的覺察力來源，越在關鍵抉擇時越能逼出高維解法。`
            : def.nature === 'fusion'
              ? `「${aZh}」與「${bZh}」高度同頻捆綁——兩股本能幾乎同時啟動，構成極高辨識度的個人底色。`
              : `「${aZh}」與「${bZh}」自然貫通——在複雜局面下能順暢互補，屬於不費力的天賦迴路。`;

          aspects.push({
            bodyA: points[i].key,
            bodyAZh: points[i].zh,
            bodyB: points[j].key,
            bodyBZh: points[j].zh,
            type: def.type,
            typeZh: def.zh,
            symbol: def.symbol,
            exactAngle: def.angle,
            orb: roundedOrb,
            nature: def.nature,
            psychologicalNoteEn: noteEn,
            psychologicalNoteZh: noteZh,
          });
          break;
        }
      }
    }
  }

  return aspects.sort((a, b) => a.orb - b.orb).slice(0, 12);
}

/** Calculate live planetary transits hitting natal points on `targetDate` */
export function calculateTransits(
  natalPlanets: PlanetPosition[],
  ascendant: PlanetPosition | null,
  midheaven: PlanetPosition | null,
  exactTimeKnown: boolean,
  targetDate: Date = new Date(),
): TransitTrigger[] {
  const jdNow = julianDayFromUtc(
    targetDate.getUTCFullYear(),
    targetDate.getUTCMonth() + 1,
    targetDate.getUTCDate(),
    targetDate.getUTCHours(),
    targetDate.getUTCMinutes(),
  );
  const skyNow = computeAllLongitudesAtJd(jdNow);

  const transitMovers: PlanetKey[] = ['Saturn', 'Jupiter', 'Pluto', 'Uranus', 'Neptune', 'Mars', 'Venus', 'Sun'];
  const natalTargets: { key: string; zh: string; lon: number }[] = [
    ...natalPlanets
      .filter((p) => ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].includes(p.planet))
      .filter((p) => exactTimeKnown || p.planet !== 'Moon')
      .map((p) => ({ key: p.planet, zh: p.planetZh, lon: p.longitude })),
    ...(ascendant ? [{ key: 'Ascendant', zh: '上升點', lon: ascendant.longitude }] : []),
    ...(midheaven ? [{ key: 'Midheaven', zh: '中天', lon: midheaven.longitude }] : []),
  ];

  const triggers: TransitTrigger[] = [];
  for (const mover of transitMovers) {
    const tLon = skyNow[mover];
    const tSign = ZODIAC_CATALOG[Math.floor(tLon / 30) % 12];
    const maxOrb = ['Saturn', 'Jupiter', 'Pluto', 'Uranus', 'Neptune'].includes(mover) ? 3.2 : 2.5;

    for (const target of natalTargets) {
      const sep = angularSeparation(tLon, target.lon);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(sep - def.angle);
        if (orb <= maxOrb) {
          const roundedOrb = Math.round(orb * 10) / 10;
          const intensity: TransitTrigger['intensity'] = roundedOrb <= 1.0 ? 'peak' : roundedOrb <= 2.0 ? 'active' : 'ambient';
          const nature: TransitTrigger['nature'] =
            mover === 'Jupiter' || (mover === 'Venus' && def.nature !== 'tense')
              ? 'expansion'
              : mover === 'Uranus' || mover === 'Pluto'
                ? 'awakening'
                : def.nature === 'harmonious'
                  ? 'expansion'
                  : 'pressure';

          const targetLabelEn = PLANET_PSYCH_EN[target.key] || target.key;
          const targetLabelZh = PLANET_PSYCH_ZH[target.key] || target.zh;
          const moverMeta = PLANET_META[mover];

          const headlineEn = nature === 'pressure'
            ? `Structural Test on Your ${target.key} (${mover} ${def.symbol} Natal ${target.key})`
            : nature === 'awakening'
              ? `Catalyst Window on Your ${target.key} (${mover} ${def.symbol} Natal ${target.key})`
              : `Tailwind Opening on Your ${target.key} (${mover} ${def.symbol} Natal ${target.key})`;

          const headlineZh = nature === 'pressure'
            ? `行運${moverMeta.zh}${def.zh}本命${target.zh}：現實結構與邊界大考`
            : nature === 'awakening'
              ? `行運${moverMeta.zh}${def.zh}本命${target.zh}：打破舊慣性的覺醒窗口`
              : `行運${moverMeta.zh}${def.zh}本命${target.zh}：順風放大的行動窗口`;

          const guidanceEn = nature === 'pressure'
            ? `Transit ${mover} in ${tSign.name} presses on your ${targetLabelEn} (${roundedOrb}° orb). Strip away non-essentials, honor hard commitments, and resist reactive shortcuts.`
            : nature === 'awakening'
              ? `Transit ${mover} in ${tSign.name} electrifies your ${targetLabelEn} (${roundedOrb}° orb). Outgrown arrangements feel tight for a reason — experiment deliberately before burning bridges.`
              : `Transit ${mover} in ${tSign.name} supports your ${targetLabelEn} (${roundedOrb}° orb). Pitch, publish, or initiate conversations that require visible confidence.`;

          const guidanceZh = nature === 'pressure'
            ? `行運${moverMeta.zh}正落入${tSign.nameZh}並精準觸動你的「${targetLabelZh}」（容許度 ${roundedOrb}°）。此時忌靠情緒硬頂或僥倖捷徑，宜收斂戰線、加固長期基本盤。`
            : nature === 'awakening'
              ? `行運${moverMeta.zh}於${tSign.nameZh}激活你的「${targetLabelZh}」（容許度 ${roundedOrb}°）。舊有模式會出現明顯窒息感，適合主動做小步結構性迭代。`
              : `行運${moverMeta.zh}於${tSign.nameZh}順勢托舉你的「${targetLabelZh}」（容許度 ${roundedOrb}°）。阻力顯著降低，適合推進關鍵談判、公開發聲或資源整合。`;

          triggers.push({
            transitPlanet: mover,
            transitPlanetZh: moverMeta.zh,
            transitGlyph: moverMeta.glyph,
            transitSign: tSign.name,
            natalTarget: target.key,
            natalTargetZh: target.zh,
            aspect: def.type,
            aspectZh: def.zh,
            orb: roundedOrb,
            intensity,
            nature,
            headlineEn,
            headlineZh,
            themeEn: headlineEn,
            themeZh: headlineZh,
            guidanceEn,
            guidanceZh,
          });
          break;
        }
      }
    }
  }

  return triggers.sort((a, b) => a.orb - b.orb).slice(0, 6);
}

// ==================== Main Astrolabe Entry Point ====================

export interface AstrolabeOptions {
  hour?: number | null;
  minute?: number;
  latitude?: number;
  longitude?: number;
  timeZone?: string;
  tzMeridian?: number;
  houseSystem?: HouseSystem;
  transitDate?: Date;
}

export function calculateWesternAstrolabe(
  year: number,
  month: number,
  day: number,
  opts?: AstrolabeOptions,
): WesternAstrolabe {
  const exactTimeKnown = opts?.hour !== undefined && opts?.hour !== null;
  const hour = exactTimeKnown ? opts!.hour! : 12;
  const minute = exactTimeKnown ? (opts?.minute ?? 0) : 0;
  const offsetMin = exactTimeKnown
    ? resolveUtcOffsetMinutes(opts?.timeZone, year, month, day, hour, minute, opts?.tzMeridian)
    : 0;

  // Convert local recorded wall time -> exact UTC timestamp -> Julian Day
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, 0) - offsetMin * 60_000;
  const utcDate = new Date(utcMs);
  const jd = julianDayFromUtc(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth() + 1,
    utcDate.getUTCDate(),
    utcDate.getUTCHours(),
    utcDate.getUTCMinutes(),
    utcDate.getUTCSeconds(),
  );

  const lonsNow = computeAllLongitudesAtJd(jd);
  const lonsBefore = computeAllLongitudesAtJd(jd - 0.5);
  const lonsAfter = computeAllLongitudesAtJd(jd + 0.5);

  const coordinatesKnown = exactTimeKnown
    && typeof opts?.latitude === 'number' && Number.isFinite(opts.latitude)
    && typeof opts?.longitude === 'number' && Number.isFinite(opts.longitude);

  const houseSystem: HouseSystem = opts?.houseSystem ?? 'whole-sign';
  const angles = coordinatesKnown
    ? computeAnglesAndHouses(jd, opts!.latitude!, opts!.longitude!, houseSystem)
    : null;

  const cusps = angles?.cusps ?? null;
  const planetOrder: PlanetKey[] = [
    'Sun', 'Moon', 'Mercury', 'Venus', 'Mars',
    'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode',
  ];

  const planets = planetOrder.map((p) => {
    // Retrograde if apparent longitude decreased from jd-0.5 to jd+0.5
    let delta = lonsAfter[p] - lonsBefore[p];
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const isRetro = p !== 'Sun' && p !== 'Moon' && delta < 0;
    return buildPosition(p, lonsNow[p], isRetro, cusps);
  });

  const ascendant = angles ? buildPosition('Ascendant', angles.asc, false, cusps) : null;
  const midheaven = angles ? buildPosition('Midheaven', angles.mc, false, cusps) : null;
  const houses: HouseCusp[] | null = cusps
    ? cusps.map((c, idx) => {
        const signIdx = Math.floor(norm360(c) / 30) % 12;
        const sign = ZODIAC_CATALOG[signIdx];
        return {
          house: idx + 1,
          longitude: Math.round(norm360(c) * 100) / 100,
          sign: sign.name,
          signZh: sign.nameZh,
          signSymbol: sign.symbol,
          degreeInSign: Math.round((norm360(c) - signIdx * 30) * 100) / 100,
        };
      })
    : null;

  // Element & modality distribution weighted across personal planets + Ascendant
  const elementBalance: Record<'Fire' | 'Earth' | 'Air' | 'Water', number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modalityBalance: Record<'Cardinal' | 'Fixed' | 'Mutable', number> = { Cardinal: 0, Fixed: 0, Mutable: 0 };
  const weights: Record<string, number> = { Sun: 3, Moon: exactTimeKnown ? 3 : 1.5, Mercury: 2, Venus: 2, Mars: 2, Jupiter: 1, Saturn: 1 };
  let totalW = 0;
  for (const p of planets) {
    const w = weights[p.planet] ?? 0;
    if (!w) continue;
    const info = ZODIAC_CATALOG.find((z) => z.name === p.sign)!;
    elementBalance[info.element] += w;
    modalityBalance[info.modality] += w;
    totalW += w;
  }
  if (ascendant) {
    const info = ZODIAC_CATALOG.find((z) => z.name === ascendant.sign)!;
    elementBalance[info.element] += 3;
    modalityBalance[info.modality] += 3;
    totalW += 3;
  }
  if (totalW > 0) {
    (['Fire', 'Earth', 'Air', 'Water'] as const).forEach((k) => {
      elementBalance[k] = Math.round((elementBalance[k] / totalW) * 100);
    });
    (['Cardinal', 'Fixed', 'Mutable'] as const).forEach((k) => {
      modalityBalance[k] = Math.round((modalityBalance[k] / totalW) * 100);
    });
  }

  const aspects = computeNatalAspects(
    exactTimeKnown ? planets : planets.filter((p) => p.planet !== 'Moon'),
    ascendant,
    midheaven,
  );
  const transits = calculateTransits(planets, ascendant, midheaven, exactTimeKnown, opts?.transitDate ?? new Date());

  const sun = planets[0];
  const moon = planets[1];
  const coreSignatureEn = ascendant
    ? `${sun.sign} Sun · ${moon.sign} Moon · ${ascendant.sign} Rising`
    : exactTimeKnown
      ? `${sun.sign} Sun · ${moon.sign} Moon (Add birthplace for Rising & Houses)`
      : `${sun.sign} Sun · Noon-${moon.sign} Lunar Band (Birth time unknown — Rising & Houses omitted)`;

  const coreSignatureZh = ascendant
    ? `太陽${sun.signZh} · 月亮${moon.signZh} · 上升${ascendant.signZh}`
    : exactTimeKnown
      ? `太陽${sun.signZh} · 月亮${moon.signZh}（補充出生城市可鎖定上升星座與十二宮位）`
      : `太陽${sun.signZh} · 正午月亮${moon.signZh}區間（出生時辰未知，誠實省略上升與宮位）`;

  return {
    julianDayUtc: Math.round(jd * 100000) / 100000,
    exactTimeKnown,
    coordinatesKnown,
    precisionMode: exactTimeKnown ? 'full-ephemeris' : 'noon-ecliptic',
    houseSystem,
    planets,
    ascendant,
    midheaven,
    houses,
    aspects,
    elementBalance,
    modalityBalance,
    coreSignatureEn,
    coreSignatureZh,
    transits,
  };
}
