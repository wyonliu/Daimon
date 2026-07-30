/**
 * 时辰 (two-hour periods) — lightweight display data, no engine imports.
 * Kept separate from timing.ts so the client (form UI) can use SHICHEN without
 * pulling the BaZi engine (and lunar-javascript) into the browser bundle.
 */

export interface Shichen {
  name: string;     // 子时
  nameEn: string;   // Zi
  branch: string;   // 子
  hour: number;     // representative clock hour for calculation (same calendar day)
  span: [number, number]; // clock-hour span [start, end)
}

export const SHICHEN: Shichen[] = [
  { name: '子时', nameEn: 'Zi',   branch: '子', hour: 0,  span: [23, 1] },
  { name: '丑时', nameEn: 'Chou', branch: '丑', hour: 2,  span: [1, 3] },
  { name: '寅时', nameEn: 'Yin',  branch: '寅', hour: 4,  span: [3, 5] },
  { name: '卯时', nameEn: 'Mao',  branch: '卯', hour: 6,  span: [5, 7] },
  { name: '辰时', nameEn: 'Chen', branch: '辰', hour: 8,  span: [7, 9] },
  { name: '巳时', nameEn: 'Si',   branch: '巳', hour: 10, span: [9, 11] },
  { name: '午时', nameEn: 'Wu',   branch: '午', hour: 12, span: [11, 13] },
  { name: '未时', nameEn: 'Wei',  branch: '未', hour: 14, span: [13, 15] },
  { name: '申时', nameEn: 'Shen', branch: '申', hour: 16, span: [15, 17] },
  { name: '酉时', nameEn: 'You',  branch: '酉', hour: 18, span: [17, 19] },
  { name: '戌时', nameEn: 'Xu',   branch: '戌', hour: 20, span: [19, 21] },
  { name: '亥时', nameEn: 'Hai',  branch: '亥', hour: 22, span: [21, 23] },
];
