import config from '../config.js';

const OFFSET_MS = config.timezoneOffsetHours * 60 * 60 * 1000;

// Trả về chuỗi ngày "YYYY-MM-DD" theo giờ VN (UTC+7) cho thời điểm `date`.
export function vnDayString(date = new Date()) {
  const shifted = new Date(date.getTime() + OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

// Số ngày chênh lệch giữa 2 chuỗi ngày "YYYY-MM-DD" (b - a), tính theo lịch.
export function daysBetween(a, b) {
  const da = Date.parse(`${a}T00:00:00Z`);
  const db = Date.parse(`${b}T00:00:00Z`);
  return Math.round((db - da) / 86_400_000);
}
