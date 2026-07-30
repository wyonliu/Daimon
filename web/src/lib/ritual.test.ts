// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearRitual, getCurrentStreak, getStats, recordCheckIn } from './ritual';
import { MemoryStorage } from '@/test/memory-storage';

describe('daily ritual store', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', new MemoryStorage());
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 6, 30, 12));
  });

  afterEach(() => {
    clearRitual();
    vi.useRealTimers();
  });

  it('builds current and longest streaks from consecutive local dates', () => {
    recordCheckIn({ date: '2026-07-28', accuracy: 3, mood: 3, tenGod: '正印' });
    recordCheckIn({ date: '2026-07-29', accuracy: 4, mood: 4, tenGod: '正印' });
    recordCheckIn({ date: '2026-07-30', accuracy: 5, mood: 5, tenGod: '正印' });
    expect(getCurrentStreak()).toBe(3);
    expect(getStats()).toMatchObject({ totalCheckIns: 3, currentStreak: 3, longestStreak: 3 });
  });

  it('updates an existing day without duplicating the check-in', () => {
    recordCheckIn({ date: '2026-07-30', accuracy: 2, note: 'first' });
    recordCheckIn({ date: '2026-07-30', accuracy: 5, note: 'updated' });
    const stats = getStats();
    expect(stats.totalCheckIns).toBe(1);
    expect(stats.avgAccuracy).toBe(5);
  });

  it('requires five samples before exposing a Ten God pattern', () => {
    recordCheckIn({ date: '2026-07-26', accuracy: 4, tenGod: '食神' });
    recordCheckIn({ date: '2026-07-27', accuracy: 5, tenGod: '食神' });
    recordCheckIn({ date: '2026-07-28', accuracy: 4, tenGod: '食神' });
    recordCheckIn({ date: '2026-07-29', accuracy: 5, tenGod: '食神' });
    expect(getStats().bestTenGod).toBeNull();
    recordCheckIn({ date: '2026-07-30', accuracy: 5, tenGod: '食神' });
    expect(getStats().bestTenGod).toEqual({ tenGod: '食神', avgAccuracy: 4.6, samples: 5 });
  });
});
