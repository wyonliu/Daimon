import { isPlainText, isValidBirthDate } from '@/lib/api-guard';
import { CITIES } from '@/lib/bazi/cities';

export interface MatchInvitePerson {
  name: string;
  year: number;
  month: number;
  day: number;
  hour: number | null;
  minute: number;
  cityKey: string;
  gender: 'male' | 'female';
}

export const MATCH_INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function createInviteCode(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function isInviteCode(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value);
}

export async function hashInviteCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function parseInvitePerson(value: unknown): MatchInvitePerson | null {
  if (!value || typeof value !== 'object') return null;
  const person = value as Record<string, unknown>;
  const year = Number(person.year);
  const month = Number(person.month);
  const day = Number(person.day);
  const hour = person.hour === null || person.hour === '' || person.hour === undefined
    ? null
    : Number(person.hour);
  const minute = hour === null || person.minute === null || person.minute === '' || person.minute === undefined
    ? 0
    : Number(person.minute);
  const name = typeof person.name === 'string' ? person.name.trim() : '';
  const cityKey = typeof person.cityKey === 'string' && CITIES.some((city) => city.key === person.cityKey)
    ? person.cityKey
    : '';

  if (name && !isPlainText(name, 40)) return null;
  if (person.gender !== 'male' && person.gender !== 'female') return null;
  if (!isValidBirthDate(year, month, day, hour ?? 12)) return null;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return null;

  return { name, year, month, day, hour, minute, cityKey, gender: person.gender };
}
