import { getCloudflareContext } from '@opennextjs/cloudflare';

type RunResult = { success?: boolean };

interface BoundStatement {
  run(): Promise<RunResult>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
}

export interface DaimonDatabase {
  prepare(query: string): {
    bind(...values: unknown[]): BoundStatement;
  };
  batch(statements: Array<{ run(): Promise<RunResult> }>): Promise<RunResult[]>;
}

export function getDaimonDatabase(): DaimonDatabase | null {
  try {
    const context = getCloudflareContext();
    const env = context.env as unknown as { DAIMON_DB?: DaimonDatabase };
    return env.DAIMON_DB ?? null;
  } catch {
    return null;
  }
}
