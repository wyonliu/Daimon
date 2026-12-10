'use client';

import {
  activateSubscriptionPlan,
  creditChatPackOrder,
  isPro,
  unlockLegacyReportKey,
} from './subscription';
import { getAnonymousId } from './analytics';

const ENT_KEY = 'daimon_verified_entitlements_v1';

export interface VerifiedPurchaseRecord {
  sku: string;
  orderId?: string;
  unlockedAt: string;
}

const SUBSCRIPTION_SKUS = new Set([
  'sanctuary-year',
  'sanctuary-month',
  'member-year',
  'member-month',
]);

const EQUIVALENT_SKU_GROUPS: string[][] = [
  ['bond-deep', 'unlock-bond-synastry', 'report-relationship'],
  ['relationship-crossroads'],
  ['chat-pack'],
  ['vow-atelier'],
  ['career-pivot', 'unlock-decision-dossier', 'timing'],
  ['annual-pivot', 'unlock-turning-point', 'report-annual'],
  ['naming-atelier', 'unlock-bilingual-naming', 'naming'],
];

const SKU_TO_LEGACY_REPORTS: Record<string, string[]> = {
  'naming-atelier': ['naming'],
  'unlock-bilingual-naming': ['naming'],
  naming: ['naming'],
  'career-pivot': ['timing'],
  'unlock-decision-dossier': ['timing'],
  'annual-pivot': ['timing', 'annual'],
  'unlock-turning-point': ['timing', 'annual'],
  'report-annual': ['timing', 'annual'],
  'bond-deep': ['relationship'],
  'unlock-bond-synastry': ['relationship'],
  'report-relationship': ['relationship'],
  'relationship-crossroads': ['relationship'],
};

function readStore(): VerifiedPurchaseRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(ENT_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordVerifiedPurchase(sku: string, orderId?: string): void {
  if (typeof window === 'undefined' || !sku) return;
  const current = readStore();
  const dedupeMatch = orderId
    ? current.some((r) => r.orderId === orderId && r.sku === sku)
    : current.some((r) => r.sku === sku);

  if (!dedupeMatch) {
    current.push({ sku, orderId, unlockedAt: new Date().toISOString() });
    try {
      localStorage.setItem(ENT_KEY, JSON.stringify(current));
    } catch {
      // ignore storage quota errors
    }
  }

  if (SUBSCRIPTION_SKUS.has(sku)) {
    const tier = sku.includes('year') ? 'master' : 'pro';
    activateSubscriptionPlan(tier, orderId);
  } else if (sku === 'chat-pack') {
    creditChatPackOrder(orderId || `chat-pack-${sku}`);
  }

  const legacyKeys = SKU_TO_LEGACY_REPORTS[sku];
  if (legacyKeys) {
    for (const k of legacyKeys) unlockLegacyReportKey(k);
  }
}

export function isSanctuaryMember(): boolean {
  if (isPro()) return true;
  if (readStore().some((r) => SUBSCRIPTION_SKUS.has(r.sku))) return true;
  return false;
}

export function hasSkuAccess(targetSku: string): boolean {
  if (isSanctuaryMember()) return true;
  const owned = new Set(readStore().map((r) => r.sku));
  if (owned.has(targetSku)) return true;
  return EQUIVALENT_SKU_GROUPS.some(
    (g) => g.includes(targetSku) && g.some((s) => owned.has(s)),
  );
}

export async function syncServerEntitlements(): Promise<string[]> {
  if (typeof window === 'undefined') return [];
  try {
    const anonId = getAnonymousId();
    const qs = anonId ? `?anonymousId=${encodeURIComponent(anonId)}` : '';
    const res = await fetch(`/api/entitlements${qs}`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as {
        entitlements?: Array<{ sku: string; orderId?: string; order_id?: string }>;
      };
      for (const item of data.entitlements || []) {
        if (item?.sku) {
          recordVerifiedPurchase(item.sku, item.orderId || item.order_id);
        }
      }
    }
  } catch {
    // offline or unauthenticated
  }
  return readStore().map((r) => r.sku);
}
