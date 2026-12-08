import { describe, expect, it } from 'vitest';
import {
  generateRecoveryKey,
  generateReferralCode,
  hashPassword,
  normalizeRecoveryKey,
  verifyPassword,
} from './server/auth';
import {
  computeMaxCreditOffset,
  SKU_CREDIT_GRANT_ON_PURCHASE,
  SKU_CREDIT_REDEEM_COST,
  WELCOME_CREDITS,
} from './server/credits';
import { SKU_CATALOG } from './server/payments';

describe('Sovereign Zero-Cost Auth, Credits & Payment Offset Engine', () => {
  it('hashes and verifies passwords with WebCrypto PBKDF2-SHA256 (100k iterations)', async () => {
    const hash = await hashPassword('Daimon2026!Secret');
    expect(hash.startsWith('pbkdf2_sha256$100000$')).toBe(true);
    expect(await verifyPassword('Daimon2026!Secret', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword123', hash)).toBe(false);
  });

  it('generates and normalizes Sovereign Recovery Keys and Referral Codes', () => {
    const key = generateRecoveryKey();
    expect(key).toMatch(/^DM-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    const messy = key.toLowerCase().replace(/-/g, ' ');
    expect(normalizeRecoveryKey(messy)).toBe(key);

    const ref = generateReferralCode();
    expect(ref).toMatch(/^DM[A-Z0-9]{6}$/);
  });

  it('computes partial credit checkout offsets respecting 50% cap and $0.50 Stripe minimum', () => {
    // Newcomer +30 ✦ ($0.60) on bond-deep DAIMON20 ($3.19 = 319 cents) -> -$0.60 -> 259 cents ($2.59)
    const newcomer = computeMaxCreditOffset(319, WELCOME_CREDITS);
    expect(newcomer.creditsUsed).toBe(30);
    expect(newcomer.discountCents).toBe(60);
    expect(newcomer.finalCents).toBe(259);

    // Rich wallet (500 ✦) on bond-deep (319 cents) -> capped at 50% (159 cents -> 79 credits = 158 cents)
    const capped = computeMaxCreditOffset(319, 500);
    expect(capped.creditsUsed).toBe(79);
    expect(capped.discountCents).toBe(158);
    expect(capped.finalCents).toBe(161);

    // Small price near $0.50 Stripe floor (60 cents) -> never drops below 50 cents
    const floorCase = computeMaxCreditOffset(60, 100);
    expect(floorCase.finalCents).toBeGreaterThanOrEqual(50);
  });

  it('maps all credit-redeemable and credit-granting SKUs to valid SKU_CATALOG entries', () => {
    for (const sku of Object.keys(SKU_CREDIT_REDEEM_COST)) {
      expect(SKU_CATALOG[sku]).toBeDefined();
    }
    for (const sku of Object.keys(SKU_CREDIT_GRANT_ON_PURCHASE)) {
      expect(SKU_CATALOG[sku]).toBeDefined();
    }
    expect(SKU_CATALOG['credits-300'].amountCents).toBe(799);
    expect(SKU_CATALOG['credits-800'].amountCents).toBe(1699);
  });
});
