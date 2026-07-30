/**
 * Daimon Naming — 三才五格（参考层）
 *
 * 五格剖象法为近代流派（熊崎氏），并非子平古典体系，但懂行的家长会看。
 * 按基线要求"至少算出作参考"：计算并展示，不参与起名评分，输出附流派声明。
 *
 * 笔画采用康熙笔画（字库 st 字段；姓氏见 SURNAME_STROKES，未知姓氏则不算）。
 */

import { NAME_CHARS, NameChar } from './name-chars';

// ==================== 81 数理吉凶（流派参考值） ====================

const JI = new Set([1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47, 48, 52, 57, 61, 63, 65, 67, 68, 73, 81]);
const BANJI = new Set([26, 27, 30, 38, 40, 42, 43, 49, 50, 51, 55, 58, 71, 75, 77, 78, 80]);

export type Fortune = '吉' | '半吉' | '凶';

export function numberFortune(n: number): Fortune {
  if (JI.has(n)) return '吉';
  if (BANJI.has(n)) return '半吉';
  return '凶';
}

// ==================== 常见姓氏康熙笔画（约 100 姓） ====================

export const SURNAME_STROKES: Record<string, number> = {
  王: 4, 李: 7, 张: 11, 刘: 15, 陈: 16, 杨: 13, 黄: 12, 赵: 14, 周: 8, 吴: 7,
  徐: 10, 孙: 10, 马: 10, 朱: 6, 胡: 11, 郭: 15, 何: 7, 林: 8, 罗: 20, 郑: 19,
  梁: 11, 谢: 17, 宋: 7, 唐: 10, 许: 11, 韩: 17, 冯: 12, 邓: 19, 曹: 11, 彭: 12,
  曾: 12, 萧: 18, 蔡: 17, 潘: 16, 田: 5, 董: 15, 袁: 10, 于: 3, 蒋: 17, 杜: 7,
  苏: 22, 魏: 18, 程: 12, 吕: 7, 丁: 2, 沈: 8, 任: 6, 姚: 9, 卢: 16, 姜: 9,
  崔: 11, 钟: 17, 谭: 19, 陆: 16, 汪: 8, 范: 15, 金: 8, 石: 5, 廖: 14, 贾: 13,
  夏: 10, 韦: 9, 付: 5, 方: 4, 白: 5, 邹: 17, 孟: 8, 熊: 14, 秦: 10, 邱: 12,
  江: 7, 尹: 4, 薛: 19, 闫: 11, 段: 9, 雷: 13, 侯: 9, 龙: 16, 史: 5, 陶: 11,
  黎: 15, 贺: 12, 顾: 21, 毛: 4, 郝: 10, 龚: 23, 邵: 12, 万: 15, 钱: 16, 严: 20,
  武: 8, 戴: 18, 莫: 13, 孔: 4, 向: 6, 汤: 13, 康: 11, 温: 13, 傅: 12, 文: 4,
};

// ==================== 五格计算 ====================

export interface Ge {
  name: string;      // 天格 / 人格 / 地格 / 外格 / 总格
  n: number;         // 数理
  fortune: Fortune;
}

export interface WuGeResult {
  ges: Ge[];
  /** 三才配置，如 "土木火"（天人地三格数理的个位五行） */
  sancai: string;
  sancaiNote: string;
  disclaimer: string;
}

const NUMBER_ELEMENT = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水']; // 个位 1-0

function strokesOf(char: string): number | null {
  const found = NAME_CHARS.find((c: NameChar) => c.c === char);
  return found ? found.st : null;
}

/**
 * 计算单姓 + 1~2 字名的五格。任一字笔画未知返回 null。
 * 天格 = 姓 + 1；人格 = 姓 + 名首字；地格 = 名字笔画和（单字 +1）；
 * 外格 = 总格 − 人格 + 1；总格 = 全部笔画。
 */
export function computeWuGe(surname: string, given: string): WuGeResult | null {
  const sStrokes = SURNAME_STROKES[surname];
  if (!sStrokes) return null;
  const gChars = [...given];
  if (gChars.length < 1 || gChars.length > 2) return null;
  const gStrokes = gChars.map(strokesOf);
  if (gStrokes.some(s => s === null)) return null;
  const gs = gStrokes as number[];

  const tiange = sStrokes + 1;
  const renge = sStrokes + gs[0];
  const dige = gs.reduce((a, b) => a + b, 0) + (gs.length === 1 ? 1 : 0);
  const zongge = sStrokes + gs.reduce((a, b) => a + b, 0);
  const waige = zongge - renge + 1;

  const ges: Ge[] = [
    { name: '天格', n: tiange, fortune: numberFortune(tiange) },
    { name: '人格', n: renge, fortune: numberFortune(renge) },
    { name: '地格', n: dige, fortune: numberFortune(dige) },
    { name: '外格', n: waige, fortune: numberFortune(waige) },
    { name: '总格', n: zongge, fortune: numberFortune(zongge) },
  ];

  const elOf = (n: number) => NUMBER_ELEMENT[(n % 10 + 9) % 10];
  const sancai = [tiange, renge, dige].map(elOf).join('');
  const badPairs = ['木金', '金木', '火水', '水火', '土水', '水土', '木土', '金火'];
  const sancaiNote = badPairs.some(p => sancai.startsWith(p) || sancai.includes(p))
    ? `三才${sancai}：配置有相克，参考层提示`
    : `三才${sancai}：配置流通`;

  return {
    ges,
    sancai,
    sancaiNote,
    disclaimer: '五格剖象为近代流派参考，非子平古典体系；不参与本引擎评分，仅供对照。',
  };
}

/** 紧凑一行展示：人格24(吉) · 地格22(凶) · 总格35(吉) */
export function wugeSummary(w: WuGeResult): string {
  return w.ges.map(g => `${g.name}${g.n}(${g.fortune})`).join(' · ');
}
