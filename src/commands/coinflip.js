import { SlashCommandBuilder } from 'discord.js';
import config from '../config.js';
import { getBalance, placeBet, addBalance } from '../db/users.js';
import { formatMoney } from '../lib/currency.js';

export const data = new SlashCommandBuilder()
  .setName('coinflip')
  .setDescription('Cá cược đen đỏ — đặt cửa rồi lật đồng xu, thắng ăn x2')
  .addStringOption((opt) =>
    opt
      .setName('cua')
      .setDescription('Chọn cửa')
      .setRequired(true)
      .addChoices({ name: '🔴 Đỏ', value: 'do' }, { name: '⚫ Đen', value: 'den' }),
  )
  .addIntegerOption((opt) =>
    opt.setName('tien').setDescription('Số Vàng Mã muốn cược').setRequired(true).setMinValue(1),
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;
  const pick = interaction.options.getString('cua');
  const bet = interaction.options.getInteger('tien');

  const balance = await getBalance(guildId, userId);

  // ---- Kiểm tra hợp lệ ----
  if (balance < config.gamble.minBet) {
    await interaction.reply({
      content: `😢 Bạn cần tối thiểu **${formatMoney(config.gamble.minBet)}** để chơi. Số dư hiện tại: **${formatMoney(balance)}**.`,
      ephemeral: true,
    });
    return;
  }
  if (bet < config.gamble.minBet) {
    await interaction.reply({
      content: `⚠️ Cược tối thiểu là **${formatMoney(config.gamble.minBet)}**.`,
      ephemeral: true,
    });
    return;
  }
  const maxBet = Math.floor(balance * config.gamble.maxBetPercent);
  if (bet > maxBet) {
    await interaction.reply({
      content: `⚠️ Cược tối đa mỗi ván là **${Math.round(config.gamble.maxBetPercent * 100)}%** số dư = **${formatMoney(maxBet)}**.`,
      ephemeral: true,
    });
    return;
  }

  // ---- Trừ tiền cược (nguyên tử, tránh cược lố khi bấm nhanh) ----
  const betResult = await placeBet(guildId, userId, bet, 'coinflip');
  if (!betResult.ok) {
    await interaction.reply({
      content: '⚠️ Số dư không đủ (có thể bạn vừa cược ván khác). Thử lại nhé.',
      ephemeral: true,
    });
    return;
  }

  // ---- Lật xu ----
  // Xác suất thắng cố định (nghiêng nhẹ về nhà cái). Mặt xu hiển thị được
  // suy ra từ kết quả thắng/thua để lời kể luôn nhất quán.
  const won = Math.random() < config.gamble.coinflipWinChance;
  const landed = won ? pick : pick === 'do' ? 'den' : 'do';

  const pickLabel = pick === 'do' ? '🔴 Đỏ' : '⚫ Đen';
  const landedLabel = landed === 'do' ? '🔴 Đỏ' : '⚫ Đen';

  if (won) {
    const payout = bet * config.gamble.coinflipMultiplier;
    const newBalance = await addBalance(guildId, userId, payout, 'coinflip');
    await interaction.reply(
      `🎲 Bạn cửa ${pickLabel} — Đồng xu ra **${landedLabel}**\n` +
        `🎉 **THẮNG!** Nhận **${formatMoney(payout)}** (lãi ${formatMoney(payout - bet)}).\n` +
        `Số dư: **${formatMoney(newBalance, { withName: true })}**`,
    );
  } else {
    await interaction.reply(
      `🎲 Bạn cửa ${pickLabel} — Đồng xu ra **${landedLabel}**\n` +
        `💸 **THUA!** Mất **${formatMoney(bet)}**.\n` +
        `Số dư: **${formatMoney(betResult.balance, { withName: true })}**`,
    );
  }
}
