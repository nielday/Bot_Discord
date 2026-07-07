import pg from 'pg';

// Postgres trả BIGINT (int8) dạng string mặc định. Ép về Number cho tiện tính toán.
// Giá trị thực tế của game luôn nằm trong khoảng an toàn của Number (< 2^53).
pg.types.setTypeParser(20, (val) => (val === null ? null : parseInt(val, 10)));

const { Pool } = pg;

const useSSL = process.env.DATABASE_SSL === 'true';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
  max: 10,
});

pool.on('error', (err) => {
  console.error('[db] Lỗi pool bất ngờ:', err);
});

export async function query(text, params) {
  return pool.query(text, params);
}

export default pool;
