'use client';

const ENT_KEY = 'daimon_verified_entitlements_v1';
const SUB_KEY = 'daimon_subscription';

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
  ['career-pivot', 'unlock-decision-dossier'],
  ['annual-pivot', 'unlock-turning-point', 'report-annual'],
  ['naming-atelier', 'unlock-bilingual-naming', 'naming'],
];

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
  if (!current.some((r) => r.sku === sku)) {
    current.push({ sku, orderId, unlockedAt: new Date().toISOString() });
    try {
      localStorage.setItem(ENT_KEY, JSON.stringify(current));
    } catch {
      // ignore storage quota errors
    }
  }
  if (SUBSCRIPTION_SKUS.has(sku)) {
    const plan = sku.includes('year') ? 'master' : 'pro';
    const expiresAt = new Date(
      Date.now() + (plan === 'master' ? 366 : 32) * 86_400_000,
    ).toISOString();
    try {
      localStorage.setItem(
        SUB_KEY,
        JSON.stringify({
          plan,
          readingsUsed: 0,
          ActivatedAt: new Date().toISOString(),
          expiresAt,
        }),
      );
    } catch {
      // ignore
    }
  }
}

export function isSanctuaryMember(): boolean {
  if (readStore().some((r) => SUBSCRIPTION_SKUS.has(r.sku))) return true;
  if (typeof window !== 'undefined') {
    try {
      const sub = JSON.parse(localStorage.getItem(SUB_KEY) || '{}');
      if (
        (sub.plan === 'pro' || sub.plan === 'master')
        && (!sub.expiresAt || new Date(sub.expiresAt) > new Date())
      ) {
        return true;
      }
    } catch {
      // ignore
    }
  }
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
    const res = await fetch('/api/entitlements', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as {
        entitlements?: Array<{ sku: string; order_id?: string }>;
      };
      for (const item of data.entitlements || []) {
        if (item?.sku) recordVerifiedPurchase(item.sku, item.order_id);
      }
    }
  } catch {
    // offline or unauthenticated
  }
  return readStore().map((r) => r.sku);
}
