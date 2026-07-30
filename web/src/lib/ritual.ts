/**
 * Daimon Ritual Engine — the daily-return + long-term-data-asset layer.
 *
 * This is the retention spine: it turns a one-shot "calculate my chart" tool
 * into a daily ritual the user comes back to. Each day the user can log how the
 * day actually went and rate how accurate the reading felt ("准不准"). Over time
 * this accumulates into a personal record that (a) builds a streak habit and
 * (b) becomes a proprietary, ever-growing data asset the user can't get anywhere
 * else — the moat against thin GPT-wrapper clones.
 *
 * Storage: localStorage today (zero infra, matches the rest of the app).
 * All reads/writes go through this module so it can move to a cloud/account
 * backend later without touching the UI.
 */

// ==================== Types ====================

export interface RitualEntry {
  date: string;          // local date key, "YYYY-MM-DD"
  // Snapshot of the day's energy at check-in time, so the journey view can show
  // what the reading was even after the day has passed.
  ganZhi?: string;       // e.g. "己亥"
  overall?: number;      // 0-100 overall score that day
  tenGod?: string;       // 当日十神 (Chinese)
  favorability?: 'favorable' | 'unfavorable' | 'neutral';
  // User-logged reflection
  checkedIn: boolean;
  mood?: number;         // how the day felt, 1-5
  accuracy?: number;     // how accurate the reading felt, 1-5 ("准不准")
  note?: string;         // one-line reflection
  savedAt: string;       // ISO timestamp
}

export interface RitualStats {
  totalCheckIns: number;
  currentStreak: number;
  longestStreak: number;
  avgAccuracy: number | null;   // mean of all accuracy ratings, 0-5
  avgMood: number | null;
  // Which Ten God days the user rated as most accurate — a genuine personal
  // insight that only emerges from accumulated data.
  bestTenGod: { tenGod: string; avgAccuracy: number; samples: number } | null;
  firstDate: string | null;
  daysTracked: number;
}

interface RitualStore {
  version: number;
  entries: Record<string, RitualEntry>;
}

const STORAGE_KEY = 'daimon_ritual';
const STORE_VERSION = 1;

// ==================== Date helpers (local-time, timezone-safe) ====================

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Whole-day difference a - b (positive if a is later). */
function dayDiff(a: string, b: string): number {
  const ms = parseKey(a).getTime() - parseKey(b).getTime();
  return Math.round(ms / 86400000);
}

// ==================== Store access ====================

function readStore(): RitualStore {
  if (typeof window === 'undefined') return { version: STORE_VERSION, entries: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: STORE_VERSION, entries: {} };
    const parsed = JSON.parse(raw) as RitualStore;
    if (!parsed.entries) return { version: STORE_VERSION, entries: {} };
    return parsed;
  } catch {
    return { version: STORE_VERSION, entries: {} };
  }
}

function writeStore(store: RitualStore): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // storage full / unavailable — fail silently
  }
}

// ==================== Public API ====================

export interface CheckInInput {
  ganZhi?: string;
  overall?: number;
  tenGod?: string;
  favorability?: 'favorable' | 'unfavorable' | 'neutral';
  mood?: number;
  accuracy?: number;
  note?: string;
  date?: string; // defaults to today
}

/** Record (or update) today's ritual check-in. Returns the resulting entry. */
export function recordCheckIn(input: CheckInInput): RitualEntry {
  const store = readStore();
  const date = input.date || todayKey();
  const existing = store.entries[date];

  const entry: RitualEntry = {
    date,
    ganZhi: input.ganZhi ?? existing?.ganZhi,
    overall: input.overall ?? existing?.overall,
    tenGod: input.tenGod ?? existing?.tenGod,
    favorability: input.favorability ?? existing?.favorability,
    checkedIn: true,
    mood: input.mood ?? existing?.mood,
    accuracy: input.accuracy ?? existing?.accuracy,
    note: input.note !== undefined ? input.note : existing?.note,
    savedAt: new Date().toISOString(),
  };

  store.entries[date] = entry;
  store.version = STORE_VERSION;
  writeStore(store);
  return entry;
}

export function getEntry(date: string = todayKey()): RitualEntry | null {
  return readStore().entries[date] ?? null;
}

export function hasCheckedInToday(): boolean {
  const e = getEntry(todayKey());
  return !!e && e.checkedIn;
}

/**
 * Current streak = number of consecutive days (ending today or yesterday)
 * that have a check-in. If the most recent check-in is older than yesterday,
 * the streak is broken (0). Today-not-yet-checked-in but yesterday-checked-in
 * still counts as a live streak that can be extended today.
 */
export function getCurrentStreak(): number {
  const store = readStore();
  const checkedDates = Object.values(store.entries)
    .filter(e => e.checkedIn)
    .map(e => e.date)
    .sort(); // ascending
  if (checkedDates.length === 0) return 0;

  const today = todayKey();
  const mostRecent = checkedDates[checkedDates.length - 1];
  const gapFromToday = dayDiff(today, mostRecent);
  // Streak is alive only if last check-in was today (0) or yesterday (1).
  if (gapFromToday > 1) return 0;

  // Walk backwards counting consecutive days.
  const set = new Set(checkedDates);
  let streak = 0;
  let cursor = parseKey(mostRecent);
  while (set.has(dateKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  return streak;
}

/** Recent entries, newest first, up to `limit`. */
export function getRecentEntries(limit = 60): RitualEntry[] {
  const store = readStore();
  return Object.values(store.entries)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
}

export function getAllEntries(): RitualEntry[] {
  return getRecentEntries(100000);
}

export function getStats(): RitualStats {
  const store = readStore();
  const entries = Object.values(store.entries).filter(e => e.checkedIn);
  const dates = entries.map(e => e.date).sort();

  const accuracies = entries.map(e => e.accuracy).filter((v): v is number => typeof v === 'number');
  const moods = entries.map(e => e.mood).filter((v): v is number => typeof v === 'number');

  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

  const set = new Set(dates);

  // Current streak — computed inline here (reusing the already-parsed store)
  // instead of calling getCurrentStreak() again, to avoid a second full parse.
  let currentStreak = 0;
  if (dates.length) {
    const mostRecent = dates[dates.length - 1];
    if (dayDiff(todayKey(), mostRecent) <= 1) {
      let cursor = parseKey(mostRecent);
      while (set.has(dateKey(cursor))) {
        currentStreak += 1;
        cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
      }
    }
  }

  // Longest streak across all history.
  let longest = 0;
  for (const d of dates) {
    // start of a run = previous day not present
    const prev = dateKey(new Date(parseKey(d).getFullYear(), parseKey(d).getMonth(), parseKey(d).getDate() - 1));
    if (set.has(prev)) continue;
    let run = 0;
    let cursor = parseKey(d);
    while (set.has(dateKey(cursor))) {
      run += 1;
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
    }
    if (run > longest) longest = run;
  }

  // Best Ten God by average accuracy (needs >=5 samples to avoid presenting
  // noise as a personal pattern).
  const byTenGod: Record<string, number[]> = {};
  for (const e of entries) {
    if (e.tenGod && typeof e.accuracy === 'number') {
      (byTenGod[e.tenGod] ||= []).push(e.accuracy);
    }
  }
  let bestTenGod: RitualStats['bestTenGod'] = null;
  for (const [tenGod, xs] of Object.entries(byTenGod)) {
    if (xs.length < 5) continue;
    const a = xs.reduce((p, c) => p + c, 0) / xs.length;
    if (!bestTenGod || a > bestTenGod.avgAccuracy) {
      bestTenGod = { tenGod, avgAccuracy: Math.round(a * 10) / 10, samples: xs.length };
    }
  }

  const firstDate = dates.length ? dates[0] : null;
  const daysTracked = firstDate ? Math.max(1, dayDiff(todayKey(), firstDate) + 1) : 0;

  return {
    totalCheckIns: entries.length,
    currentStreak,
    longestStreak: longest,
    avgAccuracy: avg(accuracies),
    avgMood: avg(moods),
    bestTenGod,
    firstDate,
    daysTracked,
  };
}

export function clearRitual(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
