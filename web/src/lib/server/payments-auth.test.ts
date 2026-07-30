/**
 * 支付与账号服务端逻辑 — 固定测试向量（不触网、不触库）
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { verifyStripeSignature, SKU_CATALOG } from './payments';
import { generateToken, sha256Hex, isValidEmail, sessionCookie, clearSessionCookie } from './auth';

describe('SKU 目录', () => {
  it('价格为服务端唯一来源且分为订阅/一次性', () => {
    expect(SKU_CATALOG['member-year'].amountCents).toBe(4999);
    expect(SKU_CATALOG['naming'].kind).toBe('one-off');
    expect(Object.keys(SKU_CATALOG).length).toBeGreaterThanOrEqual(5);
  });
});

describe('Stripe Webhook 验签', () => {
  const OLD_ENV = process.env;
  beforeEach(() => { process.env = { ...OLD_ENV, STRIPE_WEBHOOK_SECRET: 'whsec_test' }; });
  afterEach(() => { process.env = OLD_ENV; });

  async function sign(body: string, t: number): Promise<string> {
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode('whsec_test'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${body}`));
    const hex = Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('');
    return `t=${t},v1=${hex}`;
  }

  it('合法签名通过', async () => {
    const body = '{"type":"checkout.session.completed","data":{"object":{}}}';
    const t = Math.floor(Date.now() / 1000);
    expect(await verifyStripeSignature(body, await sign(body, t))).toBe(true);
  });

  it('篡改 body 不通过', async () => {
    const body = '{"type":"x"}';
    const t = Math.floor(Date.now() / 1000);
    const header = await sign(body, t);
    expect(await verifyStripeSignature(body + ' ', header)).toBe(false);
  });

  it('过期时间戳不通过', async () => {
    const body = '{}';
    const t = Math.floor(Date.now() / 1000) - 600;
    expect(await verifyStripeSignature(body, await sign(body, t))).toBe(false);
  });

  it('缺字段/错密钥不通过', async () => {
    expect(await verifyStripeSignature('{}', 't=1')).toBe(false);
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_other';
    const body = '{}';
    const t = Math.floor(Date.now() / 1000);
    expect(await verifyStripeSignature(body, await sign(body, t))).toBe(false);
  });
});

describe('Auth 基础件', () => {
  it('令牌为 256 位十六进制且唯一', () => {
    const a = generateToken();
    const b = generateToken();
    expect(a).toMatch(/^[a-f0-9]{64}$/);
    expect(a).not.toBe(b);
  });

  it('sha256Hex 稳定且为 64 位', async () => {
    const h = await sha256Hex('daimon');
    expect(h).toMatch(/^[a-f0-9]{64}$/);
    expect(await sha256Hex('daimon')).toBe(h);
  });

  it('邮箱校验', () => {
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('bad@')).toBe(false);
    expect(isValidEmail('x'.repeat(300) + '@b.co')).toBe(false);
  });

  it('会话 Cookie 安全属性齐全', () => {
    const c = sessionCookie('tok');
    expect(c).toContain('HttpOnly');
    expect(c).toContain('Secure');
    expect(c).toContain('SameSite=Lax');
    expect(clearSessionCookie()).toContain('Max-Age=0');
  });
});
