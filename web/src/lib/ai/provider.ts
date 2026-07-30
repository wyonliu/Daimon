/**
 * Daimon AI — 统一 LLM 调用层（韧性 + 成本熔断）
 *
 * 解决三个单点风险：
 * 1. 供应商单点：主供应商故障/限流时自动降级到备用供应商（OpenAI 兼容协议，
 *    Fireworks / Together / DeepInfra 均可作备）。
 * 2. 超时单点：每次调用独立 AbortController 超时，失败不拖垮整条路由。
 * 3. 成本失控：进程内日 token 预算软熔断，超限后路由走确定性降级输出。
 *
 * 诚实边界：预算是 per-isolate 软上限（Cloudflare Workers 多隔离间不共享），
 * 硬上限仍应在 OpenRouter/供应商后台配置。
 */

export interface LlmAttempt {
  provider: string;
  status: number | 'timeout' | 'network-error' | 'skipped-no-key';
}

export interface LlmResult {
  ok: boolean;
  content: string;
  provider: string | null;
  attempts: LlmAttempt[];
  /** 预算熔断时为 'budget-exceeded' */
  blockedBy?: 'budget-exceeded';
}

export interface LlmCallOptions {
  system: string;
  user?: string;
  /** 多轮对话时替代 user；与 user 二选一 */
  messages?: { role: string; content: string }[];
  maxTokens: number;
  temperature?: number;
  timeoutMs?: number;       // 单次调用超时，默认 8000（基线口径）
  referer?: string;
  title?: string;
}

interface ProviderConfig {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  extraHeaders?: Record<string, string>;
  extraBody?: Record<string, unknown>;
}

// ==================== 供应商链（env 配置） ====================

function buildChain(): ProviderConfig[] {
  const chain: ProviderConfig[] = [];
  const orKey = process.env.OPENROUTER_API_KEY || '';
  chain.push({
    name: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    apiKey: orKey,
    model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat-v3-0324',
    extraHeaders: {
      'HTTP-Referer': 'https://daimon.app',
      'X-Title': 'Daimon',
    },
    extraBody: { provider: { sort: 'throughput', data_collection: 'deny' } },
  });
  // 备用：任意 OpenAI 兼容端点（Fireworks/Together/DeepInfra/自建）
  const fbKey = process.env.LLM_FALLBACK_API_KEY || '';
  if (fbKey || process.env.LLM_FALLBACK_BASE_URL) {
    chain.push({
      name: 'fallback',
      baseUrl: (process.env.LLM_FALLBACK_BASE_URL || 'https://api.fireworks.ai/inference/v1') + '/chat/completions',
      apiKey: fbKey,
      model: process.env.LLM_FALLBACK_MODEL || 'accounts/fireworks/models/qwen3-235b-a22b-instruct-2507',
    });
  }
  return chain;
}

export function aiConfigured(): boolean {
  return buildChain().some(p => p.apiKey);
}

// ==================== 成本熔断（per-isolate 软预算） ====================

let dayKey = '';
let dayTokens = 0;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function budgetLimit(): number {
  const raw = parseInt(process.env.LLM_DAILY_TOKEN_BUDGET || '', 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 2_000_000;
}

export function getBudgetStatus(): { date: string; used: number; limit: number; exceeded: boolean } {
  if (dayKey !== todayKey()) { dayKey = todayKey(); dayTokens = 0; }
  const limit = budgetLimit();
  return { date: dayKey, used: dayTokens, limit, exceeded: dayTokens >= limit };
}

function recordUsage(estimated: number): void {
  if (dayKey !== todayKey()) { dayKey = todayKey(); dayTokens = 0; }
  dayTokens += estimated;
}

/** 无 usage 返回时的保守估计：中英混合约 2 字符 ≈ 1 token */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 2);
}

// ==================== 主调用 ====================

export async function callLlm(opts: LlmCallOptions): Promise<LlmResult> {
  const budget = getBudgetStatus();
  if (budget.exceeded) {
    return { ok: false, content: '', provider: null, attempts: [], blockedBy: 'budget-exceeded' };
  }

  const attempts: LlmAttempt[] = [];
  const timeout = opts.timeoutMs ?? 8000;

  for (const provider of buildChain()) {
    if (!provider.apiKey) {
      attempts.push({ provider: provider.name, status: 'skipped-no-key' });
      continue;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const resp = await fetch(provider.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${provider.apiKey}`,
          ...(provider.extraHeaders || {}),
        },
        body: JSON.stringify({
          model: provider.model,
          stream: false,
          max_tokens: opts.maxTokens,
          temperature: opts.temperature ?? 0.7,
          ...(provider.extraBody || {}),
          messages: [
            { role: 'system', content: opts.system },
            ...(opts.messages ?? [{ role: 'user', content: opts.user ?? '' }]),
          ],
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        attempts.push({ provider: provider.name, status: resp.status });
        continue; // 降级到下一供应商
      }

      const data = await resp.json() as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { total_tokens?: number };
      };
      const content = data.choices?.[0]?.message?.content || '';
      attempts.push({ provider: provider.name, status: 200 });

      // 成本记账：优先真实 usage，否则保守估计
      recordUsage(data.usage?.total_tokens
        ?? estimateTokens(opts.system + (opts.user ?? '') + (opts.messages ?? []).map(m => m.content).join('') + content) + (opts.maxTokens / 2));

      return { ok: true, content, provider: provider.name, attempts };
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      attempts.push({ provider: provider.name, status: isAbort ? 'timeout' : 'network-error' });
      continue;
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, content: '', provider: null, attempts };
}
