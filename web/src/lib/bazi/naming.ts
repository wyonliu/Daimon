/**
 * Daimon Naming Engine — 八字起名 / BaZi-Driven Given-Name Generation
 *
 * Unlike the templated "五格三才查表" apps, this is driven by the child's actual
 * 喜用神 (favorable elements) computed from their birth chart. Each candidate name
 * is chosen to supplement the element the chart most needs, then filtered for
 * meaning, readability and gender fit, and returned with a clear explanation.
 *
 * The character library below is curated: every character has an unambiguous
 * Five-Element attribution (by radical / established convention) and an
 * auspicious, common given-name meaning. This is the engine's defensible core —
 * a GPT wrapper cannot reliably tie a name to a correctly-computed 喜用神.
 */

import { BaziResult } from './calculator';
import { NAME_CHARS, NameChar, Element } from './name-chars';
import { computeWuGe, wugeSummary } from './wuge';
import { BRANCH_ELEMENT, ELEMENTS_EN } from './constants';

export type { Element, NameChar };
export { NAME_CHARS };

const ELEMENT_CN: Record<Element, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

// ==================== Types ====================

export interface NameCandidate {
  given: string;        // 名 (1-2 chars)
  full: string;         // 姓+名 (if surname provided)
  pinyin: string;       // pinyin of given name
  elements: Element[];  // element of each given char
  elementsCn: string;   // e.g. "水·木"
  meaning: string;      // combined meaning (Chinese)
  meaningEn: string;
  score: number;        // 0-100
  rationale: string;    // why this name suits the chart (Chinese)
  /** 三才五格参考行（姓氏笔画已知时才有；不参与评分） */
  wugeNote?: string;
  /** 早运联动说明（大运已补足首喜用时给出） */
  luckNote?: string;
}

export interface NamingOptions {
  surname?: string;
  gender?: 'male' | 'female';
  count?: number;        // how many candidates (default 8)
  length?: 1 | 2 | 0;    // 0 = mix of 1 and 2 (default)
}

// ==================== Generation ====================

export function generateNames(bazi: BaziResult, opts: NamingOptions = {}): NameCandidate[] {
  const count = opts.count ?? 8;
  const gender = opts.gender;
  const surname = opts.surname ?? '';

  // 喜用神 — the elements the chart most needs.
  let favorable = (bazi.favorableElements as Element[]).filter(Boolean);
  if (favorable.length === 0) {
    // fallback: supplement the weakest (lowest-percentage) elements
    favorable = [...bazi.fiveElements].sort((a, b) => a.percentage - b.percentage)
      .slice(0, 2).map(e => e.elementEn as Element);
  }
  const primary = favorable[0];
  const secondary = favorable[1];

  // 大运联动（早运已补喜用）：若首两柱大运已行首喜用之地，名字的补益
  // 重心可向次喜用倾斜——经典做法"运补不如名补，名运相济"。
  const earlyLuckEls = new Set<string>();
  for (const d of (bazi.daYun || []).slice(0, 2)) {
    if (!d.ganZhi) continue;
    if (d.elementEn) earlyLuckEls.add(d.elementEn);
    const bEl = ELEMENTS_EN[BRANCH_ELEMENT[d.branch]];
    if (bEl) earlyLuckEls.add(bEl);
  }
  const primaryCoveredByLuck = earlyLuckEls.has(primary);
  const luckNote = primaryCoveredByLuck && secondary
    ? `早运已行${ELEMENT_CN[primary]}之地，故兼取${ELEMENT_CN[secondary]}相济`
    : undefined;

  const genderOk = (ch: NameChar) =>
    !gender ? true : gender === 'female' ? ch.g !== 'm' : ch.g !== 'f';

  const poolFor = (el: Element) => NAME_CHARS.filter(ch => ch.el === el && genderOk(ch));

  const primaryPool = poolFor(primary);
  const secondaryPool = secondary ? poolFor(secondary) : [];

  const candidates: NameCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (chars: NameChar[]) => {
    const given = chars.map(c => c.c).join('');
    if (seen.has(given)) return;
    if (chars.length === 2 && chars[0].c === chars[1].c) return;
    seen.add(given);

    const elements = chars.map(c => c.el);
    const favCount = elements.filter(e => favorable.includes(e)).length;
    const hasPrimary = elements.includes(primary);

    // readability: penalise identical pinyin initials / identical pinyin
    let read = 0;
    if (chars.length === 2) {
      if (chars[0].py === chars[1].py) read -= 12;
      if (initial(chars[0].py) === initial(chars[1].py)) read -= 6;
    }

    const score = clamp(
      52 +
      (hasPrimary ? 26 : 0) +
      (favCount === chars.length ? 14 : favCount === 1 && chars.length === 2 ? 6 : 0) +
      (primaryCoveredByLuck && secondary && elements.includes(secondary) ? 6 : 0) +
      read +
      4 // baseline meaning quality (library is curated)
    );

    const elementsCn = elements.map(e => ELEMENT_CN[e]).join('·');
    const meaning = chars.map(c => `${c.c}=${c.mean}`).join('；');
    const meaningEn = chars.map(c => c.meanEn).join(' · ');
    const suppCn = ELEMENT_CN[primary];
    const rationale = `补${suppCn}（喜用神）：${chars.filter(c => c.el === primary).map(c => c.c).join('') || given}。${meaning}。`;

    // 三才五格参考层：仅展示、不参与评分（流派参考，非子平古典）
    let wugeNote: string | undefined;
    if (surname) {
      const w = computeWuGe(surname, given);
      if (w) wugeNote = `五格参考：${wugeSummary(w)}。${w.sancaiNote}。`;
    }

    candidates.push({
      given,
      full: surname + given,
      pinyin: chars.map(c => c.py).join(' '),
      elements,
      elementsCn,
      meaning,
      meaningEn,
      score,
      rationale,
      ...(wugeNote ? { wugeNote } : {}),
      ...(luckNote ? { luckNote } : {}),
    });
  };

  const wantLen = opts.length ?? 0;

  // Two-character names: primary+primary, primary+secondary, secondary+primary
  if (wantLen !== 1) {
    for (const a of primaryPool) {
      for (const b of primaryPool) {
        if (a.c !== b.c) pushCandidate([a, b]);
      }
      for (const b of secondaryPool) {
        pushCandidate([a, b]);
        pushCandidate([b, a]);
      }
    }
  }
  // Single-character names
  if (wantLen !== 2) {
    for (const a of primaryPool) pushCandidate([a]);
    for (const a of secondaryPool) pushCandidate([a]);
  }

  candidates.sort((a, b) => b.score - a.score);

  // Diversity pass: avoid returning many names that share the same leading
  // character (e.g. all "坤X"). Cap each leading char to 2 in the top results,
  // preserving score order otherwise.
  const picked: NameCandidate[] = [];
  const overflow: NameCandidate[] = [];
  const leadCount: Record<string, number> = {};
  for (const c of candidates) {
    const lead = c.given[0];
    if ((leadCount[lead] || 0) < 2) {
      picked.push(c);
      leadCount[lead] = (leadCount[lead] || 0) + 1;
    } else {
      overflow.push(c);
    }
    if (picked.length >= count) break;
  }
  for (const c of overflow) {
    if (picked.length >= count) break;
    picked.push(c);
  }
  return picked.slice(0, count);
}

/** Text export for the AI naming report. */
export function namingToText(bazi: BaziResult, candidates: NameCandidate[], opts: NamingOptions): string {
  const lines: string[] = [];
  lines.push('=== 八字起名 · BaZi Given-Name Candidates ===');
  lines.push(`Surname: ${opts.surname || '（未填）'} | Gender: ${opts.gender ?? 'unspecified'}`);
  lines.push(`Day Master: ${bazi.dayMaster.stem} (${bazi.dayMaster.elementEn}) — ${bazi.dayMasterStrength}`);
  lines.push(`喜用神 Favorable elements: ${bazi.favorableElements.join(', ') || '(supplement weakest)'}`);
  lines.push(`五行分布: ${bazi.fiveElements.map(e => `${e.element}${e.percentage}%`).join(' ')}`);
  lines.push('');
  candidates.forEach((c, i) => {
    lines.push(`#${i + 1} ${c.full || c.given} (${c.pinyin}) — ${c.elementsCn} — score ${c.score}`);
    lines.push(`   ${c.rationale}`);
    if (c.luckNote) lines.push(`   早运: ${c.luckNote}`);
    if (c.wugeNote) lines.push(`   ${c.wugeNote}`);
  });
  return lines.join('\n');
}

// ==================== Helpers ====================

function initial(py: string): string {
  const m = py.match(/^[a-z]+/i);
  if (!m) return py[0] || '';
  // group common initials
  return m[0].slice(0, 2);
}

function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}
