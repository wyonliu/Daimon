/**
 * Daimon AI — Resilient Multi-Provider LLM Engine + Per-Isolate Token Circuit Breaker
 *
 * Provider Chain:
 * 1. Primary: OpenRouter (`OPENROUTER_API_KEY`, default `deepseek/deepseek-chat-v3-0324`)
 * 2. Explicit Custom Fallback: (`LLM_FALLBACK_API_KEY` / `LLM_FALLBACK_BASE_URL`)
 * 3. DashScope Qwen Flagship Failover: (`DASHSCOPE_API_KEY`, domestic & intl endpoints, `qwen-plus`)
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
  blockedBy?: 'budget-exceeded';
}

export interface LlmCallOptions {
  system: string;
  user?: string;
  messages?: { role: string; content: string }[];
  maxTokens: number;
  temperature?: number;
  timeoutMs?: number;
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

function buildChain(): ProviderConfig[] {
  const chain: ProviderConfig[] = [];
  const orKey = process.env.OPENROUTER_API_KEY || '';
  chain.push({
    name: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    apiKey: orKey,
    model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat-v3-0324',
    extraHeaders: {
      'HTTP-Referer': 'https://daimon.quest',
      'X-Title': 'Daimon',
    },
  });

  const fbKey = process.env.LLM_FALLBACK_API_KEY || '';
  if (fbKey || process.env.LLM_FALLBACK_BASE_URL) {
    chain.push({
      name: 'fallback',
      baseUrl: (process.env.LLM_FALLBACK_BASE_URL || 'https://api.fireworks.ai/inference/v1').replace(/\/$/, '') + '/chat/completions',
      apiKey: fbKey,
      model: process.env.LLM_FALLBACK_MODEL || 'accounts/fireworks/models/qwen3-235b-a22b-instruct-2507',
    });
  }

  const dsKey = process.env.DASHSCOPE_API_KEY || '';
  if (dsKey) {
    const dsModel = process.env.DASHSCOPE_MODEL || 'qwen-plus';
    chain.push({
      name: 'dashscope',
      baseUrl: (process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/, '') + '/chat/completions',
      apiKey: dsKey,
      model: dsModel,
    });
    if (!process.env.DASHSCOPE_BASE_URL) {
      chain.push({
        name: 'dashscope-intl',
        baseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
        apiKey: dsKey,
        model: dsModel,
      });
    }
  }

  return chain;
}

export function anyAiApiKey(): string {
  return (
    process.env.OPENROUTER_API_KEY
    || process.env.DASHSCOPE_API_KEY
    || process.env.LLM_FALLBACK_API_KEY
    || ''
  );
}

export function aiConfigured(): boolean {
  return buildChain().some((p) => Boolean(p.apiKey));
}

let dayKey = '';
let dayTokens = 0;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function budgetLimit(): number {
  const raw = parseInt(process.env.LLM_DAILY_TOKEN_BUDGET || '', 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 4_000_000;
}

export function getBudgetStatus(): { date: string; used: number; limit: number; exceeded: boolean } {
  if (dayKey !== todayKey()) {
    dayKey = todayKey();
    dayTokens = 0;
  }
  const limit = budgetLimit();
  return { date: dayKey, used: dayTokens, limit, exceeded: dayTokens >= limit };
}

function recordUsage(estimated: number): void {
  if (dayKey !== todayKey()) {
    dayKey = todayKey();
    dayTokens = 0;
  }
  dayTokens += estimated;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 2);
}

export async function callLlm(opts: LlmCallOptions): Promise<LlmResult> {
  const budget = getBudgetStatus();
  if (budget.exceeded) {
    return { ok: false, content: '', provider: null, attempts: [], blockedBy: 'budget-exceeded' };
  }

  const attempts: LlmAttempt[] = [];
  const timeout = opts.timeoutMs ?? 16_000;

  for (const provider of buildChain()) {
    if (!provider.apiKey) {
      attempts.push({ provider: provider.name, status: 'skipped-no-key' });
      continue;
    }

    const controller = new AbortController();
    const perProviderTimeout = provider.name === 'openrouter' && process.env.DASHSCOPE_API_KEY ? Math.min(timeout, 4500) : timeout;
    const timer = setTimeout(() => controller.abort(), perProviderTimeout);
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
          temperature: opts.temperature ?? 0.72,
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
        continue;
      }

      const data = await resp.json() as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { total_tokens?: number };
      };
      const content = (data.choices?.[0]?.message?.content || '').trim();
      if (!content) {
        attempts.push({ provider: provider.name, status: 502 });
        continue;
      }
      attempts.push({ provider: provider.name, status: 200 });

      recordUsage(
        data.usage?.total_tokens
          ?? estimateTokens(opts.system + (opts.user ?? '') + (opts.messages ?? []).map((m) => m.content).join('')) + estimateTokens(content),
      );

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
