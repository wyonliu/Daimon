/**
 * AI 统一调用层 — 预算熔断与降级链（不触网，mock fetch）
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { callLlm, getBudgetStatus, estimateTokens, aiConfigured } from './provider';

describe('成本熔断', () => {
  const OLD_ENV = process.env;
  beforeEach(() => { process.env = { ...OLD_ENV }; });
  afterEach(() => { process.env = OLD_ENV; vi.restoreAllMocks(); });

  it('预算超限 → 直接熔断不发起请求', async () => {
    process.env.OPENROUTER_API_KEY = 'k';
    process.env.LLM_DAILY_TOKEN_BUDGET = '1'; // 极小预算
    const spy = vi.spyOn(globalThis, 'fetch');
    // 先消耗预算（第一次成功调用后用量 > 1）
    vi.spyOn(globalThis, 'fetch' as never);
    // 直接构造超限状态：先成功一次
    spy.mockResolvedValueOnce(new Response(JSON.stringify({
      choices: [{ message: { content: 'hello' } }],
      usage: { total_tokens: 10 },
    }), { status: 200 }));
    const first = await callLlm({ system: 's', user: 'u', maxTokens: 10 });
    expect(first.ok).toBe(true);
    expect(getBudgetStatus().exceeded).toBe(true);
    const callsBefore = spy.mock.calls.length;
    const second = await callLlm({ system: 's', user: 'u', maxTokens: 10 });
    expect(second.ok).toBe(false);
    expect(second.blockedBy).toBe('budget-exceeded');
    expect(spy.mock.calls.length).toBe(callsBefore); // 熔断后不再发请求
  });

  it('主供应商 500 → 自动降级到备用供应商', async () => {
    process.env.OPENROUTER_API_KEY = 'k1';
    process.env.LLM_FALLBACK_API_KEY = 'k2';
    process.env.LLM_DAILY_TOKEN_BUDGET = '999999999';
    const spy = vi.spyOn(globalThis, 'fetch');
    spy
      .mockResolvedValueOnce(new Response('upstream error', { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        choices: [{ message: { content: 'from fallback' } }],
      }), { status: 200 }));
    const r = await callLlm({ system: 's', user: 'u', maxTokens: 10 });
    expect(r.ok).toBe(true);
    expect(r.provider).toBe('fallback');
    expect(r.content).toBe('from fallback');
    expect(r.attempts[0]).toEqual({ provider: 'openrouter', status: 500 });
  });

  it('全部失败 → ok=false 且 attempts 记录完整', async () => {
    process.env.OPENROUTER_API_KEY = 'k1';
    process.env.LLM_FALLBACK_API_KEY = 'k2';
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network down'));
    const r = await callLlm({ system: 's', user: 'u', maxTokens: 10 });
    expect(r.ok).toBe(false);
    expect(r.attempts.map(a => a.provider)).toEqual(['openrouter', 'fallback']);
    expect(r.attempts.every(a => a.status === 'network-error')).toBe(true);
  });

  it('无备用 key → 备用被跳过且记录 skipped-no-key', async () => {
    process.env.OPENROUTER_API_KEY = 'k1';
    delete process.env.LLM_FALLBACK_API_KEY;
    process.env.LLM_FALLBACK_BASE_URL = 'https://example.invalid/v1';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('x', { status: 503 }));
    const r = await callLlm({ system: 's', user: 'u', maxTokens: 10 });
    expect(r.ok).toBe(false);
    expect(r.attempts.some(a => a.status === 'skipped-no-key')).toBe(true);
  });

  it('aiConfigured 与 estimateTokens', () => {
    process.env.OPENROUTER_API_KEY = '';
    delete process.env.LLM_FALLBACK_API_KEY;
    delete process.env.LLM_FALLBACK_BASE_URL;
    expect(aiConfigured()).toBe(false);
    process.env.OPENROUTER_API_KEY = 'k';
    expect(aiConfigured()).toBe(true);
    expect(estimateTokens('abcd')).toBe(2);
  });
});
