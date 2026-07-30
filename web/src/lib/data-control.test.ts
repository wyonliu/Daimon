// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { collectDaimonData, deleteAllDaimonData } from './data-control';
import { MemoryStorage } from '@/test/memory-storage';

describe('data portability and deletion', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', new MemoryStorage());
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
  });

  it('exports every Daimon key and excludes unrelated site data', () => {
    localStorage.setItem('daimon_user_profile', JSON.stringify({ name: '測試' }));
    localStorage.setItem('other_product', 'keep');
    const result = collectDaimonData();
    expect(result.storage.daimon_user_profile).toEqual({ name: '測試' });
    expect(result.storage.other_product).toBeUndefined();
  });

  it('deletes remote pseudonymous rows and all local Daimon keys only', async () => {
    localStorage.setItem('daimon_anon_id', '11111111-1111-4111-8111-111111111111');
    localStorage.setItem('daimon_ritual', '{}');
    localStorage.setItem('other_product', 'keep');
    await deleteAllDaimonData();
    expect(fetch).toHaveBeenCalledWith('/api/data', expect.objectContaining({ method: 'DELETE' }));
    expect(localStorage.getItem('daimon_anon_id')).toBeNull();
    expect(localStorage.getItem('daimon_ritual')).toBeNull();
    expect(localStorage.getItem('other_product')).toBe('keep');
  });
});
