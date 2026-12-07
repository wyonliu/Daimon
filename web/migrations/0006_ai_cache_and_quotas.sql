-- 0006: Ironclad Compute Guardrails — Encrypted AI Reading Cache & Server-Side Turn Quotas

CREATE TABLE IF NOT EXISTS ai_reading_cache (
  cache_key TEXT PRIMARY KEY,          -- SHA-256(scope | chartFingerprint | dateWindow | locale)
  scope TEXT NOT NULL,                 -- 'daily' | 'initial-reading' | 'monthly' | 'compatibility'
  iv_hex TEXT NOT NULL,                -- 96-bit AES-GCM IV
  ciphertext_hex TEXT NOT NULL,        -- AES-256-GCM encrypted payload (plaintext never stored unencrypted if key set)
  provider TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ai_reading_cache_expires
  ON ai_reading_cache(expires_at);

CREATE TABLE IF NOT EXISTS usage_quotas (
  subject_hash TEXT NOT NULL,          -- SHA-256(userId or anonymousId + IP salt)
  day_key TEXT NOT NULL,               -- YYYY-MM-DD (UTC)
  scope TEXT NOT NULL,                 -- 'chat_turn' | 'free_reading'
  used_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (subject_hash, day_key, scope)
);
