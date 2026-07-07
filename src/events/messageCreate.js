import { tryMessageReward, tryImageReward } from '../services/economy.js';

function hasImageAttachment(message) {
  return message.attachments.some(
    (att) => att.contentType?.startsWith('image/') || (att.height && att.width),
  );
}

// Thưởng âm thầm (không reply) để tránh spam kênh. User xem tiền qua /balance.
export async function handleMessage(message) {
  if (message.author.bot) return;
  if (!message.inGuild()) return;

  const guildId = message.guildId;
  const userId = message.author.id;

  try {
    if (message.content && message.content.trim().length > 0) {
      await tryMessageReward(guildId, userId, message.content);
    }
    if (hasImageAttachment(message)) {
      await tryImageReward(guildId, userId);
    }
  } catch (err) {
    console.error('[message] Lỗi xử lý thưởng:', err);
  }
}
