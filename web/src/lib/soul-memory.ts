'use client';

export type SoulMemoryKind =
  | 'oracle'
  | 'decision'
  | 'blind_hit'
  | 'checkin'
  | 'chat_question'
  | 'vow'
  | 'vow_fulfilled';

export interface SoulMemoryItem {
  id: string;
  kind: SoulMemoryKind;
  dateISO: string;
  summary: string;
  ganZhi?: string;
  verdict?: string;
}

const SOUL_MEMORY_KEY = 'daimon_soul_memory_v1';
const MAX_ITEMS = 24;

export function getSoulMemories(): SoulMemoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SOUL_MEMORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordSoulMemory(entry: {
  kind: SoulMemoryKind;
  summary: string;
  ganZhi?: string;
  verdict?: string;
}): void {
  if (typeof window === 'undefined') return;
  const clean = entry.summary.trim().slice(0, 220);
  if (clean.length < 3) return;

  const current = getSoulMemories();
  const filtered = current.filter(
    (item) => !(item.kind === entry.kind && item.summary === clean),
  );
  const next: SoulMemoryItem[] = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: entry.kind,
      dateISO: new Date().toISOString().slice(0, 16).replace('T', ' '),
      summary: clean,
      ganZhi: entry.ganZhi,
      verdict: entry.verdict,
    },
    ...filtered,
  ].slice(0, MAX_ITEMS);

  try {
    localStorage.setItem(SOUL_MEMORY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function buildClientSoulMemoryContext(limit = 8): string {
  const items = getSoulMemories().slice(0, limit);
  if (items.length === 0) return '';
  return items
    .map((m) => {
      const tag =
        m.kind === 'oracle'
          ? 'Momentary Oracle Question'
          : m.kind === 'decision'
            ? 'Major Crossroads Dilemma'
            : m.kind === 'blind_hit'
              ? 'Past-Year Blind Verification'
              : m.kind === 'checkin'
                ? 'Evening Lived Check-In'
                : m.kind === 'vow'
                  ? 'Active Sanctuary Vow'
                  : m.kind === 'vow_fulfilled'
                    ? 'Fulfilled Sanctuary Vow'
                    : 'Seeker Question';
      return `- [${m.dateISO}] (${tag}${m.ganZhi ? ` · ${m.ganZhi}` : ''}${m.verdict ? ` · ${m.verdict}` : ''}): ${m.summary}`;
    })
    .join('\n');
}

export type DiurnalPhase = 'dawn' | 'daylight' | 'twilight' | 'midnight';

export interface DiurnalAtmosphere {
  phase: DiurnalPhase;
  greetingZh: string;
  greetingEn: string;
  sublineZh: string;
  sublineEn: string;
  isLateNight: boolean;
}

export function getDiurnalAtmosphere(hour = new Date().getHours()): DiurnalAtmosphere {
  if (hour >= 23 || hour <= 4) {
    return {
      phase: 'midnight',
      isLateNight: true,
      greetingZh: '子夜燭火 · 凌晨兩點的暗面鏡像',
      greetingEn: '2 AM CANDLELIGHT · UNGUARDED MIRROR',
      sublineZh: '這麼晚還醒著，往往不是因為身體不累，而是心裡有件事還沒落定。只看最真實的那一面。',
      sublineEn: 'Still awake at this hour usually means something inside refuses a polite answer. Let us look at what is real.',
    };
  }
  if (hour >= 5 && hour <= 10) {
    return {
      phase: 'dawn',
      isLateNight: false,
      greetingZh: '晨光定錨 · 今日三十秒出牌羅盤',
      greetingEn: 'MORNING CALIBRATION · TODAY’S COMPASS',
      sublineZh: '在外界雜訊湧入之前，先鎖定你今天最值得出手的兩個小時與一條底線。',
      sublineEn: 'Before inbound noise claims your attention, lock in your single highest-leverage window today.',
    };
  }
  if (hour >= 19 && hour <= 22) {
    return {
      phase: 'twilight',
      isLateNight: false,
      greetingZh: '暮色收斂 · 復盤今日應驗與暗流',
      greetingEn: 'EVENING RECKONING · PATTERN & MEMORY',
      sublineZh: '白天的體面可以卸下了。用三十秒核對今天真正發生的一件事，讓守護靈記住你的軌跡。',
      sublineEn: 'Set down the daylight armor. Log one real moment from today so your Daimon sharpens tomorrow’s read.',
    };
  }
  return {
    phase: 'daylight',
    isLateNight: false,
    greetingZh: '白晝中樞 · 東方擇時 × 西方星盤',
    greetingEn: 'DAYLIGHT ASTROLABE · TIMING & PSYCHE',
    sublineZh: '西盤看清你的性格底色，東盤鎖定此刻該蓄力還是出擊。',
    sublineEn: 'Western astrology reveals who you are; Eastern Four Pillars reveal when to move.',
  };
}
