/**
 * Daimon Western Astrology Adapter — Backed by Astronomical Ephemeris (`ephemeris.ts`)
 *
 * Replaces the legacy calendar-cutoff Sun & uniform-cycle Moon approximations with
 * real Meeus orbital mechanics, Ascendant/Midheaven spherical trigonometry,
 * Placidus / Whole Sign houses, Natal Aspects, and Live Planetary Transits.
 */

import {
  ZODIAC_CATALOG,
  ZodiacSignInfo,
  WesternAstrolabe,
  AstrolabeOptions,
  PlanetPosition,
  TransitTrigger,
  calculateWesternAstrolabe,
} from './ephemeris';

export type { WesternAstrolabe, AstrolabeOptions };

export interface ZodiacSign {
  name: string;
  nameZh: string;
  symbol: string;
  element: string;
  modality: string;
  rulingPlanet: string;
  dateRange: string;
  traits: string[];
  description: string;
  descriptionZh: string;
}

export interface ZodiacResult {
  sunSign: ZodiacSign;
  moonSign: ZodiacSign | null;
  risingSign: ZodiacSign | null;
  ascendant: PlanetPosition | null;
  element: string;
  modality: string;
  rulingPlanet: string;
  astrolabe: WesternAstrolabe;
  ephemeris: WesternAstrolabe;
  liveTransits: TransitTrigger[];
}

export const ZODIAC_SIGNS: ZodiacSign[] = ZODIAC_CATALOG.map((z) => ({
  name: z.name,
  nameZh: z.nameZh,
  symbol: z.symbol,
  element: z.element,
  modality: z.modality,
  rulingPlanet: z.rulingPlanet,
  dateRange: z.dateRange,
  traits: z.traits,
  description: z.description,
  descriptionZh: z.descriptionZh,
}));

function toSign(info: ZodiacSignInfo): ZodiacSign {
  return {
    name: info.name,
    nameZh: info.nameZh,
    symbol: info.symbol,
    element: info.element,
    modality: info.modality,
    rulingPlanet: info.rulingPlanet,
    dateRange: info.dateRange,
    traits: info.traits,
    description: info.description,
    descriptionZh: info.descriptionZh,
  };
}

export function getSunSign(month: number, day: number, year = 2000): ZodiacSign {
  const astro = calculateWesternAstrolabe(year, month, day);
  const sunName = astro.planets.find((p) => p.planet === 'Sun')?.sign || 'Aries';
  const found = ZODIAC_CATALOG.find((z) => z.name === sunName) || ZODIAC_CATALOG[0];
  return toSign(found);
}

export function getApproxMoonSign(year: number, month: number, day: number): ZodiacSign {
  const astro = calculateWesternAstrolabe(year, month, day);
  const moonName = astro.planets.find((p) => p.planet === 'Moon')?.sign || 'Aries';
  const found = ZODIAC_CATALOG.find((z) => z.name === moonName) || ZODIAC_CATALOG[0];
  return toSign(found);
}

export function calculateZodiac(
  year: number,
  month: number,
  day: number,
  opts?: AstrolabeOptions,
): ZodiacResult {
  const astrolabe = calculateWesternAstrolabe(year, month, day, opts);
  const sunPos = astrolabe.planets.find((p) => p.planet === 'Sun')!;
  const moonPos = astrolabe.planets.find((p) => p.planet === 'Moon')!;
  const sunInfo = ZODIAC_CATALOG.find((z) => z.name === sunPos.sign) || ZODIAC_CATALOG[0];
  const moonInfo = ZODIAC_CATALOG.find((z) => z.name === moonPos.sign) || null;
  const risingInfo = astrolabe.ascendant
    ? ZODIAC_CATALOG.find((z) => z.name === astrolabe.ascendant!.sign) || null
    : null;

  return {
    sunSign: toSign(sunInfo),
    moonSign: moonInfo ? toSign(moonInfo) : null,
    risingSign: risingInfo ? toSign(risingInfo) : null,
    ascendant: astrolabe.ascendant,
    element: sunInfo.element,
    modality: sunInfo.modality,
    rulingPlanet: sunInfo.rulingPlanet,
    astrolabe,
    ephemeris: astrolabe,
    liveTransits: astrolabe.transits,
  };
}

export function zodiacToText(result: ZodiacResult): string {
  const a = result.astrolabe;
  const lines: string[] = [];
  lines.push('=== Western Natal Astrolabe & Live Transits (西洋本命星盤與實時行運) ===');
  lines.push(`Signature: ${a.coreSignatureEn} (${a.coreSignatureZh})`);
  lines.push(`Julian Day (UTC): ${a.julianDayUtc} | Exact Birth Time: ${a.exactTimeKnown ? 'Yes' : 'Unknown (Noon Ephemeris)'} | House System: ${a.coordinatesKnown ? a.houseSystem : 'Omitted (Requires Birth Time + Coordinates)'}`);
  lines.push('');
  lines.push('Planetary Longitudes (行星精確黃經落座):');
  for (const p of a.planets) {
    if (!a.exactTimeKnown && p.planet === 'Moon') {
      lines.push(`  ${p.glyph} Moon (${p.planetZh}): ~${p.formattedDegree} (Noon midpoint; Moon moves ~13°/day so exact degree requires birth time)`);
      continue;
    }
    const retro = p.isRetrograde ? ' [Retrograde 逆行]' : '';
    const house = p.house ? ` · House ${p.house}` : '';
    lines.push(`  ${p.glyph} ${p.planet} (${p.planetZh}): ${p.formattedDegree}${house}${retro}`);
  }
  if (a.ascendant && a.midheaven) {
    lines.push(`  ASC Ascendant (上升點): ${a.ascendant.formattedDegree} · House 1`);
    lines.push(`  MC Midheaven (中天): ${a.midheaven.formattedDegree} · House 10`);
  }

  if (a.aspects.length > 0) {
    lines.push('');
    lines.push('Core Natal Aspects (核心本命相位):');
    for (const asp of a.aspects.slice(0, 8)) {
      lines.push(`  ${asp.bodyA} ${asp.symbol} ${asp.bodyB} (${asp.type} / ${asp.typeZh}, orb ${asp.orb}°) — ${asp.psychologicalNoteEn}`);
    }
  }

  if (a.transits.length > 0) {
    lines.push('');
    lines.push('Active Live Transits Today (當下實時行運引動):');
    for (const tr of a.transits) {
      lines.push(`  [${tr.intensity.toUpperCase()}] Transit ${tr.transitPlanet} in ${tr.transitSign} ${tr.aspect} Natal ${tr.natalTarget} (orb ${tr.orb}°) — ${tr.guidanceEn}`);
    }
  }

  return lines.join('\n');
}
