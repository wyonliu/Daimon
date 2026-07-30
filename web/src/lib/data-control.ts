'use client';

import { getAnonymousId } from '@/lib/analytics';

const STORAGE_PREFIX = 'daimon_';

export interface DaimonExport {
  product: 'Daimon';
  schemaVersion: 1;
  exportedAt: string;
  storage: Record<string, unknown>;
}

function decodeStoredValue(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export function collectDaimonData(): DaimonExport {
  const storage: Record<string, unknown> = {};
  if (typeof window !== 'undefined') {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith(STORAGE_PREFIX)) continue;
      const value = localStorage.getItem(key);
      if (value !== null) storage[key] = decodeStoredValue(value);
    }
  }
  return {
    product: 'Daimon',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    storage,
  };
}

export function downloadDaimonData(): void {
  const data = collectDaimonData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `daimon-data-${data.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function deleteAllDaimonData(): Promise<void> {
  if (typeof window === 'undefined') return;
  const existingAnonymousId = localStorage.getItem('daimon_anon_id');
  const anonymousId = existingAnonymousId || getAnonymousId();

  try {
    await fetch('/api/data', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ anonymousId }),
    });
  } catch {
    // Local deletion must still succeed if the network is unavailable.
  }

  const keys: string[] = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
}
