-- Web Push 订阅
-- endpoint 为浏览器推送地址（含敏感令牌），泄露即失效力，故只在服务端留存；
-- 用户退订或删除账号时整行删除。

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,                       -- 登录用户；未登录走 anonymous_id
  anonymous_id TEXT NOT NULL DEFAULT '',
  endpoint TEXT NOT NULL UNIQUE,
  keys TEXT NOT NULL,                 -- {"p256dh": "...", "auth": "..."}
  locale TEXT NOT NULL DEFAULT 'zh-TW',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_sent_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id
  ON push_subscriptions(user_id);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_anonymous_id
  ON push_subscriptions(anonymous_id);
