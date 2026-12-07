import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  SKU_CATALOG,
  resolveSku,
  verifyStripeSignature,
} from './server/payments';
import { OFFERS } from './pay-offers';
import {
  getUserPlan,
  isPro,
  canUseChatTurn,
  getChatQuota,
  hasReport,
  grantReferralBonusTurns,
  CHAT_PACK_TURNS_GRANT,
} from './subscription';
import {
  recordVerifiedPurchase,
  hasSkuAccess,
  isSanctuaryMember,
} from './entitlements-client';
import { DAY_MASTER_ALMANAC, getDayMasterBySlug } from './seo-almanac';

class MemoryLocalStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

describe('Round 6 Full End-to-End Payment Pipeline & Growth SEO Verification', () => {
  const OLD_ENV = process.env;
  let storage: MemoryLocalStorage;

  beforeEach(() => {
    process.env = { ...OLD_ENV, STRIPE_WEBHOOK_SECRET: 'whsec_live_rotation_test' };
    storage = new MemoryLocalStorage();
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: storage },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it('maintains cent-for-cent price parity across all 8 canonical SKUs between server SKU_CATALOG and mobile OFFERS', () => {
    const canonicalSkus: Array<[string, number, string]> = [
      ['bond-deep', 399, '$3.99'],
      ['chat-pack', 499, '$4.99'],
      ['relationship-crossroads', 499, '$4.99'],
      ['annual-pivot', 599, '$5.99'],
      ['career-pivot', 699, '$6.99'],
      ['naming-atelier', 899, '$8.99'],
      ['sanctuary-month', 799, '$7.99'],
      ['sanctuary-year', 5999, '$59.99'],
    ];

    for (const [sku, cents, label] of canonicalSkus) {
      const serverDef = resolveSku(sku);
      const clientOffer = OFFERS[sku];
      expect(serverDef).not.toBeNull();
      expect(clientOffer).toBeDefined();
      expect(serverDef!.amountCents).toBe(cents);
      expect(serverDef!.currency).toBe('usd');
      expect(clientOffer.price).toBe(label);
      expect(SKU_CATALOG[sku].defaultDestination?.startsWith('/')).toBe(true);
    }
  });

  it('verifies multi-signature rotated Stripe-Signature headers (v1=rotatedOld,v1=activeSig)', async () => {
    const payload = JSON.stringify({
      type: 'checkout.session.completed',
      data: { object: { id: 'cs_live_123', payment_status: 'paid' } },
    });
    const ts = Math.floor(Date.now() / 1000);
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode('whsec_live_rotation_test'),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${ts}.${payload}`));
    const validHex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
    const fakeOldHex = '0'.repeat(64);

    const rotatedHeader = `t=${ts},v1=${fakeOldHex},v1=${validHex}`;
    expect(await verifyStripeSignature(payload, rotatedHeader)).toBe(true);
  });

  it('credits +30 deep turns on chat-pack purchase once per orderId and unlocks ChatInterface immediately', () => {
    const initial = getUserPlan();
    initial.chatTurnsUsedToday = 3;
    storage.setItem('daimon_user_plan', JSON.stringify(initial));
    expect(canUseChatTurn()).toBe(false);

    recordVerifiedPurchase('chat-pack', 'ord-chatpack-001');
    expect(canUseChatTurn()).toBe(true);
    expect(getChatQuota().packLeft).toBe(CHAT_PACK_TURNS_GRANT);

    // Duplicate refresh of /success with same orderId must NOT double-credit
    recordVerifiedPurchase('chat-pack', 'ord-chatpack-001');
    expect(getChatQuota().packLeft).toBe(CHAT_PACK_TURNS_GRANT);

    // Buying a second chat-pack order adds another +30 turns
    recordVerifiedPurchase('chat-pack', 'ord-chatpack-002');
    expect(getChatQuota().packLeft).toBe(CHAT_PACK_TURNS_GRANT * 2);
  });

  it('unifies sanctuary-month and sanctuary-year across isPro(), isSanctuaryMember(), hasSkuAccess(), and hasReport()', () => {
    expect(isPro()).toBe(false);
    expect(isSanctuaryMember()).toBe(false);

    recordVerifiedPurchase('sanctuary-month', 'ord-sub-month-01');
    expect(isPro()).toBe(true);
    expect(isSanctuaryMember()).toBe(true);
    expect(getChatQuota().unlimited).toBe(true);
    expect(hasSkuAccess('bond-deep')).toBe(true);
    expect(hasSkuAccess('career-pivot')).toBe(true);
    expect(hasSkuAccess('naming-atelier')).toBe(true);
    expect(hasReport('naming')).toBe(true);
    expect(hasReport('timing')).toBe(true);
  });

  it('unlocks individual micro-dossiers and viral referral bonus turns accurately without cross-bleeding', () => {
    recordVerifiedPurchase('naming-atelier', 'ord-naming-01');
    expect(hasSkuAccess('naming-atelier')).toBe(true);
    expect(hasReport('naming')).toBe(true);
    expect(hasSkuAccess('bond-deep')).toBe(false);
    expect(isPro()).toBe(false);

    expect(grantReferralBonusTurns('invite-share-2026-12-07', 2)).toBe(true);
    expect(getChatQuota().packLeft).toBe(2);
    expect(grantReferralBonusTurns('invite-share-2026-12-07', 2)).toBe(false);
    expect(getChatQuota().packLeft).toBe(2);
  });

  it('provides complete bilingual 2026-2027 Programmatic SEO Almanac entries for all 10 Day Masters', () => {
    expect(DAY_MASTER_ALMANAC).toHaveLength(10);
    for (const dm of DAY_MASTER_ALMANAC) {
      expect(getDayMasterBySlug(dm.slug)?.hanzi).toBe(dm.hanzi);
      expect(dm.fireCycle2026En.length).toBeGreaterThan(60);
      expect(dm.fireCycle2026Zh.length).toBeGreaterThan(30);
      expect(dm.strikeMoveEn.length).toBeGreaterThan(20);
      expect(dm.twoAmShadowZh.length).toBeGreaterThan(15);
    }
  });
});
