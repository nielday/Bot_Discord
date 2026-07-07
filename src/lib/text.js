// =====================================================================
// Phân tích nội dung tin nhắn: đếm "chữ" (chuẩn hóa tiếng Việt bằng NFD),
// đếm emoji, và phát hiện spam. Toàn bộ hàm ở đây đều thuần (không state).
// =====================================================================

const CUSTOM_EMOJI = /<a?:\w+:\d+>/g;            // emoji riêng của server: <:name:id> / <a:name:id>
const PICTOGRAPHIC = /\p{Extended_Pictographic}/u;
const EMOJI_STRIP = /[\p{Extended_Pictographic}‍️⃣]/gu;
const LETTERLIKE = /[\p{L}\p{M}\p{N}]/gu;         // chữ cái, dấu (combining mark), chữ số

const graphemeSeg = new Intl.Segmenter('vi', { granularity: 'grapheme' });

// Đếm emoji unicode theo cụm grapheme (👨‍👩‍👧 tính là 1, không phải 3).
function countUnicodeEmoji(str) {
  let count = 0;
  for (const { segment } of graphemeSeg.segment(str)) {
    if (PICTOGRAPHIC.test(segment)) count++;
  }
  return count;
}

// Phân tích 1 tin nhắn -> { letters, emojiCount }.
// letters đếm theo NFD nên chữ tiếng Việt có dấu (vd "ừ") được cộng phần dấu,
// đảm bảo vượt ngưỡng tối thiểu và được tính công bằng.
export function analyzeMessage(content) {
  const customEmoji = (content.match(CUSTOM_EMOJI) || []).length;
  const withoutCustom = content.replace(CUSTOM_EMOJI, ' ');
  const unicodeEmoji = countUnicodeEmoji(withoutCustom);

  const withoutEmoji = withoutCustom.replace(EMOJI_STRIP, ' ');
  const letters = (withoutEmoji.normalize('NFD').match(LETTERLIKE) || []).length;

  return { letters, emojiCount: customEmoji + unicodeEmoji };
}

// Chuẩn hóa để so trùng: về NFC, thường hóa, gộp khoảng trắng.
export function normalizeForCompare(content) {
  return content
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Tin chỉ gồm 1 ký tự lặp lại ("aaaa", "kkkk", "!!!!!") -> coi là spam.
export function isRepeatedChar(normalized) {
  const compact = normalized.replace(/\s+/g, '');
  if (compact.length < 2) return false;
  return /^(.)\1+$/u.test(compact);
}

// Khoảng cách Levenshtein giữa 2 chuỗi.
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

// Độ tương đồng 0..1 (1 = giống hệt).
export function similarity(a, b) {
  if (!a.length && !b.length) return 1;
  const maxLen = Math.max(a.length, b.length);
  return 1 - levenshtein(a, b) / maxLen;
}
