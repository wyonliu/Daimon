CREATE TABLE IF NOT EXISTS match_invites (
  code_hash TEXT PRIMARY KEY,
  creator_anonymous_id TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  person_payload TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_match_invites_creator
  ON match_invites(creator_anonymous_id);

CREATE INDEX IF NOT EXISTS idx_match_invites_expires_at
  ON match_invites(expires_at);
