'use client';

import { VowDomain, VowTalismanPlan } from '@/lib/bazi/vow-timing';
import { recordSoulMemory } from '@/lib/soul-memory';

export interface StoredVow {
  id: string;
  createdAtISO: string;
  createdGanZhi: string;
  domain: VowDomain;
  desire: string;
  sensoryScene: string;
  shadowBlock: string;
  plan: VowTalismanPlan;
  hasOwnVoice?: boolean;
  fulfilledAtISO?: string;
  fulfilledGanZhi?: string;
  daysToFulfill?: number;
}

const VOWS_STORAGE_KEY = 'daimon_vow_sanctuary_v1';
const VOICE_DB_NAME = 'daimon_vow_voice_db';
const VOICE_STORE = 'voice_imprints';

export function getStoredVows(): StoredVow[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(VOWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getActiveVows(): StoredVow[] {
  return getStoredVows().filter((v) => !v.fulfilledAtISO);
}

export function getPrimaryActiveVow(): StoredVow | null {
  return getActiveVows()[0] || null;
}

export function saveStoredVows(list: StoredVow[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(VOWS_STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // ignore quota errors
  }
}

export function createAndSaveVow(entry: {
  createdGanZhi: string;
  domain: VowDomain;
  desire: string;
  sensoryScene: string;
  shadowBlock: string;
  plan: VowTalismanPlan;
}): StoredVow {
  const createdAtISO = new Date().toISOString().slice(0, 10);
  const next: StoredVow = {
    id: `vow-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAtISO,
    createdGanZhi: entry.createdGanZhi,
    domain: entry.domain,
    desire: entry.desire.trim(),
    sensoryScene: entry.sensoryScene.trim(),
    shadowBlock: entry.shadowBlock.trim(),
    plan: entry.plan,
    hasOwnVoice: false,
  };
  const all = [next, ...getStoredVows()];
  saveStoredVows(all);
  recordSoulMemory({
    kind: 'vow',
    summary: `[${entry.domain}] ${next.desire}`,
    ganZhi: entry.createdGanZhi,
    verdict: `Next Strike ${entry.plan.nextStrikeWindows[0]?.dateISO || ''}`,
  });
  return next;
}

export function updateVowPlan(vowId: string, patch: Partial<VowTalismanPlan>): StoredVow | null {
  const all = getStoredVows();
  const idx = all.findIndex((v) => v.id === vowId);
  if (idx < 0) return null;
  all[idx] = { ...all[idx], plan: { ...all[idx].plan, ...patch } };
  saveStoredVows(all);
  return all[idx];
}

export function markVowFulfilled(vowId: string, todayGanZhi: string): StoredVow | null {
  const all = getStoredVows();
  const idx = all.findIndex((v) => v.id === vowId);
  if (idx < 0) return null;
  const nowISO = new Date().toISOString().slice(0, 10);
  const startMs = Date.parse(all[idx].createdAtISO) || Date.now();
  const days = Math.max(1, Math.round((Date.now() - startMs) / 86_400_000) + 1);
  all[idx] = {
    ...all[idx],
    fulfilledAtISO: nowISO,
    fulfilledGanZhi: todayGanZhi,
    daysToFulfill: days,
  };
  saveStoredVows(all);
  recordSoulMemory({
    kind: 'vow_fulfilled',
    summary: `Fulfilled in ${days}d: ${all[idx].desire}`,
    ganZhi: todayGanZhi,
    verdict: 'Fulfilled',
  });
  return all[idx];
}

function openVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VOICE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VOICE_STORE)) {
        db.createObjectStore(VOICE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveOwnVoiceBlob(vowId: string, blob: Blob): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  const db = await openVoiceDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE, 'readwrite');
    tx.objectStore(VOICE_STORE).put(blob, vowId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  const all = getStoredVows();
  const idx = all.findIndex((v) => v.id === vowId);
  if (idx >= 0) {
    all[idx].hasOwnVoice = true;
    saveStoredVows(all);
  }
}

export async function loadOwnVoiceBlob(vowId: string): Promise<Blob | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return null;
  try {
    const db = await openVoiceDb();
    const res = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE, 'readonly');
      const getReq = tx.objectStore(VOICE_STORE).get(vowId);
      getReq.onsuccess = () => resolve((getReq.result as Blob) || null);
      getReq.onerror = () => reject(getReq.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}
