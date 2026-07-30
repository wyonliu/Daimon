import { describe, expect, it } from 'vitest';
import { isAnonymousId, isPlainText, isValidBirthDate, isValidDateWindow } from './api-guard';

describe('API input validation', () => {
  it('accepts real calendar dates and rejects impossible or out-of-range dates', () => {
    expect(isValidBirthDate(2024, 2, 29, 23)).toBe(true);
    expect(isValidBirthDate(2023, 2, 29, 12)).toBe(false);
    expect(isValidBirthDate(2024, 13, 1, 12)).toBe(false);
    expect(isValidBirthDate(1899, 12, 31, 12)).toBe(false);
    expect(isValidBirthDate(2024, 1, 1, 24)).toBe(false);
  });

  it('validates bounded ISO date windows', () => {
    expect(isValidDateWindow('2026-07-01', '2026-07-31', 31)).toBe(true);
    expect(isValidDateWindow('2026-07-31', '2026-07-01', 31)).toBe(false);
    expect(isValidDateWindow('2026-07-01', '2026-09-01', 31)).toBe(false);
    expect(isValidDateWindow('2026-02-30', '2026-03-01', 31)).toBe(false);
  });

  it('rejects empty and oversized text', () => {
    expect(isPlainText('有效', 10)).toBe(true);
    expect(isPlainText('   ', 10)).toBe(false);
    expect(isPlainText('12345678901', 10)).toBe(false);
  });

  it('accepts only UUIDv4 anonymous identifiers', () => {
    expect(isAnonymousId('11111111-1111-4111-8111-111111111111')).toBe(true);
    expect(isAnonymousId('anonymous')).toBe(false);
    expect(isAnonymousId('11111111-1111-1111-8111-111111111111')).toBe(false);
  });
});
