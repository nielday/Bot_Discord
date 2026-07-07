import { SlashCommandBuilder } from 'discord.js';
import { claimDaily } from '../services/economy.js';
import { formatMoney } from '../lib/currency.js';

export const data = new SlashCommandBuilder()
  .setName('daily')
  .setDescription('Điểm danh hằng ngày để nhận Vàng Mã (streak liên tục thưởng thêm)');

export async function execute(interaction) {
  const result = await claimDaily(interaction.guildId, interaction.user.id);

  if (!result.ok && result.alreadyClaimed) {
    await interaction.reply({
      content: `⏰ Hôm nay bạn đã điểm danh rồi. Chuỗi hiện tại: **${result.streak} ngày**. Quay lại vào ngày mai nhé!`,
      ephemeral: true,
    });
    return;
  }

  const bonusLine =
    result.bonus > 0 ? `\n🔥 Thưởng chuỗi (**${result.streak} ngày**): +${formatMoney(result.bonus)}` : '';

  await interaction.reply(
    `🧧 Điểm danh thành công! Bạn nhận **${formatMoney(result.amount)}**.${bonusLine}\n` +
      `Số dư: **${formatMoney(result.balance, { withName: true })}**`,
  );
}
