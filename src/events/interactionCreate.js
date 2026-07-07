export async function handleInteraction(interaction) {
  if (!interaction.isChatInputCommand()) return;
  if (!interaction.inGuild()) {
    await interaction.reply({ content: 'Bot chỉ hoạt động trong server.', ephemeral: true });
    return;
  }

  const command = interaction.client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`[command] Lỗi lệnh /${interaction.commandName}:`, err);
    const msg = { content: '❌ Có lỗi khi thực hiện lệnh. Thử lại sau nhé.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg).catch(() => {});
    } else {
      await interaction.reply(msg).catch(() => {});
    }
  }
}
