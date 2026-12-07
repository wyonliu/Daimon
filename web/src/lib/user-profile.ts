/**
 * User profile persistence — localStorage-based
 * Saves birth data so the Daily Destiny feature can work without re-entering info
 */

export interface UserProfile {
  name: string;
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number;
  cityKey?: string;
  latitude?: number;
  longitude?: number;
  tzMeridian?: number;
  timeZone?: string;
  timeBasis: 'standard' | 'true-solar';
  gender: 'male' | 'female';
  savedAt: string; // ISO date
}

const PROFILE_KEY = 'daimon_user_profile';

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Storage full or unavailable
  }
}

export function getProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(PROFILE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<UserProfile>;
    if (!parsed.name || !Number.isInteger(parsed.year) || !Number.isInteger(parsed.month) || !Number.isInteger(parsed.day)) return null;
    return {
      ...parsed,
      name: parsed.name,
      year: parsed.year!,
      month: parsed.month!,
      day: parsed.day!,
      hour: Number.isInteger(parsed.hour) ? parsed.hour! : null,
      minute: Number.isInteger(parsed.minute) ? Math.min(59, Math.max(0, parsed.minute!)) : 0,
      gender: parsed.gender === 'female' ? 'female' : 'male',
      timeBasis: parsed.timeBasis === 'true-solar' && typeof parsed.longitude === 'number' ? 'true-solar' : 'standard',
      savedAt: parsed.savedAt || new Date(0).toISOString(),
    };
  } catch {
    return null;
  }
}

export function hasProfile(): boolean {
  return getProfile() !== null;
}

export function clearProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    // ignore
  }
}
