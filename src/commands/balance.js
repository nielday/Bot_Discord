import { SlashCommandBuilder } from 'discord.js';
import { getBalance } from '../db/users.js';
import { formatMoney } from '../lib/currency.js';

export const data = new SlashCommandBuilder()
  .setName('balance')
  .setDescription('Xem số dư Vàng Mã của bạn hoặc người khác')
  .addUserOption((opt) =>
    opt.setName('user').setDescription('Người cần xem (mặc định là bạn)').setRequired(false),
  );

export async function execute(interaction) {
  const target = interaction.options.getUser('user') ?? interaction.user;
  const balance = await getBalance(interaction.guildId, target.id);
  const who = target.id === interaction.user.id ? 'Bạn' : target.username;
  await interaction.reply(`💰 ${who} đang có **${formatMoney(balance, { withName: true })}**.`);
}
