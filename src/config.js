// =====================================================================
// Cấu hình trung tâm — chỉnh mọi con số cân bằng game ở đây.
// =====================================================================

export const config = {
  // Đơn vị tiền tệ (tiền ảo 100%)
  currency: {
    name: 'Vàng Mã',
    short: 'VM',
    emoji: '🧧',
  },

  // Múi giờ để tính "ngày" (reset daily, ảnh...). VN = UTC+7.
  timezoneOffsetHours: 7,

  // Số dư khởi tạo khi user lần đầu được ghi nhận
  startingBalance: 10_000,

  // ---- Thưởng khi nhắn tin ----
  message: {
    cooldownMs: 5_000,      // 5s giữa 2 lần được thưởng
    minLetters: 2,          // tối thiểu 2 "chữ" (đo theo NFD) mới tính
    lettersPerPoint: 2,     // 2 chữ = 1 điểm
    emojiPoints: 3,         // mỗi emoji = 3 điểm
    maxPointsPerMessage: 15,// trần điểm/tin (chống viết văn dài farm)
    recentToRemember: 3,    // số tin gần nhất lưu để so trùng
    similarityThreshold: 0.85, // >= mức này coi là spam trùng lặp
  },

  // ---- Thưởng khi gửi ảnh ----
  image: {
    points: 10,
    cooldownMs: 30_000,     // mỗi 30s được thưởng ảnh 1 lần (bất kể số lượng)
  },

  // ---- Thưởng khi ở voice (cộng mỗi phút) ----
  voice: {
    tickMs: 60_000,         // chu kỳ cộng điểm = 1 phút
    minMembers: 2,          // phòng phải có >= 2 người (không tính bot) mới thưởng
    base: 2,                // ở trong phòng, tắt mic
    micOn: 5,               // bật mic (thay cho base, không cộng dồn)
    screenShareBonus: 3,    // + share màn hình
    cameraBonus: 10,        // + bật camera
  },

  // ---- Điểm danh hằng ngày ----
  daily: {
    base: 5_000,            // thưởng gốc mỗi ngày
    streakBonus: 1_000,     // mỗi ngày streak liên tục cộng thêm
    streakBonusCap: 20_000, // trần phần thưởng streak
  },

  // ---- Game cá cược ----
  gamble: {
    minBet: 100,
    maxBetPercent: 0.20,    // cược tối đa = 20% số dư
    coinflipWinChance: 0.48,// 48% thắng (nghiêng nhẹ về nhà cái)
    coinflipMultiplier: 2,  // thắng ăn x2
  },

  leaderboardSize: 10,
};

export default config;
