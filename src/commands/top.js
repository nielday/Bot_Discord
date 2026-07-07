import { SlashCommandBuilder } from 'discord.js';
import config from '../config.js';
import { topByBalance } from '../db/users.js';
import { formatMoney } from '../lib/currency.js';

export const data = new SlashCommandBuilder()
  .setName('top')
  .setDescription('Bảng xếp hạng đại gia Vàng Mã của server');

export async function execute(interaction) {
  const rows = await topByBalance(interaction.guildId, config.leaderboardSize);
  if (rows.length === 0) {
    await interaction.reply('Chưa có ai có Vàng Mã cả. Nhắn tin / vào voice để kiếm nào!');
    return;
  }

  const medals = ['🥇', '🥈', '🥉'];
  const lines = rows.map((row, i) => {
    const rank = medals[i] ?? `**${i + 1}.**`;
    return `${rank} <@${row.user_id}> — ${formatMoney(row.balance)}`;
  });

  await interaction.reply({
    content: `🏆 **BẢNG XẾP HẠNG ĐẠI GIA — CoHonCave**\n${lines.join('\n')}`,
    allowedMentions: { parse: [] }, // không ping ai khi hiện bảng
  });
}
