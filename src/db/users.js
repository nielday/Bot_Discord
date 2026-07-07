import { pool, query } from './pool.js';
import config from '../config.js';

// Đảm bảo user tồn tại (tạo với số dư khởi tạo nếu chưa có), trả về bản ghi.
export async function ensureUser(guildId, userId) {
  const res = await query(
    `INSERT INTO users (guild_id, user_id, balance)
     VALUES ($1, $2, $3)
     ON CONFLICT (guild_id, user_id) DO UPDATE SET guild_id = EXCLUDED.guild_id
     RETURNING guild_id, user_id, balance, last_daily, streak`,
    [guildId, userId, config.startingBalance],
  );
  return res.rows[0];
}

export async function getBalance(guildId, userId) {
  const user = await ensureUser(guildId, userId);
  return user.balance;
}

// Cộng/trừ số dư nguyên tử + ghi lịch sử giao dịch trong 1 transaction DB.
// amount có thể âm. Trả về số dư mới.
export async function addBalance(guildId, userId, amount, type) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO users (guild_id, user_id, balance)
       VALUES ($1, $2, $3)
       ON CONFLICT (guild_id, user_id) DO NOTHING`,
      [guildId, userId, config.startingBalance],
    );
    const res = await client.query(
      `UPDATE users SET balance = balance + $3
       WHERE guild_id = $1 AND user_id = $2
       RETURNING balance`,
      [guildId, userId, amount],
    );
    await client.query(
      `INSERT INTO transactions (guild_id, user_id, type, amount)
       VALUES ($1, $2, $3, $4)`,
      [guildId, userId, type, amount],
    );
    await client.query('COMMIT');
    return res.rows[0].balance;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Đặt cược nguyên tử: kiểm tra đủ tiền + trừ tiền cược + ghi lịch sử trong 1 lần.
// Trả về { ok, balance }. ok=false nếu không đủ tiền.
export async function placeBet(guildId, userId, amount, type = 'bet') {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO users (guild_id, user_id, balance)
       VALUES ($1, $2, $3)
       ON CONFLICT (guild_id, user_id) DO NOTHING`,
      [guildId, userId, config.startingBalance],
    );
    const res = await client.query(
      `UPDATE users SET balance = balance - $3
       WHERE guild_id = $1 AND user_id = $2 AND balance >= $3
       RETURNING balance`,
      [guildId, userId, amount],
    );
    if (res.rowCount === 0) {
      await client.query('ROLLBACK');
      return { ok: false, balance: null };
    }
    await client.query(
      `INSERT INTO transactions (guild_id, user_id, type, amount)
       VALUES ($1, $2, $3, $4)`,
      [guildId, userId, type, -amount],
    );
    await client.query('COMMIT');
    return { ok: true, balance: res.rows[0].balance };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function updateDaily(guildId, userId, dayVN, streak) {
  await query(
    `UPDATE users SET last_daily = $3, streak = $4
     WHERE guild_id = $1 AND user_id = $2`,
    [guildId, userId, dayVN, streak],
  );
}

export async function topByBalance(guildId, limit) {
  const res = await query(
    `SELECT user_id, balance FROM users
     WHERE guild_id = $1
     ORDER BY balance DESC
     LIMIT $2`,
    [guildId, limit],
  );
  return res.rows;
}
