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

export type Element = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

export interface NameChar {
  c: string;          // character
  py: string;         // pinyin (with tone mark)
  el: Element;        // Five-Element attribution
  mean: string;       // 寓意 (Chinese)
  meanEn: string;     // meaning (English)
  g: 'm' | 'f' | 'n'; // leaning: male / female / neutral
}

const ELEMENT_CN: Record<Element, string> = { Wood: '木', Fire: '火', Earth: '土', Metal: '金', Water: '水' };

// ==================== Curated character library ====================

const NAME_CHARS: NameChar[] = [
  // 木 Wood — radicals 木/艹/竹, growth & integrity
  { c: '林', py: 'lín', el: 'Wood', mean: '林木繁盛，生机', meanEn: 'flourishing forest', g: 'n' },
  { c: '楷', py: 'kǎi', el: 'Wood', mean: '楷模，正直', meanEn: 'model of virtue', g: 'm' },
  { c: '桐', py: 'tóng', el: 'Wood', mean: '梧桐，高洁', meanEn: 'noble paulownia', g: 'n' },
  { c: '松', py: 'sōng', el: 'Wood', mean: '青松，坚韧长青', meanEn: 'evergreen resilience', g: 'm' },
  { c: '柏', py: 'bǎi', el: 'Wood', mean: '松柏，坚贞', meanEn: 'steadfast cypress', g: 'm' },
  { c: '楠', py: 'nán', el: 'Wood', mean: '楠木，珍贵稳重', meanEn: 'precious nanmu', g: 'n' },
  { c: '梓', py: 'zǐ', el: 'Wood', mean: '梓树，故里与成才', meanEn: 'homeland, growth', g: 'n' },
  { c: '榕', py: 'róng', el: 'Wood', mean: '榕荫，庇护', meanEn: 'sheltering banyan', g: 'n' },
  { c: '茂', py: 'mào', el: 'Wood', mean: '茂盛，兴旺', meanEn: 'lush, thriving', g: 'm' },
  { c: '芷', py: 'zhǐ', el: 'Wood', mean: '香芷，幽雅', meanEn: 'fragrant elegance', g: 'f' },
  { c: '萱', py: 'xuān', el: 'Wood', mean: '萱草，忘忧', meanEn: 'daylily, joy', g: 'f' },
  { c: '蕙', py: 'huì', el: 'Wood', mean: '蕙兰，贤淑', meanEn: 'orchid grace', g: 'f' },
  { c: '芸', py: 'yún', el: 'Wood', mean: '芸香，勤勉', meanEn: 'diligent fragrance', g: 'f' },
  { c: '竹', py: 'zhú', el: 'Wood', mean: '竹节，气节', meanEn: 'bamboo integrity', g: 'n' },
  { c: '柯', py: 'kē', el: 'Wood', mean: '枝柯，法度', meanEn: 'branch, principle', g: 'm' },

  // 火 Fire — radicals 火/日, brightness & warmth
  { c: '煜', py: 'yù', el: 'Fire', mean: '光耀，照人', meanEn: 'luminous', g: 'n' },
  { c: '炜', py: 'wěi', el: 'Fire', mean: '光彩夺目', meanEn: 'brilliant', g: 'm' },
  { c: '焕', py: 'huàn', el: 'Fire', mean: '焕发，光明', meanEn: 'radiant', g: 'm' },
  { c: '烨', py: 'yè', el: 'Fire', mean: '火盛，辉煌', meanEn: 'blazing splendor', g: 'm' },
  { c: '晓', py: 'xiǎo', el: 'Fire', mean: '拂晓，明朗', meanEn: 'dawn, clarity', g: 'n' },
  { c: '晨', py: 'chén', el: 'Fire', mean: '晨光，希望', meanEn: 'morning hope', g: 'n' },
  { c: '昕', py: 'xīn', el: 'Fire', mean: '昕日初升', meanEn: 'rising dawn', g: 'n' },
  { c: '旭', py: 'xù', el: 'Fire', mean: '旭日，朝气', meanEn: 'rising sun', g: 'm' },
  { c: '昭', py: 'zhāo', el: 'Fire', mean: '昭明，磊落', meanEn: 'bright, upright', g: 'n' },
  { c: '晴', py: 'qíng', el: 'Fire', mean: '晴空，开朗', meanEn: 'clear sky', g: 'f' },
  { c: '朗', py: 'lǎng', el: 'Fire', mean: '明朗，豁达', meanEn: 'bright, open', g: 'm' },
  { c: '昱', py: 'yù', el: 'Fire', mean: '日光，照耀', meanEn: 'sunlight', g: 'n' },
  { c: '灿', py: 'càn', el: 'Fire', mean: '灿烂，绚丽', meanEn: 'splendid', g: 'n' },
  { c: '炫', py: 'xuàn', el: 'Fire', mean: '炫彩，出众', meanEn: 'dazzling', g: 'm' },

  // 土 Earth — radicals 土/山/石, stability & elevation
  { c: '坤', py: 'kūn', el: 'Earth', mean: '厚德载物', meanEn: 'great capacity', g: 'm' },
  { c: '培', py: 'péi', el: 'Earth', mean: '培育，栽成', meanEn: 'cultivate', g: 'n' },
  { c: '城', py: 'chéng', el: 'Earth', mean: '城池，稳固', meanEn: 'steadfast city', g: 'm' },
  { c: '基', py: 'jī', el: 'Earth', mean: '根基，扎实', meanEn: 'foundation', g: 'm' },
  { c: '峰', py: 'fēng', el: 'Earth', mean: '高峰，登顶', meanEn: 'summit', g: 'm' },
  { c: '峻', py: 'jùn', el: 'Earth', mean: '高峻，严谨', meanEn: 'lofty, exacting', g: 'm' },
  { c: '岳', py: 'yuè', el: 'Earth', mean: '山岳，巍然', meanEn: 'towering mountain', g: 'm' },
  { c: '崇', py: 'chóng', el: 'Earth', mean: '崇高，敬重', meanEn: 'esteemed, lofty', g: 'm' },
  { c: '岚', py: 'lán', el: 'Earth', mean: '山岚，清逸', meanEn: 'mountain mist', g: 'f' },
  { c: '屹', py: 'yì', el: 'Earth', mean: '屹立，坚定', meanEn: 'standing firm', g: 'm' },
  { c: '墨', py: 'mò', el: 'Earth', mean: '翰墨，文采', meanEn: 'ink, scholarship', g: 'n' },
  { c: '圭', py: 'guī', el: 'Earth', mean: '圭璧，珍贵', meanEn: 'jade tablet', g: 'n' },
  { c: '坚', py: 'jiān', el: 'Earth', mean: '坚毅，刚强', meanEn: 'firm resolve', g: 'm' },

  // 金 Metal — radicals 钅/金/玉, sharpness & treasure
  { c: '鑫', py: 'xīn', el: 'Metal', mean: '三金，富盛', meanEn: 'abundant gold', g: 'n' },
  { c: '锐', py: 'ruì', el: 'Metal', mean: '锐意，敏锐', meanEn: 'keen, sharp', g: 'm' },
  { c: '钧', py: 'jūn', el: 'Metal', mean: '千钧，尊贵', meanEn: 'weighty, eminent', g: 'm' },
  { c: '铭', py: 'míng', el: 'Metal', mean: '铭记，志向', meanEn: 'inscribed resolve', g: 'n' },
  { c: '钰', py: 'yù', el: 'Metal', mean: '珍宝，贵重', meanEn: 'treasure', g: 'n' },
  { c: '锦', py: 'jǐn', el: 'Metal', mean: '锦绣，前程', meanEn: 'splendid brocade', g: 'n' },
  { c: '铮', py: 'zhēng', el: 'Metal', mean: '铮铮，气节', meanEn: 'integrity', g: 'm' },
  { c: '钦', py: 'qīn', el: 'Metal', mean: '钦敬，崇高', meanEn: 'respected', g: 'n' },
  { c: '锋', py: 'fēng', el: 'Metal', mean: '锋芒，进取', meanEn: 'vanguard edge', g: 'm' },
  { c: '银', py: 'yín', el: 'Metal', mean: '白银，洁净', meanEn: 'silver purity', g: 'f' },
  { c: '钟', py: 'zhōng', el: 'Metal', mean: '钟灵，专注', meanEn: 'concentrated spirit', g: 'n' },
  { c: '瑞', py: 'ruì', el: 'Metal', mean: '祥瑞，吉庆', meanEn: 'auspicious', g: 'n' },

  // 水 Water — radicals 氵/水/雨, depth & grace
  { c: '海', py: 'hǎi', el: 'Water', mean: '大海，宽广', meanEn: 'vast sea', g: 'n' },
  { c: '涵', py: 'hán', el: 'Water', mean: '涵养，包容', meanEn: 'poise, depth', g: 'n' },
  { c: '泽', py: 'zé', el: 'Water', mean: '恩泽，润物', meanEn: 'grace, benefit', g: 'n' },
  { c: '润', py: 'rùn', el: 'Water', mean: '润泽，丰盈', meanEn: 'enriching', g: 'n' },
  { c: '浩', py: 'hào', el: 'Water', mean: '浩瀚，正气', meanEn: 'vast, upright', g: 'm' },
  { c: '清', py: 'qīng', el: 'Water', mean: '清澈，高洁', meanEn: 'clear, pure', g: 'n' },
  { c: '渊', py: 'yuān', el: 'Water', mean: '渊深，学识', meanEn: 'profound depth', g: 'm' },
  { c: '泓', py: 'hóng', el: 'Water', mean: '一泓，澄澈', meanEn: 'deep clear pool', g: 'n' },
  { c: '沐', py: 'mù', el: 'Water', mean: '沐泽，承恩', meanEn: 'bathed in grace', g: 'n' },
  { c: '霖', py: 'lín', el: 'Water', mean: '甘霖，福泽', meanEn: 'blessing rain', g: 'n' },
  { c: '源', py: 'yuán', el: 'Water', mean: '源泉，本源', meanEn: 'wellspring', g: 'n' },
  { c: '汐', py: 'xī', el: 'Water', mean: '潮汐，灵动', meanEn: 'tide, vitality', g: 'f' },
  { c: '滢', py: 'yíng', el: 'Water', mean: '清滢，澄净', meanEn: 'crystal clear', g: 'f' },
  { c: '雪', py: 'xuě', el: 'Water', mean: '白雪，纯净', meanEn: 'pure snow', g: 'f' },
];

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
      read +
      4 // baseline meaning quality (library is curated)
    );

    const elementsCn = elements.map(e => ELEMENT_CN[e]).join('·');
    const meaning = chars.map(c => `${c.c}=${c.mean}`).join('；');
    const meaningEn = chars.map(c => c.meanEn).join(' · ');
    const suppCn = ELEMENT_CN[primary];
    const rationale = `补${suppCn}（喜用神）：${chars.filter(c => c.el === primary).map(c => c.c).join('') || given}。${meaning}。`;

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
