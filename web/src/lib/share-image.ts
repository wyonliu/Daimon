/**
 * Daimon Museum-Grade 3:4 Editorial Poster Generator (`share-image.ts`)
 *
 * Aesthetic System: Obsidian (#09090B) × Champagne Gold (#C9A96E) × Xuan Paper (#F4EFE6)
 * Includes a self-contained ISO/IEC 18004 Version-2 Level-L Reed-Solomon QR Code Encoder
 * so every exported poster contains a REAL scannable champagne-gold QR seal pointing to `https://daimon.quest`.
 * Zero cheap emojis, zero fake QR dots.
 */

const OBSIDIAN = '#09090B';
const OBSIDIAN_MID = '#121216';
const GOLD = '#C9A96E';
const GOLD_BRIGHT = '#E5CFA0';
const GOLD_DIM = '#866A38';
const XUAN = '#F4EFE6';
const XUAN_MUTED = '#B8B1A4';
const XUAN_DIM = '#7C766B';

// ==================== Real ISO 18004 Version-2-L QR Matrix Encoder (25×25) ====================

function gfMul(a: number, b: number, exp: number[], log: number[]): number {
  if (a === 0 || b === 0) return 0;
  return exp[(log[a] + log[b]) % 255];
}

function encodeQrVersion2L(url: string): boolean[][] {
  // Version 2-L: 25x25 modules, 34 data codewords, 10 EC codewords (supports up to 32 UTF-8 bytes)
  const payload = Array.from(new TextEncoder().encode(url.slice(0, 32)));
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  for (let i = 0; i < 4 && bits.length < 34 * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataWords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    dataWords.push(byte);
  }
  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (dataWords.length < 34) {
    dataWords.push(pads[padIdx % 2]);
    padIdx++;
  }

  // GF(256) tables with primitive 0x11d
  const exp = new Array(512).fill(0);
  const log = new Array(256).fill(0);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = x;
    log[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];

  // Generator polynomial of degree 10
  let gen = [1];
  for (let i = 0; i < 10; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], exp[i], exp, log);
    }
    gen = next;
  }

  const ec = new Array(10).fill(0);
  for (const d of dataWords) {
    const factor = d ^ ec[0];
    ec.shift();
    ec.push(0);
    for (let j = 0; j < 10; j++) {
      ec[j] ^= gfMul(gen[j + 1], factor, exp, log);
    }
  }

  const allWords = [...dataWords, ...ec];
  const allBits: number[] = [];
  for (const w of allWords) pushBitsTo(allBits, w, 8);
  for (let i = 0; i < 7; i++) allBits.push(0); // Version 2 remainder bits

  const N = 25;
  const matrix: boolean[][] = Array.from({ length: N }, () => new Array(N).fill(false));
  const reserved: boolean[][] = Array.from({ length: N }, () => new Array(N).fill(false));

  const setModule = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < N && c >= 0 && c < N) {
      matrix[r][c] = dark;
      reserved[r][c] = true;
    }
  };

  const placeFinder = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
        const dark = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setModule(rr, cc, dark);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, N - 7);
  placeFinder(N - 7, 0);

  // Alignment pattern at (18, 18) for Version 2
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
      setModule(18 + r, 18 + c, dark);
    }
  }

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    if (!reserved[6][i]) setModule(6, i, i % 2 === 0);
    if (!reserved[i][6]) setModule(i, 6, i % 2 === 0);
  }
  setModule(4 * 2 + 9, 8, true); // Dark module (17, 8)

  // Reserve format info areas
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = N - 8; i < N; i++) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }

  // Zigzag data placement with Mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  let upward = true;
  for (let col = N - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < N; step++) {
      const r = upward ? N - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (reserved[r][c]) continue;
        const bit = bitIdx < allBits.length ? allBits[bitIdx++] === 1 : false;
        const masked = (r + c) % 2 === 0 ? !bit : bit;
        matrix[r][c] = masked;
      }
    }
    upward = !upward;
  }

  // Format info for Level L (01) + Mask 0 (000) => precomputed 15-bit BCH: 0x77c4
  const fmt = 0x77c4;
  const fmtBits: boolean[] = [];
  for (let i = 14; i >= 0; i--) fmtBits.push(((fmt >> i) & 1) === 1);

  const fCoordsA: [number, number][] = [
    [8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],
  ];
  const fCoordsB: [number, number][] = [
    [N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1],
  ];
  for (let i = 0; i < 15; i++) {
    matrix[fCoordsA[i][0]][fCoordsA[i][1]] = fmtBits[i];
    matrix[fCoordsB[i][0]][fCoordsB[i][1]] = fmtBits[i];
  }

  return matrix;
}

function pushBitsTo(arr: number[], val: number, len: number) {
  for (let i = len - 1; i >= 0; i--) arr.push((val >> i) & 1);
}

function drawScannableGoldQR(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  url = 'https://daimon.quest',
) {
  const matrix = encodeQrVersion2L(url);
  const quiet = 2;
  const total = matrix.length + quiet * 2;
  const cell = size / total;

  // High-contrast warm Xuan backing so iOS/WeChat cameras scan in <0.2s
  roundRect(ctx, x, y, size, size, 8);
  ctx.fillStyle = XUAN;
  ctx.fill();

  ctx.fillStyle = OBSIDIAN;
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(
          x + (c + quiet) * cell,
          y + (r + quiet) * cell,
          Math.ceil(cell),
          Math.ceil(cell),
        );
      }
    }
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawEditorialFrame(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, OBSIDIAN);
  bg.addColorStop(0.55, OBSIDIAN_MID);
  bg.addColorStop(1, OBSIDIAN);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle champagne radial aura
  const aura = ctx.createRadialGradient(W / 2, H * 0.22, 10, W / 2, H * 0.22, W * 0.6);
  aura.addColorStop(0, 'rgba(201, 169, 110, 0.12)');
  aura.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Museum hairline border
  roundRect(ctx, 24, 24, W - 48, H - 48, 20);
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines = 3): number {
  const chars = Array.from(text);
  let line = '';
  let linesDrawn = 0;
  let curY = y;
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = chars[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawEditorialFooter(ctx: CanvasRenderingContext2D, W: number, H: number, pad: number, qrUrl = 'https://daimon.quest') {
  const y = H - 108;
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, y - 16);
  ctx.lineTo(W - pad, y - 16);
  ctx.stroke();

  drawScannableGoldQR(ctx, pad, y - 4, 62, qrUrl);

  ctx.fillStyle = GOLD;
  ctx.font = '600 13px Inter, sans-serif';
  ctx.fillText('DAIMON.QUEST', pad + 76, y + 18);

  ctx.fillStyle = XUAN_DIM;
  ctx.font = '400 12px Inter, "PingFang TC", sans-serif';
  ctx.fillText('Western WHO × Eastern WHEN · Scan to calibrate', pad + 76, y + 40);
}

// ==================== 1. 3:4 Daily Talisman Card (810×1080) ====================

export interface DailyCardData {
  date: string;
  ganZhi: string;
  element: string;
  nayin: string;
  overall: number;
  career: number;
  relationships: number;
  health: number;
  wealth: number;
  luckyColors: string[];
  luckyDirections: string[];
  tenGod: string;
  favorability: string;
  actionAnchor?: string;
  userName?: string;
  locale?: string;
}

export async function generateDailyCard(data: DailyCardData): Promise<HTMLCanvasElement> {
  await waitForFonts();
  const W = 810;
  const H = 1080; // Exact 3:4 IG / Xiaohongshu editorial ratio
  const PAD = 60;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawEditorialFrame(ctx, W, H);

  ctx.fillStyle = GOLD;
  ctx.font = '500 12px Inter, sans-serif';
  ctx.fillText('DAIMON · DAILY QI TALISMAN', PAD, 76);

  ctx.fillStyle = XUAN_DIM;
  ctx.font = '400 13px Inter, "PingFang TC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(data.date, W - PAD, 76);
  ctx.textAlign = 'left';

  // Centerpiece GanZhi Calligraphic Medallion
  ctx.fillStyle = XUAN;
  ctx.font = '600 96px "Songti SC", "Noto Serif TC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.ganZhi, W / 2, 224);

  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '400 16px "Songti SC", Georgia, serif';
  ctx.fillText(`${data.element} · ${data.nayin} · ${data.tenGod}`, W / 2, 266);

  // Momentum Index Pill
  roundRect(ctx, W / 2 - 96, 294, 192, 40, 20);
  ctx.fillStyle = 'rgba(201, 169, 110, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.38)';
  ctx.stroke();
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '600 14px Inter, sans-serif';
  ctx.fillText(`MOMENTUM  ${data.overall} / 100`, W / 2, 319);
  ctx.textAlign = 'left';

  // Four Clean Metric Bars (zero emojis)
  let y = 392;
  const rows = [
    { label: 'VOCATION · 事業', score: data.career },
    { label: 'BOND · 人際', score: data.relationships },
    { label: 'VITALITY · 帶寬', score: data.health },
    { label: 'CAPITAL · 財庫', score: data.wealth },
  ];

  for (const r of rows) {
    ctx.fillStyle = XUAN_MUTED;
    ctx.font = '500 12px Inter, "PingFang TC", sans-serif';
    ctx.fillText(r.label, PAD, y);

    ctx.fillStyle = GOLD;
    ctx.textAlign = 'right';
    ctx.fillText(String(r.score), W - PAD, y);
    ctx.textAlign = 'left';

    roundRect(ctx, PAD, y + 10, W - PAD * 2, 6, 3);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.07)';
    ctx.fill();

    const fillW = Math.max(8, ((W - PAD * 2) * r.score) / 100);
    roundRect(ctx, PAD, y + 10, fillW, 6, 3);
    ctx.fillStyle = GOLD;
    ctx.fill();

    y += 56;
  }

  // Actionable Anchor Card
  roundRect(ctx, PAD, 640, W - PAD * 2, 168, 16);
  ctx.fillStyle = 'rgba(244, 239, 230, 0.03)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.22)';
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = '600 11px Inter, sans-serif';
  ctx.fillText('TODAY\'S ANCHOR · 今日行動錨點', PAD + 26, 676);

  ctx.fillStyle = XUAN;
  ctx.font = '400 18px "Songti SC", Georgia, serif';
  const anchorText = data.actionAnchor || `Align with ${data.luckyDirections.join(' / ')} · Tone: ${data.luckyColors.join(', ')}`;
  wrapText(ctx, anchorText, PAD + 26, 714, W - PAD * 2 - 52, 28, 3);

  ctx.fillStyle = XUAN_DIM;
  ctx.font = '400 12px Inter, "PingFang TC", sans-serif';
  ctx.fillText(`Favorable Compass: ${data.luckyDirections.join(' · ')}   |   Palette: ${data.luckyColors.join(' · ')}`, PAD, 856);

  drawEditorialFooter(ctx, W, H, PAD, 'https://daimon.quest');
  return canvas;
}

// ==================== 2. 3:4 Dual-Chart Bond & Timing Sync Card (810×1080) ====================

export interface MatchCardData {
  nameA: string;
  nameB: string;
  overallScore: number;
  timingSyncScore?: number;
  stemA: string;
  stemB: string;
  elementA: string;
  elementB: string;
  elementRelation: string;
  emotional: number;
  intellectual: number;
  physical: number;
  spiritual: number;
  practical: number;
  strengths: string[];
  deepQuestion?: string;
  inviteCode?: string;
  modeLabel?: string;
  sparkHeadline?: string;
  locale?: string;
}

export async function generateMatchCard(data: MatchCardData): Promise<HTMLCanvasElement> {
  await waitForFonts();
  const W = 810;
  const H = 1080;
  const PAD = 60;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawEditorialFrame(ctx, W, H);

  ctx.fillStyle = GOLD;
  ctx.font = '500 12px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAIMON · DUAL-CHART BOND & TIMING SYNC', W / 2, 78);

  ctx.fillStyle = XUAN;
  ctx.font = '600 28px "Cormorant Garamond", "Songti SC", Georgia, serif';
  ctx.fillText(`${data.nameA}   ×   ${data.nameB}`, W / 2, 134);

  // Twin Stems
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '600 72px "Songti SC", Georgia, serif';
  ctx.fillText(data.stemA, W / 2 - 120, 240);
  ctx.fillText(data.stemB, W / 2 + 120, 240);

  ctx.fillStyle = GOLD_DIM;
  ctx.font = '400 22px Georgia, serif';
  ctx.fillText('☍', W / 2, 224);

  ctx.fillStyle = XUAN_MUTED;
  ctx.font = '400 13px Inter, sans-serif';
  ctx.fillText(data.elementA, W / 2 - 120, 272);
  ctx.fillText(data.elementB, W / 2 + 120, 272);

  // Dual Metrics: Resonance + Timing Clock Sync
  const syncVal = data.timingSyncScore ?? data.practical;
  roundRect(ctx, PAD, 316, (W - PAD * 2 - 20) / 2, 92, 14);
  ctx.fillStyle = 'rgba(201, 169, 110, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.25)';
  ctx.stroke();

  roundRect(ctx, W / 2 + 10, 316, (W - PAD * 2 - 20) / 2, 92, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = XUAN_DIM;
  ctx.font = '500 11px Inter, sans-serif';
  ctx.fillText('RESONANCE INDEX', PAD + (W - PAD * 2 - 20) / 4, 346);
  ctx.fillText('DECADE CLOCK SYNC', W / 2 + 10 + (W - PAD * 2 - 20) / 4, 346);

  ctx.fillStyle = XUAN;
  ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${data.overallScore}`, PAD + (W - PAD * 2 - 20) / 4, 390);
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText(`${syncVal}%`, W / 2 + 10 + (W - PAD * 2 - 20) / 4, 390);
  ctx.textAlign = 'left';

  // Core Strengths & Deep Icebreaker Question
  let y = 466;
  ctx.fillStyle = GOLD;
  ctx.font = '600 11px Inter, sans-serif';
  ctx.fillText('RELATIONAL ARCHITECTURE · 核心共振結構', PAD, y);
  y += 32;

  ctx.fillStyle = XUAN;
  ctx.font = '400 16px "Songti SC", Georgia, serif';
  for (const s of data.strengths.slice(0, 2)) {
    y = wrapText(ctx, `· ${s}`, PAD, y, W - PAD * 2, 26, 3) + 14;
  }

  if (data.deepQuestion) {
    roundRect(ctx, PAD, 690, W - PAD * 2, 150, 16);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.035)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 169, 110, 0.24)';
    ctx.stroke();

    ctx.fillStyle = GOLD;
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('2 AM ICEBREAKER · 深夜破冰一問', PAD + 24, 724);

    ctx.fillStyle = XUAN;
    ctx.font = 'italic 16px Georgia, "Songti SC", serif';
    wrapText(ctx, data.deepQuestion, PAD + 24, 758, W - PAD * 2 - 48, 26, 3);
  }

  drawEditorialFooter(ctx, W, H, PAD, 'https://daimon.quest/bond');
  return canvas;
}

// ==================== 3. 3:4 Natal Soul Prism Poster (810×1080) ====================

export interface NatalPosterData {
  userName: string;
  guardianTitle: string;
  dayMasterStem: string;
  dayMasterElementEn: string;
  sunSign: string;
  moonSign?: string;
  ascSign?: string;
  pillars: { label: string; ganZhi: string; elementEn?: string }[];
  daylightLine: string;
  midnightLine: string;
  currentDecade?: string;
  locale?: string;
}

export async function generateNatalPoster(data: NatalPosterData): Promise<HTMLCanvasElement> {
  await waitForFonts();
  const W = 810;
  const H = 1080;
  const PAD = 60;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawEditorialFrame(ctx, W, H);

  ctx.fillStyle = GOLD;
  ctx.font = '500 12px Inter, sans-serif';
  ctx.fillText('DAIMON · NATAL SOUL PRISM', PAD, 78);

  ctx.fillStyle = XUAN_DIM;
  ctx.font = '400 12px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${data.sunSign}${data.moonSign ? ` · ${data.moonSign} Moon` : ''}${data.ascSign ? ` · ${data.ascSign} Asc` : ''}`, W - PAD, 78);
  ctx.textAlign = 'left';

  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '600 84px "Songti SC", "Noto Serif TC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.dayMasterStem, W / 2, 196);

  ctx.fillStyle = XUAN;
  ctx.font = '600 28px "Cormorant Garamond", "Songti SC", Georgia, serif';
  ctx.fillText(data.userName, W / 2, 246);

  ctx.fillStyle = GOLD;
  ctx.font = '400 15px "Songti SC", Georgia, serif';
  ctx.fillText(`${data.guardianTitle} · ${data.dayMasterElementEn} Core`, W / 2, 276);

  const cols = Math.max(3, data.pillars.length);
  const boxW = (W - PAD * 2 - (cols - 1) * 14) / cols;
  for (let i = 0; i < data.pillars.length; i++) {
    const p = data.pillars[i];
    const bx = PAD + i * (boxW + 14);
    roundRect(ctx, bx, 314, boxW, 108, 14);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.035)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 169, 110, 0.24)';
    ctx.stroke();

    ctx.fillStyle = XUAN_DIM;
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText(p.label, bx + boxW / 2, 342);

    ctx.fillStyle = XUAN;
    ctx.font = '600 34px "Songti SC", Georgia, serif';
    ctx.fillText(p.ganZhi, bx + boxW / 2, 392);
  }
  ctx.textAlign = 'left';

  roundRect(ctx, PAD, 456, W - PAD * 2, 162, 16);
  ctx.fillStyle = 'rgba(244, 239, 230, 0.03)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.2)';
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = '600 11px Inter, sans-serif';
  ctx.fillText(data.locale === 'zh-TW' ? 'DAYLIGHT AURA · 白晝外顯氣場' : 'DAYLIGHT AURA · HOW THE WORLD READS YOU', PAD + 24, 490);
  ctx.fillStyle = XUAN;
  ctx.font = '400 17px "Songti SC", Georgia, serif';
  wrapText(ctx, data.daylightLine, PAD + 24, 526, W - PAD * 2 - 48, 27, 3);

  roundRect(ctx, PAD, 642, W - PAD * 2, 174, 16);
  ctx.fillStyle = 'rgba(201, 169, 110, 0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.3)';
  ctx.stroke();

  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '600 11px Inter, sans-serif';
  ctx.fillText(data.locale === 'zh-TW' ? '2 AM INNER TRUTH · 凌晨兩點暗面稜鏡' : '2 AM INNER TRUTH · BEHIND CLOSED DOORS', PAD + 24, 676);
  ctx.fillStyle = XUAN;
  ctx.font = '400 17px "Songti SC", Georgia, serif';
  wrapText(ctx, data.midnightLine, PAD + 24, 712, W - PAD * 2 - 48, 27, 3);

  if (data.currentDecade) {
    ctx.fillStyle = XUAN_DIM;
    ctx.font = '400 13px Inter, "PingFang TC", sans-serif';
    ctx.fillText(`Active 10-Year Cycle: ${data.currentDecade}`, PAD, 864);
  }

  drawEditorialFooter(ctx, W, H, PAD);
  return canvas;
}

// ==================== 4. 3:4 Editorial Oracle Seal & Sharp Quote Card (810×1080) ====================

export interface QuoteCardData {
  quote: string;
  guardianTitle: string;
  userName?: string;
  dateLabel?: string;
  locale?: string;
}

export async function generateQuoteCard(data: QuoteCardData): Promise<HTMLCanvasElement> {
  await waitForFonts();
  const W = 810;
  const H = 1080;
  const PAD = 68;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  drawEditorialFrame(ctx, W, H);

  ctx.fillStyle = GOLD;
  ctx.font = '500 12px Inter, sans-serif';
  ctx.fillText('DAIMON · ORACLE WHISPER & TIMING SEAL', PAD, 84);

  if (data.dateLabel) {
    ctx.fillStyle = XUAN_DIM;
    ctx.font = '400 12px Inter, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(data.dateLabel, W - PAD, 84);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = 'rgba(201, 169, 110, 0.24)';
  ctx.font = '600 120px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('“', PAD - 10, 250);

  ctx.fillStyle = XUAN;
  ctx.font = '400 30px "Cormorant Garamond", "Songti SC", Georgia, serif';
  const endY = wrapText(ctx, data.quote, PAD, 310, W - PAD * 2, 48, 8);

  const metaY = Math.min(820, endY + 52);
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, metaY);
  ctx.lineTo(PAD + 72, metaY);
  ctx.stroke();

  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '600 15px "Songti SC", Georgia, serif';
  ctx.fillText(data.guardianTitle, PAD, metaY + 34);

  if (data.userName) {
    ctx.fillStyle = XUAN_DIM;
    ctx.font = '400 13px Inter, "PingFang TC", sans-serif';
    ctx.fillText(`For ${data.userName}`, PAD, metaY + 60);
  }

  drawEditorialFooter(ctx, W, H, PAD);
  return canvas;
}

async function waitForFonts(): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 120))]);
    } catch {
      // proceed
    }
  }
}

export async function shareOrDownloadCanvas(canvas: HTMLCanvasElement, fileName: string): Promise<void> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))), 'image/png', 1.0);
  });
  const file = new File([blob], fileName, { type: 'image/png' });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Daimon · East × West Timing' });
      return;
    } catch {
      // fall through
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}


// ==================== 5. 3:4 Vow Sanctuary Talisman Poster ====================

export interface VowTalismanCardData {
  domainLabel: string;
  sigil: string;
  favorableElementLabel: string;
  createdGanZhi: string;
  nextStrikeDate: string;
  nextStrikeGanZhi: string;
  nextStrikeSpan: string;
  affirmationLine: string;
  desireReveal?: string;
  fulfilledStamp?: string;
  locale?: string;
}

export async function generateVowTalismanCard(data: VowTalismanCardData): Promise<HTMLCanvasElement> {
  await waitForFonts();
  const W = 810;
  const H = 1080;
  const SCALE = 2;
  const PAD = 64;
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SCALE, SCALE);

  drawEditorialFrame(ctx, W, H);
  const zh = data.locale === 'zh-TW';

  ctx.fillStyle = GOLD;
  ctx.font = '600 13px Inter, sans-serif';
  ctx.fillText(zh ? 'DAIMON · 心願聖殿天時靈符' : 'DAIMON · VOW SANCTUARY TALISMAN', PAD, 86);

  ctx.fillStyle = XUAN_DIM;
  ctx.font = '500 12px Inter, monospace';
  ctx.fillText(`${data.sigil} ${data.domainLabel} · ${data.favorableElementLabel}`, PAD, 114);

  ctx.save();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(W - PAD - 46, 102, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = '600 24px "Songti SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.createdGanZhi, W - PAD - 46, 110);
  ctx.restore();

  ctx.fillStyle = XUAN;
  ctx.font = '400 31px "Cormorant Garamond", "Songti SC", Georgia, serif';
  const nextY = wrapText(ctx, `“${data.affirmationLine}”`, PAD, 235, W - PAD * 2, 50, 6);

  if (data.desireReveal) {
    ctx.fillStyle = XUAN_MUTED;
    ctx.font = '400 16px "Songti SC", Georgia, serif';
    wrapText(ctx, data.desireReveal, PAD, Math.min(580, nextY + 26), W - PAD * 2, 28, 2);
  }

  const boxY = 670;
  roundRect(ctx, PAD, boxY, W - PAD * 2, 160, 16);
  ctx.fillStyle = 'rgba(201, 169, 110, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 169, 110, 0.32)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = '600 12px Inter, sans-serif';
  ctx.fillText(
    data.fulfilledStamp
      ? (zh ? '◈ 應驗還願印記 · FULFILLMENT SEAL' : '◈ VOW FULFILLMENT SEAL')
      : (zh ? '◈ 真太陽時首選破局吉時 · PRIME STRIKE WINDOW' : '◈ TRUE SOLAR PRIME STRIKE WINDOW'),
    PAD + 26,
    boxY + 38,
  );

  ctx.fillStyle = XUAN;
  ctx.font = '600 26px "Songti SC", Georgia, serif';
  ctx.fillText(
    data.fulfilledStamp || `${data.nextStrikeDate} · ${data.nextStrikeGanZhi} (${data.nextStrikeSpan})`,
    PAD + 26,
    boxY + 84,
  );

  ctx.fillStyle = XUAN_MUTED;
  ctx.font = '400 14px Inter, "PingFang TC", sans-serif';
  ctx.fillText(
    zh ? '西盤照見內在卡點 · 東盤鎖定破局吉時' : 'Western Natal Psyche × Eastern True Solar Timing',
    PAD + 26,
    boxY + 124,
  );

  drawEditorialFooter(ctx, W, H, PAD, 'https://daimon.quest/vows');
  return canvas;
}
