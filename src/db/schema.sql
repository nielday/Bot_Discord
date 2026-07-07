-- Ví theo từng server (guild_id + user_id).
CREATE TABLE IF NOT EXISTS users (
  guild_id   TEXT   NOT NULL,
  user_id    TEXT   NOT NULL,
  balance    BIGINT NOT NULL DEFAULT 0,
  last_daily DATE,                 -- ngày điểm danh gần nhất (theo giờ VN)
  streak     INT    NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (guild_id, user_id)
);

-- Lịch sử giao dịch: dùng để debug, thống kê, và làm bảng xếp hạng "cày chăm".
CREATE TABLE IF NOT EXISTS transactions (
  id         BIGSERIAL PRIMARY KEY,
  guild_id   TEXT   NOT NULL,
  user_id    TEXT   NOT NULL,
  type       TEXT   NOT NULL,      -- 'message' | 'image' | 'voice' | 'daily' | 'coinflip'
  amount     BIGINT NOT NULL,      -- dương = nhận, âm = mất
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions (guild_id, user_id);
CREATE INDEX IF NOT EXISTS idx_tx_created ON transactions (guild_id, created_at);
CREATE INDEX IF NOT EXISTS idx_users_balance ON users (guild_id, balance DESC);
