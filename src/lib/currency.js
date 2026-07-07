import config from '../config.js';

// Format số kiểu tiền VN: phân cách nghìn bằng dấu chấm + đơn vị.
// Ví dụ: formatMoney(50000) => "50.000 🧧 Vàng Mã"
export function formatMoney(amount, { withName = false } = {}) {
  const n = Math.trunc(Number(amount) || 0);
  const grouped = n.toLocaleString('de-DE'); // de-DE dùng dấu chấm ngăn nghìn
  const unit = withName ? `${config.currency.emoji} ${config.currency.name}` : config.currency.emoji;
  return `${grouped} ${unit}`;
}

export default formatMoney;
