/**
 * Daimon AI — True Incremental SSE Token Streaming + Resilient Multi-Provider Failover
 *
 * Supports both:
 * - `callLlmStream(opts, onDelta)` (`stream: true`, sub-second TTFT for mobile chat/daily/bond)
 * - `callLlm(opts)` (`stream: false`, fast structured JSON/short-counsel synthesis)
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
  tier?: 'deep' | 'fast';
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

function buildChain(tier: 'deep' | 'fast' = 'deep'): ProviderConfig[] {
  const chain: ProviderConfig[] = [];
  const orKey = process.env.OPENROUTER_API_KEY || '';
  const fbKey = process.env.LLM_FALLBACK_API_KEY || '';
  const dsKey = process.env.DASHSCOPE_API_KEY || '';

  const pushDashScope = () => {
    if (!dsKey) return;
    const dsModel = tier === 'fast'
      ? (process.env.DASHSCOPE_FAST_MODEL || 'qwen-turbo')
      : (process.env.DASHSCOPE_MODEL || 'qwen-plus');
    chain.push({
      name: 'dashscope',
      baseUrl:
        (process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/, '')
        + '/chat/completions',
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
  };

  // When DashScope is live in production (and no test-specific LLM_FALLBACK_* override is active),
  // prioritize DashScope first to deliver <0.8s TTFT without waiting on dead upstream timeouts.
  const dashscopePrimary = Boolean(
    dsKey && !fbKey && !process.env.LLM_FALLBACK_BASE_URL && process.env.DASHSCOPE_PRIMARY !== 'false',
  );

  if (dashscopePrimary) {
    pushDashScope();
  }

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

  if (fbKey || process.env.LLM_FALLBACK_BASE_URL) {
    chain.push({
      name: 'fallback',
      baseUrl:
        (process.env.LLM_FALLBACK_BASE_URL || 'https://api.fireworks.ai/inference/v1').replace(/\/$/, '')
        + '/chat/completions',
      apiKey: fbKey,
      model: process.env.LLM_FALLBACK_MODEL || 'accounts/fireworks/models/qwen3-235b-a22b-instruct-2507',
    });
  }

  if (!dashscopePrimary) {
    pushDashScope();
  }

  return chain;
}

export function anyAiApiKey(): string {
  return (
    process.env.DASHSCOPE_API_KEY
    || process.env.OPENROUTER_API_KEY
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
  const timeout = opts.timeoutMs ?? 12_000;

  for (const provider of buildChain(opts.tier)) {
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
          Authorization: `Bearer ${provider.apiKey}`,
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

      const data = (await resp.json()) as {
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
          ?? estimateTokens(
            opts.system + (opts.user ?? '') + (opts.messages ?? []).map((m) => m.content).join(''),
          ) + estimateTokens(content),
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

/**
 * Real incremental token streaming (`stream: true`).
 * Delivers first token in ~0.6–0.9s on mobile and calls `onDelta(chunk)` as tokens arrive.
 */
export async function callLlmStream(
  opts: LlmCallOptions,
  onDelta: (delta: string) => void,
): Promise<LlmResult> {
  const budget = getBudgetStatus();
  if (budget.exceeded) {
    return { ok: false, content: '', provider: null, attempts: [], blockedBy: 'budget-exceeded' };
  }

  const attempts: LlmAttempt[] = [];
  const firstByteTimeout = opts.timeoutMs ?? 9_000;

  for (const provider of buildChain(opts.tier)) {
    if (!provider.apiKey) {
      attempts.push({ provider: provider.name, status: 'skipped-no-key' });
      continue;
    }

    const controller = new AbortController();
    let firstTokenTimer: ReturnType<typeof setTimeout> | null = setTimeout(
      () => controller.abort(),
      firstByteTimeout,
    );
    const clearFirstTimer = () => {
      if (firstTokenTimer) {
        clearTimeout(firstTokenTimer);
        firstTokenTimer = null;
      }
    };

    try {
      const resp = await fetch(provider.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`,
          ...(provider.extraHeaders || {}),
        },
        body: JSON.stringify({
          model: provider.model,
          stream: true,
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

      if (!resp.ok || !resp.body) {
        clearFirstTimer();
        attempts.push({ provider: provider.name, status: resp.status || 502 });
        continue;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let sseBuf = '';
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuf += decoder.decode(value, { stream: true });
        const lines = sseBuf.split('\n');
        sseBuf = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload) as {
              choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
            };
            const piece =
              parsed.choices?.[0]?.delta?.content
              ?? parsed.choices?.[0]?.message?.content
              ?? '';
            if (piece) {
              clearFirstTimer();
              fullContent += piece;
              onDelta(piece);
            }
          } catch {
            // ignore partial/keepalive comment lines
          }
        }
      }

      clearFirstTimer();
      if (fullContent.trim().length > 0) {
        attempts.push({ provider: provider.name, status: 200 });
        recordUsage(
          estimateTokens(
            opts.system + (opts.user ?? '') + (opts.messages ?? []).map((m) => m.content).join(''),
          ) + estimateTokens(fullContent),
        );
        return { ok: true, content: fullContent, provider: provider.name, attempts };
      }

      attempts.push({ provider: provider.name, status: 502 });
    } catch (err) {
      clearFirstTimer();
      const isAbort = err instanceof Error && err.name === 'AbortError';
      attempts.push({ provider: provider.name, status: isAbort ? 'timeout' : 'network-error' });
      continue;
    }
  }

  return { ok: false, content: '', provider: null, attempts };
}
