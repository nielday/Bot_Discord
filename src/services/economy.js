import config from '../config.js';
import { addBalance, ensureUser, updateDaily } from '../db/users.js';
import { analyzeMessage, normalizeForCompare, isRepeatedChar, similarity } from '../lib/text.js';
import { vnDayString, daysBetween } from '../lib/time.js';

// ---- State tạm trong RAM (cooldown + tin gần nhất). Mất khi restart là chấp nhận được. ----
const msgState = new Map();   // key -> { lastRewardAt, recent: string[] }
const imageState = new Map(); // key -> lastImageRewardAt

const keyOf = (g, u) => `${g}:${u}`;

// Chuyển cột DATE của Postgres về "YYYY-MM-DD" theo lịch địa phương của Date object.
function dateColToStr(d) {
  if (!d) return null;
  if (typeof d === 'string') return d.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Thử thưởng điểm cho 1 tin nhắn văn bản.
// Trả về { awarded, points, balance, reason }.
export async function tryMessageReward(guildId, userId, content) {
  const key = keyOf(guildId, userId);
  const now = Date.now();
  const state = msgState.get(key) || { lastRewardAt: 0, recent: [] };

  // 1) Cooldown
  if (now - state.lastRewardAt < config.message.cooldownMs) {
    return { awarded: false, reason: 'cooldown' };
  }

  const { letters, emojiCount } = analyzeMessage(content);

  // 2) Ngưỡng tối thiểu: >= minLetters chữ HOẶC có ít nhất 1 emoji
  if (letters < config.message.minLetters && emojiCount < 1) {
    return { awarded: false, reason: 'too-short' };
  }

  // 3) Chống spam: 1 ký tự lặp, hoặc na ná các tin gần nhất
  const normalized = normalizeForCompare(content);
  if (isRepeatedChar(normalized)) {
    return { awarded: false, reason: 'repeated-char' };
  }
  for (const prev of state.recent) {
    if (similarity(normalized, prev) >= config.message.similarityThreshold) {
      return { awarded: false, reason: 'duplicate' };
    }
  }

  // 4) Tính điểm: 2 chữ = 1 điểm, mỗi emoji = 3 điểm, cap tối đa
  let points = Math.floor(letters / config.message.lettersPerPoint)
    + emojiCount * config.message.emojiPoints;
  points = Math.min(points, config.message.maxPointsPerMessage);

  if (points <= 0) {
    // Ghi nhận tin (để so trùng) nhưng không cho điểm
    state.recent.unshift(normalized);
    state.recent = state.recent.slice(0, config.message.recentToRemember);
    msgState.set(key, state);
    return { awarded: false, reason: 'zero-points' };
  }

  // 5) Cập nhật state + cộng tiền
  state.lastRewardAt = now;
  state.recent.unshift(normalized);
  state.recent = state.recent.slice(0, config.message.recentToRemember);
  msgState.set(key, state);

  const balance = await addBalance(guildId, userId, points, 'message');
  return { awarded: true, points, balance };
}

// Thử thưởng điểm cho việc gửi ảnh (cooldown 30s, không tính theo số lượng ảnh).
export async function tryImageReward(guildId, userId) {
  const key = keyOf(guildId, userId);
  const now = Date.now();
  const last = imageState.get(key) || 0;
  if (now - last < config.image.cooldownMs) {
    return { awarded: false, reason: 'cooldown' };
  }
  imageState.set(key, now);
  const balance = await addBalance(guildId, userId, config.image.points, 'image');
  return { awarded: true, points: config.image.points, balance };
}

// Điểm danh hằng ngày (+ streak). Trả về kết quả để lệnh /daily hiển thị.
export async function claimDaily(guildId, userId) {
  const user = await ensureUser(guildId, userId);
  const today = vnDayString();
  const last = dateColToStr(user.last_daily);

  if (last === today) {
    return { ok: false, alreadyClaimed: true, streak: user.streak };
  }

  let streak = 1;
  if (last && daysBetween(last, today) === 1) {
    streak = user.streak + 1;
  }

  const bonus = Math.min(
    config.daily.streakBonus * (streak - 1),
    config.daily.streakBonusCap,
  );
  const amount = config.daily.base + bonus;

  const balance = await addBalance(guildId, userId, amount, 'daily');
  await updateDaily(guildId, userId, today, streak);

  return { ok: true, amount, bonus, streak, balance };
}
