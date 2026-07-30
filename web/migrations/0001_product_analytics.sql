CREATE TABLE IF NOT EXISTS product_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  anonymous_id TEXT NOT NULL,
  event TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '',
  properties TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_product_events_created_at
  ON product_events(created_at);

CREATE INDEX IF NOT EXISTS idx_product_events_event_created_at
  ON product_events(event, created_at);

CREATE INDEX IF NOT EXISTS idx_product_events_anonymous_id
  ON product_events(anonymous_id);

CREATE TABLE IF NOT EXISTS product_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  anonymous_id TEXT NOT NULL,
  category TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_product_feedback_created_at
  ON product_feedback(created_at);

CREATE INDEX IF NOT EXISTS idx_product_feedback_anonymous_id
  ON product_feedback(anonymous_id);
