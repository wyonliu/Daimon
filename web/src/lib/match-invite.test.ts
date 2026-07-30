import { describe, expect, it } from 'vitest';
import { createInviteCode, hashInviteCode, isInviteCode, parseInvitePerson } from './match-invite';

describe('match invitation privacy boundary', () => {
  it('creates opaque high-entropy codes and stores only a stable hash', async () => {
    const first = createInviteCode();
    const second = createInviteCode();
    expect(isInviteCode(first)).toBe(true);
    expect(first).not.toBe(second);
    expect(await hashInviteCode(first)).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashInviteCode(first)).not.toBe(first);
  });

  it('strictly validates the creator birth profile', () => {
    expect(parseInvitePerson({ name: '甲', year: 1990, month: 6, day: 15, hour: null, gender: 'male' }))
      .toEqual({ name: '甲', year: 1990, month: 6, day: 15, hour: null, minute: 0, cityKey: '', gender: 'male' });
    expect(parseInvitePerson({ name: '甲', year: 1986, month: 8, day: 12, hour: 4, minute: 0, cityKey: 'beijing', gender: 'male' }))
      .toMatchObject({ cityKey: 'beijing', hour: 4, minute: 0 });
    expect(parseInvitePerson({ name: '甲', year: 1986, month: 8, day: 12, hour: 4, cityKey: 'not-a-city', gender: 'male' }))
      .toMatchObject({ cityKey: '' });
    expect(parseInvitePerson({ name: '甲', year: 2023, month: 2, day: 29, hour: 12, gender: 'male' })).toBeNull();
    expect(parseInvitePerson({ name: '甲', year: 1990, month: 6, day: 15, hour: 24, gender: 'male' })).toBeNull();
    expect(parseInvitePerson({ name: '甲', year: 1990, month: 6, day: 15, hour: 12, gender: 'unknown' })).toBeNull();
  });
});
