-- 支付：订单与权益
-- 口径：订单只有 Stripe Webhook 服务端确认后才置 paid；
-- 权益只在服务端发放/撤销，客户端永不自行解锁。

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,                    -- 登录用户；未登录走 anonymous_id
  anonymous_id TEXT NOT NULL DEFAULT '',
  sku TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at TEXT,
  refunded_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id
  ON orders(user_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
  ON orders(status);

CREATE TABLE IF NOT EXISTS entitlements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  order_id TEXT NOT NULL REFERENCES orders(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at TEXT,
  UNIQUE (user_id, sku, order_id)
);

CREATE INDEX IF NOT EXISTS idx_entitlements_user_id
  ON entitlements(user_id, sku);
