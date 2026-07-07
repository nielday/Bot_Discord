import config from '../config.js';
import { addBalance } from '../db/users.js';

// Tính điểm/phút cho 1 trạng thái voice.
function pointsForState(voiceState) {
  const micOn = !voiceState.selfMute && !voiceState.serverMute;
  let pts = micOn ? config.voice.micOn : config.voice.base;
  if (voiceState.streaming) pts += config.voice.screenShareBonus; // share màn hình
  if (voiceState.selfVideo) pts += config.voice.cameraBonus;      // bật camera
  return pts;
}

// Quét toàn bộ phòng voice mỗi tick và cộng điểm.
// Cách "quét trạng thái hiện tại" này an toàn khi bot restart (không cần lưu phiên).
async function tick(client) {
  const jobs = [];
  for (const guild of client.guilds.cache.values()) {
    const afkChannelId = guild.afkChannelId;
    for (const channel of guild.channels.cache.values()) {
      if (!channel.isVoiceBased?.()) continue;
      if (channel.id === afkChannelId) continue; // bỏ qua kênh AFK

      // Danh sách người thật (không tính bot) trong phòng
      const humans = channel.members.filter((m) => !m.user.bot);
      if (humans.size < config.voice.minMembers) continue;

      for (const member of humans.values()) {
        const pts = pointsForState(member.voice);
        if (pts > 0) {
          jobs.push(
            addBalance(guild.id, member.id, pts, 'voice').catch((err) =>
              console.error(`[voice] Lỗi cộng điểm cho ${member.id}:`, err.message),
            ),
          );
        }
      }
    }
  }
  if (jobs.length) {
    await Promise.allSettled(jobs);
  }
}

export function startVoiceTracker(client) {
  const interval = setInterval(() => {
    tick(client).catch((err) => console.error('[voice] Lỗi tick:', err));
  }, config.voice.tickMs);
  // Không giữ tiến trình sống chỉ vì timer này
  if (interval.unref) interval.unref();
  console.log(`[voice] Theo dõi voice mỗi ${config.voice.tickMs / 1000}s.`);
  return interval;
}
